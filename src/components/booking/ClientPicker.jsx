import { HiCheck } from 'react-icons/hi';

// "Who is this appointment for?" – Women / Men as round photos, styled like
// the service circles on the next page. Only one can be chosen.
export default function ClientPicker({ clients, photos, selected, onSelect, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="mx-auto grid max-w-xl grid-cols-2 gap-x-3 sm:gap-x-6">
      {clients.map((c) => {
        const photo = photos[c.id];
        const on = c.id === selected;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onSelect(c.id)}
            className="group flex flex-col items-center gap-3 rounded-2xl py-2 text-center"
          >
            <span
              className={`relative block rounded-full p-1 ring-inset transition-shadow duration-200 ${
                on ? 'shadow-lg shadow-gold/30 ring-3 ring-gold' : 'ring-1 ring-gold/30 group-hover:ring-2 group-hover:ring-gold/70'
              }`}
            >
              <img
                src={photo.src}
                alt=""
                className="h-28 w-28 rounded-full object-cover min-[360px]:h-36 min-[360px]:w-36 sm:h-44 sm:w-44 lg:max-xl:h-40 lg:max-xl:w-40 roomy:h-52 roomy:w-52"
                style={{ objectPosition: photo.focus }}
              />
              {on && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fffdf9] bg-gold text-ink sm:right-2 sm:bottom-2"
                >
                  <HiCheck className="h-4 w-4" />
                </span>
              )}
            </span>
            <span
              className={`max-w-44 border-b-2 pb-1 text-body leading-tight sm:text-[1.125rem] text-balance text-ink ${
                on ? 'border-gold font-semibold' : 'border-transparent'
              }`}
            >
              {c.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
