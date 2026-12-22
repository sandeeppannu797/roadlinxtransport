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
 *
 * The browser never tells us the HTTP status: script errors carry none, and
 * TransVirtual sends no CORS headers. diagnose() works out what it can and
 * the page shows it as one of the FAILURES codes, with the step and time.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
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

/** How long to wait for the "is the server there at all?" check. Shorter than the first retry. */
const PROBE_TIMEOUT_MS = 2500;

/**
 * What went wrong: `label`, `message` and `tone` (.tone-* in roadlinx.css) are
 * for the visitor, `detail` for whoever they report the code to. Icons are
 * solid single paths with cut-outs, like the tracking page's status chips.
 */
const FAILURES = {
  'TV-REFUSED': {
    label: 'Login is busy',
    tone: 'transit',
    message: 'The login service can\u2019t take your request right now.',
    detail: 'The server is up but the request failed. Most likely HTTP 429 (too many requests).',
    // Clock
    icon: 'M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zM10.9 6h2.2v5.5l3.6 2.2-1.1 1.9-4.7-2.9z',
  },
  'TV-UNREACHABLE': {
    label: 'Can\u2019t connect',
    tone: 'error',
    message: 'We can\u2019t reach the login service. An ad blocker, firewall or network problem may be stopping it.',
    detail: 'No response from the server.',
    // Warning triangle
    icon: 'M10.3 3.2 1.4 18.6a2 2 0 0 0 1.7 3h17.8a2 2 0 0 0 1.7-3L13.7 3.2a2 2 0 0 0-3.4 0zM10.9 8.5h2.2v6h-2.2zM10.9 16.3h2.2v2.2h-2.2z',
  },
  'TV-TIMEOUT': {
    label: 'Taking longer than usual',
    tone: 'depot',
    message: 'The login service is slow to respond.',
    detail: `No login form after ${LOAD_TIMEOUT_MS / 1000} seconds.`,
    // Hourglass
    icon: 'M5 2h14v2.5h-1.5V7c0 2-1.6 3.6-3.4 5 1.8 1.4 3.4 3 3.4 5v2.5H19V22H5v-2.5h1.5V17c0-2 1.6-3.6 3.4-5-1.8-1.4-3.4-3-3.4-5V4.5H5z',
  },
  'TV-OFFLINE': {
    label: 'You\u2019re offline',
    tone: 'unknown',
    message: 'Check your internet connection.',
    detail: 'The browser reports no internet connection.',
    // Bar in a circle
    icon: 'M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zM6.5 10.8h11v2.4h-11z',
  },
} as const;
type FailureCode = keyof typeof FAILURES;
type Step = 'Loading the form' | 'Logging in';
type Failure = { code: FailureCode; step: Step; time: string };

/**
 * Names the failure. `src` is the script that failed, or null for a timeout.
 * The no-cors request can't read the reply, but it resolves on any HTTP
 * status and rejects only when nothing came back.
 */
async function diagnose(step: Step, src: string | null): Promise<Failure> {
  const time = new Date().toLocaleTimeString('en-AU');
  const url = new URL(src ?? WIDGET_SRC);
  let code: FailureCode;
  if (!navigator.onLine) code = 'TV-OFFLINE';
  else if (!src) code = 'TV-TIMEOUT';
  else {
    code = await fetch(`${url.origin}/favicon.ico`, {
      mode: 'no-cors',
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    }).then(() => 'TV-REFUSED' as const, () => 'TV-UNREACHABLE' as const);
  }
  // Never log the query string: a login request carries the credentials in it.
  console.warn(`[customer-login] ${code}. ${step}, ${time}. ${FAILURES[code].detail} ${src ? `Failed request: ${url.origin}${url.pathname}` : ''}`);
  return { code, step, time };
}

/** The failure for the visitor, with the technical part folded away under its code. */
function FailureNotice({ failure, next, children }: { failure: Failure; next: ReactNode; children?: ReactNode }) {
  const { label, tone, message, detail, icon } = FAILURES[failure.code];
  return (
    <div className="tv-login-notice">
      <p className={`status-chip tone-${tone}`}>
        <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={icon} /></svg>
        {label}
      </p>
      <p>{message} {next}</p>
      {children}
      <details>
        <summary>Error code {failure.code}</summary>
        <dl>
          <dt>Step</dt><dd>{failure.step}</dd>
          <dt>Time</dt><dd>{failure.time}</dd>
          <dt>Cause</dt><dd>{detail}</dd>
        </dl>
      </details>
    </div>
  );
}

