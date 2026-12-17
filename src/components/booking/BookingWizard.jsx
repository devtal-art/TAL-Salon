import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HiArrowLeft, HiArrowRight } from 'react-icons/hi';
import { LuFlower2, LuGem, LuHand, LuScissors } from 'react-icons/lu';
import { bookingFlows, clientTypes, sharedVisit, welcomeMessage } from '../../data/bookingFlow';
import { getPhoto, servicePhotos } from '../../data/photos';
import { bookingOrder, clientPhotos, getService } from '../../data/services';
import { askedSteps, combineFlows, formatAnswer, keepValidAnswers, normaliseOption } from '../../lib/flowEngine';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { EnquiryError, submitEnquiry } from '../../lib/submitEnquiry';
import BookingBanner from './BookingBanner';
import ColumnEnd from './ColumnEnd';
import ContactStep from './ContactStep';
import OptionButton from './OptionButton';
import QuestionCard from './QuestionCard';
import { SelectionCard } from './Selection';
import ServicePicker from './ServicePicker';
import SideColumn from './SideColumn';
import SidePhoto from './SidePhoto';
import ThankYou from './ThankYou';
import WelcomeBanner from './WelcomeBanner';
import LotusWatermark from '../decor/LotusWatermark';
import SilkWaves from '../decor/SilkWaves';

// The pages of the form, in order.
const WHO = 'who'; // Women / Men
const SERVICE = 'service'; // one or more services
const QUESTIONS = 'questions'; // each service's own questions, side by side
const VISIT = 'visit'; // date and place, once for all services
const DETAILS = 'details'; // contact details
const DONE = 'done';
const pages = [WHO, SERVICE, QUESTIONS, VISIT, DETAILS, DONE];

const emptyContact = { name: '', phone: '', email: '', notes: '', company: '' };

const serviceIcons = { bridal: LuGem, hair: LuScissors, skin: LuFlower2, nails: LuHand };

const backClass =
  'group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-gold bg-white px-5 text-label text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream';
const continueClass =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-7 py-3 text-label text-cream transition-colors hover:bg-mocha disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/70';

/**
 * The booking form. Which questions are asked is decided by the IF / ELSE rules
 * in bookingFlow.js; `page` is the page on screen.
 * The page around it (BookPage) is told about every move through `onPositionChange`.
 */
