// One answer choice. Shows a radio-style circle so it is clear which answer is selected.
export default function OptionButton({ label, selected, onSelect, image }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`group flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left sm:gap-4 sm:px-5 sm:py-4 transition-all duration-150 ${
        selected
          ? 'border-ink bg-ink text-cream shadow-lg'
          : 'border-rose bg-white text-ink hover:-translate-y-0.5 hover:border-gold hover:shadow-md'
      }`}
    >
      {image && (
        <img src={image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover sm:h-14 sm:w-14" />
      )}
      <span className="min-w-0 flex-1 text-body font-medium leading-snug">{label}</span>
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
          selected ? 'border-gold' : 'border-rose group-hover:border-gold'
        }`}
      >
        {selected && <span className="h-2.5 w-2.5 rounded-full bg-gold" />}
      </span>
    </button>
  );
}
