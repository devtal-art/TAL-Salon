import { HiOutlineClock, HiOutlinePhone, HiOutlineSparkles } from 'react-icons/hi';

export const reassurance = [
  { icon: HiOutlineClock, text: 'Takes only a minute or two' },
  { icon: HiOutlineSparkles, text: 'Tailored to your needs' },
  { icon: HiOutlinePhone, text: 'We call you back to confirm' },
];

// Wide dark banner with a photo, under the questions. On computers it grows when
// "Your Selection" beside it is longer than the questions.
export default function BookingBanner({ photo }) {
  return (
    <div className="overflow-hidden rounded-3xl bg-ink sm:flex sm:rounded-[2rem] lg:h-full lg:max-h-[28rem]">
      <div className="relative h-36 sm:h-auto sm:min-h-48 sm:w-[36%] sm:shrink-0">
        <img
          key={photo.src}
          src={photo.src}
          alt=""
          className="animate-fade-up absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: photo.stripFocus }}
        />
      </div>
      <div className="@container flex flex-1 flex-col justify-center px-5 py-6 sm:px-6">
        <p className="text-center text-[1.0625rem] font-medium tracking-[0.18em] text-gold uppercase sm:text-[1.25rem]">
          Book with TAL Salon
        </p>
        <ul className="mx-auto mt-5 grid gap-3 text-caption text-cream/90 @md:grid-cols-[auto_auto_auto] @md:gap-0 @md:divide-x @md:divide-gold/50">
          {reassurance.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5 @md:px-3">
              <Icon className="shrink-0 text-2xl text-gold" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
