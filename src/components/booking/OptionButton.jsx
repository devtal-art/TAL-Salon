import { HiCheck } from 'react-icons/hi';

// One answer choice. A round marker on the right shows which answer is selected
// (gold ring when not chosen, gold disc with a check mark when chosen).
export default function OptionButton({ label, selected, onSelect, image }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`group flex w-full items-center gap-3.5 rounded-2xl border text-left transition-all duration-200 sm:gap-4 ${
        image ? 'min-h-20 p-2.5 pr-4 sm:min-h-24 sm:p-3 sm:pr-5' : 'min-h-14 px-4 py-3 sm:px-5 sm:py-4'
      } ${
        selected
          ? 'border-gold/70 bg-ink text-cream shadow-lg shadow-ink/20'
          : 'border-rose/60 bg-[#fffdfa] text-ink shadow-sm shadow-ink/[0.03] hover:-translate-y-0.5 hover:border-gold hover:shadow-md'
      }`}
    >
      {image && (
        <img
          src={image}
          alt=""
          className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-[4.25rem] sm:w-[4.25rem]"
        />
      )}
      <span className="min-w-0 flex-1 text-body leading-snug sm:text-[1.0625rem]">{label}</span>
      <span
        aria-hidden="true"
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-gold transition-colors sm:h-7 sm:w-7 ${
          selected ? 'bg-gold text-ink' : 'group-hover:bg-gold/10'
        }`}
      >
        {selected && <HiCheck className="h-4 w-4" />}
      </span>
    </button>
  );
}
