'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef } from 'react';
import { trackConsignment, type TrackState } from './actions';
import { PhoneText } from './PhoneText';
import { StatusChip } from './StatusChip';
import { TrackStops } from './TrackStops';
import { Truck } from './Truck';
import { ERR_UNAVAILABLE } from '@/lib/consignmentStatus';
import { HONEYPOT_FIELD } from '@/lib/formState';
import { FormError, SubmitButton } from '@/components/FormFeedback';

const EMPTY: TrackState = { error: '' };

/* The firewall answers 429 before the action runs, and a phone can lose its
 * signal. Uncaught, either would replace the whole page with an error. */
async function track(prev: TrackState, data: FormData): Promise<TrackState> {
  try {
    return await trackConsignment(prev, data);
  } catch {
    return { error: ERR_UNAVAILABLE, number: String(data.get('number') ?? '') };
  }
}

/* The first screen. The heading and form never move: the answer appears in
 * space kept for it beside them (below them on a phone), and an error takes
 * the place of the hint. */
export function TrackHero() {
  const [state, formAction] = useActionState(track, EMPTY);
  const { result } = state;
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Moving focus to the result has screen readers announce it. On a phone the
  // panel can start below the screen, so scroll just far enough to show it.
  useEffect(() => {
    if (!state.result) return;
    headingRef.current?.focus({ preventScroll: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panelRef.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }, [state]);

  const resultKey = result ? `${result.number} ${result.label}` : 'start';

  return (
    <section className="page-hero track-hero">
      <div className="track-top">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span className="sep">/</span><span>Track freight</span></nav>

        <div className="track-search">
          <h1>Track your freight</h1>
          <p className="ph-lead">Enter your consignment number to see where your job is up to.</p>
          <form className="track-form" action={formAction}>
            <div className="field">
              <label htmlFor="track-number">Consignment number</label>
              {/* Text, not a number field: leading zeros count. */}
              <input id="track-number" name="number" type="text" required maxLength={100} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby="track-hint" defaultValue={state.number ?? ''} />
            </div>
            {/* Honeypot: hidden from people, filled in by spam bots (see isBot). */}
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="track-website">Website</label>
              <input id="track-website" name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <SubmitButton pendingLabel="Checking…">Track freight</SubmitButton>
            <div className="track-hint" id="track-hint">
              {state.error ? <FormError><PhoneText>{state.error}</PhoneText></FormError> : 'Exactly as written, including any zeros at the start.'}
            </div>
          </form>
        </div>

        {result && (
          <div key={resultKey} ref={panelRef} className={`track-result tone-${result.tone}`}>
            <h2 ref={headingRef} tabIndex={-1}><StatusChip tone={result.tone}>{result.label}</StatusChip></h2>
            <p><PhoneText>{result.detail}</PhoneText></p>
            {result.stage && <TrackStops stage={result.stage} label={result.label} />}
            <dl>
              <div><dt>Consignment</dt><dd>{result.number}</dd></div>
              <div><dt>Last updated (Brisbane time)</dt><dd className="track-time">{result.updated ?? 'No update time yet'}</dd></div>
            </dl>
          </div>
        )}

        <div className="track-truck">
          <Truck key={resultKey} stage={result?.stage} />
        </div>
      </div>
    </section>
  );
}
