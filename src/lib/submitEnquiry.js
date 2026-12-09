// ─────────────────────────────────────────────────────────────────────────────
// Where booking-form enquiries are sent.
//
// ⚠️  NOT CONNECTED YET: enquiries are currently NOT saved or sent anywhere.
// The client still sees the thank-you message. Replace the body of
// `submitEnquiry` with your chosen destination (email service, WhatsApp,
// Google Sheets, your own API…). It must throw an Error if sending fails –
// the form then shows an error and lets the client try again.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   service: string,
 *   answers: { question: string, answer: string }[],
 *   contact: { name: string, phone: string, email: string, notes: string },
 *   submittedAt: string,
 * }} enquiry
 */
export async function submitEnquiry(enquiry) {
  console.warn('[TAL Salon] Form destination not connected – this enquiry was NOT sent:\n' + formatEnquiry(enquiry));
  await new Promise((resolve) => setTimeout(resolve, 600));
}

/** Plain-text version of an enquiry – ready for an email body or WhatsApp message. */
export function formatEnquiry({ service, answers, contact, submittedAt }) {
  return [
    `New enquiry – ${service}`,
    '',
    ...answers.map((a) => `${a.question}\n→ ${a.answer}`),
    '',
    `Name: ${contact.name}`,
    `Phone: ${contact.phone}`,
    contact.email ? `Email: ${contact.email}` : null,
    contact.notes ? `Notes: ${contact.notes}` : null,
    '',
    `Sent: ${new Date(submittedAt).toLocaleString()}`,
  ]
    .filter((line) => line !== null) // drop optional fields that were left empty
    .join('\n');
}
