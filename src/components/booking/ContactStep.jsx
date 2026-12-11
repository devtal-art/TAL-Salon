import { useState } from 'react';
import { HiOutlinePencil } from 'react-icons/hi';

const PHONE_DIGITS = /^\+?\d{7,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateContact({ name, phone, email }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!PHONE_DIGITS.test(phone.replace(/[\s\-().]/g, ''))) errors.phone = 'Please enter a valid phone number.';
  if (email.trim() && !EMAIL.test(email.trim())) errors.email = 'Please enter a valid email address (or leave it empty).';
  return errors;
}

function Field({ id, label, optional, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-body-sm font-medium text-ink">
        {label} {optional && <span className="font-normal text-mocha">(optional)</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-body-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (hasError) =>
  `w-full scroll-mt-12 rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-mocha/80 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 ${
    hasError ? 'border-red-700' : 'border-mocha/60'
  }`;

/**
 * Final step: shows a summary of the answers (each editable, grouped by service)
 * and collects the client's contact details.
 */
export default function ContactStep({ serviceName, serviceNames, summary, contact, onChange, onEdit, onEditServices, onSubmit, status, errorMessage, headingRef }) {
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);

  const update = (field) => (e) => {
    const next = { ...contact, [field]: e.target.value };
    onChange(next);
    if (attempted) setErrors(validateContact(next));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAttempted(true);
    const found = validateContact(contact);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      // Bring the field to the middle of the screen (so its label is never
      // hidden under the sticky header on any device), then focus it.
      const field = document.getElementById(`contact-${firstInvalid}`);
      field?.scrollIntoView({ block: 'center' });
      field?.focus({ preventScroll: true });
      return;
    }
    onSubmit();
  };

  const sending = status === 'sending';

  const groups = summary.map(({ title, items }) => (
      <div key={title} className="mt-2">
        {summary.length > 1 && <h3 className="text-body-sm font-medium text-ink">{title}</h3>}
        <dl className="mt-1 divide-y divide-rose/60 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] lg:gap-x-4 lg:divide-y-0">
          {items.map((item) => (
            <div key={item.stepId} className="flex items-center justify-between gap-2 py-2 sm:gap-4 sm:py-2.5 lg:py-1">
              <div className="min-w-0 flex-1">
                <dt className="text-caption text-mocha lg:truncate" title={item.question}>{item.question}</dt>
                <dd className="text-body-sm font-medium text-ink">{item.answer}</dd>
              </div>
              <button
                type="button"
                onClick={() => onEdit(item.stepId)}
                className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1 rounded-full text-caption text-mocha hover:bg-rose/40 hover:text-ink sm:px-3"
                aria-label={`Change answer: ${item.question}`}
              >
                <HiOutlinePencil className="text-base sm:text-sm" aria-hidden="true" />
                <span className="hidden sm:inline lg:hidden">Change</span>
              </button>
            </div>
          ))}
        </dl>
      </div>
    ));

  return (
    <form onSubmit={handleSubmit} noValidate className="animate-fade-up">
      <h2 ref={headingRef} tabIndex={-1} className="text-question text-ink outline-none">
        Almost done! How can we reach you?
      </h2>
      <p className="mt-2 text-body text-mocha">Our team will contact you to confirm your appointment.</p>

      <div className="mt-5 rounded-2xl border border-gold/40 bg-cream/70 px-4 py-3 sm:p-5 lg:mt-4 lg:py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-eyebrow uppercase text-mocha">
            Your selection · <span className="sm:whitespace-nowrap">{serviceName}</span>
          </p>
          <button
            type="button"
            onClick={onEditServices}
            className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-gold/60 bg-white px-3 text-caption text-mocha hover:border-ink hover:text-ink"
          >
            Change services
          </button>
        </div>
        {summary.length > 1 ? (
          // Several services: closed at first, so the contact fields are not pushed far down.
          <>
            <p className="mt-1 text-body-sm font-medium text-ink">{serviceNames.join(' · ')}</p>
            <details className="mt-1">
              <summary className="cursor-pointer py-2 text-body-sm text-mocha hover:text-ink">Review or change your answers</summary>
              {groups}
            </details>
          </>
        ) : (
          groups
        )}
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:mt-4 lg:gap-4">
        <Field id="contact-name" label="Full name" error={errors.name}>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={contact.name}
            onChange={update('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={inputClass(errors.name)}
          />
        </Field>
        <Field id="contact-phone" label="Phone / WhatsApp number" error={errors.phone}>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            maxLength={25}
            inputMode="tel"
            value={contact.phone}
            onChange={update('phone')}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
            className={inputClass(errors.phone)}
          />
        </Field>
        <div className="md:col-span-2 lg:col-span-1">
          <Field id="contact-email" label="Email" optional error={errors.email}>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              maxLength={150}
              value={contact.email}
              onChange={update('email')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              className={inputClass(errors.email)}
            />
          </Field>
        </div>
        <div className="md:col-span-2 lg:col-span-1">
          <Field id="contact-notes" label="Anything else we should know?" optional>
            <textarea
              id="contact-notes"
              rows={2}
              maxLength={1000}
              value={contact.notes}
              onChange={update('notes')}
              placeholder="e.g. preferred time, special requests, allergies"
              className={inputClass(false)}
            />
          </Field>
        </div>
        {/* Spam trap: hidden from people, bots tend to fill it in. */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={contact.company}
          onChange={update('company')}
          className="hidden"
          aria-hidden="true"
        />
      </div>

      {status === 'error' && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-body-sm text-red-800">
          {errorMessage || 'Sorry, something went wrong while sending your enquiry. Please try again.'}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="mt-8 lg:mt-5 inline-flex w-full items-center justify-center rounded-full bg-ink px-8 py-4 text-label text-cream transition-colors hover:bg-mocha disabled:cursor-wait disabled:opacity-70 sm:w-auto"
      >
        {sending ? 'Sending…' : 'Send Enquiry'}
      </button>
    </form>
  );
}
