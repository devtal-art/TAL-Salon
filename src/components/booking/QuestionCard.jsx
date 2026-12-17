import { useId, useState } from 'react';
import { HiChevronDown } from 'react-icons/hi';
import { getPhoto } from '../../data/photos';
import { isDateAnswer, normaliseOption, toggleAnswer } from '../../lib/flowEngine';
import DatePicker from './DatePicker';
import OptionButton from './OptionButton';

/**
 * One question with its answers.
 * `service` ({ name, icon }) turns it into a service's main card: its name on top,
 * answers with photos, and an arrow that folds them away.
 * `about` is a service's name above the question, for a card away from its main card.
 * `onAnswer` gets the new answer, or null when it is taken back.
 */
export default function QuestionCard({ id, step, answer, onAnswer, missing, service, about }) {
  const uid = useId();
  const [open, setOpen] = useState(true);
  const [pickingDate, setPickingDate] = useState(false); // "Pick a Date" was tapped
  const dateChosen = isDateAnswer(answer);
  const showDate = pickingDate || dateChosen;
  const showOptions = !service || open || missing;

  const choose = (option) => {
    if (step.multiple) {
      const picked = toggleAnswer(step, answer, option.label);
      onAnswer(picked.length ? picked : null);
    } else if (option.date) {
      if (showDate) return;
      setPickingDate(true);
      onAnswer(null); // until a date is chosen
    } else {
      setPickingDate(false);
      onAnswer(option.label);
    }
  };
  const isSelected = (option) => {
    if (step.multiple) return Boolean(answer?.includes(option.label));
    return option.date ? showDate : answer === option.label;
  };

  const hint = step.multiple ? 'Select all that apply' : null;
  const Icon = service?.icon;

  return (
    <section
      data-question={id}
      className={`@container animate-fade-up scroll-mt-24 overflow-hidden rounded-2xl border bg-[#fffdf9]/95 shadow-md shadow-ink/5 ${
        missing ? 'border-red-700' : 'border-gold/30'
      }`}
    >
      {service ? (
        <button
          type="button"
          onClick={() => setOpen(!showOptions)}
          aria-expanded={showOptions}
          aria-controls={`${uid}-options`}
          className="flex w-full items-center gap-3 p-4 text-left"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f6ead7] text-xl text-[#8a6a3d]">
            <Icon aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-h4 font-medium text-ink">{service.name}</span>
            <span id={`${uid}-q`} className="block text-body-sm leading-snug text-mocha">
              {step.question}
            </span>
          </span>
          <HiChevronDown
            aria-hidden="true"
            className={`shrink-0 text-xl text-mocha transition-transform ${showOptions ? 'rotate-180' : ''}`}
          />
        </button>
      ) : (
        <>
          {about && <p className="px-4 pt-4 text-caption text-[#8a6a3d]">{about}</p>}
          <h3
            id={`${uid}-q`}
            className={`px-4 text-[1.1875rem] leading-snug text-ink sm:text-[1.3125rem] ${about ? 'pt-0.5' : 'pt-4'}`}
          >
            {step.question}
          </h3>
        </>
      )}
      {showOptions && (
        <div id={`${uid}-options`} className={`px-4 pb-4 ${service ? '' : hint || missing ? 'pt-1' : 'pt-3'}`}>
          {(hint || missing) && (
            <p id={`${uid}-hint`} className={`mb-2.5 text-caption ${missing ? 'text-red-700' : 'text-mocha'}`}>
              {missing ? `Please answer this question${hint ? ` – ${hint.toLowerCase()}` : ''}.` : `${hint}.`}
            </p>
          )}
          <div
            role={step.multiple ? 'group' : 'radiogroup'}
            aria-labelledby={`${uid}-q`}
            aria-describedby={hint || missing ? `${uid}-hint` : undefined}
            className={
              service
                ? 'grid gap-2 @2xl:grid-cols-2'
                : 'grid gap-2 @sm:grid-cols-2 @sm:[&>:last-child:nth-child(odd)]:col-span-2 @3xl:grid-cols-3 @3xl:[&>:last-child:nth-child(odd)]:col-span-1'
            }
          >
            {step.options.map(normaliseOption).map((o) => (
              <OptionButton
                key={o.label}
                label={o.label}
                note={o.note}
                photo={o.photo && getPhoto(o.photo)}
                size={service ? 'row' : 'compact'}
                multiple={step.multiple}
                selected={isSelected(o)}
                onSelect={() => choose(o)}
              />
            ))}
          </div>
          {showDate && <DatePicker value={dateChosen ? answer : ''} openCalendar={pickingDate} onChange={onAnswer} />}
        </div>
      )}
    </section>
  );
}
