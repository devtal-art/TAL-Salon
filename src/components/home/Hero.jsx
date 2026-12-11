import heroImg from '../../assets/images/hero.webp';
import ButtonLink from '../ButtonLink';
import { services } from '../../data/services';

export default function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-ink">
      <img
        src={heroImg}
        alt=""
        className="absolute inset-x-0 top-0 -z-10 h-full brightness-115 saturate-110 w-full object-cover object-[75%_12%] portrait:h-[62%] max-sm:portrait:h-[52%] portrait:object-[75%_0%]"
        fetchPriority="high"
      />
      {/* Darkening behind the text, clear over the bride's face.
          Wide screens: text on the left, fades to the right.
          Tall screens (phones, upright tablets): photo on top, fades downwards into the text. */}
      <div
        className="absolute inset-0 -z-10 landscape:bg-linear-to-r landscape:from-ink landscape:from-5% landscape:via-ink/80 landscape:via-38% landscape:to-ink/0 landscape:to-62% portrait:bg-linear-to-b portrait:from-ink/0 portrait:from-15% portrait:via-ink/80 portrait:via-40% portrait:to-ink portrait:to-62% max-sm:portrait:via-36% max-sm:portrait:to-52%"
        aria-hidden="true"
      />

      {/* Fills the whole screen below the header on every device. */}
      <div className="mx-auto flex min-h-(--frame-h) max-w-7xl flex-col justify-center px-4 py-12 sm:px-8 sm:py-16 landscape:max-xl:[&>*]:max-w-[52%] portrait:justify-end portrait:pt-44 portrait:pb-8 sm:portrait:pb-16 landscape:frame:py-8">
        <p className="flex items-center gap-3 text-eyebrow uppercase text-gold">
          <span className="h-px w-8 shrink-0 bg-gold sm:w-10" aria-hidden="true" />
          Welcome to TAL Salon
        </p>
        <h1 className="mt-5 max-w-3xl text-display text-cream sm:mt-6">
          Beauty &amp; grooming, crafted <em className="whitespace-nowrap text-gold">around you.</em>
        </h1>
        <p className="mt-5 max-w-xl text-lead text-cream/90 sm:mt-6">
          A unisex salon for women and men – from everyday haircuts to your wedding day. Choose one service or
          several, and our team will get in touch to plan your visit.
        </p>
        <div className="mt-8 flex flex-col gap-3 min-[400px]:flex-row min-[400px]:flex-wrap sm:mt-10 sm:gap-4">
          <ButtonLink to="/book" variant="gold">
            Book an Appointment
          </ButtonLink>
          <ButtonLink to="/#services" variant="outlineLight">
            Explore Services
          </ButtonLink>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm text-cream/90 sm:mt-14 sm:flex sm:flex-wrap sm:gap-x-6">
          {services.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="text-gold" aria-hidden="true">✦</span>
              {s.sharedName}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
