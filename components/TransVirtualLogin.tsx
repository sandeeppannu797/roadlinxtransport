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
 */
import { useEffect, useRef, useState } from 'react';

const WIDGET_SRC = 'https://portal.transvirtual.com.au/Resource/WidgetScript/login';
/** Road Linx's TransVirtual account, as issued in the widget code. */
const ACCOUNT = '1-493385';
/** rel isn't a div attribute in React's types, but the script reads it from there. */
const widgetAttrs = { rel: ACCOUNT } as React.HTMLAttributes<HTMLDivElement>;
/** How long to wait for the form before offering the phone number instead. */
const LOAD_TIMEOUT_MS = 15000;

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

export function TransVirtualLogin() {
  const widgetRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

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

    const script = document.createElement('script');
    script.src = WIDGET_SRC;
    script.async = true;
    document.body.appendChild(script);

    const timer = window.setTimeout(() => {
      if (!widget.querySelector('input')) setFailed(true);
    }, LOAD_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      widget.removeEventListener('click', onClick);
      script.remove();
      // The widget adds its stylesheet to <head>. It has global rules (any
      // input[type=password], .fa, #map), so take it away with the page.
      document.querySelectorAll('link[href*="/Resource/WidgetStyle/Style"]').forEach((link) => link.remove());
    };
  }, []);

  return (
    <div className="tv-login">
      {/* Hidden by CSS once the widget's inputs appear. */}
      <p className="tv-login-status" role="status">
        {failed
          ? <>The login form hasn&apos;t loaded. Check your connection or any content blocker and reload the page, or call us on <a href="tel:0731797072">07&nbsp;3179&nbsp;7072</a>.</>
          : 'Loading the secure login…'}
      </p>
      <noscript>
        <style>{'.tv-login-status[role=status]{display:none}'}</style>
        <p className="tv-login-status">The customer login needs JavaScript. Turn it on and reload the page, or call us on <a href="tel:0731797072">07&nbsp;3179&nbsp;7072</a>.</p>
      </noscript>
      <div id="transvirtual-loginwidget" {...widgetAttrs} ref={widgetRef} />
    </div>
  );
}
