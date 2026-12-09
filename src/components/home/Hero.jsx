import heroImg from '../../assets/images/facial-massage.webp';
import ButtonLink from '../ButtonLink';
import { services } from '../../data/services';

export default function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-ink">
      <img
        src={heroImg}
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center] opacity-55"
        fetchPriority="high"
      />
      {/* Phones: even darkening so text is readable anywhere; larger screens: fade from the left. */}
      <div
        className="absolute inset-0 -z-10 bg-ink/60 sm:bg-transparent sm:bg-gradient-to-r sm:from-ink sm:via-ink/80 sm:to-ink/20"
        aria-hidden="true"
      />

      {/* Tall enough to feel like a hero, but capped so it does not become huge on tall monitors. */}
      <div className="mx-auto flex min-h-[min(78vh,760px)] max-w-7xl flex-col justify-center px-4 py-16 sm:px-8 sm:py-24 [@media(max-height:500px)]:py-12">
        <p className="flex items-center gap-3 text-eyebrow uppercase text-gold">
          <span className="h-px w-8 shrink-0 bg-gold sm:w-10" aria-hidden="true" />
          Welcome to TAL Salon
        </p>
        <h1 className="mt-5 max-w-3xl text-display text-cream sm:mt-6">
          Beauty, crafted <em className="whitespace-nowrap text-gold">around you.</em>
        </h1>
        <p className="mt-5 max-w-xl text-lead text-cream/80 sm:mt-6">
          Bridal &amp; makeup, hair, nails and skin &amp; aesthetics. Answer a few quick questions and our
          team will get in touch to plan your appointment.
        </p>
        <div className="mt-8 flex flex-col gap-3 min-[400px]:flex-row min-[400px]:flex-wrap sm:mt-10 sm:gap-4">
          <ButtonLink to="/book" variant="gold">
            Book an Appointment
          </ButtonLink>
          <ButtonLink to="/#services" variant="outlineLight">
            Explore Services
          </ButtonLink>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm text-cream/70 sm:mt-14 sm:flex sm:flex-wrap sm:gap-x-6">
          {services.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="text-gold" aria-hidden="true">✦</span>
              {s.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
