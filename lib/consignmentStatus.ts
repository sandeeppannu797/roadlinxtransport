/* TransVirtual status names in the words /track shows customers. */

/** Every message that asks people to call uses this, so PhoneText can link it. */
export const PHONE = '07\u00a03179\u00a07072';

/** Shown when a lookup can't be made, on the server or on the way to it. */
export const ERR_UNAVAILABLE = `Tracking isn't available right now. Please try again in a minute, or call us on ${PHONE}.`;

/** Picks the stop and what the truck shows on /track. */
export type StatusStage = 'booked' | 'transit' | 'depot' | 'delivery' | 'done';

/** Picks the status colour (.tone-* in roadlinx.css). */
export type StatusTone = StatusStage | 'closed' | 'unknown';

export interface StatusWording {
  /** Null when the status can't be placed at a stop. */
  stage: StatusStage | null;
  tone: StatusTone;
  label: string;
  detail: string;
}

const AWAITING_PICKUP: StatusWording = {
  stage: 'booked',
  tone: 'booked',
  label: 'Awaiting pickup',
  detail: 'Booked in, not collected yet.',
};

/** Shown for any status not listed below. */
const UNKNOWN: StatusWording = {
  stage: null,
  tone: 'unknown',
  label: 'In progress',
  detail: `We have this job. Call us on ${PHONE} for the latest on where it is.`,
};

/** Keys are lower case, letters only, so "In Transit" and "InTransit" both match. */
const WORDING: Record<string, StatusWording> = {
  created: { stage: 'booked', tone: 'booked', label: 'Booked', detail: 'The job is in our system.' },
  pickupreceived: AWAITING_PICKUP,
  driverpickupacknowledge: AWAITING_PICKUP,
  intransit: { stage: 'transit', tone: 'transit', label: 'In transit', detail: 'Collected and on its way.' },
  indepot: { stage: 'depot', tone: 'depot', label: 'At a depot', detail: 'Collected, and waiting for the next leg.' },
  ondelivery: { stage: 'delivery', tone: 'delivery', label: 'Out for delivery', detail: 'On a vehicle, heading for the delivery address.' },
  delivered: { stage: 'done', tone: 'done', label: 'Delivered', detail: `Dropped off. For the POD, log in or call us on ${PHONE}.` },
  completed: { stage: 'done', tone: 'closed', label: 'Completed', detail: 'The job is finished and closed off in our system.' },
};

/** The statuses explained on the page, in the order a job goes through them. */
export const STATUS_GUIDE = [AWAITING_PICKUP, WORDING.intransit, WORDING.indepot, WORDING.ondelivery, WORDING.delivered, WORDING.completed];

const keyOf = (status: string) => status.toLowerCase().replace(/[^a-z]/g, '');

/**
 * TransVirtual's API reports "OnDelivery" for a job whose driver has only
 * accepted the pickup (the portal shows DriverPickupAcknowledge). The
 * consignment's pickup flag tells the two apart, so it is needed for this
 * status only.
 */
export const needsPickupCheck = (status: string) => keyOf(status) === 'ondelivery';

export function describeStatus(status: string, awaitingPickup: boolean): StatusWording & { known: boolean } {
  const key = keyOf(status);
  if (needsPickupCheck(status) && awaitingPickup) return { ...AWAITING_PICKUP, known: true };
  const wording = Object.hasOwn(WORDING, key) ? WORDING[key] : undefined;
  return wording ? { ...wording, known: true } : { ...UNKNOWN, known: false };
}

const brisbaneTime = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Brisbane',
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  hour: 'numeric', minute: '2-digit', hour12: true,
});

/** "2026-01-05 03:20" (UTC) as Brisbane time, or null if it isn't a time. */
export function formatStatusTime(utc: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/.exec(utc);
  if (!match) return null;
  const date = new Date(`${match[1]}T${match[2]}:00Z`);
  return Number.isNaN(date.getTime()) ? null : brisbaneTime.format(date);
}
