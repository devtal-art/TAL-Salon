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
 * Joins the flows of all the chosen services into one flow, asked one service
 * after another. Step ids become "hair/hairLength", and each step lists its
 * `sources` – the service question(s) its answer belongs to.
 * With several services, "When would you like to visit?" is asked once at the end
 * (step "visit") and options covered by another chosen service are left out.
 */
export function combineFlows(flows, serviceIds, sharedVisit) {
  const steps = {};
  const visits = serviceIds.flatMap((serviceId) =>
    Object.keys(flows[serviceId].steps)
      .filter((stepId) => flows[serviceId].steps[stepId].visitTime)
      .map((stepId) => ({ serviceId, stepId })),
  );
  const shareVisit = serviceIds.length > 1 && visits.length > 0;
  const startOf = (serviceId) => `${serviceId}/${flows[serviceId].start}`;

  serviceIds.forEach((serviceId, i) => {
    const flow = flows[serviceId];
    const after = serviceIds[i + 1] ? startOf(serviceIds[i + 1]) : shareVisit ? 'visit' : null;
    const rename = (next) => {
      if (next === undefined) return undefined;
      return next === null || (shareVisit && flow.steps[next].visitTime) ? after : `${serviceId}/${next}`;
    };
    for (const [stepId, step] of Object.entries(flow.steps)) {
      if (shareVisit && step.visitTime) continue;
      const all = step.options.map(normaliseOption);
      const options = all.filter((o) => !serviceIds.includes(o.coveredBy));
      const covered = options.length < all.length;
      steps[`${serviceId}/${stepId}`] = {
        ...step,
        question: covered ? step.coveredQuestion : step.question,
        options: [...options, ...(covered ? [step.coveredOption] : [])].map((o) => ({ ...o, next: rename(o.next) })),
        next: rename(step.next),
        showIf: step.showIf && { ...step.showIf, step: `${serviceId}/${step.showIf.step}` },
        serviceId,
        sources: [{ serviceId, stepId }],
      };
    }
  });

  if (shareVisit) {
    const hasEvent = visits.length < serviceIds.length;
    steps.visit = {
      question: hasEvent ? sharedVisit.eventQuestion : sharedVisit.question,
      options: [
        ...sharedVisit.options,
        ...(hasEvent ? [sharedVisit.eventOption] : []),
        ...(sharedVisit.dateOption ? [sharedVisit.dateOption] : []),
      ],
      next: null,
      serviceId: visits[visits.length - 1].serviceId,
      sources: visits,
    };
  }
  return { start: startOf(serviceIds[0]), steps };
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
 * Number of questions still ahead of (and including) `stepId`, following the
 * already-chosen answers where known and the default path otherwise.
 * Used for the progress bar.
 */
export function countRemainingSteps(flow, stepId, answers = {}) {
  let count = 0;
  const walked = {}; // only answers on this path count for `showIf` rules
  const seen = new Set();
  let current = stepId;
  while (current && !seen.has(current)) {
    seen.add(current);
    count += 1;
    walked[current] = answers[current];
    current = getNextStepId(flow, current, answers[current], walked);
  }
  return count;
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
