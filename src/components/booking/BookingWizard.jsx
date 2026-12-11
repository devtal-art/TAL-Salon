import { useEffect, useRef, useState } from 'react';
import { HiArrowLeft, HiArrowRight, HiCheck } from 'react-icons/hi';
import { bookingFlows, clientTypes, sharedVisit, welcomeMessage } from '../../data/bookingFlow';
import { clientPhotos, getService, services } from '../../data/services';
import {
  combineFlows,
  countRemainingSteps,
  formatAnswer,
  getNextStepId,
  getStep,
  isDateAnswer,
  keepValidAnswers,
  normaliseOption,
} from '../../lib/flowEngine';
import { EnquiryError, submitEnquiry } from '../../lib/submitEnquiry';
import DatePicker from './DatePicker';
import OptionButton from './OptionButton';
import ProgressBar from './ProgressBar';
import ContactStep from './ContactStep';
import ThankYou from './ThankYou';
import WelcomeBanner from './WelcomeBanner';
import LotusWatermark from '../decor/LotusWatermark';
import SilkWaves from '../decor/SilkWaves';

// Special step ids around the service-specific questions.
const WHO = 'who';
const SERVICE = 'service';
const DETAILS = 'details';
const DONE = 'done';

const emptyContact = { name: '', phone: '', email: '', notes: '', company: '' };

const serviceOrder = services.map((s) => s.id);

const flowFor = (clientId, serviceIds) =>
  clientId && serviceIds.length ? combineFlows(bookingFlows[clientId], serviceIds, sharedVisit) : null;

