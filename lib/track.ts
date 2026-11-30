const KEY = 'ic7m_booking_tracked';

type W = Window & { dataLayer?: unknown[] };

/**
 * Tells Google Tag Manager that a booking was confirmed: pushes `{ event: 'booking_confirmed' }`
 * to the dataLayer once per visitor session, from whichever signal comes first (the booking
 * widget's confirmation message on the landing page, or the /thank-you page).
 * The GTM container decides which tags fire on it (Meta Schedule, GA4 lead, …).
 */
export function trackBookingOnce(source: string): void {
  try {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, source);
  } catch {}
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: 'booking_confirmed', booking_source: source });
}

/** True when a postMessage from the booking widget reports a confirmed appointment. */
export function isBookingConfirmedMessage(e: MessageEvent): boolean {
  if (!/clientx\.ai|leadconnectorhq\.com|msgsndr\.com/.test(e.origin)) return false;
  let raw: string;
  try {
    raw = typeof e.data === 'string' ? e.data : JSON.stringify(e.data);
  } catch {
    return false;
  }
  return /(booking|appointment|calendar)/i.test(raw) && /(success|complete|booked|confirm|scheduled)/i.test(raw);
}
