import type { StatusStage } from '@/lib/consignmentStatus';

const STOPS: { stage: StatusStage; label: string }[] = [
  { stage: 'booked', label: 'Booked' },
  { stage: 'transit', label: 'In transit' },
  { stage: 'delivery', label: 'Out for delivery' },
  { stage: 'done', label: 'Delivered' },
];

interface TrackStopsProps {
  stage: StatusStage;
  /** The status wording, shown at the current stop in place of the stop's own name. */
  label: string;
}

/** How far the job has got, as four lengths of road. */
export function TrackStops({ stage, label }: TrackStopsProps) {
  // A depot is part of being in transit, so it shares that stop.
  const at = STOPS.findIndex((s) => s.stage === (stage === 'depot' ? 'transit' : stage));

  return (
    <ol className="track-stops" aria-label="Delivery stages">
      {STOPS.map((s, i) => (
        <li key={s.stage} className={i === at ? 'is-current' : i < at ? 'is-passed' : 'is-ahead'} aria-current={i === at ? 'step' : undefined}>
          {i === at ? label : s.label}
        </li>
      ))}
    </ol>
  );
}
