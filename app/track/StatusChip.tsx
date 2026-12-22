import type { StatusTone } from '@/lib/consignmentStatus';

/* Solid, one path each. Details are cut out of the shape (evenodd), so the
 * chip's colour shows through them. */
const icons: Record<StatusTone, string> = {
  // Clipboard
  booked: 'M8 3H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2zM9.5 3.5h5v2h-5zM7.5 10h9v2h-9zM7.5 14.5h6v2h-6z',
  // Truck
  transit: 'M3 4a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1.1a3.5 3.5 0 0 1 6.8 0H14V6a2 2 0 0 0-2-2zM15.5 8v8.2a3.5 3.5 0 0 1 5.4.8H22a1 1 0 0 0 1-1v-3.5a2 2 0 0 0-.4-1.2l-2.7-3.5a2 2 0 0 0-1.6-.8zM17.5 10h.8l2.1 2.8h-2.9zM6.5 15.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM18 15.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z',
  // Warehouse with a roller door
  depot: 'M11.3 2.4 2.3 6.1A2 2 0 0 0 1 8v13a1 1 0 0 0 1 1h3v-9.5A1.5 1.5 0 0 1 6.5 11h11a1.5 1.5 0 0 1 1.5 1.5V22h3a1 1 0 0 0 1-1V8a2 2 0 0 0-1.3-1.9l-9-3.7a2 2 0 0 0-1.4 0zM7 13h10v2.2H7zM7 16.4h10v2.2H7zM7 19.8h10V22H7z',
  // Map pin
  delivery: 'M12 1.5A8.5 8.5 0 0 0 3.5 10c0 6.2 7.4 11.9 8.1 12.4a.7.7 0 0 0 .8 0c.7-.5 8.1-6.2 8.1-12.4A8.5 8.5 0 0 0 12 1.5zM12 6.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4z',
  // Parcel, ticked
  done: 'M3 3h18a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM3 9.5h18V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM10.9 18.6 7.2 14.9l1.5-1.5 2.2 2.2 4.4-4.4 1.5 1.5z',
  // Tick in a circle
  closed: 'M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zM10.6 16.8 6.1 12.3l1.7-1.7 2.8 2.8 5.7-5.7 1.7 1.7z',
  // Phone: the wording asks them to call
  unknown: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
};

/** A status on its own colour, with its icon. */
export function StatusChip({ tone, children }: { tone: StatusTone; children: string }) {
  return (
    <span className={`status-chip tone-${tone}`}>
      <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={icons[tone]} /></svg>
      {children}
    </span>
  );
}
