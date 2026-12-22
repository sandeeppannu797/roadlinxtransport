import Link from 'next/link';
import { staticPages } from '@/content/pages';
import { pageMetadata } from '@/lib/meta';
import { TransVirtualLogin } from '@/components/TransVirtualLogin';

/*
 * Login for account customers, through TransVirtual's widget. Noindexed and
 * left out of the sitemap; head values live in content/pages.ts.
 */
const page = staticPages['customer-login'];

export const metadata = pageMetadata(page.head);

export default function CustomerLogin() {
  return (
    <main id="main">
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span className="sep">/</span><span>Customer login</span></nav>
          <span className="overline">Account customers</span>
          <h1>Customer login</h1>
          <p className="ph-lead">Existing account customers can log in to book consignments, track freight, and view PODs and invoices.</p>
        </div>
      </section>

      <section className="section">
        <div className="container layout-aside">
          <div className="card form-card tv-login-card">
            <h2>Log in to your account</h2>
            <TransVirtualLogin />
            <p className="tv-login-track">Just checking on a delivery? <Link href="/track">Track it without logging in</Link>.</p>
          </div>

          <aside>
            <div className="aside-card">
              <span className="overline">New customers</span>
              <h3>Need an account?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-small)', marginBottom: 'var(--space-4)' }}>Call or email us and we&apos;ll set you up.</p>
              <div className="contact-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/></svg><a href="tel:0731797072">07 3179 7072</a></div>
              <div className="contact-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><a href="mailto:admin@roadlinxtransport.com.au" style={{ wordBreak: 'break-all' }}>admin@roadlinxtransport.com.au</a></div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