export default function BookingWizard({ initialClientId = null, initialServiceId = null, onPositionChange, photo }) {
  const [clientId, setClientId] = useState(initialClientId); // 'women' or 'men', once chosen
  const [serviceIds, setServiceIds] = useState(initialServiceId ? [initialServiceId] : []);
  const [page, setPage] = useState(initialClientId ? SERVICE : WHO);
  const [given, setGiven] = useState({}); // every answer, also of services that were taken out again
  const [selections, setSelections] = useState(0); // counts every answer chosen; each one changes the side photo
  const [showMissing, setShowMissing] = useState(false); // Continue was pressed with questions left
  const [contact, setContact] = useState(emptyContact);
  const [status, setStatus] = useState('idle'); // idle | sending | error
  const [errorMessage, setErrorMessage] = useState('');

  const twoColumns = useMediaQuery('(min-width: 768px)');

  const client = clientTypes.find((c) => c.id === clientId);
  const flow = client && serviceIds.length ? combineFlows(bookingFlows[clientId], serviceIds, sharedVisit) : null;
  const answers = flow ? keepValidAnswers(flow, given) : {};
  const asked = flow ? askedSteps(flow, answers) : [];
  const nameOf = (id) => getService(id, clientId).name;

  // The photo shown belongs to this service; the title is for the card beside the form.
  const photoServiceId = page === QUESTIONS ? serviceIds[0] : page === VISIT ? serviceIds.at(-1) : null;
  const title =
    page === DETAILS || page === DONE
      ? serviceIds.length === 1
        ? nameOf(serviceIds[0])
        : `${serviceIds.length} Services Together`
      : null;

  // Before the screen is painted, so the layout around the form changes together with it.
  useLayoutEffect(() => {
    onPositionChange?.({ clientId, serviceId: photoServiceId, stepId: page, title });
  }, [clientId, photoServiceId, page, title, onPositionChange]);

  // On every new page: move keyboard / screen-reader focus to its heading and
  // bring its top into view.
  const headingRef = useRef(null);
  const topRef = useRef(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    const headerHeight = document.querySelector('header')?.offsetHeight ?? 0;
    const top = topRef.current?.getBoundingClientRect().top ?? 0;
    if (top < headerHeight) topRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [page]);

  // ── actions ────────────────────────────────────────────────────────────────
  const goTo = (next) => {
    setShowMissing(false);
    setPage(next);
  };
  const goBack = () => goTo(pages[pages.indexOf(page) - 1]);

  const chooseClient = (id) => {
    if (id !== clientId) setGiven({}); // women and men get different questions
    setClientId(id);
    goTo(SERVICE);
  };

  // Adds or removes a service. On the question pages, a new service has its own
  // questions to answer first, and without any service the client chooses again.
  const toggleService = (id) => {
    const adding = !serviceIds.includes(id);
    const next = bookingOrder.filter((s) => (s === id ? adding : serviceIds.includes(s)));
    setServiceIds(next);
    if (!next.length) goTo(SERVICE);
    else if (adding && page === VISIT) goTo(QUESTIONS);
  };

  const setAnswer = (stepId, value) => {
    const before = [answers[stepId]].flat();
    if (value && [value].flat().some((label) => !before.includes(label))) setSelections((n) => n + 1);
    setGiven((prev) => {
      const { [stepId]: _old, ...rest } = prev;
      return value === null ? rest : { ...rest, [stepId]: value };
    });
  };

  // The questions on this page; Continue points to the first one still open.
  const pageSteps = asked.filter((id) => (page === VISIT ? flow.steps[id].last : !flow.steps[id].last));
  const openSteps = pageSteps.filter((id) => !answers[id]);
  const continueFromQuestions = () => {
    if (!openSteps.length) {
      goTo(page === QUESTIONS ? VISIT : DETAILS);
      return;
    }
    setShowMissing(true);
    const card = topRef.current.querySelector(`[data-question="${openSteps[0]}"]`);
    card.scrollIntoView({ block: 'nearest' });
    // After the card has unfolded.
    requestAnimationFrame(() => card.querySelector('[role=radio], [role=checkbox]')?.focus({ preventScroll: true }));
  };

  const restart = () => {
    setClientId(null);
    setServiceIds([]);
    setGiven({});
    setContact(emptyContact);
    setStatus('idle');
    setErrorMessage('');
    goTo(WHO);
  };

  const submit = async () => {
    if (contact.company) {
      // Spam trap was filled in – pretend success, send nothing.
      goTo(DONE);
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
            asked.flatMap((stepId) =>
              flow.steps[stepId].sources
                .filter((source) => source.serviceId === id)
                .map((source) => [source.stepId, formatAnswer(answers[stepId])]),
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
      goTo(DONE);
    } catch (err) {
      console.error(err);
      setErrorMessage(err instanceof EnquiryError ? err.message : '');
      setStatus('error');
    }
  };

  // ── "Your Selection" ───────────────────────────────────────────────────────
  const items = serviceIds.map((id) => {
    const { name, photo: own, formPhoto } = getService(id, clientId);
    const mainId = `${id}/${bookingFlows[clientId]?.[id].start}`;
    const main = answers[mainId];
    const mainOption = main && flow.steps[mainId].options.map(normaliseOption).find((o) => [main].flat().includes(o.label));
    return {
      id,
      name,
      title: main ? formatAnswer(main) : null,
      photo: mainOption?.photo ? getPhoto(mainOption.photo) : (formPhoto ?? own),
      tags: [
        ...new Set(
          asked
            .filter((s) => s !== mainId && flow.steps[s].serviceId === id && !flow.steps[s].last && answers[s])
            .flatMap((s) => answers[s]),
        ),
      ],
    };
  });
  const lastAnswers = asked.filter((id) => flow.steps[id].last && answers[id]);
  const eventStep = lastAnswers.find((id) => id.endsWith('/eventDate'));
  const visit = {
    event: eventStep ? formatAnswer(answers[eventStep]) : null,
    details: lastAnswers.filter((id) => id !== eventStep).map((id) => formatAnswer(answers[id])),
  };
  // Without a place beside it, "Later" alone would not be clear.
  if (visit.details.length === 1 && answers.visit) visit.details[0] = `Visit: ${visit.details[0]}`;

  // ── question pages: full width, "Your Selection" on the right ──────────────
  if (page === QUESTIONS || page === VISIT) {
    const card = (id, service, about) => (
      <QuestionCard
        key={id}
        id={id}
        step={flow.steps[id]}
        answer={answers[id]}
        onAnswer={(value) => setAnswer(id, value)}
        missing={showMissing && !answers[id]}
        service={service}
        about={about}
      />
    );
    // Each service's questions, divided over two columns (one on phones). The
    // services take turns: left, right, left, right. One without a neighbour uses
    // both: its first question on the left, the others on the right.
    const columns = twoColumns ? [[], []] : [[]];
    if (page === QUESTIONS) {
      serviceIds.forEach((id, i) => {
        const [main, ...others] = pageSteps.filter((s) => flow.steps[s].serviceId === id);
        const alone = twoColumns && i % 2 === 0 && i === serviceIds.length - 1;
        const left = columns[i % columns.length];
        left.push(card(main, { name: nameOf(id), icon: serviceIcons[id] }));
        (alone ? columns[1] : left).push(...others.map((s) => card(s, null, alone && i > 0 ? nameOf(id) : null)));
      });
      if (twoColumns && !columns[1].length) {
        columns[1].push(
          <p key="next" className="rounded-2xl border border-dashed border-gold/60 px-6 py-12 text-center text-body-sm text-mocha">
            Choose an answer to see the next question here.
          </p>,
        );
      }
    }
    return (
      <div
        ref={topRef}
        className="grid scroll-mt-4 grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-x-8"
      >
        <div key={page} className="animate-fade-up">
          <h2 ref={headingRef} tabIndex={-1} className="sr-only">
            {page === QUESTIONS ? 'Tell us what you would like' : 'Date and place'}
          </h2>
          <ServicePicker compact clientId={clientId} selected={serviceIds} onToggle={toggleService} label="Your services" />
          {page === QUESTIONS ? (
            <div className="mt-5 flex gap-4">
              {columns.map((cards, i) => (
                <div key={i} className="flex min-w-0 flex-1 flex-col gap-4">
                  {cards}
                  {columns.length > 1 && <ColumnEnd photo={getPhoto(servicePhotos[clientId])} />}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:[&>:last-child:nth-child(odd)]:col-span-2">
              {pageSteps.map((s) => card(s))}
            </div>
          )}
        </div>
        <SideColumn
          photo={<SidePhoto clientId={clientId} serviceIds={serviceIds} selections={selections} bannerSrc={photo.src} />}
        >
          <SelectionCard items={items} visit={visit} onRemove={toggleService}>
            {showMissing && openSteps.length > 0 && (
              <p role="alert" className="pb-3 text-body-sm text-red-700">
                {openSteps.length === 1 ? '1 question is' : `${openSteps.length} questions are`} still waiting for your answer.
              </p>
            )}
            <div className="flex gap-2.5 pt-1">
              <button type="button" onClick={goBack} className={backClass}>
                <HiArrowLeft aria-hidden="true" /> Back
              </button>
              <button type="button" onClick={continueFromQuestions} className={`flex-1 ${continueClass} px-4!`}>
                Continue <HiArrowRight aria-hidden="true" />
              </button>
            </div>
          </SelectionCard>
        </SideColumn>
        <BookingBanner photo={photo} />
      </div>
    );
  }

  // ── all other pages: one card beside the photo ─────────────────────────────
  let body;
  if (page === DONE) {
    body = <ThankYou onRestart={restart} headingRef={headingRef} />;
  } else if (page === DETAILS) {
    body = (
      <ContactStep
        selection={{
          heading: `${serviceIds.length} ${serviceIds.length === 1 ? 'service' : 'services'} (${client.label})`,
          items,
          visit,
          onEditServices: () => goTo(SERVICE),
          onEditAnswers: () => goTo(QUESTIONS),
          onEditVisit: () => goTo(VISIT),
        }}
        contact={contact}
        onChange={setContact}
        onBack={goBack}
        onSubmit={submit}
        status={status}
        errorMessage={errorMessage}
        headingRef={headingRef}
      />
    );
  } else {
    const question = page === WHO ? welcomeMessage.clientQuestion : welcomeMessage.question;
    body = (
      <div key={page} className="animate-fade-up">
        {page === WHO && (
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
        {page === WHO ? (
          <div role="radiogroup" aria-label={question} className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2 lg:max-xl:gap-2.5 roomy:mt-8 roomy:gap-5">
            {clientTypes.map((c) => (
              <OptionButton
                key={c.id}
                size="large"
                label={c.label}
                photo={clientPhotos[c.id]}
                selected={c.id === clientId}
                onSelect={() => chooseClient(c.id)}
              />
            ))}
          </div>
        ) : (
          <>
            <p id="service-hint" className="mt-3 text-center text-body text-mocha">
              {welcomeMessage.questionHint}
            </p>
            <div className="mt-7 roomy:mt-10">
              <ServicePicker
                clientId={clientId}
                selected={serviceIds}
                onToggle={toggleService}
                label={question}
                describedBy="service-hint"
              />
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 roomy:mt-12">
              <button type="button" onClick={goBack} className={backClass}>
                <HiArrowLeft aria-hidden="true" /> Back
              </button>
              <p aria-live="polite" className="order-first w-full text-center text-body-sm text-mocha sm:order-none sm:w-auto">
                {serviceIds.length
                  ? `${serviceIds.length} ${serviceIds.length === 1 ? 'service' : 'services'} selected`
                  : 'Choose at least one to continue.'}
              </p>
              <button type="button" onClick={() => goTo(QUESTIONS)} disabled={!serviceIds.length} className={continueClass}>
                Continue <HiArrowRight aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div ref={topRef} className="relative isolate flex flex-1 scroll-mt-4 flex-col overflow-hidden rounded-3xl border border-gold/25 bg-[#fffdf9] p-4 shadow-xl shadow-ink/5 min-[400px]:p-5 sm:rounded-[2rem] sm:p-8">
      {/* Computers: the card is as tall as the photo beside it – silk waves in two
          corners and a lotus rising from the bottom edge fill the empty space. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
        <SilkWaves className="absolute top-0 left-0 h-[28rem] w-[28rem] opacity-90" />
        <SilkWaves corner="bottom-right" className="absolute right-0 bottom-0 h-[26rem] w-[26rem] opacity-70" />
        <LotusWatermark className="absolute -bottom-2 left-1/2 w-[min(34rem,75%)] -translate-x-1/2 opacity-55" />
      </div>
      {/* Phones & tablets, last steps: one soft lotus and a slim photo strip
          (computers show the photo beside the form). */}
      {(page === DETAILS || page === DONE) && (
        <>
          <LotusWatermark className="pointer-events-none absolute top-10 -right-36 -z-10 w-[22rem] -rotate-[18deg] opacity-40 sm:-right-40 sm:w-[34rem] sm:opacity-50 lg:hidden" />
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
        </>
      )}
      <div className="flex flex-1 flex-col justify-center">{body}</div>
    </div>
  );
}
