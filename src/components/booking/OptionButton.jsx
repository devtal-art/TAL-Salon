import { HiCheck } from 'react-icons/hi';

const sizes = {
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
          className="h-11 w-11 shrink-0 rounded-lg object-cover"
          style={{ objectPosition: photo.focus }}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className={`block leading-snug ${note ? 'text-body-sm font-medium' : 'text-body-sm'}`}>
          {label}
        </span>
        {note && (
          <span className={`block text-[0.8125rem] leading-snug ${selected ? 'text-cream/80' : 'text-mocha'}`}>{note}</span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 shrink-0 items-center justify-center border-[1.5px] border-gold transition-colors ${multiple ? 'rounded-md' : 'rounded-full'} ${selected ? 'bg-gold text-ink' : 'group-hover:bg-gold/10'}`}
      >
        {selected && <HiCheck className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
