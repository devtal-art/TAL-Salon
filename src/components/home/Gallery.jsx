import celebration from '../../assets/images/gallery-celebration.webp';
import hair from '../../assets/images/gallery-hair.webp';
import skin from '../../assets/images/booking/skin-time.webp';
import nails from '../../assets/images/booking/nails-time.webp';
import bridal from '../../assets/images/booking/bridal-makeup.webp';
import skincare from '../../assets/images/gallery-skincare.webp';
import SectionHeading from '../SectionHeading';
import SilkWaves from '../decor/SilkWaves';

// On desktop: a 4 × 2 grid – the celebration photo spans 2 columns, hair spans 2 rows,
// the other four fill the remaining cells exactly.
const photos = [
  { src: celebration, alt: 'Bride and friends celebrating in festive yellow', className: 'md:col-span-2' },
  { src: hair, alt: 'Hair styling in a bright pink salon', className: 'md:row-span-2', focus: 'object-[65%_60%]' },
  { src: skin, alt: 'Fresh, glowing skin', className: '', focus: 'object-[50%_40%]' },
  { src: nails, alt: 'Heart nail art', className: '', focus: 'object-bottom' },
  { src: bridal, alt: 'Bridal makeup with gold jewellery', className: '', focus: 'object-top' },
  { src: skincare, alt: 'Skincare with rose petals', className: '' },
];

export default function Gallery() {
  return (
    <section id="gallery" className="relative isolate overflow-hidden bg-white/50 section-frame">
      <SilkWaves corner="top-right" className="pointer-events-none absolute -z-10 top-0 right-0 h-[26rem] w-[26rem] sm:h-[36rem] sm:w-[36rem]" />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <SectionHeading eyebrow="Gallery" title="Inspiration for your next look" />
        <ul className="mt-10 grid auto-rows-[150px] grid-cols-2 gap-3 min-[400px]:auto-rows-[180px] sm:mt-14 sm:auto-rows-[220px] sm:gap-4 md:grid-cols-4 frame:mt-[clamp(1.5rem,4svh,3rem)] frame:auto-rows-[clamp(9rem,calc((100svh-20rem)/2),24rem)]">
          {photos.map((p) => (
            <li key={p.alt} className={`overflow-hidden rounded-2xl ${p.className}`}>
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                className={`h-full w-full object-cover transition-transform duration-500 hover:scale-105 ${p.focus ?? ''}`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
