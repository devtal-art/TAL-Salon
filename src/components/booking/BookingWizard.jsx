import { useEffect, useRef, useState } from 'react';
import { HiArrowLeft, HiArrowRight } from 'react-icons/hi';
import { bookingFlows, welcomeMessage } from '../../data/bookingFlow';
import { getStripFocus } from '../../data/stepImages';
import { getService, services } from '../../data/services';
import { countRemainingSteps, formatAnswer, getNextStepId, getStep, normaliseOption } from '../../lib/flowEngine';
import { EnquiryError, submitEnquiry } from '../../lib/submitEnquiry';
import OptionButton from './OptionButton';
import ProgressBar from './ProgressBar';
import ContactStep from './ContactStep';
import ThankYou from './ThankYou';
import WelcomeBanner from './WelcomeBanner';
import LotusWatermark from '../decor/LotusWatermark';

// Special step ids around the service-specific questions.
const SERVICE = 'service';
const DETAILS = 'details';
const DONE = 'done';

const emptyContact = { name: '', phone: '', email: '', notes: '', company: '' };

const startPath = (serviceId) => (serviceId ? [SERVICE, bookingFlows[serviceId].start] : [SERVICE]);

/**
 * The step-by-step booking form.
 * `path` is the list of steps the client has walked through; the last entry is
 * the step on screen. Going back pops it, answering pushes the next step
 * (decided by the IF / ELSE rules in bookingFlow.js).
 */
