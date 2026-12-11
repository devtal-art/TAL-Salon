import { HiOutlineCursorClick, HiOutlineClipboardList, HiOutlinePhone } from 'react-icons/hi';
import ButtonLink from '../ButtonLink';
import SectionHeading from '../SectionHeading';
import SilkWaves from '../decor/SilkWaves';
import LotusWatermark from '../decor/LotusWatermark';

const steps = [
  { icon: HiOutlineCursorClick, title: 'Choose your services', text: 'Women or men, one service or several – book them all together.' },
  { icon: HiOutlineClipboardList, title: 'Answer a few questions', text: 'Only what we need for your services – it takes a minute or two.' },
  { icon: HiOutlinePhone, title: 'We contact you', text: 'One call from our team to confirm everything you selected.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative isolate overflow-hidden section-frame">
      <LotusWatermark className="pointer-events-none absolute -z-10 -top-6 -right-40 w-[24rem] -rotate-[18deg] opacity-50 sm:-right-36 sm:w-[32rem] sm:opacity-80" />
      <SilkWaves corner="bottom-left" className="pointer-events-none absolute -z-10 bottom-0 left-0 h-[24rem] w-[24rem] sm:h-[34rem] sm:w-[34rem]" />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <SectionHeading eyebrow="How It Works" title="Booking in three easy steps" />
        {/* Phones: compact rows (icon left, text right). 640px+: three centred columns. */}
        <ol className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-3 sm:gap-5 lg:gap-8">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="relative flex items-start gap-4 rounded-3xl border border-gold/40 bg-white/60 p-5 sm:block sm:p-6 sm:text-center lg:p-8 frame:py-[clamp(2rem,6svh,4.5rem)]"
            >
              <span className="absolute right-5 top-4 font-display text-3xl text-rose sm:right-6 sm:top-5 sm:text-4xl" aria-hidden="true">
                0{i + 1}
              </span>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-2xl text-gold sm:mx-auto sm:h-16 sm:w-16 sm:text-3xl">
                <Icon aria-hidden="true" />
              </span>
              <div className="pr-10 sm:pr-0">
                <h3 className="text-h4 text-ink sm:mt-6">{title}</h3>
                <p className="mt-1 text-body-sm text-mocha sm:mt-2">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 text-center sm:mt-10 snug:mt-6">
          <ButtonLink to="/book">Start Booking</ButtonLink>
        </div>
      </div>
    </section>
  );
}
