// Pure logic for walking a booking flow (no React here, so it is easy to test).

/** Options may be plain strings or { label, next } objects – normalise both. */
export const normaliseOption = (option) =>
  typeof option === 'string' ? { label: option, next: undefined } : option;

export const getStep = (flow, stepId) => flow?.steps[stepId];

/** A date as "2026-12-19" (the client's own calendar day, not UTC). */
export const toIsoDate = (date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

/** True for an answer the client picked from the calendar ("2026-12-19"). */
export const isDateAnswer = (answer) => typeof answer === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(answer);

/** How an answer is shown and saved: lists on one line, dates as "Sat, 19 Dec 2026". */
export function formatAnswer(answer) {
  if (Array.isArray(answer)) return answer.join(', ');
  if (!isDateAnswer(answer)) return answer;
  const [year, month, day] = answer.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const name = (options) => date.toLocaleDateString('en-US', options);
  return `${name({ weekday: 'short' })}, ${day} ${name({ month: 'short' })} ${year}`;
}

/**
 * The IF / ELSE rule: the chosen option's own `next` wins, otherwise the
 * step's default `next`. Returns null when the flow is finished.
 * A `multiple` (select-all-that-apply) step always uses the step's `next`.
 * Steps whose `showIf` rule is not met by the earlier `answers` are skipped.
 */
export function getNextStepId(flow, stepId, answer, answers = {}) {
  const step = getStep(flow, stepId);
  if (!step) return null;
  const chosen = step.multiple ? undefined : step.options.map(normaliseOption).find((o) => o.label === answer);
  let next = (chosen?.next !== undefined ? chosen.next : step.next) ?? null;

  const known = { ...answers, [stepId]: answer };
  while (next && !isAsked(getStep(flow, next), known)) next = getStep(flow, next).next ?? null;
  return next;
}

/**
 * Joins the flows of all the chosen services into one flow: first every service's
 * own questions, service after service, then the ones about date and place
 * (`last: true`). Step ids become "hair/hairLength", and each step lists its
 * `sources` – the service question(s) its answer belongs to.
 * "When would you like to visit?" is always the step "visit", asked once however
 * many services there are. Options covered by another chosen service are left out.
 */
export function combineFlows(flows, serviceIds, sharedVisit) {
  const steps = {};
  const isLast = (step) => Boolean(step.atEnd || step.visitTime);
  const findSteps = (test) =>
    serviceIds.flatMap((serviceId) =>
      Object.keys(flows[serviceId].steps)
        .filter((stepId) => test(flows[serviceId].steps[stepId]))
        .map((stepId) => ({ serviceId, stepId })),
    );
  const visits = findSteps((step) => step.visitTime);
  const lastIds = [
    ...findSteps((step) => step.atEnd).map(({ serviceId, stepId }) => `${serviceId}/${stepId}`),
    ...(visits.length ? ['visit'] : []),
  ];
  const startOf = (serviceId) => `${serviceId}/${flows[serviceId].start}`;

  serviceIds.forEach((serviceId, i) => {
    const flow = flows[serviceId];
    const after = serviceIds[i + 1] ? startOf(serviceIds[i + 1]) : (lastIds[0] ?? null);
    // Questions kept for the end are passed over here.
    const rename = (next) => {
      if (next === undefined) return undefined;
      let id = next;
      while (id && isLast(flow.steps[id])) id = flow.steps[id].next;
      return id ? `${serviceId}/${id}` : after;
    };
    for (const [stepId, step] of Object.entries(flow.steps)) {
      if (step.visitTime) continue;
      const id = `${serviceId}/${stepId}`;
      const all = step.options.map(normaliseOption);
      const options = all.filter((o) => !serviceIds.includes(o.coveredBy));
      const covered = options.length < all.length;
      steps[id] = {
        ...step,
        question: covered ? step.coveredQuestion : step.question,
        options: [...options, ...(covered ? [step.coveredOption] : [])].map((o) => ({
          ...o,
          next: step.atEnd ? undefined : rename(o.next),
        })),
        next: step.atEnd ? (lastIds[lastIds.indexOf(id) + 1] ?? null) : rename(step.next),
        showIf: step.showIf && { ...step.showIf, step: `${serviceId}/${step.showIf.step}` },
        last: isLast(step),
        serviceId,
        sources: [{ serviceId, stepId }],
      };
    }
  });

  if (visits.length) {
    const [{ serviceId, stepId }] = visits;
    const own = flows[serviceId].steps[stepId];
    const hasEvent = visits.length < serviceIds.length;
    const shared = {
      question: hasEvent ? sharedVisit.eventQuestion : sharedVisit.question,
      options: [
        ...sharedVisit.options,
        ...(hasEvent ? [sharedVisit.eventOption] : []),
        ...(sharedVisit.dateOption ? [sharedVisit.dateOption] : []),
      ],
    };
    steps.visit = {
      ...(serviceIds.length > 1 ? shared : { question: own.question, options: own.options }),
      next: null,
      last: true,
      serviceId,
      sources: visits,
    };
  }
  return { start: startOf(serviceIds[0]), steps };
}

/**
 * The ids of the questions to ask, in order, given the answers so far.
 * Questions that depend on an answer (`showIf`) are included once it is given.
 */
export function askedSteps(flow, answers = {}) {
  const asked = [];
  const known = {}; // only answers on this path count for `showIf` rules
  let current = flow.start;
  while (current && !asked.includes(current)) {
    asked.push(current);
    known[current] = answers[current];
    current = getNextStepId(flow, current, answers[current], known);
  }
  return asked;
}

/** Adds or removes one answer of a "select all that apply" question, keeping the options' order. */
export function toggleAnswer(step, picked = [], label) {
  const options = step.options.map(normaliseOption);
  const isExclusive = (l) => options.some((o) => o.label === l && o.exclusive);
  let next;
  if (picked.includes(label)) next = picked.filter((l) => l !== label);
  else if (isExclusive(label)) next = [label];
  else next = [...picked.filter((l) => !isExclusive(l)), label];
  return options.map((o) => o.label).filter((l) => next.includes(l));
}

/** Drops answers that the flow no longer offers (after the chosen services change). */
export function keepValidAnswers(flow, answers) {
  const valid = {};
  for (const [stepId, given] of Object.entries(answers)) {
    const options = flow.steps[stepId]?.options.map(normaliseOption) ?? [];
    const labels = options.map((o) => o.label);
    if (Array.isArray(given)) {
      const kept = given.filter((label) => labels.includes(label));
      if (kept.length) valid[stepId] = kept;
    } else if (labels.includes(given) || (isDateAnswer(given) && options.some((o) => o.date))) valid[stepId] = given;
  }
  return valid;
}

/** Whether a step's `showIf` rule (if any) is met by the answers so far. */
function isAsked(step, answers) {
  if (!step?.showIf) return true;
  const given = [answers[step.showIf.step]].flat();
  return step.showIf.is.some((label) => given.includes(label));
}

/**
 * Checks a set of flows for mistakes: unknown `next` ids, empty options,
 * duplicate option labels, wrong `showIf` rules, loops, and steps that can never be reached.
 * Returns a list of human-readable problems (empty = all good).
 */
export function validateFlows(flows) {
  const problems = [];

  for (const [serviceId, flow] of Object.entries(flows)) {
    const where = (msg) => problems.push(`[${serviceId}] ${msg}`);
    if (!flow.steps[flow.start]) where(`start step "${flow.start}" does not exist`);

    for (const [stepId, step] of Object.entries(flow.steps)) {
      if (!step.question) where(`step "${stepId}" has no question`);
      if (!Array.isArray(step.options) || step.options.length === 0) {
        where(`step "${stepId}" has no options`);
        continue;
      }
      const labels = step.options.map((o) => normaliseOption(o).label);
      if (new Set(labels).size !== labels.length) where(`step "${stepId}" has duplicate options`);
      if (step.multiple && step.options.some((o) => normaliseOption(o).next !== undefined)) {
        where(`step "${stepId}" allows several answers, so its options cannot have their own "next"`);
      }
      if (step.showIf) {
        const sourceLabels = flow.steps[step.showIf.step]?.options.map((o) => normaliseOption(o).label) ?? [];
        for (const label of step.showIf.is) {
          if (!sourceLabels.includes(label)) where(`step "${stepId}" has a showIf for unknown answer "${label}"`);
        }
      }
      const targets = [step.next, ...step.options.map((o) => normaliseOption(o).next)];
      for (const target of targets) {
        if (target != null && !flow.steps[target]) where(`step "${stepId}" points to unknown step "${target}"`);
      }
    }

    // Walk every possible path: finds loops and unreachable steps.
    const reachable = new Set();
    const walk = (stepId, path, answers) => {
      if (stepId == null || !flow.steps[stepId]) return;
      if (path.includes(stepId)) {
        where(`loop detected: ${[...path, stepId].join(' → ')}`);
        return;
      }
      reachable.add(stepId);
      const step = flow.steps[stepId];
      for (const { label } of step.options.map(normaliseOption)) {
        const answer = step.multiple ? [label] : label;
        walk(getNextStepId(flow, stepId, answer, answers), [...path, stepId], { ...answers, [stepId]: answer });
      }
    };
    walk(flow.start, [], {});
    for (const stepId of Object.keys(flow.steps)) {
      if (!reachable.has(stepId)) where(`step "${stepId}" can never be reached`);
    }
  }

  return problems;
}
