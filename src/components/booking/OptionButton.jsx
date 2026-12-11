import { HiCheck } from 'react-icons/hi';

// One answer choice. The marker on the right shows whether it is selected:
// round (radio) when only one answer is allowed, square (checkbox) when the
// client can pick several (`multiple`). Gold outline = not chosen, gold fill
// with a check mark = chosen.
export default function OptionButton({ label, selected, onSelect, photo, multiple = false }) {
  return (
    <button
      type="button"
      role={multiple ? 'checkbox' : 'radio'}
      aria-checked={selected}
      onClick={onSelect}
      className={`group flex w-full items-center gap-3.5 rounded-2xl border text-left transition-all duration-200 sm:gap-4 ${
        photo ? 'min-h-20 p-2.5 pr-4 sm:min-h-24 sm:p-3 sm:pr-5 lg:max-xl:min-h-20 lg:max-xl:pr-3 roomy:min-h-28 roomy:gap-4 roomy:p-4' : 'min-h-14 px-4 py-3 sm:px-5 sm:py-4 roomy:min-h-[4.5rem]'
      } ${
        selected
          ? 'border-gold/70 bg-ink text-cream shadow-lg shadow-ink/20'
          : 'border-rose bg-[#fffdfa]/95 text-ink shadow-sm shadow-ink/[0.03] hover:-translate-y-0.5 hover:border-gold hover:shadow-md'
      }`}
    >
      {photo && (
        <img
          src={photo.src}
          alt=""
          className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-[4.25rem] sm:w-[4.25rem] lg:max-xl:h-14 lg:max-xl:w-14 roomy:h-20 roomy:w-20"
          style={{ objectPosition: photo.focus }}
        />
      )}
      <span className="min-w-0 flex-1 text-body leading-snug sm:text-[1.0625rem]">{label}</span>
      <span
        aria-hidden="true"
        className={`flex h-6 w-6 shrink-0 items-center justify-center border-[1.5px] border-gold transition-colors sm:h-7 sm:w-7 ${
          multiple ? 'rounded-md' : 'rounded-full'
        } ${
          selected ? 'bg-gold text-ink' : 'group-hover:bg-gold/10'
        }`}
      >
        {selected && <HiCheck className="h-4 w-4" />}
      </span>
    </button>
  );
}