// Shown above the questions when several services are chosen: every service's
// name, with the finished ones ticked and the current one highlighted.
function ChosenServices({ names, current }) {
  return (
    <div className="mb-5">
      <p className="text-eyebrow uppercase text-mocha">Your {names.length} selected services</p>
      <ol className="mt-2.5 flex flex-wrap gap-2">
        {names.map((name, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li
              key={name}
              aria-current={active ? 'step' : undefined}
              className={`inline-flex items-center gap-2 rounded-full border py-1 pr-3.5 pl-1 text-body-sm ${
                active
                  ? 'border-ink bg-ink font-medium text-cream shadow-md shadow-ink/15'
                  : done
                    ? 'border-gold bg-[#f6ead7] text-ink'
                    : 'border-rose bg-white text-mocha'
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-caption font-medium ${
                  active || done ? 'bg-gold text-ink' : 'border border-rose text-mocha'
                }`}
              >
                {done ? <HiCheck className="h-4 w-4" /> : i + 1}
              </span>
              {name}
              {done && <span className="sr-only">(done)</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// Below "select all that apply" choices: how many are picked, and Continue.
function ContinueBar({ count, noun = '', onContinue }) {
  return (
    <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite" className="text-center text-body-sm text-mocha sm:text-left">
        {count === 0 ? 'Choose at least one to continue.' : `${count} ${noun && `${noun}${count > 1 ? 's' : ''} `}selected`}
      </p>
      <button
        type="button"
        onClick={onContinue}
        disabled={count === 0}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-8 py-3 text-label text-cream transition-colors hover:bg-mocha disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/70"
      >
        Continue <HiArrowRight aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * The step-by-step booking form.
 * `path` is the list of steps the client has walked through; the last entry is
 * the step on screen. Going back pops it, answering pushes the next step
 * (decided by the IF / ELSE rules in bookingFlow.js).
 */
export default function BookingWizard({ initialClientId = null, initialServiceId = null, onPositionChange, photo }) {
  const [clientId, setClientId] = useState(initialClientId); // 'women' or 'men', once chosen
  const [serviceIds, setServiceIds] = useState(initialServiceId ? [initialServiceId] : []);
  const [path, setPath] = useState(initialClientId ? [WHO, SERVICE] : [WHO]);
  const [answers, setAnswers] = useState({});
  const [editing, setEditing] = useState(false); // changing an earlier answer from the last step
  const [pickingDate, setPickingDate] = useState(false); // "Pick a Date" was just tapped
  const [contact, setContact] = useState(emptyContact);
  const [status, setStatus] = useState('idle'); // idle | sending | error
  const [errorMessage, setErrorMessage] = useState('');

  const current = path[path.length - 1];
  const client = clientTypes.find((c) => c.id === clientId);
  const flow = flowFor(clientId, serviceIds);
  const nameOf = (id) => getService(id, clientId).name;

  // The service this step is about, and the title beside the form.
  const choosing = current === WHO || current === SERVICE;
  const currentStep = flow && !choosing ? getStep(flow, current) : null;
  const activeServiceId = currentStep?.serviceId ?? null;
  let title = null;
  if (flow && !choosing) {
    const oneService = serviceIds.length === 1 ? serviceIds[0] : currentStep?.sources.length === 1 ? activeServiceId : null;
    title = oneService ? nameOf(oneService) : `${serviceIds.length} Services Together`;
  }

  useEffect(() => {
    onPositionChange?.({ clientId, serviceId: activeServiceId, stepId: current, title });
  }, [clientId, activeServiceId, current, title, onPositionChange]);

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
  const chooseClient = (id) => {
    if (id !== clientId) setAnswers({}); // women and men get different questions
    setClientId(id);
    setPath([WHO, SERVICE]);
  };

  // Tapping a service adds or removes it.
  const toggleService = (id) =>
    setServiceIds((prev) => serviceOrder.filter((s) => (s === id ? !prev.includes(s) : prev.includes(s))));

  // Answers for services that are still chosen are kept.
  const continueFromServices = () => {
    const kept = keepValidAnswers(flow, answers);
    setAnswers(kept);
    advance([WHO, SERVICE], flow.start, kept);
  };

  // Goes to the next step. After editing an earlier answer, skips ahead past the
  // questions that are already answered, to the first new one (or the last step).
  const advance = (walked, next, given) => {
    setPickingDate(false);
    const nextPath = [...walked, next ?? DETAILS];
    if (editing) {
      let step = next;
      while (step && given[step]) {
        step = getNextStepId(flow, step, given[step], pickAnswers(nextPath, given));
        nextPath.push(step ?? DETAILS);
      }
      setEditing(false);
    }
    setPath(nextPath);
  };

  // Answers on the path actually taken: an answer given on a branch the client
  // later backed out of is ignored.
  const pickAnswers = (steps, given) =>
    Object.fromEntries(steps.filter((id) => flow?.steps[id] && given[id]).map((id) => [id, given[id]]));
  const pathAnswers = pickAnswers(path, answers);

  const answer = (stepId, label) => {
    const given = { ...answers, [stepId]: label };
    setAnswers(given);
    advance(path, getNextStepId(flow, stepId, label, pathAnswers), given);
  };

  // "Select all that apply" steps: tapping toggles an answer (kept in the same
  // order as the options); Continue moves on.
  const toggle = (stepId, label) => {
    setAnswers((prev) => {
      const picked = Array.isArray(prev[stepId]) ? prev[stepId] : [];
      const options = flow.steps[stepId].options.map(normaliseOption);
      const isExclusive = (l) => options.some((o) => o.label === l && o.exclusive);
      let nextPicked;
      if (picked.includes(label)) nextPicked = picked.filter((l) => l !== label);
      else if (isExclusive(label)) nextPicked = [label];
      else nextPicked = [...picked.filter((l) => !isExclusive(l)), label];
      const sorted = options.map((o) => o.label).filter((l) => nextPicked.includes(l));
      const { [stepId]: _removed, ...rest } = prev;
      return sorted.length ? { ...rest, [stepId]: sorted } : rest;
    });
  };

  const continueFrom = (stepId) => {
    advance(path, getNextStepId(flow, stepId, answers[stepId], pathAnswers), answers);
  };

  const goBack = () => {
    setPickingDate(false);
    setEditing(false);
    setPath((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const editStep = (stepId) => {
    setEditing(true);
    setPath((prev) => prev.slice(0, prev.indexOf(stepId) + 1));
  };

  const restart = () => {
    setPickingDate(false);
    setClientId(null);
    setServiceIds([]);
    setEditing(false);
    setPath([WHO]);
    setAnswers({});
    setContact(emptyContact);
    setStatus('idle');
    setErrorMessage('');
  };

  // The answers, grouped by service for the last step ("When" is a group of its own).
  const summary = [];
  for (const [id, given] of Object.entries(pathAnswers)) {
    const { question, sources, serviceId } = flow.steps[id];
    const groupTitle = sources.length > 1 ? 'Your visit' : nameOf(serviceId);
    let group = summary.find((g) => g.title === groupTitle);
    if (!group) summary.push((group = { title: groupTitle, items: [] }));
    group.items.push({ stepId: id, question, answer: formatAnswer(given) });
  }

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
        clientType: client.label,
        services: serviceIds.map((id) => ({
          serviceId: id,
          answers: Object.fromEntries(
            Object.entries(pathAnswers).flatMap(([stepId, given]) =>
              flow.steps[stepId].sources
                .filter((source) => source.serviceId === id)
                .map((source) => [source.stepId, formatAnswer(given)]),
            ),
          ),
        })),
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

  // ── progress: who + service choice + questions on the current branch + details ───
  const questionCount = flow ? countRemainingSteps(flow, flow.start, answers) : 0;
  const totalSteps = flow ? questionCount + 3 : 0;
  const stepNumber = current === DETAILS ? totalSteps : path.length;

  // ── render ─────────────────────────────────────────────────────────────────
  let body;
  if (current === DONE) {
    body = <ThankYou onRestart={restart} headingRef={headingRef} />;
  } else if (current === DETAILS) {
    body = (
      <ContactStep
        serviceName={`${serviceIds.length > 1 ? `${serviceIds.length} services` : nameOf(serviceIds[0])} (${client.label})`}
        serviceNames={serviceIds.map(nameOf)}
        summary={summary}
        contact={contact}
        onChange={setContact}
        onEdit={editStep}
        onEditServices={() => editStep(SERVICE)}
        onSubmit={submit}
        status={status}
        errorMessage={errorMessage}
        headingRef={headingRef}
      />
    );
  } else if (choosing) {
    const question = current === WHO ? welcomeMessage.clientQuestion : welcomeMessage.question;
    body = (
      <div key={current} className="animate-fade-up">
        {current === WHO && (
          <div className="mb-6">
            <WelcomeBanner greeting={welcomeMessage.greeting} text={welcomeMessage.text} />
          </div>
        )}
        <h2 ref={headingRef} tabIndex={-1} className="text-center text-question text-ink outline-none">
          {question}
        </h2>
        <span
          aria-hidden="true"
          className="mx-auto mt-3 block h-0.5 w-24 rounded-full bg-linear-to-r from-gold/0 via-gold to-gold/0 sm:w-32"
        />
        {current === SERVICE && (
          <p id="service-hint" className="mt-3 text-center text-body-sm text-mocha">{welcomeMessage.questionHint}</p>
        )}
        <div
          role={current === SERVICE ? 'group' : 'radiogroup'}
          aria-label={question}
          aria-describedby={current === SERVICE ? 'service-hint' : undefined}
          className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2 lg:max-xl:gap-2.5 roomy:mt-8 roomy:gap-5"
        >
          {current === WHO
            ? clientTypes.map((c) => (
                <OptionButton
                  key={c.id}
                  label={c.label}
                  photo={clientPhotos[c.id]}
                  selected={c.id === clientId}
                  onSelect={() => chooseClient(c.id)}
                />
              ))
            : services.map(({ id }) => {
                const { name, photo: thumbnail } = getService(id, clientId);
                return (
                  <OptionButton
                    key={id}
                    multiple
                    label={name}
                    photo={thumbnail}
                    selected={serviceIds.includes(id)}
                    onSelect={() => toggleService(id)}
                  />
                );
              })}
        </div>
        {current === SERVICE && (
          <ContinueBar count={serviceIds.length} noun="service" onContinue={continueFromServices} />
        )}
      </div>
    );
  } else {
    const step = currentStep;
    const picked = step.multiple ? (answers[current] ?? []) : [];
    const dateChosen = isDateAnswer(answers[current]);
    const showDate = pickingDate || dateChosen;
    body = (
      <div key={current} className="animate-fade-up">
        {serviceIds.length > 1 ? (
          <ChosenServices
            names={serviceIds.map(nameOf)}
            // The last question ("When would you like to visit?") is about all of them.
            current={current === 'visit' ? serviceIds.length : serviceIds.indexOf(step.serviceId)}
          />
        ) : (
          <p className="text-eyebrow uppercase text-mocha">{nameOf(step.serviceId)}</p>
        )}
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
          className="mt-5 grid gap-2.5 sm:mt-6 sm:gap-3 min-[560px]:grid-cols-2 min-[560px]:[&>:last-child:nth-child(odd)]:col-span-2 roomy:mt-8 roomy:gap-4"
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
                selected={o.date ? showDate : !showDate && answers[current] === o.label}
                onSelect={() => (o.date ? setPickingDate(true) : answer(current, o.label))}
              />
            ),
          )}
        </div>
        {showDate && (
          <DatePicker
            value={dateChosen ? answers[current] : ''}
            openCalendar={pickingDate}
            onContinue={(date) => answer(current, date)}
          />
        )}
        {step.multiple && <ContinueBar count={picked.length} onContinue={() => continueFrom(current)} />}
      </div>
    );
  }

  return (
    <div ref={cardRef} className="relative isolate flex flex-1 scroll-mt-4 flex-col overflow-hidden rounded-3xl border border-gold/25 bg-[#fffdf9] p-4 shadow-xl shadow-ink/5 min-[400px]:p-5 sm:rounded-[2rem] sm:p-8">
      {/* Computers: the card is as tall as the photo beside it, so short questions
          leave empty space – silk waves in two corners and a lotus rising from
          the bottom edge fill it on every step. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
        <SilkWaves className="absolute top-0 left-0 h-[28rem] w-[28rem] opacity-90" />
        <SilkWaves corner="bottom-right" className="absolute right-0 bottom-0 h-[26rem] w-[26rem] opacity-70" />
        <LotusWatermark className="absolute -bottom-2 left-1/2 w-[min(34rem,75%)] -translate-x-1/2 opacity-55" />
      </div>
      {/* Phones & tablets: one soft lotus (the first two steps have their own photos). */}
      {current !== WHO && current !== SERVICE && (
        <LotusWatermark className="pointer-events-none absolute top-10 -right-36 -z-10 w-[22rem] -rotate-[18deg] opacity-40 sm:-right-40 sm:w-[34rem] sm:opacity-50 lg:hidden" />
      )}
      {/* Phones & tablets: a slim photo strip for this step (computers show the
          photo beside the form; the first two steps have their own thumbnails). */}
      {photo && current !== WHO && current !== SERVICE && (
        <div className="-mx-4 -mt-4 mb-5 h-24 shrink-0 [@media(min-height:700px)]:h-36 overflow-hidden bg-ink min-[400px]:-mx-5 min-[400px]:-mt-5 sm:-mx-8 sm:-mt-8 sm:mb-7 [@media(min-height:800px)]:h-44 sm:h-64! lg:hidden [@media(max-height:560px)]:hidden">
          <img
            key={photo.src}
            src={photo.src}
            alt=""
            loading="lazy"
            className="animate-fade-up h-full w-full object-cover"
            style={{ objectPosition: photo.stripFocus }}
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
