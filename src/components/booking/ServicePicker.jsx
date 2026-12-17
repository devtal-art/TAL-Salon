import { HiCheck } from 'react-icons/hi';
import { bookingOrder, getService } from '../../data/services';

// The four services as round photos; tapping one adds or removes it.
// `compact` = the smaller row at the top of the question pages.
export default function ServicePicker({ clientId, selected, onToggle, compact = false, label, describedBy }) {
  return (
    <div
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
      className={
        compact
          ? 'grid grid-cols-4 gap-1.5 sm:gap-4'
          : 'grid grid-cols-2 gap-x-3 gap-y-6 min-[560px]:grid-cols-4 sm:gap-x-4'
      }
    >
      {bookingOrder.map((id) => {
        const { name, photo, formPhoto } = getService(id, clientId);
        const image = formPhoto ?? photo;
        const on = selected.includes(id);
        return (
          <button
            key={id}
            type="button"
            role="checkbox"
            aria-checked={on}
            onClick={() => onToggle(id)}
            className={`group flex flex-col items-center rounded-2xl text-center ${compact ? 'gap-2 py-1' : 'gap-3 py-2'}`}
          >
            <span
              className={`relative block rounded-full p-1 ring-inset transition-shadow duration-200 ${
                on ? 'shadow-lg shadow-gold/30 ring-3 ring-gold' : 'ring-1 ring-gold/30 group-hover:ring-2 group-hover:ring-gold/70'
              }`}
            >
              <img
                src={image.src}
                alt=""
                className={`rounded-full object-cover ${
                  compact
                    ? 'h-14 w-14 min-[400px]:h-16 min-[400px]:w-16 sm:h-20 sm:w-20'
                    : 'h-24 w-24 min-[360px]:h-28 min-[360px]:w-28 lg:max-xl:h-24 lg:max-xl:w-24 roomy:h-36 roomy:w-36'
                }`}
                style={{ objectPosition: image.focus }}
              />
              {on && (
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0 flex items-center justify-center rounded-full border-2 border-[#fffdf9] bg-gold text-ink ${
                    compact ? 'h-6 w-6' : 'h-7 w-7 sm:right-1 sm:bottom-1'
                  }`}
                >
                  <HiCheck className="h-3.5 w-3.5" />
                </span>
              )}
            </span>
            <span
              className={`border-b-2 pb-1 leading-tight text-balance text-ink ${
                compact ? 'max-w-32 sm:max-w-40 text-[0.75rem] min-[400px]:text-[0.8125rem] sm:text-body-sm sm:leading-tight' : 'max-w-36 text-body leading-tight'
              } ${on ? 'border-gold font-semibold' : 'border-transparent'}`}
            >
              {name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
