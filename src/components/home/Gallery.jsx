import { getPhoto } from '../../data/photos';
import SectionHeading from '../SectionHeading';
import SilkWaves from '../decor/SilkWaves';

// On desktop: a 4 × 2 grid – the first photo spans 2 columns, the bride spans 2 rows,
// the other four fill the remaining cells exactly.
const photos = [
  { ...getPhoto('hair/3'), alt: 'Hair treatment being brushed onto long hair', className: 'md:col-span-2' },
  { ...getPhoto('bridal/6'), alt: 'Bridal makeup with smoky eyes and gold jewellery', className: 'md:row-span-2' },
  { ...getPhoto('skin/3'), alt: 'Facial treatment for glowing skin', className: '' },
  { ...getPhoto('nails/7'), alt: 'Jewelled peacock nail art', className: '' },
  { ...getPhoto('bridal/1'), alt: 'Makeup artist applying eyeliner', className: '' },
  { ...getPhoto('hair/5'), alt: 'Long bridal curls with flowers', className: '' },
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
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                style={{ objectPosition: p.focus }}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
