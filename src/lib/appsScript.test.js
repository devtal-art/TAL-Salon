import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bookingFlows } from '../data/bookingFlow';
import { services } from '../data/services';

// The Google Apps Script (apps-script/Code.gs) only accepts the services and
// question ids it knows. This keeps it in step with the website's form.
const code = readFileSync(new URL('../../apps-script/Code.gs', import.meta.url), 'utf8');
const literal = code.match(/const SERVICES = (\[[\s\S]*?\n\]);/)[1];
const scriptServices = new Function(`return ${literal}`)();

describe('apps-script/Code.gs', () => {
  it('has a tab for every service on the website', () => {
    expect(scriptServices.map((s) => s.id).sort()).toEqual(services.map((s) => s.id).sort());
  });

  it('has a column for every booking question', () => {
    for (const s of scriptServices) {
      expect(Object.keys(s.questions).sort(), `service "${s.id}"`).toEqual(
        Object.keys(bookingFlows[s.id].steps).sort(),
      );
    }
  });
});
