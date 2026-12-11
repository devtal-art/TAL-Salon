// ─────────────────────────────────────────────────────────────────────────────
// Sends booking-form enquiries to the Google Sheet (via Google Apps Script).
//
// The script is in apps-script/Code.gs; setup steps are in the README
// ("Booking form → Google Sheet"). Its web app URL goes in the
// VITE_BOOKING_ENDPOINT environment variable (.env.local on your PC,
// Settings → Environment Variables on Vercel).
// ─────────────────────────────────────────────────────────────────────────────

const ENDPOINT = import.meta.env.VITE_BOOKING_ENDPOINT;
const TIMEOUT_MS = 20000; // Apps Script can take a few seconds on its first request

const GENERIC_ERROR = 'Sorry, something went wrong while sending your enquiry. Please try again.';

/** An error whose message is safe to show to the client. */
export class EnquiryError extends Error {}

/**
 * @param {{
 *   clientType: string,                // 'Women' or 'Men'
 *   services: {                       // one or more
 *     serviceId: string,
 *     answers: Record<string, string>, // question id → chosen answer
 *   }[],
 *   contact: { name: string, phone: string, email: string, notes: string },
 * }} enquiry
 * Throws an EnquiryError if the enquiry was not saved.
 */
export async function submitEnquiry(enquiry) {
  if (!ENDPOINT) {
    if (import.meta.env.DEV) {
      // Local development without the variable: nothing is sent, the form still finishes.
      console.warn('[TAL Salon] VITE_BOOKING_ENDPOINT is not set – this enquiry was NOT saved:', enquiry);
      await new Promise((resolve) => setTimeout(resolve, 600));
      return;
    }
    throw new EnquiryError(GENERIC_ERROR);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let result;
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      // text/plain keeps this a "simple" request: Google Apps Script cannot
      // answer the extra CORS check that application/json would trigger.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(enquiry),
      signal: controller.signal,
    });
    result = await response.json();
  } catch {
    throw new EnquiryError(
      'We could not reach our booking system. Please check your internet connection and try again.',
    );
  } finally {
    clearTimeout(timer);
  }

  if (!result?.ok) throw new EnquiryError(result?.error || GENERIC_ERROR);
}
