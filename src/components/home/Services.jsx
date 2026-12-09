import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import { services } from '../../data/services';
import SectionHeading from '../SectionHeading';

export default function Services() {
  return (
    <section id="services" className="bg-white/50 py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          eyebrow="Our Services"
          title="What we offer"
          intro="Choose a service to start your booking – we will ask a few quick questions so we can prepare everything for you."
        />

        <ul className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6 lg:gap-8 xl:grid-cols-4">
          {services.map((service) => (
            <li key={service.id} className="group flex flex-col overflow-hidden rounded-3xl bg-rose/45 ring-1 ring-rose transition-shadow hover:shadow-xl">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-h3 text-ink">{service.name}</h3>
                <p className="mt-3 text-body-sm text-mocha">{service.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {service.highlights.map((h) => (
                    <li key={h} className="rounded-full border border-gold/70 bg-cream px-3 py-1 text-caption text-ink">
                      {h}
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/book?service=${service.id}`}
                  className="mt-auto inline-flex items-center gap-2 pt-6 text-label text-ink hover:text-mocha"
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
