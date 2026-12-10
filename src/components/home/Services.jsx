import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import { services } from '../../data/services';
import SectionHeading from '../SectionHeading';
import SilkWaves from '../decor/SilkWaves';

export default function Services() {
  return (
    <section id="services" className="relative isolate overflow-hidden bg-white/50 section-frame">
      <SilkWaves corner="bottom-right" className="pointer-events-none absolute -z-10 right-0 bottom-0 h-[28rem] w-[28rem] sm:h-[40rem] sm:w-[40rem]" />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <SectionHeading
          eyebrow="Our Services"
          title="What we offer"
          intro="Choose a service to start your booking – we will ask a few quick questions so we can prepare everything for you."
        />

        <ul className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6 frame:mt-[clamp(1.25rem,3.5svh,3rem)] frame:grid-cols-4 frame:gap-4 xl:frame:gap-6">
          {services.map((service) => (
            <li key={service.id} className="group relative flex flex-col overflow-hidden rounded-3xl bg-rose/45 ring-1 ring-rose transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-gold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold">
              <div className="aspect-[16/10] overflow-hidden frame:aspect-auto frame:h-[clamp(6rem,calc(100svh-38.5rem),24rem)]">
                <img
                  src={service.photo.src}
                  alt={service.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{ objectPosition: service.photo.focus }}
                />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6 frame:px-4 frame:py-5 xl:frame:px-5">
                <h3 className="text-h3 text-ink">{service.name}</h3>
                <p className="mt-3 text-body-sm text-mocha frame:mt-2">{service.description}</p>
                {/* Hidden on computers, so the photo gets the space and the section fits one screen. */}
                <ul className="mt-5 flex flex-wrap gap-2 frame:hidden">
                  {service.highlights.map((h) => (
                    <li key={h} className="rounded-full border border-gold/70 bg-cream px-3 py-1 text-caption text-ink">
                      {h}
                    </li>
                  ))}
                </ul>
                {/* `after:inset-0` stretches this link over the whole card. */}
                <Link
                  to={`/book?service=${service.id}`}
                  className="mt-auto inline-flex items-center gap-2 pt-6 text-label text-ink outline-none after:absolute after:inset-0 group-hover:text-mocha frame:pt-4"
                >
                  Book {service.name}
                  <HiArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
