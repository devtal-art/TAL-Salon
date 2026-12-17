import { HiOutlineCalendar, HiOutlinePencil, HiX } from 'react-icons/hi';

// What the client has chosen so far. `items` has one entry per service:
//   { id, name, title, photo, tags }   title = the answer to its first question
// `visit` has the date and place answers: { event, details }

export function SelectedService({ item, children }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <img
          src={item.photo.src}
          alt=""
          className="h-12 w-12 shrink-0 rounded-xl object-cover"
          style={{ objectPosition: item.photo.focus }}
        />
        <p className="min-w-0 flex-1 leading-snug">
          <span className="block text-body-sm leading-snug font-medium text-ink">{item.title ?? item.name}</span>
          {item.title && <span className="block text-[0.8125rem] text-mocha">{item.name}</span>}
        </p>
        {children}
      </div>
      {item.tags.length > 0 && (
        <ul aria-label={`Your choices for ${item.name}`} className="mt-2.5 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <li key={tag} className="rounded-md bg-ink px-2.5 py-1 text-[0.8125rem] leading-snug text-cream">
              {tag}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// "At TAL Salon —— Next Week", with the event's date above it
export function VisitLine({ visit, className = '' }) {
  return (
    <div className={`space-y-1 text-body-sm font-medium text-ink ${className}`}>
      {visit.event && <p>Event: {visit.event}</p>}
      {visit.details.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {visit.details.map((text, i) => (
            <span key={text} className="inline-flex items-center gap-2.5">
              {text}
              {i < visit.details.length - 1 && <span aria-hidden="true" className="h-px w-5 bg-gold" />}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

/** The "Your Selection" card beside the questions; `children` = its buttons. */
export function SelectionCard({ items, visit, onRemove, children }) {
  return (
    <aside
      aria-label="Your selection"
      className="rounded-3xl border border-gold/30 bg-[#fffdf9] p-4 shadow-xl shadow-ink/5"
    >
      <div className="flex items-center gap-3 rounded-2xl bg-[#f6ead7] px-4 py-3">
        <HiOutlineCalendar aria-hidden="true" className="shrink-0 text-2xl text-[#8a6a3d]" />
        <div>
          <p className="font-display text-h4 font-medium text-ink">Your Selection</p>
          <p aria-live="polite" className="text-[0.8125rem] text-mocha">
            {items.length} {items.length === 1 ? 'Service' : 'Services'} Selected
          </p>
        </div>
      </div>
      <ul className="mt-1 divide-y divide-rose/50">
        {items.map((item) => (
          <li key={item.id} className="py-3.5">
            <SelectedService item={item}>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.name}`}
                className="-mr-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-mocha hover:bg-rose/40 hover:text-ink"
              >
                <HiX aria-hidden="true" />
              </button>
            </SelectedService>
          </li>
        ))}
      </ul>
      {(visit.event || visit.details.length > 0) && <VisitLine visit={visit} className="border-t border-rose/50 py-3.5" />}
      {children}
    </aside>
  );
}

/** The same on the last step, with a pencil to go back and change the answers. */
export function SelectionSummary({ heading, items, visit, onEditServices, onEditAnswers, onEditVisit }) {
  const pencil = (onClick, label) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-mocha hover:bg-rose/40 hover:text-ink"
    >
      <HiOutlinePencil aria-hidden="true" />
    </button>
  );
  return (
    <div className="mt-5 rounded-2xl border border-gold/40 bg-cream/70 p-4 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-eyebrow uppercase text-mocha">
          Your selection · <span className="sm:whitespace-nowrap">{heading}</span>
        </p>
        <button
          type="button"
          onClick={onEditServices}
          className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-gold/60 bg-white px-4 text-caption text-mocha hover:border-ink hover:text-ink"
        >
          Change services
        </button>
      </div>
      <ul className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <SelectedService item={item}>{pencil(onEditAnswers, `Change answers for ${item.name}`)}</SelectedService>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-gold/30 pt-2">
        <VisitLine visit={visit} />
        {pencil(onEditVisit, 'Change date and place')}
      </div>
    </div>
  );
}
