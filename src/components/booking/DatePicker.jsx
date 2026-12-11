import { useEffect, useRef, useState } from 'react';
import { HiArrowRight } from 'react-icons/hi';
import { formatAnswer, toIsoDate } from '../../lib/flowEngine';

// Shown under a question when the client chooses "Pick a Date": the device's own
// calendar (dates can be typed too), from today up to two years ahead.
export default function DatePicker({ value, openCalendar, onContinue }) {
  const [date, setDate] = useState(value);
  const inputRef = useRef(null);

  const today = new Date();
  const min = toIsoDate(today);
  const max = toIsoDate(new Date(today.getFullYear() + 2, today.getMonth(), today.getDate()));
  const valid = date >= min && date <= max;

  const showCalendar = () => {
    try {
      inputRef.current.showPicker();
    } catch {
      // Not supported here: the client can still tap or type in the field.
    }
  };

  // Open the calendar straight away when "Pick a Date" was just tapped.
  useEffect(() => {
    if (!openCalendar) return;
    inputRef.current.form.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    inputRef.current.focus({ preventScroll: true });
    showCalendar();
  }, [openCalendar]);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onContinue(date);
      }}
      className="animate-fade-up mt-4 scroll-mb-4 rounded-2xl border border-gold/50 bg-white p-4 sm:p-5"
    >
      <label htmlFor="booking-date" className="block text-body-sm font-medium text-ink">
        Choose your date
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          ref={inputRef}
          id="booking-date"
          type="date"
          min={min}
          max={max}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          onClick={showCalendar}
          aria-describedby="booking-date-note"
          className="min-h-12 w-full min-w-0 flex-1 appearance-none rounded-xl border border-mocha/60 bg-white px-4 py-2.5 text-left text-base text-ink focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!valid}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 py-3 text-label text-cream transition-colors hover:bg-mocha disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/70"
        >
          Continue <HiArrowRight aria-hidden="true" />
        </button>
      </div>
      <p id="booking-date-note" aria-live="polite" className={`mt-2 text-body-sm ${date && !valid ? 'text-red-700' : 'text-mocha'}`}>
        {!date
          ? 'Tap the box to open the calendar.'
          : valid
            ? `You chose ${formatAnswer(date)}.`
            : date < min
              ? 'Please choose today or a later date.'
              : 'Please choose a date within the next two years.'}
      </p>
    </form>
  );
}
