import { PHONE } from '@/lib/consignmentStatus';

/** A tracking message with the phone number in it, if any, made tappable. */
export function PhoneText({ children }: { children: string }) {
  const [before, after] = children.split(PHONE);
  if (after === undefined) return children;
  return <>{before}<a className="track-tel" href="tel:0731797072">{PHONE}</a>{after}</>;
}
