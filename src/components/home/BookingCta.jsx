import { HiArrowRight } from 'react-icons/hi';
import { clientTypes } from '../../data/bookingFlow';
import ButtonLink from '../ButtonLink';
import LotusWatermark from '../decor/LotusWatermark';

// On computers this banner and the footer together fill one screen, so the
// "Contact" link shows both completely (23.6rem = the footer's height).
const lotus =
  'pointer-events-none absolute -bottom-10 -z-10 w-[18rem] opacity-20 sm:w-[26rem] sm:opacity-30';

export default function BookingCta() {
  return (
    <section className="px-4 py-12 sm:px-8 sm:py-16 frame:flex frame:min-h-[calc(var(--frame-h)-23.6rem)] frame:flex-col frame:justify-center frame:py-6">
      <div className="relative isolate mx-auto w-full max-w-[76rem] overflow-hidden rounded-3xl border border-gold/40 bg-ink px-5 py-10 text-center sm:rounded-[2rem] sm:px-10 sm:py-12 frame:py-[clamp(1.75rem,4.5svh,3.5rem)]">
        {/* A matching pair of lotuses, one in each bottom corner. */}
        <LotusWatermark tone="dark" className={`${lotus} -left-32 rotate-[18deg] sm:-left-40`} />
        <LotusWatermark tone="dark" className={`${lotus} -right-32 -rotate-[18deg] sm:-right-40`} />
        <h2 className="text-h2 text-cream">Ready for your next appointment?</h2>
        <p className="mx-auto mt-3 max-w-[54rem] text-lead text-balance text-cream/90">
          One service or several – tell us what you need and our team will call you to confirm.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 min-[480px]:flex-row sm:gap-4">
          {clientTypes.map(({ id, label }) => (
            <ButtonLink key={id} to={`/book?for=${id}`} variant="gold" className="group min-h-14 gap-3 px-8 text-base">
              Book for {label}
              <HiArrowRight className="text-xl transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  );
}
