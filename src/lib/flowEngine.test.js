import { describe, expect, it } from 'vitest';
import { bookingFlows } from '../data/bookingFlow';
import { services } from '../data/services';
import { countRemainingSteps, formatAnswer, getNextStepId, validateFlows } from './flowEngine';

describe('booking flows (real content)', () => {
  it('have no broken links, loops or unreachable questions', () => {
    expect(validateFlows(bookingFlows)).toEqual([]);
  });

  it('exist for every service shown on the home page, and vice versa', () => {
    expect(Object.keys(bookingFlows).sort()).toEqual(services.map((s) => s.id).sort());
  });

  it('follow the question order from the flow diagrams', () => {
    const path = (id) => {
      const flow = bookingFlows[id];
      const ids = [];
      for (let s = flow.start; s; s = getNextStepId(flow, s, flow.steps[s].options[0])) ids.push(s);
      return ids;
    };
    expect(path('bridal')).toEqual(['makeupType', 'eventDate', 'package', 'location']);
    expect(path('hair')).toEqual(['hairService', 'hairLength', 'bookingTime']);
    expect(path('nails')).toEqual(['nailService', 'nailStyle', 'visitTime']);
    expect(path('skin')).toEqual(['skinService', 'skinConcern', 'visitTime']);
  });
});

describe('if / else branching', () => {
  const flow = {
    start: 'where',
    steps: {
      where: {
        question: 'Where?',
        options: ['Salon', { label: 'Home', next: 'area' }],
        next: 'when',
      },
      area: { question: 'Which area?', options: ['North', 'South'], next: 'when' },
      when: { question: 'When?', options: ['Soon', 'Later'], next: null },
    },
  };

  it('uses the option-level next when an option has one', () => {
    expect(getNextStepId(flow, 'where', 'Home')).toBe('area');
  });

  it('falls back to the step-level next otherwise', () => {
    expect(getNextStepId(flow, 'where', 'Salon')).toBe('when');
    expect(getNextStepId(flow, 'when', 'Soon')).toBeNull();
  });

  it('counts remaining steps along the chosen branch', () => {
    expect(countRemainingSteps(flow, 'where', { where: 'Home' })).toBe(3);
    expect(countRemainingSteps(flow, 'where', { where: 'Salon' })).toBe(2);
  });

  it('reports broken links, loops and unreachable steps', () => {
    const broken = {
      x: {
        start: 'a',
        steps: {
          a: { question: 'A', options: ['1', { label: '2', next: 'missing' }], next: 'b' },
          b: { question: 'B', options: ['1'], next: 'a' },
          orphan: { question: 'O', options: ['1'], next: null },
        },
      },
    };
    const problems = validateFlows(broken).join('\n');
    expect(problems).toMatch(/unknown step "missing"/);
    expect(problems).toMatch(/loop detected/);
    expect(problems).toMatch(/"orphan" can never be reached/);
  });

  it('multi-select steps always continue to their own next step', () => {
    const multi = {
      start: 'pick',
      steps: {
        pick: { question: 'Pick', multiple: true, options: ['A', 'B', 'C'], next: 'when' },
        when: { question: 'When', options: ['Soon'], next: null },
      },
    };
    expect(getNextStepId(multi, 'pick', ['A', 'C'])).toBe('when');
    expect(countRemainingSteps(multi, 'pick', { pick: ['A', 'B'] })).toBe(2);
    expect(formatAnswer(['A', 'C'])).toBe('A, C');
    expect(formatAnswer('Soon')).toBe('Soon');
    const bad = { x: { start: 'p', steps: { p: { question: 'P', multiple: true, options: [{ label: 'A', next: 'p' }], next: null } } } };
    expect(validateFlows(bad).join(' ')).toMatch(/cannot have their own "next"/);
  });
});