export default function BookingWizard({ initialServiceId = null, onPositionChange, photo }) {
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [path, setPath] = useState(() => startPath(initialServiceId));
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState(emptyContact);
  const [status, setStatus] = useState('idle'); // idle | sending | error
  const [errorMessage, setErrorMessage] = useState('');

  const current = path[path.length - 1];
  const flow = serviceId ? bookingFlows[serviceId] : null;
  const service = serviceId ? getService(serviceId) : null;

  useEffect(() => {
    onPositionChange?.({ serviceId, stepId: current });
  }, [serviceId, current, onPositionChange]);

  // Move keyboard / screen-reader focus to the new question, and bring the
  // card into view (important on phones after tapping an option far down).
  const headingRef = useRef(null);
  const cardRef = useRef(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    const headerHeight = document.querySelector('header')?.offsetHeight ?? 0;
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    if (top < headerHeight) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [current, path.length]);

  // ── actions ────────────────────────────────────────────────────────────────
  const chooseService = (id) => {
    if (id !== serviceId) setAnswers({}); // a different service means different questions
    setServiceId(id);
    setPath(startPath(id));
  };

  const answer = (stepId, label) => {
    setAnswers((prev) => ({ ...prev, [stepId]: label }));
    const next = getNextStepId(flow, stepId, label);
    setPath((prev) => [...prev, next ?? DETAILS]);
  };

  // "Select all that apply" steps: tapping toggles an answer (kept in the same
  // order as the options); Continue moves on.
  const toggle = (stepId, label) => {
    setAnswers((prev) => {
      const picked = Array.isArray(prev[stepId]) ? prev[stepId] : [];
      const nextPicked = picked.includes(label) ? picked.filter((l) => l !== label) : [...picked, label];
      const order = flow.steps[stepId].options.map((o) => normaliseOption(o).label);
      const sorted = order.filter((l) => nextPicked.includes(l));
      const { [stepId]: _removed, ...rest } = prev;
      return sorted.length ? { ...rest, [stepId]: sorted } : rest;
    });
  };

  const continueFrom = (stepId) => {
    const next = getNextStepId(flow, stepId, answers[stepId]);
    setPath((prev) => [...prev, next ?? DETAILS]);
  };

  const goBack = () => setPath((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));

  const editStep = (stepId) => setPath((prev) => prev.slice(0, prev.indexOf(stepId) + 1));

  const restart = () => {
    setServiceId(null);
    setPath([SERVICE]);
    setAnswers({});
    setContact(emptyContact);
    setStatus('idle');
    setErrorMessage('');
  };

  // Only the answers on the path actually taken (an answer given on a branch
  // the client later backed out of is ignored).
  const summary = path
    .filter((id) => flow?.steps[id] && answers[id])
    .map((id) => ({ stepId: id, question: flow.steps[id].question, answer: formatAnswer(answers[id]) }));

  const submit = async () => {
    if (contact.company) {
      // Spam trap was filled in – pretend success, send nothing.
      setPath((prev) => [...prev, DONE]);
      return;
    }
    setStatus('sending');
    setErrorMessage('');
    try {
      await submitEnquiry({
        serviceId,
        answers: Object.fromEntries(summary.map(({ stepId, answer: a }) => [stepId, a])),
        contact: {
          name: contact.name.trim(),
          phone: contact.phone.trim(),
          email: contact.email.trim(),
          notes: contact.notes.trim(),
        },
      });
      setStatus('idle');
      setPath((prev) => [...prev, DONE]);
    } catch (err) {
      console.error(err);
      setErrorMessage(err instanceof EnquiryError ? err.message : '');
      setStatus('error');
    }
  };

  // ── progress: service choice + questions on the current branch + details ───
  const questionCount = flow ? countRemainingSteps(flow, flow.start, answers) : 0;
  const totalSteps = flow ? questionCount + 2 : 0;
  const stepNumber = current === DETAILS ? totalSteps : path.length;

  // ── render ─────────────────────────────────────────────────────────────────
  let body;
  if (current === DONE) {
    body = <ThankYou onRestart={restart} headingRef={headingRef} />;
  } else if (current === DETAILS) {
    body = (
      <ContactStep
        serviceName={service.name}
        summary={summary}
        contact={contact}
        onChange={setContact}
        onEdit={editStep}
        onSubmit={submit}
        status={status}
        errorMessage={errorMessage}
        headingRef={headingRef}
      />
    );
  } else if (current === SERVICE) {
    body = (
      <div key={SERVICE} className="animate-fade-up">
        <WelcomeBanner greeting={welcomeMessage.greeting} text={welcomeMessage.text} />
        <h2 ref={headingRef} tabIndex={-1} className="mt-6 text-center text-question text-ink outline-none">
          {welcomeMessage.question}
        </h2>
        <span
          aria-hidden="true"
          className="mx-auto mt-3 block h-0.5 w-24 rounded-full bg-linear-to-r from-gold/0 via-gold to-gold/0 sm:w-32"
        />
        <div role="radiogroup" aria-label={welcomeMessage.question} className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2 lg:max-xl:gap-2.5">
          {services.map((s) => (
            <OptionButton
              key={s.id}
              label={s.name}
              image={s.image}
              selected={s.id === serviceId}
              onSelect={() => chooseService(s.id)}
            />
          ))}
        </div>
      </div>
    );
  } else {
    const step = getStep(flow, current);
    const picked = step.multiple ? (answers[current] ?? []) : [];
    body = (
      <div key={current} className="animate-fade-up">
        <p className="text-eyebrow uppercase text-mocha">{service.name}</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-2 text-question text-ink outline-none">
          {step.question}
        </h2>
        {step.multiple && (
          <p id={`${current}-hint`} className="mt-2 text-body-sm text-mocha">
            Select all that apply.
          </p>
        )}
        <div
          role={step.multiple ? 'group' : 'radiogroup'}
          aria-label={step.question}
          aria-describedby={step.multiple ? `${current}-hint` : undefined}
          className="mt-5 grid gap-2.5 sm:mt-6 sm:gap-3 min-[560px]:grid-cols-2 min-[560px]:[&>:last-child:nth-child(odd)]:col-span-2"
        >
          {step.options.map(normaliseOption).map((o) =>
            step.multiple ? (
              <OptionButton
                key={o.label}
                multiple
                label={o.label}
                selected={picked.includes(o.label)}
                onSelect={() => toggle(current, o.label)}
              />
            ) : (
              <OptionButton
                key={o.label}
                label={o.label}
                selected={answers[current] === o.label}
                onSelect={() => answer(current, o.label)}
              />
            ),
          )}
        </div>
        {step.multiple && (
          <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p aria-live="polite" className="text-center text-body-sm text-mocha sm:text-left">
              {picked.length === 0
                ? 'Choose at least one to continue.'
                : `${picked.length} selected`}
            </p>
            <button
              type="button"
              onClick={() => continueFrom(current)}
              disabled={picked.length === 0}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 py-3 text-label text-cream transition-colors hover:bg-mocha disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/70"
            >
              Continue <HiArrowRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={cardRef} className="relative isolate flex flex-1 scroll-mt-4 flex-col overflow-hidden rounded-3xl border border-gold/25 bg-[#fffdf9] p-4 shadow-xl shadow-ink/5 min-[400px]:p-5 sm:rounded-[2rem] sm:p-8">
      {/* Soft lotus in the background (the welcome step has its own banner). */}
      {current !== SERVICE && (
        <LotusWatermark className="pointer-events-none absolute top-10 -right-36 -z-10 w-[22rem] -rotate-[18deg] opacity-40 sm:-right-40 sm:w-[34rem] sm:opacity-50 lg:top-1/2 lg:-translate-y-[60%]" />
      )}
      {/* Phones & tablets: a slim photo strip for this step (computers show the
          photo beside the form; the welcome step has its own thumbnails). */}
      {photo && current !== SERVICE && (
        <div className="-mx-4 -mt-4 mb-5 h-24 shrink-0 [@media(min-height:700px)]:h-36 overflow-hidden bg-ink min-[400px]:-mx-5 min-[400px]:-mt-5 sm:-mx-8 sm:-mt-8 sm:mb-7 sm:h-44! lg:hidden [@media(max-height:560px)]:hidden">
          <img
            key={photo}
            src={photo}
            alt=""
            loading="lazy"
            className="animate-fade-up h-full w-full object-cover"
            style={{ objectPosition: getStripFocus(photo) }}
          />
        </div>
      )}
      {current !== DONE && (
        <div className="mb-6 flex items-center gap-3 sm:gap-6">
          <div className="flex-1">
            <ProgressBar current={stepNumber} total={totalSteps} />
          </div>
          {path.length > 1 && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back to the previous question"
              className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-gold bg-white px-4 text-label text-ink shadow-sm shadow-gold/20 transition-colors hover:border-ink hover:bg-ink hover:text-cream sm:px-5"
            >
              <HiArrowLeft aria-hidden="true" className="text-base transition-transform group-hover:-translate-x-0.5" />
              Back
            </button>
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col justify-center">{body}</div>
    </div>
  );
}
