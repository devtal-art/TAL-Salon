import { HiCheck } from 'react-icons/hi';
import { thankYouMessage } from '../../data/bookingFlow';
import ButtonLink from '../ButtonLink';

export default function ThankYou({ onRestart, headingRef }) {
  return (
    <div className="animate-fade-up py-4 text-center sm:py-6">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ink text-3xl text-gold">
        <HiCheck aria-hidden="true" />
      </span>
      <h2 ref={headingRef} tabIndex={-1} className="mt-6 text-question text-ink outline-none">
        {thankYouMessage.title}
      </h2>
      <p className="mx-auto mt-4 max-w-md text-body text-mocha">{thankYouMessage.text}</p>
      <p className="mt-3 font-display text-h4 italic text-ink">{thankYouMessage.closing}</p>
      <div className="mt-8 flex flex-col gap-3 min-[400px]:flex-row min-[400px]:flex-wrap min-[400px]:justify-center sm:mt-10 sm:gap-4">
        <ButtonLink to="/">Back to Home</ButtonLink>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-ink px-7 py-3 text-label text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          Make Another Enquiry
        </button>
      </div>
    </div>
  );
}
