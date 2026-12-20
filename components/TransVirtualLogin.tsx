'use client';

/*
 * TransVirtual's customer login widget (TransVirtual > Configuration >
 * Global Setup > Website Widgets > Login). Their script loads its own
 * jQuery, finds #transvirtual-loginwidget, reads the account number from
 * its rel attribute and fills it with their login form; a successful login
 * redirects into the TransVirtual portal.
 *
 * The script is appended on every mount rather than through next/script,
 * which loads a src once per session: after client-side navigation away
 * and back, the fresh div would stay empty. The widget div has no React
 * children, so React never touches the markup the script puts in it.
 *
 * TransVirtual rate-limits by IP (roughly 7 form loads in 10 seconds) and
 * answers over the limit with an HTML 429 page. The widget fetches its form
 * and logs in through JSONP script tags, so Chrome blocks that HTML
 * (ERR_BLOCKED_BY_ORB) and the widget, which has no error handling, would
 * wait forever. The script tags' error events are caught here instead: a
 * failed form load is retried with backoff, then offered as a button, and a
 * failed login gets its spinner cleared and a message.
 */
import { useEffect, useRef, useState } from 'react';
import { preconnect } from 'react-dom';
import { TRANSVIRTUAL_WIDGET_ID } from '@/lib/site';

const WIDGET_SRC = 'https://portal.transvirtual.com.au/Resource/WidgetScript/login';
/** rel isn't a div attribute in React's types, but the script reads it from there. */
const widgetAttrs = { rel: TRANSVIRTUAL_WIDGET_ID } as React.HTMLAttributes<HTMLDivElement>;
/** How long one attempt may take with no error and no form before it counts as failed. */
const LOAD_TIMEOUT_MS = 15000;
/** Waits before each automatic retry; after the last, the visitor gets a button. */
const RETRY_DELAYS_MS = [3000, 8000, 15000];

/** Requests whose failure means the form won't appear. */
const FORM_LOAD = /\/Widget\/LoginContent|\/Resource\/WidgetScript\/|\/Scripts\/crypt\/rsa|ajax\.googleapis\.com\/ajax\/libs\/jquery\//;
/** The login request itself (not LoginContent). */
const LOGIN = /\/Widget\/Login\?/;

/*
 * The widget's inputs have placeholders but no labels, and nothing tells
 * password managers what they are. It re-renders its whole form after a
 * failed login, so these are re-applied whenever its markup changes.
 */
const INPUT_HINTS: Record<string, { label: string; autocomplete: string }> = {
  Username: { label: 'Username or email', autocomplete: 'username' },
  Password: { label: 'Password', autocomplete: 'current-password' },
  ForgotPwd: { label: 'Account email address', autocomplete: 'email' },
};

function enhance(widget: HTMLElement) {
  for (const [id, hint] of Object.entries(INPUT_HINTS)) {
    const input = widget.querySelector<HTMLInputElement>(`input[id="${id}"]`);
    if (!input || input.hasAttribute('aria-label')) continue;
    input.setAttribute('aria-label', hint.label);
    input.setAttribute('autocomplete', hint.autocomplete);
  }
}

/** Takes the widget's script and its global stylesheet off the page. */
function removeWidgetAssets(script: HTMLScriptElement | null) {
  script?.remove();
  // The stylesheet has global rules (any input[type=password], .fa, #map).
  document.querySelectorAll('link[href*="/Resource/WidgetStyle/Style"]').forEach((link) => link.remove());
}

type Phase = 'loading' | 'retrying' | 'failed';

export function TransVirtualLogin() {
  // Start the connections while the page is still loading. The widget
  // serves from either host, and its jQuery comes from Google.
  preconnect('https://portal.transvirtual.com.au');
  preconnect('https://portal.transvirtual.com');
  preconnect('https://ajax.googleapis.com');

  const widgetRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  /** Bumped by "Try again" to start a fresh round of attempts. */
  const [round, setRound] = useState(0);

  // Input labels and the "Forgot Password?" link, for the life of the page.
  useEffect(() => {
    const widget = widgetRef.current;
    if (!widget) return;
    const observer = new MutationObserver(() => enhance(widget));
    observer.observe(widget, { childList: true, subtree: true });
    // "Forgot Password?" is an href="#" link with a jQuery click handler;
    // stop the "#" from jumping the page to the top. The handler still runs.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest('a[href="#"]')) e.preventDefault();
    };
    widget.addEventListener('click', onClick);
    return () => {
      observer.disconnect();
      widget.removeEventListener('click', onClick);
    };
  }, []);

  // Load the widget, retrying when TransVirtual refuses.
  useEffect(() => {
    const widget = widgetRef.current;
    if (!widget) return;
    let script: HTMLScriptElement | null = null;
    let timeout = 0;
    let retryTimer = 0;
    let retries = 0;
    const hasForm = () => Boolean(widget.querySelector('input'));

    const attempt = () => {
      retryTimer = 0;
      removeWidgetAssets(script);
      script = document.createElement('script');
      script.src = WIDGET_SRC;
      script.async = true;
      document.body.appendChild(script);
      timeout = window.setTimeout(formFailed, LOAD_TIMEOUT_MS);
    };

    function formFailed() {
      // A retry is already queued, or the form made it after all.
      if (retryTimer || hasForm()) return;
      window.clearTimeout(timeout);
      if (retries < RETRY_DELAYS_MS.length) {
        setPhase('retrying');
        retryTimer = window.setTimeout(attempt, RETRY_DELAYS_MS[retries++]);
      } else {
        setPhase('failed');
      }
    }

    function loginFailed() {
      // The widget hides its inputs behind a spinner while it logs in and
      // only clears it on a reply, so clear it here and say why.
      widget!.classList.remove('transvirtual-loading');
      const message = widget!.querySelector('.transvirtual-error');
      if (message) message.textContent = 'The login service is busy. Wait a few seconds and try again.';
    }

    // Script load errors don't bubble, so listen in the capture phase.
    const onError = (e: Event) => {
      const src = e.target instanceof HTMLScriptElement ? e.target.src : '';
      if (LOGIN.test(src)) loginFailed();
      else if (FORM_LOAD.test(src)) formFailed();
    };
    window.addEventListener('error', onError, true);
    attempt();

    return () => {
      window.removeEventListener('error', onError, true);
      window.clearTimeout(timeout);
      window.clearTimeout(retryTimer);
      removeWidgetAssets(script);
    };
  }, [round]);

  return (
    <div className="tv-login">
      {/* Hidden by CSS once the widget's inputs appear. */}
      <div className="tv-login-status" role="status">
        {phase === 'loading' && 'Loading the secure login…'}
        {phase === 'retrying' && 'The login service is busy. Trying again…'}
        {phase === 'failed' && (
          <>
            <p style={{ margin: 0 }}>The login form hasn&apos;t loaded. The login service may be busy, or a content blocker may be stopping it. Try again in a moment, or call us on <a href="tel:0731797072">07&nbsp;3179&nbsp;7072</a>.</p>
            <button type="button" className="btn btn-ghost" style={{ marginTop: 'var(--space-4)' }} onClick={() => { setPhase('loading'); setRound((n) => n + 1); }}>
              Try again
            </button>
          </>
        )}
      </div>
      <noscript>
        <style>{'.tv-login-status[role=status]{display:none}'}</style>
        <p className="tv-login-status">The customer login needs JavaScript. Turn it on and reload the page, or call us on <a href="tel:0731797072">07&nbsp;3179&nbsp;7072</a>.</p>
      </noscript>
      <div id="transvirtual-loginwidget" {...widgetAttrs} ref={widgetRef} />
    </div>
  );
}
