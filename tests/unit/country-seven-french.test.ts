import { describe, expect, it } from 'vitest';
import { countryName } from '@shared/countries/home';
import type { PersonalItem } from '@shared/personal';
import { resolveField, type Profile } from '../../src/main/fill/resolve';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { jobCountryOf } from '../../src/main/jobs/country';
import { fullProfile, item } from '../fixtures/forms/common-fields';

/** What the review of Madagascar, Seychelles, Vanuatu, Burundi, Rwanda, Djibouti and the Comoros found. */
const MONEY = {
  MG: 'MGA',
  SC: 'SCR',
  VU: 'VUV',
  BI: 'BIF',
  RW: 'RWF',
  DJ: 'DJF',
  KM: 'KMF',
} as const;
const CODES = Object.keys(MONEY) as (keyof typeof MONEY)[];

const others = fullProfile.filter(({ kind }) => kind !== 'availability');
const pay = (salaryCurrency: string): PersonalItem =>
  item('availability', { salaryAmount: 900000, salaryPeriod: 'month', salaryCurrency });
const profileOf = (
  jobCountry: string,
  currency: string,
  language: Profile['language'] = 'en',
): Profile => ({
  items: [...others, pay(currency)],
  bank: () => null,
  language,
  now: new Date('2026-12-27T12:00:00Z'),
  jobCountry,
});
const fill = (label: string, on: Profile) => {
  const result = resolveField({ label, type: 'text' }, on);
  return result.kind === 'fill' ? result.value : result.kind;
};

describe('the pay wanted in all seven countries', () => {
  it.each(CODES)('fills in %s only for the period and money it is saved in', (code) => {
    const on = profileOf(code, MONEY[code]);
    for (const label of [
      'Expected salary',
      'Expected monthly salary',
      `Expected salary (${MONEY[code]})`,
    ])
      expect(fill(label, on), label).toBe('900000');
    for (const label of [
      'Expected salary per week',
      'Expected fortnightly salary',
      'Expected salary (p.a.)',
      'Expected salary (in 000s)',
      'Expected salary (KES)',
      'Expected salary (UGX)',
      'Expected salary (TZS)',
      'Expected salary (ETB)',
      'Expected salary (SAR)',
      'Expected salary (GBP)',
      'Expected salary (CHF)',
    ])
      expect(fill(label, on), label).toBe('ask');
    expect(fill('Prétentions salariales par quinzaine', profileOf(code, MONEY[code], 'fr'))).toBe(
      'ask',
    );
  });

  it('takes either CFA franc for the other, and fills a US form as before', () => {
    expect(fill('Expected salary (XOF)', profileOf('CM', 'XAF'))).toBe('900000');
    expect(fill('Expected salary (USD)', profileOf('US', 'USD'))).toBe('900000');
    // Letters that aren't money.
    expect(fill('Expected salary (HR use)', profileOf('US', 'USD'))).toBe('900000');
  });
});

describe('labels that ask for something else', () => {
  it.each(CODES)("asks in %s for another phone and somebody else's name", (code) => {
    const on = profileOf(code, MONEY[code]);
    for (const label of [
      'Phone (home)',
      'Telephone (work)',
      'Telephone - Home',
      'Salary',
      'Permanent address',
      "Chief's name",
      "Pastor's name",
      "Doctor's name",
      'Name of Chief',
    ])
      expect(fill(label, on), label).toBe('ask');
    for (const label of ['Phone', 'Mobile phone', 'Full name', "Applicant's name"])
      expect(fill(label, on), label).not.toBe('ask');
  });
});

describe('a resume from elsewhere', () => {
  it('keeps certificates and licences', () => {
    for (const line of ['ServSafe, ID # 123456789', 'Texas RN, ID #123456789'])
      expect(removeForbidden(`Ann Lee\n${line}\nSales`)).toContain(line);
  });
});

describe('places', () => {
  const at = (location: string) =>
    jobCountryOf({ location, url: 'https://jobs.example.com/1', formLanguage: 'en', home: null });
  it('are not taken for a namesake', () => {
    expect(at("Shefa-'Amr, Northern District")).toBeNull();
    expect(at('Mahé, Pondicherry')).toBeNull();
    expect(at('Mahé, Seychelles')).toBe('SC');
    expect(at('Shefa, Vanuatu')).toBe('VU');
  });
  it('are named rightly in Bengali, where Intl says Sicily', () => {
    expect(countryName('SC', 'bn')).toBe('সেশেলস');
  });
});
