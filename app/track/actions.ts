'use server';

import { describeStatus, ERR_UNAVAILABLE, formatStatusTime, needsPickupCheck, PHONE, type StatusStage, type StatusTone } from '@/lib/consignmentStatus';
import { field, isBot } from '@/lib/formState';
import { getConsignmentStatus, isAwaitingPickup } from '@/lib/transvirtual';

export interface TrackState {
  error: string;
  /** What the visitor typed, so the field survives React's form reset. */
  number?: string;
  result?: { number: string; stage: StatusStage | null; tone: StatusTone; label: string; detail: string; updated: string | null };
}

const ERR_NUMBER = `Please enter your consignment number, or call us on ${PHONE} if you don't have it.`;
const ERR_NOT_FOUND = `We couldn't find a job with that consignment number. Check it and try again, or call us on ${PHONE}.`;

/* Anyone can look up any number, and numbers run in sequence. So this returns
 * only the status and its time, never who or where the freight is for. */
export async function trackConsignment(_prev: TrackState, data: FormData): Promise<TrackState> {
  const number = field(data, 'number').slice(0, 100);

  if (isBot(data)) return { error: ERR_NOT_FOUND, number };
  if (!number) return { error: ERR_NUMBER, number };

  try {
    const current = await getConsignmentStatus(number);
    if (!current) return { error: ERR_NOT_FOUND, number };

    const awaitingPickup = needsPickupCheck(current.status) && (await isAwaitingPickup(number));
    const { stage, tone, label, detail, known } = describeStatus(current.status, awaitingPickup);
    if (!known) console.warn(`track: no wording for TransVirtual status "${current.status}"`);

    return { error: '', number, result: { number, stage, tone, label, detail, updated: formatStatusTime(current.updatedUtc) } };
  } catch (err) {
    console.error('track lookup failed', err);
    return { error: ERR_UNAVAILABLE, number };
  }
}
