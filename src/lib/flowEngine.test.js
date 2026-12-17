import { describe, expect, it } from 'vitest';
import { bookingFlows, clientTypes, sharedVisit } from '../data/bookingFlow';
import { bookingOrder, services } from '../data/services';
import {
  askedSteps,
  combineFlows,
  formatAnswer,
  getNextStepId,
  keepValidAnswers,
  normaliseOption,
  toggleAnswer,
  validateFlows,
} from './flowEngine';

describe('booking flows (real content)', () => {
  it('have no broken links, loops or unreachable questions', () => {
    for (const flows of Object.values(bookingFlows)) expect(validateFlows(flows)).toEqual([]);
  });

  it('exist for every service shown on the home page, and vice versa', () => {
    expect([...bookingOrder].sort()).toEqual(services.map((s) => s.id).sort());
    expect(Object.keys(bookingFlows)).toEqual(clientTypes.map((c) => c.id));
    for (const flows of Object.values(bookingFlows)) {
      expect(Object.keys(flows).sort()).toEqual(services.map((s) => s.id).sort());
    }
  });

  it('keep the original question order for women', () => {
    const path = (id) => {
      const flow = bookingFlows.women[id];
      const ids = [];
      for (let s = flow.start; s; s = getNextStepId(flow, s, normaliseOption(flow.steps[s].options[0]).label)) ids.push(s);
      return ids;
    };
    expect(path('bridal')).toEqual(['makeupType', 'eventDate', 'package', 'location']);
    expect(path('hair')).toEqual(['hairService', 'hairLength', 'bookingTime']);
    expect(path('nails')).toEqual(['nailService', 'nailStyle', 'visitTime']);
    expect(path('skin')).toEqual(['skinService', 'skinConcern', 'visitTime']);
  });
});

describe("men's booking flows", () => {
  // Walks a flow with the given choices (first option otherwise) and returns the questions asked.
  const asked = (id, choices) => {
    const flow = bookingFlows.men[id];
    const answers = {};
    for (let s = flow.start; s; s = getNextStepId(flow, s, answers[s], answers)) {
      answers[s] = choices[s] ?? normaliseOption(flow.steps[s].options[0]).label;
    }
    return Object.keys(answers);
  };

  it('ask about hair only, beard only, or both', () => {
    expect(asked('hair', { groomingType: 'Hair', hairService: ['Hair Spa'] })).toEqual(['groomingType', 'hairService', 'bookingTime']);
    expect(asked('hair', { groomingType: 'Beard & Shave' })).toEqual(['groomingType', 'beardService', 'bookingTime']);
    expect(asked('hair', { groomingType: 'Hair + Beard', hairService: ['Haircut & Styling', 'Hair Spa'] })).toEqual([
      'groomingType', 'hairService', 'haircutStyle', 'beardService', 'bookingTime',
    ]);
  });

  it('ask about wedding functions only for grooms, and makeup finish only if wanted', () => {
    expect(asked('bridal', { occasion: 'My Wedding (Groom)', groomServices: ['Groom Makeup'] })).toEqual([
      'occasion', 'functions', 'groomServices', 'makeupFinish', 'eventDate', 'location',
    ]);
    expect(asked('bridal', { occasion: 'Party / Special Event', groomServices: ['Beard Styling / Shave'] })).toEqual([
      'occasion', 'groomServices', 'eventDate', 'location',
    ]);
  });

  it('ask about shaving only for razor bumps', () => {
    expect(asked('skin', { skinConcern: ['Razor Bumps / Ingrown Hair'] })).toContain('shavingHabit');
    expect(asked('skin', { skinConcern: ['Acne / Blemishes'] })).not.toContain('shavingHabit');
  });
});

