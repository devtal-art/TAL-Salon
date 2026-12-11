import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HiOutlineClock, HiOutlinePhone, HiOutlineSparkles } from 'react-icons/hi';
import BookingWizard from '../components/booking/BookingWizard';
import { clientTypes } from '../data/bookingFlow';
import { services } from '../data/services';
import { getStepPhoto, pickBookingPhotos, pickWelcomePhoto, rememberWelcomePhoto } from '../data/photos';
import SilkWaves from '../components/decor/SilkWaves';

const reassurance = [
  { icon: HiOutlineClock, text: 'Takes only a minute or two' },
  { icon: HiOutlineSparkles, text: 'Tailored to your needs' },
  { icon: HiOutlinePhone, text: 'We call you back to confirm' },
];

export default function BookPage() {
  const [params] = useSearchParams();
  // /book?for=men&service=hair opens the form with those already chosen (either can be left out).
  const forWhom = params.get('for');
  const initialClientId = clientTypes.some((c) => c.id === forWhom) ? forWhom : null;
  const requested = params.get('service');
  const initialServiceId = services.some((s) => s.id === requested) ? requested : null;

  // Where the client is in the form – decides the photo and title beside it.
  const [{ picks, move, ...position }, setPosition] = useState(() => ({
    clientId: initialClientId, // 'women' or 'men', once chosen
    serviceId: null, // the service the current question is about
    stepId: initialClientId ? 'service' : 'who',
    title: null,
    picks: pickBookingPhotos(),
    move: 0,
  }));
  const handlePositionChange = useCallback(
    (next) =>
      setPosition((prev) => {
        if (Object.keys(next).every((key) => prev[key] === next[key])) return prev;
        // "Make Another Enquiry" starts again with new random photos.
        const picks = prev.stepId === 'done' ? pickBookingPhotos() : prev.picks;
        return {
          ...next,
          // Coming back to the first page shows its other photo.
          picks: next.stepId === 'who' ? { ...picks, welcome: pickWelcomePhoto() } : picks,
          move: prev.move + 1, // going forwards or back always shows a new photo
        };
      }),
    [],
  );
  const photo = getStepPhoto(picks, position, move);

  useEffect(() => {
    if (position.stepId === 'who') rememberWelcomePhoto(photo.src);
  }, [position.stepId, photo.src]);

  // Load the next photo early, so it appears at once on Next or Back.
  const nextPhoto = getStepPhoto(picks, position, move + 1);
  useEffect(() => {
    new Image().src = nextPhoto.src;
  }, [nextPhoto.src]);

  return (
    <section className="relative isolate overflow-hidden flex min-h-(--frame-h) flex-col bg-linear-to-br from-[#f8e9da] via-cream to-[#f6e6d4] py-4 sm:justify-center sm:py-8 lg:py-6">
      {/* Silk-wave pattern drifting in from two corners. */}
      <SilkWaves className="pointer-events-none absolute top-0 left-0 -z-10 h-[34rem] w-[34rem] sm:h-[44rem] sm:w-[44rem]" />
      <SilkWaves corner="bottom-right" className="pointer-events-none absolute right-0 bottom-0 -z-10 h-[30rem] w-[30rem] opacity-80 sm:h-[40rem] sm:w-[40rem]" />
      {/* Photo and form always share one height: the visible screen (up to 52rem),
          or taller when a step needs more room. */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] px-3 min-[400px]:px-4 sm:px-8 lg:min-h-[min(calc(var(--frame-h)-3rem),52rem)] lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-6 xl:gap-8">
        <aside className="hidden lg:block">
          <div className="flex h-full flex-col overflow-hidden rounded-[2rem] bg-ink">
            <div className="relative min-h-40 flex-1">
            <img
              key={photo.src}
              src={photo.src}
              alt=""
              loading="lazy" // hidden below lg, so phones never download it
              className="animate-fade-up absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: photo.focus }}
            />
            </div>
            <div className="p-6 xl:p-8">
              <p className="text-eyebrow uppercase text-gold">Book with TAL Salon</p>
              <p className="mt-3 font-display text-h3 font-medium text-balance text-cream">
                {position.title ?? 'Tell us what you need'}
              </p>
              <ul className="mt-5 space-y-2.5 text-body-sm text-cream/90">
                {reassurance.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3">
                    <Icon className="text-lg text-gold" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <div className="mx-auto flex w-full max-w-3xl flex-col lg:max-w-none">
          <h1 className="sr-only">Book an appointment at TAL Salon</h1>
          <BookingWizard
            key={`${initialClientId}/${initialServiceId}`}
            initialClientId={initialClientId}
            initialServiceId={initialServiceId}
            onPositionChange={handlePositionChange}
            photo={photo}
          />
        </div>
      </div>
    </section>
  );
}
