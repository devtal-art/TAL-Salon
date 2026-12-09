import ButtonLink from '../ButtonLink';

export default function BookingCta() {
  return (
    <section className="px-4 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-5xl rounded-3xl border border-gold/50 bg-ink px-5 py-12 text-center sm:rounded-[2rem] sm:px-16 sm:py-16">
        <span className="text-2xl text-gold" aria-hidden="true">✦</span>
        <h2 className="mt-4 text-h2 text-cream">Ready for your next appointment?</h2>
        <p className="mx-auto mt-4 max-w-xl text-lead text-cream/75">
          Tell us what you are looking for and our team will contact you shortly with the details.
        </p>
        <ButtonLink to="/book" variant="gold" className="mt-8">
          Start Booking
        </ButtonLink>
      </div>
    </section>
  );
}
