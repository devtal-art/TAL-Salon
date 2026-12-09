import bridal from '../../assets/images/bridal.webp';
import hair from '../../assets/images/hair.webp';
import nails from '../../assets/images/nails.webp';
import skin from '../../assets/images/skin.webp';
import skinLed from '../../assets/images/skin-led.webp';
import facial from '../../assets/images/facial-massage.webp';
import SectionHeading from '../SectionHeading';

// On desktop: a 4 × 2 grid – bridal spans 2 columns, hair spans 2 rows,
// the other four fill the remaining cells exactly.
const photos = [
  { src: bridal, alt: 'Bridal mehndi and manicure', className: 'md:col-span-2' },
  { src: hair, alt: 'Hair treatment', className: 'md:row-span-2' },
  { src: skin, alt: 'Facial mask treatment', className: '' },
  { src: nails, alt: 'Nail care with an electric file', className: '' },
  { src: skinLed, alt: 'LED facial treatment', className: '' },
  { src: facial, alt: 'Relaxing facial massage', className: '' },
];

export default function Gallery() {
  return (
    <section id="gallery" className="bg-white/50 py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading eyebrow="Gallery" title="A glimpse inside TAL Salon" />
        <ul className="mt-10 grid auto-rows-[150px] grid-cols-2 gap-3 min-[400px]:auto-rows-[180px] sm:mt-14 sm:auto-rows-[220px] sm:gap-4 md:grid-cols-4">
          {photos.map((p) => (
            <li key={p.alt} className={`overflow-hidden rounded-2xl ${p.className}`}>
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
