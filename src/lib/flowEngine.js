// Pure logic for walking a booking flow (no React here, so it is easy to test).

/** Options may be plain strings or { label, next } objects – normalise both. */
export const normaliseOption = (option) =>
  typeof option === 'string' ? { label: option, next: undefined } : option;

export const getStep = (flow, stepId) => flow?.steps[stepId];

/** Answers to a `multiple` step are a list; show / save them as one line. */
export const formatAnswer = (answer) => (Array.isArray(answer) ? answer.join(', ') : answer);

/**
 * The IF / ELSE rule: the chosen option's own `next` wins, otherwise the
 * step's default `next`. Returns null when the flow is finished.
 * A `multiple` (select-all-that-apply) step always uses the step's `next`.
 */
export function getNextStepId(flow, stepId, answerLabel) {
  const step = getStep(flow, stepId);
  if (!step) return null;
  if (step.multiple) return step.next ?? null;
  const chosen = step.options.map(normaliseOption).find((o) => o.label === answerLabel);
  if (chosen && chosen.next !== undefined) return chosen.next;
  return step.next ?? null;
}

/**
 * Number of questions still ahead of (and including) `stepId`, following the
 * already-chosen answers where known and the default path otherwise.
 * Used for the progress bar.
 */
export function countRemainingSteps(flow, stepId, answers = {}) {
  let count = 0;
  const seen = new Set();
  let current = stepId;
  while (current && !seen.has(current)) {
    seen.add(current);
    count += 1;
    current = getNextStepId(flow, current, answers[current]);
  }
  return count;
}

/**
 * Checks a set of flows for mistakes: unknown `next` ids, empty options,
 * duplicate option labels, loops, and steps that can never be reached.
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
      const targets = [step.next, ...step.options.map((o) => normaliseOption(o).next)];
      for (const target of targets) {
        if (target != null && !flow.steps[target]) where(`step "${stepId}" points to unknown step "${target}"`);
      }
    }

    // Walk every possible path: finds loops and unreachable steps.
    const reachable = new Set();
    const walk = (stepId, path) => {
      if (stepId == null || !flow.steps[stepId]) return;
      if (path.includes(stepId)) {
        where(`loop detected: ${[...path, stepId].join(' → ')}`);
        return;
      }
      reachable.add(stepId);
      const step = flow.steps[stepId];
      const targets = new Set(step.options.map((o) => getNextStepId(flow, stepId, normaliseOption(o).label)));
      for (const target of targets) walk(target, [...path, stepId]);
    };
    walk(flow.start, []);
    for (const stepId of Object.keys(flow.steps)) {
      if (!reachable.has(stepId)) where(`step "${stepId}" can never be reached`);
    }
  }

  return problems;
}
