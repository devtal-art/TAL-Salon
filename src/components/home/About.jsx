import { HiOutlineSparkles, HiOutlineHeart, HiOutlineChatAlt2 } from 'react-icons/hi';
import { getPhoto } from '../../data/photos';
import SectionHeading from '../SectionHeading';
import ButtonLink from '../ButtonLink';
import SilkWaves from '../decor/SilkWaves';
import LotusWatermark from '../decor/LotusWatermark';

const mainPhoto = getPhoto('welcome/2');
const smallPhoto = getPhoto('bridal/2');

const points = [
  { icon: HiOutlineSparkles, title: 'Tailored to you', text: 'Every look and treatment is planned around your style, skin and occasion.' },
  { icon: HiOutlineHeart, title: 'Care in every detail', text: 'From a quick trim to a complete bridal or groom package, we take the time to get it right.' },
  { icon: HiOutlineChatAlt2, title: 'Easy to book', text: 'Book one service or several together – we call you back to confirm.' },
];

export default function About() {
  return (
    <section id="about" className="relative isolate overflow-hidden section-frame">
      <SilkWaves className="pointer-events-none absolute -z-10 top-0 left-0 h-[26rem] w-[26rem] sm:h-[36rem] sm:w-[36rem]" />
      <LotusWatermark className="pointer-events-none absolute -z-10 -right-40 bottom-10 w-[24rem] -rotate-[18deg] opacity-50 sm:-right-44 sm:w-[34rem] sm:opacity-45" />
      <div className="mx-auto grid w-full max-w-7xl items-center gap-16 px-4 sm:px-8 lg:grid-cols-2 lg:gap-14">
        {/* Photo collage: the gold frame sits in the same box as the main photo,
            so it always matches the photo's size on every screen. */}
        <div className="relative mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none [@media(max-height:500px)]:max-w-xs">
          <div className="relative ml-3 mt-3 w-[82%] sm:ml-4 sm:mt-4 lg:w-4/5">
            <div
              className="absolute -left-3 -top-3 h-full w-full rounded-[2rem] border border-gold/60 sm:-left-4 sm:-top-4"
              aria-hidden="true"
            />
            <img
              src={mainPhoto.src}
              alt="Man and woman with freshly styled hair"
              loading="lazy"
              className="relative aspect-[4/5] w-full rounded-[2rem] object-cover shadow-xl frame:aspect-auto frame:h-[clamp(22rem,68svh,40rem)]"
              style={{ objectPosition: mainPhoto.focus }}
            />
          </div>
          <img
            src={smallPhoto.src}
            alt="Bride with soft makeup, gold jewellery and mehndi"
            loading="lazy"
            className="absolute -bottom-8 right-0 aspect-square w-[42%] max-w-56 rounded-2xl frame:-bottom-5 frame:max-w-48 border-4 border-cream object-cover shadow-xl"
            style={{ objectPosition: smallPhoto.focus }}
          />
        </div>

        <div className="snug:[&_.text-lead]:mt-2.5 snug:[&_.text-lead]:text-body snug:[&_.text-lead]:leading-relaxed">
          <SectionHeading
            align="left"
            eyebrow="About Us"
            title="Your beauty and grooming, in one place"
            intro="TAL Salon is a unisex salon – bridal & groom, hair & beard, nail and skin services for women and men, under one roof. Whether you are preparing for your wedding day or simply treating yourself, our team is here to help you look and feel your best."
          />
          <ul className="mt-10 space-y-6 frame:mt-6 frame:space-y-4 snug:mt-4 snug:space-y-2.5">
            {points.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/60 text-2xl text-gold">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-h4 text-ink">{title}</h3>
                  <p className="mt-1 text-body-sm text-mocha snug:mt-0 snug:leading-snug">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <ButtonLink to="/book" className="mt-10 frame:mt-6 snug:mt-4 tiny:hidden">
            Book an Appointment
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