const phoneLink = <a href="tel:0731797072">07&nbsp;3179&nbsp;7072</a>;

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
  const [failure, setFailure] = useState<Failure | null>(null);
  /** A failed login, shown under the form so its fields stay put. */
  const [loginFailure, setLoginFailure] = useState<Failure | null>(null);
  /** Bumped by "Try again" to start a fresh round of attempts. */
  const [round, setRound] = useState(0);

  // Input labels and the "Forgot Password?" link, for the life of the page.
  useEffect(() => {
    const widget = widgetRef.current;
    if (!widget) return;
    const observer = new MutationObserver(() => {
      enhance(widget);
      // Another login is under way, so the last one's failure is out of date.
      if (widget.classList.contains('transvirtual-loading')) setLoginFailure(null);
    });
    observer.observe(widget, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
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
    let unmounted = false;
    const hasForm = () => Boolean(widget.querySelector('input'));

    const attempt = () => {
      retryTimer = 0;
      removeWidgetAssets(script);
      script = document.createElement('script');
      script.src = WIDGET_SRC;
      script.async = true;
      document.body.appendChild(script);
      timeout = window.setTimeout(() => formFailed(null), LOAD_TIMEOUT_MS);
    };

    function formFailed(src: string | null) {
      // A retry is already queued, or the form made it after all.
      if (retryTimer || hasForm()) return;
      window.clearTimeout(timeout);
      const willRetry = retries < RETRY_DELAYS_MS.length;
      if (willRetry) retryTimer = window.setTimeout(attempt, RETRY_DELAYS_MS[retries++]);
      diagnose('Loading the form', src).then((result) => {
        if (unmounted) return;
        setFailure(result);
        setPhase(willRetry ? 'retrying' : 'failed');
      });
    }

    async function loginFailed(src: string) {
      const result = await diagnose('Logging in', src);
      if (unmounted) return;
      // The widget hides its inputs behind a spinner while it logs in and
      // only clears it on a reply, so clear it here and say why.
      widget!.classList.remove('transvirtual-loading');
      // An earlier "wrong password" no longer describes what happened.
      const message = widget!.querySelector('.transvirtual-error');
      if (message) message.textContent = '';
      setLoginFailure(result);
    }

    // Script load errors don't bubble, so listen in the capture phase.
    const onError = (e: Event) => {
      const src = e.target instanceof HTMLScriptElement ? e.target.src : '';
      if (LOGIN.test(src)) loginFailed(src);
      else if (FORM_LOAD.test(src)) formFailed(src);
    };
    window.addEventListener('error', onError, true);
    attempt();

    return () => {
      unmounted = true;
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
        {phase === 'loading' && <p className="tv-login-wait"><span className="btn-spinner" aria-hidden="true" />Loading the secure login…</p>}
        {phase === 'retrying' && failure && (
          <FailureNotice failure={failure} next="We&rsquo;ll keep trying for you.">
            <p className="tv-login-wait"><span className="btn-spinner" aria-hidden="true" />Trying again…</p>
          </FailureNotice>
        )}
        {phase === 'failed' && failure && (
          <FailureNotice failure={failure} next={<>Try again in a moment, or call us on {phoneLink}.</>}>
            <button type="button" className="btn btn-accent" onClick={() => { setPhase('loading'); setRound((n) => n + 1); }}>
              Try again
            </button>
          </FailureNotice>
        )}
      </div>
      <noscript>
        <style>{'.tv-login-status[role=status]{display:none}'}</style>
        <p className="tv-login-status">The customer login needs JavaScript. Turn it on and reload the page, or call us on {phoneLink}.</p>
      </noscript>
      <div id="transvirtual-loginwidget" {...widgetAttrs} ref={widgetRef} />
      <div className="tv-login-failure" role="status">
        {loginFailure && <FailureNotice failure={loginFailure} next={<>You haven&rsquo;t been logged in. Wait a few seconds and press Login again, or call us on {phoneLink}.</>} />}
      </div>
    </div>
  );
}
