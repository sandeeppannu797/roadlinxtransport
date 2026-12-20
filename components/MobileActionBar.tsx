import Link from 'next/link';

/*
 * Phone-only bar fixed to the bottom of the screen: call or get a quote,
 * always in thumb reach. Hidden above 760px by .action-bar in roadlinx.css.
 * /quote is already linked from every page, so the SEO link set is unchanged.
 */
export function MobileActionBar() {
  return (
    <nav className="action-bar" aria-label="Call or get a quote">
      <a className="btn btn-ghost" href="tel:0731797072">Call 07 3179 7072</a>
      <Link className="btn btn-accent" href="/quote">Get a quote</Link>
    </nav>
  );
}
