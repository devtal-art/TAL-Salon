import { HiCheck } from 'react-icons/hi';

const sizes = {
  // "Who is this appointment for?"
  large:
    'min-h-20 gap-3.5 rounded-2xl p-2.5 pr-4 sm:min-h-24 sm:gap-4 sm:p-3 sm:pr-5 lg:max-xl:min-h-20 lg:max-xl:pr-3 roomy:min-h-28 roomy:p-4',
  // A service's first question: small photo, label and a short note
  row: 'min-h-[3.75rem] gap-3 rounded-xl p-2 pr-3',
  // All other questions
  compact: 'min-h-12 gap-2.5 rounded-xl px-3.5 py-2',
};

// One answer choice. The marker on the right shows whether it is selected:
// round (radio) when only one answer is allowed, square (checkbox) when the
// client can pick several (`multiple`). Gold outline = not chosen, gold fill
// with a check mark = chosen.
export default function OptionButton({ label, note, selected, onSelect, photo, size = 'compact', multiple = false }) {
  const large = size === 'large';
  return (
    <button
      type="button"
      role={multiple ? 'checkbox' : 'radio'}
      aria-checked={selected}
      onClick={onSelect}
      className={`group flex w-full items-center border text-left transition-all duration-200 ${sizes[size]} ${
        selected
          ? 'border-gold/70 bg-ink text-cream shadow-md shadow-ink/20'
          : 'border-rose/80 bg-[#fffdfa] text-ink shadow-sm shadow-ink/[0.03] hover:border-gold hover:shadow-md'
      }`}
    >
      {photo && (
        <img
          src={photo.src}
          alt=""
          className={`shrink-0 object-cover ${
            large
              ? 'h-16 w-16 rounded-xl sm:h-[4.25rem] sm:w-[4.25rem] lg:max-xl:h-14 lg:max-xl:w-14 roomy:h-20 roomy:w-20'
              : 'h-11 w-11 rounded-lg'
          }`}
          style={{ objectPosition: photo.focus }}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className={`block leading-snug ${large ? 'text-body sm:text-[1.0625rem]' : note ? 'text-body-sm font-medium' : 'text-body-sm'}`}>
          {label}
        </span>
        {note && (
          <span className={`block text-[0.8125rem] leading-snug ${selected ? 'text-cream/80' : 'text-mocha'}`}>{note}</span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center border-[1.5px] border-gold transition-colors ${
          large ? 'h-6 w-6 sm:h-7 sm:w-7' : 'h-5 w-5'
        } ${multiple ? 'rounded-md' : 'rounded-full'} ${selected ? 'bg-gold text-ink' : 'group-hover:bg-gold/10'}`}
      >
        {selected && <HiCheck className={large ? 'h-4 w-4' : 'h-3.5 w-3.5'} />}
      </span>
    </button>
  );
}
