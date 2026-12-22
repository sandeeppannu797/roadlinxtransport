import 'server-only';

/*
 * Read-only client for the TransVirtual API, used by /track.
 * Docs: https://portal.transvirtual.com/Portal/Api/ConsignmentStatus
 *
 * Behaviour the docs leave out:
 * - The account is limited to 10 requests a minute across all endpoints.
 *   Over that, the API answers 509.
 * - An unknown number is code 1301 from ConsignmentQuery, but a 200 with
 *   empty Data from ConsignmentStatus.
 * - Consignment numbers are text: "00123" and "123" are different jobs.
 *
 * ConsignmentQuery returns names, addresses and phone numbers. Only the
 * fields picked out below may leave this file, and nothing here logs a
 * consignment number or a response.
 */
const API_BASE = process.env.TRANSVIRTUAL_API_BASE || 'https://api.transvirtual.com.au';
const TIMEOUT_MS = 8000;
const NOT_FOUND = 1301;

interface ApiResponse {
  StatusCode?: number;
  StatusText?: string;
  Data?: Record<string, unknown> | null;
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}, cannot look up consignments`);
  return value;
}

async function post(endpoint: string, body: Record<string, string>): Promise<ApiResponse> {
  const res = await fetch(`${API_BASE}/Api/${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `${requireEnv('TRANSVIRTUAL_NUMBER')}|${requireEnv('TRANSVIRTUAL_AUTH_TOKEN')}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`TransVirtual ${endpoint} returned HTTP ${res.status}`);
  const json = (await res.json()) as ApiResponse;
  if (json.StatusCode !== 200 && json.StatusCode !== NOT_FOUND) {
    throw new Error(`TransVirtual ${endpoint} returned code ${json.StatusCode}`);
  }
  return json;
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const sameNumber = (a: string, b: string) => a.toUpperCase() === b.toUpperCase();

/*
 * Repeat lookups within a minute reuse the last answer, to save the request
 * allowance.
 */
const CACHE_MS = 60_000;
const CACHE_MAX = 200;

function cached<T>(load: (number: string) => Promise<T>): (number: string) => Promise<T> {
  const entries = new Map<string, { expires: number; value: Promise<T> }>();
  return (number) => {
    const key = number.toUpperCase();
    const hit = entries.get(key);
    if (hit && hit.expires > Date.now()) return hit.value;

    const value = load(number);
    entries.delete(key);
    entries.set(key, { expires: Date.now() + CACHE_MS, value });
    if (entries.size > CACHE_MAX) entries.delete(entries.keys().next().value!);
    // A failed request is not an answer: let the next lookup try again.
    value.catch(() => { if (entries.get(key)?.value === value) entries.delete(key); });
    return value;
  };
}

/** True while the freight still has to be collected from the sender. */
export const isAwaitingPickup = cached(async (number): Promise<boolean> => {
  const { StatusCode, Data } = await post('ConsignmentQuery', { ConsignmentNumber: number });
  if (StatusCode === NOT_FOUND || !Data || !sameNumber(text(Data.Number), number)) return false;
  return text(Data.PickupRequest).toLowerCase() === 'y';
});

export interface ConsignmentStatus {
  /** TransVirtual's own status name, e.g. "OnDelivery". */
  status: string;
  /** "yyyy-MM-dd HH:mm" in UTC. Empty when TransVirtual has no time for it. */
  updatedUtc: string;
}

/** Status of the consignment with exactly this number, or null if there isn't one. */
export const getConsignmentStatus = cached(async (number): Promise<ConsignmentStatus | null> => {
  const { StatusCode, Data } = await post('ConsignmentStatus', { Number: number });
  if (StatusCode === NOT_FOUND || !Data || !sameNumber(text(Data.ConsignmentNumber), number)) return null;
  return { status: text(Data.Status), updatedUtc: text(Data.StatusDateTime) };
});
