import { HiOutlineCursorClick, HiOutlineClipboardList, HiOutlinePhone } from 'react-icons/hi';
import SectionHeading from '../SectionHeading';

const steps = [
  { icon: HiOutlineCursorClick, title: 'Choose your service', text: 'Bridal & makeup, hair, nails or skin & aesthetics.' },
  { icon: HiOutlineClipboardList, title: 'Answer a few questions', text: 'Tap your answers – it takes less than a minute.' },
  { icon: HiOutlinePhone, title: 'We contact you', text: 'Our team reviews your needs and gets back to you to confirm.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading eyebrow="How It Works" title="Booking in three easy steps" />
        {/* Phones: compact rows (icon left, text right). 640px+: three centred columns. */}
        <ol className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-3 sm:gap-5 lg:gap-8">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="relative flex items-start gap-4 rounded-3xl border border-gold/40 bg-white/60 p-5 sm:block sm:p-6 sm:text-center lg:p-8"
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
      </div>
    </section>
  );
}