describe('booking several services together', () => {
  const combine = (client, ids) => combineFlows(bookingFlows[client], ids, sharedVisit);
  const labels = (step) => step.options.map((o) => normaliseOption(o).label);
  const asked = (flow) => {
    const answers = {};
    for (let s = flow.start; s; s = getNextStepId(flow, s, answers[s], answers)) {
      const [first] = labels(flow.steps[s]);
      answers[s] = flow.steps[s].multiple ? [first] : first;
    }
    return Object.keys(answers);
  };

  it('asks every question of a single service, with date and place at the end', () => {
    for (const client of ['women', 'men']) {
      for (const id of Object.keys(bookingFlows[client])) {
        const own = bookingFlows[client][id];
        const isLast = (s) => Boolean(own.steps[s].atEnd || own.steps[s].visitTime);
        const normal = asked(own);
        const expected = [...normal.filter((s) => !isLast(s)), ...normal.filter(isLast)];
        const flow = combine(client, [id]);
        expect(asked(flow).map((s) => flow.steps[s].sources[0].stepId)).toEqual(expected);
      }
    }
    expect(combine('women', ['skin']).steps.visit.options).toContain('Just Exploring');
  });

  it('works for every combination: date and place are asked last, and only once', () => {
    for (const client of ['women', 'men']) {
      const ids = Object.keys(bookingFlows[client]);
      for (let mask = 1; mask < 2 ** ids.length; mask += 1) {
        const chosen = ids.filter((_, i) => mask & (1 << i));
        const flow = combine(client, chosen);
        for (const [id, step] of Object.entries(flow.steps)) {
          expect(new Set(labels(step)).size, id).toBe(step.options.length);
          expect(step.question, id).toBeTruthy();
        }
        const path = asked(flow);
        const timed = chosen.filter((id) => id !== 'bridal');
        expect(path.filter((s) => flow.steps[s].last)).toEqual([
          ...(chosen.includes('bridal') ? ['bridal/eventDate', 'bridal/location'] : []),
          ...(timed.length ? ['visit'] : []),
        ]);
        expect(path.findIndex((s) => flow.steps[s].last)).toBe(path.findLastIndex((s) => !flow.steps[s].last) + 1);
        for (const id of chosen) expect(path.some((s) => s.startsWith(`${id}/`))).toBe(true);
        if (timed.length) expect(flow.steps.visit.sources.map((s) => s.serviceId)).toEqual(timed);
        if (timed.length && chosen.length > 1) {
          expect(labels(flow.steps.visit).includes(sharedVisit.eventOption)).toBe(chosen.includes('bridal'));
        }
      }
    }
  });

  it('does not ask grooms about services they chose separately', () => {
    const step = combine('men', ['bridal', 'hair', 'nails']).steps['bridal/groomServices'];
    expect(labels(step)).toEqual(['Facial & Skin Prep', 'Groom Makeup', 'Need Guidance', 'Nothing Else']);
    expect(labels(combine('men', ['bridal']).steps['bridal/groomServices'])).toHaveLength(6);
  });

  it('drops answers that are no longer offered when the services change', () => {
    const flow = combine('men', ['bridal', 'hair']);
    expect(
      keepValidAnswers(flow, {
        'bridal/groomServices': ['Haircut & Hairstyling', 'Groom Makeup'],
        'nails/nailService': ['Manicure'],
        'hair/groomingType': 'Hair',
      }),
    ).toEqual({ 'bridal/groomServices': ['Groom Makeup'], 'hair/groomingType': 'Hair' });
  });
});

describe('picking a date', () => {
  it('is offered on every question about timing, and only there', () => {
    for (const flows of Object.values(bookingFlows)) {
      for (const flow of Object.values(flows)) {
        for (const [id, step] of Object.entries(flow.steps)) {
          const timing = Boolean(step.visitTime) || id === 'eventDate';
          expect(step.options.some((o) => o.date), id).toBe(timing);
        }
      }
    }
    for (const ids of [['hair', 'nails'], ['bridal', 'hair']]) {
      expect(combineFlows(bookingFlows.women, ids, sharedVisit).steps.visit.options.at(-1).date).toBe(true);
    }
  });

  it('saves the date in plain words, and keeps it when the services change', () => {
    expect(formatAnswer('2026-12-19')).toBe('Sat, 19 Dec 2026');
    const flow = combineFlows(bookingFlows.women, ['hair', 'nails'], sharedVisit);
    expect(keepValidAnswers(flow, { visit: '2026-12-19', 'hair/hairLength': '2026-12-19' })).toEqual({ visit: '2026-12-19' });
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

  it('lists the questions along the chosen branch', () => {
    expect(askedSteps(flow, { where: 'Home' })).toEqual(['where', 'area', 'when']);
    expect(askedSteps(flow, { where: 'Salon' })).toEqual(['where', 'when']);
    expect(askedSteps(flow)).toEqual(['where', 'when']);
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
    expect(askedSteps(multi, { pick: ['A', 'B'] })).toEqual(['pick', 'when']);
    expect(toggleAnswer(multi.steps.pick, ['C'], 'A')).toEqual(['A', 'C']);
    expect(toggleAnswer(multi.steps.pick, ['A', 'C'], 'A')).toEqual(['C']);
    expect(formatAnswer(['A', 'C'])).toBe('A, C');
    expect(formatAnswer('Soon')).toBe('Soon');
    const bad = { x: { start: 'p', steps: { p: { question: 'P', multiple: true, options: [{ label: 'A', next: 'p' }], next: null } } } };
    expect(validateFlows(bad).join(' ')).toMatch(/cannot have their own "next"/);
  });
});
