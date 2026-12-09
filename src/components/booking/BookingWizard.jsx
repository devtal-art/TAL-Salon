import { useEffect, useRef, useState } from 'react';
import { HiArrowLeft } from 'react-icons/hi';
import { bookingFlows, welcomeMessage } from '../../data/bookingFlow';
import { getService, services } from '../../data/services';
import { countRemainingSteps, getNextStepId, getStep, normaliseOption } from '../../lib/flowEngine';
import { EnquiryError, submitEnquiry } from '../../lib/submitEnquiry';
import OptionButton from './OptionButton';
import ProgressBar from './ProgressBar';
import ContactStep from './ContactStep';
import ThankYou from './ThankYou';
import WelcomeBanner from './WelcomeBanner';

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
export default function BookingWizard({ initialServiceId = null, onServiceChange }) {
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
    onServiceChange?.(serviceId);
  }, [serviceId, onServiceChange]);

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
    .map((id) => ({ stepId: id, question: flow.steps[id].question, answer: answers[id] }));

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
        <h2 ref={headingRef} tabIndex={-1} className="mt-7 text-center text-question text-ink outline-none sm:mt-9">
          {welcomeMessage.question}
        </h2>
        <span
          aria-hidden="true"
          className="mx-auto mt-3 block h-0.5 w-24 rounded-full bg-linear-to-r from-gold/0 via-gold to-gold/0 sm:w-32"
        />
        <div role="radiogroup" aria-label={welcomeMessage.question} className="mt-6 grid gap-3 sm:mt-8 sm:gap-4 md:grid-cols-2 lg:max-xl:grid-cols-1">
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
    body = (
      <div key={current} className="animate-fade-up">
        <p className="text-eyebrow uppercase text-mocha">{service.name}</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-2 text-question text-ink outline-none">
          {step.question}
        </h2>
        <div role="radiogroup" aria-label={step.question} className="mt-5 grid gap-2.5 sm:mt-6 sm:gap-3 min-[560px]:grid-cols-2">
          {step.options.map(normaliseOption).map((o) => (
            <OptionButton
              key={o.label}
              label={o.label}
              selected={answers[current] === o.label}
              onSelect={() => answer(current, o.label)}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={cardRef} className="scroll-mt-4 rounded-3xl border border-gold/25 bg-[#fffdf9] p-4 shadow-xl shadow-ink/5 min-[400px]:p-5 sm:rounded-[2rem] sm:p-8 lg:p-10">
      {current !== DONE && (
        <div className="mb-6 flex items-end gap-3 sm:mb-8 sm:gap-6">
          <div className="flex-1">
            <ProgressBar current={stepNumber} total={totalSteps} />
          </div>
          {path.length > 1 && (
            <button
              type="button"
              onClick={goBack}
              className="-mb-2 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-body-sm text-mocha hover:bg-rose/40 hover:text-ink"
            >
              <HiArrowLeft aria-hidden="true" /> Back
            </button>
          )}
        </div>
      )}
      {body}
    </div>
  );
}
