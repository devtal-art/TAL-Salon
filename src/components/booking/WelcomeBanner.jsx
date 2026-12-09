// Welcome message at the top of the booking form: lotus mark, gold divider,
// greeting and a faint leaf spray in the corner.

function LotusIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 48 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* centre petal */}
      <path d="M24 5c5 6 5.5 16.5 0 25-5.5-8.5-5-19 0-25Z" />
      {/* middle petals */}
      <path d="M24 30c-3.5-6-6.5-12.5-11-16-1.5 7.5 3 14 11 16Z" />
      <path d="M24 30c3.5-6 6.5-12.5 11-16 1.5 7.5-3 14-11 16Z" />
      {/* outer petals */}
      <path d="M24 30c-6 .5-13-1.5-19-7 3 7.5 10.5 9.5 19 7Z" />
      <path d="M24 30c6 .5 13-1.5 19-7-3 7.5-10.5 9.5-19 7Z" />
      {/* base */}
      <path d="M13 35c7 2.5 15 2.5 22 0" />
    </svg>
  );
}

function LeafSpray({ className = '' }) {
  return (
    <svg viewBox="0 0 120 110" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M118 2C92 22 66 52 44 108" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M104 14c-4-12 0-24 12-30 4 13-1 24-12 30Z" />
      <path d="M93 26c-14-3-22-14-20-28 13 3 21 14 20 28Z" />
      <path d="M86 36c4-14 16-21 30-19-4 13-16 20-30 19Z" />
      <path d="M74 50C60 49 50 39 49 25c14 1 24 11 25 25Z" />
      <path d="M68 60c5-13 18-19 31-15-5 12-17 18-31 15Z" />
      <path d="M58 76c-13-3-21-14-19-28 13 3 21 14 19 28Z" />
    </svg>
  );
}

export default function WelcomeBanner({ greeting, text }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold/70 bg-linear-to-r from-[#fbf4e8] via-[#fdf8f1] to-[#f8eedd] px-4 py-4 shadow-sm shadow-gold/10 min-[400px]:px-5 sm:px-7 sm:py-6">
      <LeafSpray className="pointer-events-none absolute -top-5 -right-5 hidden h-32 text-gold/20 sm:block" />
      <div className="relative flex items-center gap-3 min-[400px]:gap-4 sm:gap-6">
        <LotusIcon className="h-9 w-10 shrink-0 text-gold min-[400px]:h-11 min-[400px]:w-13 sm:h-16 sm:w-[4.5rem]" />
        <span aria-hidden="true" className="hidden w-px self-stretch bg-gold/60 min-[400px]:block" />
        <div className="min-w-0 sm:pr-6">
          <p className="font-display text-[1.25rem] leading-tight font-medium text-ink text-balance min-[400px]:text-[1.375rem] sm:text-[1.5rem] lg:text-[1.625rem]">
            {greeting}
          </p>
          <p className="mt-1.5 text-[0.875rem] leading-relaxed text-mocha min-[400px]:text-body-sm sm:mt-2">{text}</p>
        </div>
      </div>
    </div>
  );
}
