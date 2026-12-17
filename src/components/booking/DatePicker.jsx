import { useEffect, useId, useRef, useState } from 'react';
import { formatAnswer, toIsoDate } from '../../lib/flowEngine';

// Shown under a question when the client chooses "Pick a Date": the device's own
// calendar (dates can be typed too), from today up to two years ahead.
// `onChange` gets the date, or null while it is empty or not allowed.
export default function DatePicker({ value, openCalendar, onChange }) {
  const [date, setDate] = useState(value);
  const inputRef = useRef(null);
  const id = useId();

  const today = new Date();
  const min = toIsoDate(today);
  const max = toIsoDate(new Date(today.getFullYear() + 2, today.getMonth(), today.getDate()));
  const isValid = (d) => d >= min && d <= max;
  const valid = isValid(date);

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
    inputRef.current.parentElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    inputRef.current.focus({ preventScroll: true });
    showCalendar();
  }, [openCalendar]);

  return (
    <div className="animate-fade-up mt-3 scroll-mb-4 rounded-xl border border-gold/50 bg-white p-3.5">
      <label htmlFor={id} className="block text-body-sm font-medium text-ink">
        Choose your date
      </label>
      <input
        ref={inputRef}
        id={id}
        type="date"
        min={min}
        max={max}
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
          onChange(isValid(e.target.value) ? e.target.value : null);
        }}
        onClick={showCalendar}
        aria-describedby={`${id}-note`}
        className="mt-2 min-h-12 w-full min-w-0 appearance-none rounded-xl border border-mocha/60 bg-white px-4 py-2.5 text-left text-base text-ink focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none"
      />
      <p id={`${id}-note`} aria-live="polite" className={`mt-2 text-caption ${date && !valid ? 'text-red-700' : 'text-mocha'}`}>
        {!date
          ? 'Tap the box to open the calendar.'
          : valid
            ? `You chose ${formatAnswer(date)}.`
            : date < min
              ? 'Please choose today or a later date.'
              : 'Please choose a date within the next two years.'}
      </p>
    </div>
  );
}
