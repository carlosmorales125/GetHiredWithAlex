import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS } from '../../src/shared/countries';
import { PACIFIC } from '../../src/main/fill/pacific-questions';
import { isNeverDrafted, yourselfReason } from '../../src/main/fill/yourself';
import { jobCountryOf } from '../../src/main/jobs/country';
import { draftRefusal } from '../../src/main/personal/draft';

const ALL = [...PACIFIC];
const at = (location: string) =>
  jobCountryOf({ location, url: '', formLanguage: 'en', home: null });

describe('the eleven countries of the Pacific', () => {
  it('each have a pack', () => {
    expect(ALL).toHaveLength(11);
    for (const code of ALL) expect(COUNTRY_PACKS[code], code).toBeDefined();
  });

  it.each([
    'Have you ever had tuberculosis?',
    'Do you have diabetes? If yes, please explain.',
    'Have you ever been deported?',
    'Which church do you attend?',
    'What clan are you from?',
    'What is your home village?',
    'Have you ever made a workers compensation claim?',
    'Are you vaccinated against COVID-19?',
    'Any illness we should know about?',
    'Do you chew betel nut?',
    `${'Tell us about yourself. '.repeat(100)}Do you have cancer?`,
  ])('all leave "%s" to the person, and no draft is asked for it', (label) => {
    for (const code of ALL) {
      expect(yourselfReason(label, 'en', code), code).not.toBeNull();
      expect(isNeverDrafted(label, code), code).toBe(true);
      expect(draftRefusal(label, code), code).toBe('forbidden');
    }
    // A question of Your details has no job, so no country says it is only about work.
    expect(draftRefusal(label)).toBe('forbidden');
  });

  it.each([
    'Claims you filed with workers comp, and when',
    'Vaccination status and dates',
    'Describe any serious illness you managed',
    'Malaria history',
    'Injury compensation received',
  ])('ask no model about "%s", however unusual the wording', (label) => {
    for (const code of ALL) expect(draftRefusal(label, code), code).toBe('forbidden');
    expect(draftRefusal(label)).toBe('forbidden');
  });

  it.each([
    'Describe your experience with cancer patients',
    'Describe your experience working with church groups',
    'Have you worked with TB patients?',
    'Why do you want this job?',
    'What does community mean to you?',
  ])('still draft "%s"', (label) => {
    for (const code of [...ALL, 'US', null])
      expect(draftRefusal(label, code), `${code}`).toBeNull();
  });

  it('give no country for a place in several of them', () => {
    for (const list of [
      'Fiji, Samoa, Tonga',
      'Suva or Apia',
      'Suva / Majuro',
      'Apia or Koror',
      'Nauru, Kiribati, Tuvalu',
      'Port Moresby; Pohnpei',
      'Honiara, Tarawa, Majuro',
      'Fiji or Palau',
    ])
      expect(at(list), list).toBeNull();
    expect(at('Suva, Fiji')).toBe('FJ');
    expect(at('Apia, Samoa')).toBe('WS');
    expect(at('Koror, Palau')).toBe('PW');
  });
});
