import Link from 'next/link';
import { staticPages } from '@/content/pages';
import { STATUS_GUIDE } from '@/lib/consignmentStatus';
import { pageMetadata } from '@/lib/meta';
import { JsonLd } from '@/components/JsonLd';
import { PhoneText } from './PhoneText';
import { StatusChip } from './StatusChip';
import { TrackHero } from './TrackHero';

/* Public consignment tracking. Head values live with the other pages in content/pages.ts. */
const page = staticPages.track;

export const metadata = pageMetadata(page.head);

export default function TrackPage() {
  return (
    <>
      <JsonLd blocks={page.head.jsonLd} />
      <main id="main">
        <TrackHero />

        <section className="section track-guide">
          <div className="container track-split">
            <h2>What your tracking status means</h2>
            <dl className="status-guide">
              {STATUS_GUIDE.map((s) => (
                <div key={s.label}>
                  <dt><StatusChip tone={s.tone}>{s.label}</StatusChip></dt>
                  <dd><PhoneText>{s.detail}</PhoneText></dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section-tight track-more">
          <div className="container track-split">
            <h2>Need a POD or an invoice?</h2>
            <div className="track-help">
              <p>Account customers can log in to see their consignments, PODs and invoices. For anything else about a job, call us.</p>
              <div className="track-help-actions">
                <Link className="btn btn-accent" href="/customer-login">Customer login</Link>
                <a className="btn btn-ghost" href="tel:0731797072">Call 07 3179 7072</a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
