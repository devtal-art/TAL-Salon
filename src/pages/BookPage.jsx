import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HiOutlineClock, HiOutlinePhone, HiOutlineSparkles } from 'react-icons/hi';
import BookingWizard from '../components/booking/BookingWizard';
import { bookingFlows } from '../data/bookingFlow';
import { getService } from '../data/services';
import defaultImg from '../assets/images/facial-massage.webp';

const reassurance = [
  { icon: HiOutlineClock, text: 'Takes less than a minute' },
  { icon: HiOutlineSparkles, text: 'Tailored to your needs' },
  { icon: HiOutlinePhone, text: 'We call you back to confirm' },
];

export default function BookPage() {
  const [params] = useSearchParams();
  // /book?service=hair opens the form with that service already chosen.
  const requested = params.get('service');
  const initialServiceId = requested && bookingFlows[requested] ? requested : null;

  const [serviceId, setServiceId] = useState(initialServiceId);
  const handleServiceChange = useCallback((id) => setServiceId(id), []);
  const service = serviceId ? getService(serviceId) : null;

  return (
    <section className="py-6 sm:py-12 lg:py-16 [@media(max-height:500px)]:py-4">
      <div className="mx-auto grid max-w-7xl gap-10 px-3 min-[400px]:px-4 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+2rem)] overflow-hidden rounded-[2rem] bg-ink">
            <img
              key={service?.id ?? 'default'}
              src={service?.image ?? defaultImg}
              alt=""
              className="animate-fade-up aspect-[4/5] max-h-[55vh] w-full object-cover opacity-80"
            />
            <div className="p-8">
              <p className="text-eyebrow uppercase text-gold">Book with TAL Salon</p>
              <p className="mt-3 font-display text-h3 font-medium text-balance text-cream">
                {service ? service.name : 'Tell us what you need'}
              </p>
              <ul className="mt-6 space-y-3 text-body-sm text-cream/80">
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

        <div>
          <h1 className="sr-only">Book an appointment at TAL Salon</h1>
          <BookingWizard
            key={initialServiceId ?? 'none'}
            initialServiceId={initialServiceId}
            onServiceChange={handleServiceChange}
          />
        </div>
      </div>
    </section>
  );
}
