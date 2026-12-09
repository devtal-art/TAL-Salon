import { HiOutlineSparkles, HiOutlineHeart, HiOutlineChatAlt2 } from 'react-icons/hi';
import hairImg from '../../assets/images/hair.webp';
import ledImg from '../../assets/images/skin-led.webp';
import SectionHeading from '../SectionHeading';
import ButtonLink from '../ButtonLink';

const points = [
  { icon: HiOutlineSparkles, title: 'Tailored to you', text: 'Every look and treatment is planned around your style, skin and occasion.' },
  { icon: HiOutlineHeart, title: 'Care in every detail', text: 'From a quick manicure to a complete bridal package, we take the time to get it right.' },
  { icon: HiOutlineChatAlt2, title: 'Easy to book', text: 'Tell us what you need in under a minute – we call you back to confirm.' },
];

export default function About() {
  return (
    <section id="about" className="py-16 sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-8 lg:grid-cols-2 lg:gap-14">
        {/* Photo collage: the gold frame sits in the same box as the main photo,
            so it always matches the photo's size on every screen. */}
        <div className="relative mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none [@media(max-height:500px)]:max-w-xs">
          <div className="relative ml-3 mt-3 w-[82%] sm:ml-4 sm:mt-4 lg:w-4/5">
            <div
              className="absolute -left-3 -top-3 h-full w-full rounded-[2rem] border border-gold/60 sm:-left-4 sm:-top-4"
              aria-hidden="true"
            />
            <img
              src={hairImg}
              alt="Hair treatment at TAL Salon"
              loading="lazy"
              className="relative aspect-[4/5] w-full rounded-[2rem] object-cover shadow-xl"
            />
          </div>
          <img
            src={ledImg}
            alt="LED facial treatment"
            loading="lazy"
            className="absolute -bottom-8 right-0 aspect-square w-[42%] max-w-56 rounded-2xl border-4 border-cream object-cover shadow-xl"
          />
        </div>

        <div>
          <SectionHeading
            align="left"
            eyebrow="About Us"
            title="Your beauty and grooming, in one place"
            intro="TAL Salon brings bridal & makeup, hair, nail and skin & aesthetics services together under one roof. Whether you are preparing for your wedding day or simply treating yourself, our team is here to help you look and feel your best."
          />
          <ul className="mt-10 space-y-6">
            {points.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/60 text-2xl text-gold">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-h4 text-ink">{title}</h3>
                  <p className="mt-1 text-body-sm text-mocha">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <ButtonLink to="/book" className="mt-10">
            Book an Appointment
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
