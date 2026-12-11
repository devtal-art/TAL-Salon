import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bookingFlows, clientTypes } from '../data/bookingFlow';
import { services } from '../data/services';
import { formatAnswer, normaliseOption } from './flowEngine';

// The Google Apps Script (apps-script/Code.gs) only accepts the services and
// question ids it knows. This keeps it in step with the website's form.
const code = readFileSync(new URL('../../apps-script/Code.gs', import.meta.url), 'utf8');
const literal = code.match(/const SERVICES = (\[[\s\S]*?\n\]);/)[1];
const limits = new Function(`return ${code.match(/const LIMITS = (\{.*\});/)[1]}`)();
const scriptClientTypes = new Function(`return ${code.match(/const CLIENT_TYPES = (\[.*\]);/)[1]}`)();
const scriptServices = new Function(`return ${literal}`)();

describe('apps-script/Code.gs', () => {
  it('has a separate tab for every service, for women and for men', () => {
    for (const { label } of clientTypes) {
      const ids = scriptServices.filter((s) => s.client === label).map((s) => s.id);
      expect(ids.sort(), label).toEqual(services.map((s) => s.id).sort());
    }
    const tabs = scriptServices.map((s) => s.tab);
    expect(new Set(tabs).size).toBe(tabs.length);
  });

  it('has a column for every booking question', () => {
    for (const s of scriptServices) {
      const client = clientTypes.find((c) => c.label === s.client);
      expect(Object.keys(s.questions).sort(), s.tab).toEqual(Object.keys(bookingFlows[client.id][s.id].steps).sort());
    }
  });

  it('knows the same types of client as the form', () => {
    expect(scriptClientTypes).toEqual(clientTypes.map((c) => c.label));
  });

  it('accepts every answer, even with all the options picked', () => {
    const steps = Object.values(bookingFlows).flatMap(Object.values).flatMap((flow) => Object.values(flow.steps));
    for (const step of steps) {
      const all = formatAnswer(step.options.map((o) => normaliseOption(o).label));
      expect(all.length, step.question).toBeLessThanOrEqual(limits.answer);
    }
  });
});
