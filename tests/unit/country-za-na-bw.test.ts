import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { southernKey } from '../../src/main/fill/southern-africa';
import {
  isIdLabel,
  isNeverDrafted,
  isSensitiveLabel,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { fromSouthernAfrica } from '../../src/main/jobs/southern-africa';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['ZA', 'NA', 'BW'] as const;
type Code = (typeof CODES)[number];
const only = { ZA: COUNTRY_PACKS.ZA!, NA: COUNTRY_PACKS.NA!, BW: COUNTRY_PACKS.BW! };
const released = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => !CODES.includes(code as Code)),
);

const at = (location: string, url = 'https://jobs.example.com/1', formLanguage = 'en') =>
  jobCountryOf({ location, url, formLanguage, home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  ZA: [
    item('person', {
      firstName: 'Thandi',
      middleName: 'Grace',
      lastName: 'Nkosi',
      country: 'ZA',
    }),
    item('address', {
      street: '14 Oak Avenue',
      unit: 'Unit 5',
      area: 'Morningside',
      city: 'Durban',
      region: 'KwaZulu-Natal',
      postalCode: '4001',
      country: 'ZA',
    }),
    item('phone', { number: '+27 82 123 4567', primary: true }),
    item('availability', {
      salaryAmount: 540000,
      salaryPeriod: 'year',
      salaryCurrency: 'ZAR',
      noticePeriod: '1 month',
    }),
    item('authorization', { country: 'ZA', authorized: 'yes', needsSponsorship: 'no' }),
  ],
  NA: [
    item('person', {
      firstName: 'Ndapewa',
      middleName: 'Selma',
      lastName: 'Shikongo',
      country: 'NA',
    }),
    item('address', {
      street: '289 Frankie Fredericks Street',
      area: 'Olympia',
      city: 'Windhoek',
      region: 'Khomas',
      postalCode: '12056',
      country: 'NA',
    }),
    item('phone', { number: '+264 81 123 4567', primary: true }),
    item('availability', {
      salaryAmount: 420000,
      salaryPeriod: 'year',
      salaryCurrency: 'NAD',
      noticePeriod: '1 month',
    }),
    item('authorization', { country: 'NA', authorized: 'yes', needsSponsorship: 'no' }),
  ],
  BW: [
    item('person', {
      firstName: 'Kagiso',
      middleName: 'Tiro',
      lastName: 'Molefe',
      country: 'BW',
    }),
    item('address', {
      street: 'Plot 1234, Nelson Mandela Drive',
      area: 'Broadhurst',
      city: 'Gaborone',
      country: 'BW',
    }),
    item('phone', { number: '+267 71 234 567', primary: true }),
    item('availability', {
      salaryAmount: 20000,
      salaryPeriod: 'month',
      salaryCurrency: 'BWP',
      noticePeriod: '1 month',
    }),
    item('authorization', { country: 'BW', authorized: 'yes', needsSponsorship: 'no' }),
  ],
};
const profileOf = (home: Code, jobCountry: string | null = home, items = homes[home]): Profile => ({
  items: [...others, ...items],
  bank: () => null,
  language: 'en',
  now: new Date('2026-12-27T12:00:00Z'),
  jobCountry,
  page: { streetNumber: false, unit: false },
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const list = (label: string, options: string[]): FormField => ({ label, type: 'select', options });
const yesNo = (label: string) => list(label, ['Yes', 'No']);
const za = profileOf('ZA');
const na = profileOf('NA');
const bw = profileOf('BW');
const on: Record<Code, Profile> = { ZA: za, NA: na, BW: bw };
const living = (home: Code, address: Record<string, string>): Profile => ({
  ...profileOf(home),
  items: [
    ...others,
    ...homes[home].filter(({ kind }) => kind !== 'address'),
    item('address', { street: '1 Main Street', country: home, ...address }),
  ],
});

describe('the packs', () => {
  it('are registered, unchecked, with their conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['en']);
      expect(pack.formLanguages).toEqual(['en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      for (const { read, covers } of pack.sources) {
        expect(read).toBe('2026-12-27');
        expect(covers.length).toBeGreaterThan(10);
      }
    }
    // The government's own page on CVs lists the date of birth.
    expect(packFor('ZA')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'common',
      pageSize: 'A4',
    });
    expect(resumeConventions('ZA').note).toBe(true);
    for (const code of ['NA', 'BW'] as const)
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
  });

  it('hold every shared English question once, and a label in every entry', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const entries of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = entries.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
        for (const { id, labels, exact } of entries)
          expect((labels.en?.length ?? 0) + (exact?.en?.length ?? 0), id).toBeGreaterThan(0);
      }
      for (const { id, labels } of ENGLISH_FORM_QUESTIONS) {
        const own = pack.sensitiveQuestions.find((one) => one.id === id);
        expect(own?.labels.en ?? [], `${code} ${id}`).toEqual(
          expect.arrayContaining(labels.en ?? []),
        );
      }
    }
  });

  it('make no label Alex fills, in any language, an ID or sensitive', () => {
    const equalOpportunity = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
    const hit = Object.entries(FIELD_LABELS).flatMap(([language, all]) =>
      Object.entries(all).flatMap(([key, labels]) =>
        equalOpportunity.has(key)
          ? []
          : (labels ?? [])
              .filter((label) => isSensitiveLabel(label, only, 'fill') || isIdLabel(label, only))
              .map((label) => `${language} ${key}: ${label}`),
      ),
    );
    expect(hit).toEqual([]);
  });
});

describe('the job’s country', () => {
  it.each([
    ['Johannesburg', 'ZA'],
    ['Cape Town', 'ZA'],
    ['Newlands, Cape Town', 'ZA'],
    ['Athlone, Cape Town', 'ZA'],
    ['Sandton, Gauteng', 'ZA'],
    ['Durban, KZN', 'ZA'],
    ['Durban KZN', 'ZA'],
    ['Newcastle, KwaZulu-Natal', 'ZA'],
    ['Newcastle, KZN', 'ZA'],
    ['Newcastle, South Africa', 'ZA'],
    ['East London, Eastern Cape', 'ZA'],
    ['East London, South Africa', 'ZA'],
    ['Kimberley, Northern Cape', 'ZA'],
    ['Kimberley, NC', 'ZA'],
    ['George, Western Cape', 'ZA'],
    ['George, WC', 'ZA'],
    ['Wellington, Western Cape', 'ZA'],
    ['Worcester, WC, South Africa', 'ZA'],
    ['Middelburg, MP', 'ZA'],
    ['Heidelberg, Gauteng', 'ZA'],
    ['Port Elizabeth, EC', 'ZA'],
    ['Gqeberha, EC, 6001', 'ZA'],
    ['Rustenburg, North West', 'ZA'],
    ['Cape Town, SA', 'ZA'],
    ['Pretoria, RSA', 'ZA'],
    ['Cape Town, ZA', 'ZA'],
    ['Pretoria (Hybrid)', 'ZA'],
    ['Remote, South Africa', 'ZA'],
    ['Cape Town or Johannesburg', 'ZA'],
    ['Cape Town & Johannesburg', 'ZA'],
    ['Bloemfontein, Free State', 'ZA'],
    ['Windhoek', 'NA'],
    ['Windhoek, NA', 'NA'],
    ['Windhoek, Khomas Region', 'NA'],
    ['Walvis Bay, Erongo', 'NA'],
    ['Rehoboth, Namibia', 'NA'],
    ['Remote - Namibia', 'NA'],
    ['Gaborone', 'BW'],
    ['Gaborone, BW', 'BW'],
    ['Francistown, Botswana', 'BW'],
    ['Maun, Botswana', 'BW'],
    // A state, a province or another country always wins.
    ['Johannesburg, CA', 'US'],
    ['Johannesburg, California', 'US'],
    ['Pretoria, GA', 'US'],
    ['Durban, NC', 'US'],
    ['Charlotte, NC', 'US'],
    ['Kimberly, WI', 'US'],
    ['Rehoboth Beach, DE', 'US'],
    ['George, WA', 'US'],
    ['Kimberley, BC', 'CA'],
    ['Newcastle upon Tyne, England', 'GB'],
    ['Newcastle, NSW', 'AU'],
    ['Wellington', 'NZ'],
    ['Heidelberg', 'DE'],
    ['Stuttgart, BW', 'DE'],
    ['Heidelberg, BW', 'DE'],
    // Alone they say nothing.
    ['Newcastle', null],
    ['East London', null],
    ['East London, EC', null],
    ['Kimberley', null],
    ['George', null],
    ['Worcester', null],
    ['North West', null],
    ['Kanye', null],
    ['Rehoboth', null],
    ['Zambezi', null],
    ['Remote - NA', null],
    ['NA', null],
    ['N/A', null],
    ['BW', null],
    ['South Africa House, London', 'GB'],
    // Several countries are none.
    ['Cape Town or London', null],
    ['Cape Town, London', null],
    ['Cape Town or New York', null],
    ['Cape Town, New York', null],
    ['US or South Africa', null],
    ['Remote: UK / South Africa', null],
    ['Cape Town / Austin, TX', null],
    ['Cape Town, Nairobi, Lagos', null],
    ['Johannesburg / Nairobi', null],
    ['Johannesburg, South Africa or Gaborone, Botswana', null],
    ['South Africa, Namibia, Botswana', null],
    ['Windhoek & Cape Town', null],
    ['South Africa / Kenya', null],
    ['Remote (South Africa, Nigeria)', null],
  ])('%s: %s', (location, country) => {
    expect(at(location)).toBe(country);
  });

  it('from the site and the posting’s tag', () => {
    expect(at('Newcastle', 'https://jobs.example.co.za/1')).toBe('ZA');
    expect(at('East London', 'https://jobs.example.co.za/1')).toBe('ZA');
    expect(at('Kanye', 'https://jobs.example.co.bw/1')).toBe('BW');
    expect(at('Rehoboth', 'https://jobs.example.com.na/1')).toBe('NA');
    expect(at('Remote', 'https://jobs.example.co.za/1')).toBe('ZA');
    for (const [tag, country] of [
      ['en-ZA', 'ZA'],
      ['en_NA', 'NA'],
      ['en-BW', 'BW'],
      ['af-ZA', 'ZA'],
      ['en-GB', 'GB'],
    ] as const)
      expect(at('Remote', undefined, tag), tag).toBe(country);
  });

  it('reads long texts fast', () => {
    for (const part of ['Cape Town, ', 'a - ', 'NC, ', '((', 'Durban KZN / ']) {
      const text = part.repeat(Math.ceil(30_000 / part.length));
      const start = performance.now();
      fromSouthernAfrica(
        text,
        () => null,
        () => false,
      );
      expect(performance.now() - start, part).toBeLessThan(within(4000));
    }
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    expect(addressLayout('ZA').rows.flat()).toEqual([
      'street',
      'area',
      'city',
      'region',
      'postalCode',
    ]);
    expect(addressLayout('ZA').labels).toMatchObject({ region: 'province', area: 'suburb' });
    expect(addressLayout('ZA').regions).toHaveLength(9);
    expect(addressLayout('ZA').required).not.toContain('region');
    expect(addressLayout('NA').rows.flat()).toEqual([
      'street',
      'area',
      'city',
      'region',
      'postalCode',
    ]);
    expect(addressLayout('NA').regions).toHaveLength(14);
    expect(addressLayout('BW').rows.flat()).toEqual(['street', 'area', 'city']);
  });

  it('fills the parts Your details keep', () => {
    for (const label of ['Residential address', 'Physical Address', 'Street address', 'Address'])
      expect(fill(label, za), label).toBe('Unit 5, 14 Oak Avenue');
    expect(fill('Suburb', za)).toBe('Morningside');
    for (const label of ['City', 'Town', 'City/Town', 'Town/City'])
      expect(fill(label, za), label).toBe('Durban');
    for (const label of ['Province', 'State/Province'])
      expect(fill(label, za), label).toBe('KwaZulu-Natal');
    expect(fill('Postal code', za)).toBe('4001');
    expect(fill('Country', za)).toBe('South Africa');

    expect(fill('Present physical address', na)).toBe('289 Frankie Fredericks Street');
    expect(fill('Suburb', na)).toBe('Olympia');
    expect(fill('Town', na)).toBe('Windhoek');
    expect(fill('Region', na)).toBe('Khomas');

    expect(fill('Physical address', bw)).toBe('Plot 1234, Nelson Mandela Drive');
    expect(fill('Suburb', bw)).toBe('Broadhurst');
    expect(fill('City/Town/Village', bw)).toBe('Gaborone');
  });

  it('finds the province in a list by its name or code, and only at home there', () => {
    const codes = ['EC', 'FS', 'GP', 'KZN', 'LP', 'MP', 'NC', 'NW', 'WC'];
    expect(fill(list('Province', codes), za)).toBe('KZN');
    for (const option of [
      'Kwazulu Natal',
      'Kwa-Zulu Natal',
      'KwaZulu-Natal (KZN)',
      'KZN - KwaZulu-Natal',
    ])
      expect(fill(list('Province', ['Gauteng', option]), za), option).toBe(option);
    expect(fill(list('Province', ['Natal', 'Transvaal']), za)).toBe('ask');
    const northern = living('ZA', { city: 'Kimberley', region: 'Northern Cape' });
    expect(fill(list('Province', codes), northern)).toBe('NC');
    expect(fill(list('Province', ['Cape', 'Western Cape']), northern)).toBe('ask');
    const carolina = living('ZA', { city: 'Raleigh', region: 'NC', country: 'US' });
    expect(fill(list('Province', codes), carolina)).toBe('ask');
    for (const saved of ['Karas', '//Karas', 'ǁKaras'])
      expect(
        fill(list('Region', ['Khomas', '!Karas']), living('NA', { region: saved })),
        saved,
      ).toBe('!Karas');
    expect(
      fill(list('Region', ['Kavango', 'Kavango West']), living('NA', { region: 'Kavango East' })),
    ).toBe('ask');
  });

  it('asks what isn’t the home or isn’t kept, and lets no model place it', () => {
    const asked = [
      'Postal address',
      'Postal address (if different)',
      'Residential/Postal address',
      'P.O. Box',
      'P/Bag',
      'Private Bag',
      'Mailing address',
      'District',
      'Village',
      'Municipality',
      'Preferred province',
      'Preferred region',
      'Previous address',
      'Plot number',
      'Plot/House number',
      'Erf number',
      'Stand number',
      'Address and postal code',
    ];
    for (const code of CODES)
      for (const label of asked) {
        expect(fill(label, on[code]), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
    expect(fill('Region', za)).toBe('ask');
    expect(fill('Province', na)).toBe('ask');
    for (const label of ['Region', 'Province', 'Postal code', 'State'])
      expect(fill(label, bw), label).toBe('ask');
  });
});

describe('names, contact details, pay and leave to work', () => {
  it('fills the person’s own', () => {
    for (const label of ['First names', 'First name/s', 'First name(s)'])
      expect(fill(label, za), label).toBe('Thandi Grace');
    expect(fill('First name', za)).toBe('Thandi');
    expect(fill('Surname', za)).toBe('Nkosi');
    for (const label of ['Full names', 'Name', 'Full name'])
      expect(fill(label, za), label).toBe('Thandi Grace Nkosi');
    for (const label of [
      'Cellphone',
      'Cellphone number',
      'Cell phone',
      'Cell number',
      'Cell No.',
      'Cellular telephone',
      'Mobile No.',
      'Contact number',
    ])
      expect(fill(label, za), label).toBe('+27 82 123 4567');
    expect(fill('Cellphone number', na)).toBe('+264 81 123 4567');
    expect(fill('Mobile No.', bw)).toBe('+267 71 234 567');
    for (const label of ['Notice period', 'Notice service period', 'What is your notice period?'])
      expect(fill(label, za), label).toBe('1 month');
  });

  it('fills the day one can start, and asks the class of a licence', () => {
    for (const code of CODES) {
      const starting = {
        ...on[code],
        items: [...others, item('availability', { startDate: '2027-02', noticePeriod: '1 month' })],
      };
      for (const label of ['When can you assume duty?', 'Date available to assume duty'])
        expect(fill(label, starting), label).toBe(fill('When can you start?', starting));
      for (const label of [
        'Driver’s licence code',
        "Driver's license code (e.g. EB)",
        'Tel. (W)',
      ]) {
        expect(fill(label, on[code]), label).toBe('ask');
        expect(mayPlace(label, 'en', code), label).toBe(false);
      }
    }
  });

  it('gives the given names beside a surname', () => {
    for (const code of CODES) {
      const page = { streetNumber: false, unit: false, lastName: true };
      const beside = { ...on[code], page };
      const [first, middle] = {
        ZA: ['Thandi', 'Grace'],
        NA: ['Ndapewa', 'Selma'],
        BW: ['Kagiso', 'Tiro'],
      }[code];
      expect(fill('Name', beside)).toBe(first);
      for (const label of ['Full names', 'Full Names', 'Names', 'Name(s)', 'Name/s'])
        expect(fill(label, beside), label).toBe(`${first} ${middle}`);
      expect(fill('Full name', beside)).toBe('ask');
      // The first name has a field of its own: this one may be a school's or an employer's.
      const apart = { ...on[code], page: { ...page, firstName: true } };
      expect(fill('Name', apart)).toBe('ask');
      expect(fill('First name', apart)).toBe(first);
      expect(fill('Surname', apart)).not.toBe('ask');
    }
    // Other countries' forms are as before.
    const page = { streetNumber: false, unit: false, lastName: true };
    for (const country of ['US', 'GB', 'AU', 'NZ', 'SG', null])
      expect(fill('Name', { ...profileOf('ZA', country), page }), String(country)).toBe(
        fill('Name', profileOf('ZA', country)),
      );
  });

  it('never fills another phone or somebody else’s details', () => {
    for (const code of CODES)
      for (const label of [
        'Telephone number during office hours',
        'Alternative number',
        'Home telephone',
        'Work No.',
        'Tel. (H)',
        'Tel. (W)',
        'Landline',
        'Business telephone number',
        'Office number',
        'Name of referee',
        'Referee cellphone number',
        'Reference 1 cell number',
        'Name of employer',
        'Surname and full names of reference',
        'Name of municipality',
        'Employee cellphone number of supervisor',
        'Surname and full names',
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, on[code]));
  });

  it('fills the pay wanted only in its own currency, and only for a named period', () => {
    for (const label of [
      'Expected salary (ZAR per annum)',
      'Expected annual salary (R)',
      'Expected salary p.a. in Rands',
      'What is your expected annual salary?',
    ])
      expect(fill(label, za), label).toBe('540000');
    for (const label of ['Expected salary (N$ per annum)', 'Expected annual salary in NAD'])
      expect(fill(label, na), label).toBe('420000');
    for (const label of [
      'Expected monthly salary (Pula)',
      'Expected salary per month (P)',
      'Expected salary in BWP per month',
    ])
      expect(fill(label, bw), label).toBe('20000');
    const asked = [
      'Expected salary',
      'Salary expectation',
      'What is your salary expectation?',
      'Expected salary (R)',
      'Expected salary R p/m',
      'Desired Monthly Gross Salary',
      'Expected gross annual salary',
      'Expected net salary per annum',
      'Expected CTC per annum',
      'Expected annual CTC',
      'Expected annual cost to company',
      'Expected cost to company per annum',
      'Total cost to company expected per annum',
      'Expected annual package',
      'Expected annual salary (R000)',
      'Expected annual salary (e.g. R450k)',
      'Expected annual salary (USD)',
      'Expected annual salary ($)',
      'Expected hourly rate',
      'Current salary',
      'Current annual salary',
      'Present basic salary: N$ p.a.',
      'Present Annual Salary N$',
      'Last salary per annum',
    ];
    for (const label of asked) {
      expect(fill(label, za), `ZA ${label}`).toBe('ask');
      expect(fill(label, bw), `BW ${label}`).toBe('ask');
      // A bare "$" is Namibia's own dollar.
      if (label !== 'Expected annual salary ($)')
        expect(fill(label, na), `NA ${label}`).toBe('ask');
    }
    const hourly = profileOf('ZA', 'ZA', [
      ...homes.ZA.filter(({ kind }) => kind !== 'availability'),
      item('availability', { hourlyRate: 350, salaryCurrency: 'ZAR' }),
    ]);
    expect(fill('Expected hourly rate', hourly)).toBe('350');
    expect(fill('Expected hourly rate (USD)', hourly)).toBe('ask');
    // Rand is legal tender in Namibia, but it isn't the saved currency.
    expect(fill('Expected annual salary (ZAR)', na)).toBe('ask');
    expect(fill('Expected annual salary (N$)', za)).toBe('ask');
    expect(fill('Expected annual salary (N$ or ZAR)', na)).toBe('ask');
    expect(fill('Expected monthly salary (R)', za)).toBe('ask');
  });

  it('answers only the plain question on leave to work, from that country’s permission', () => {
    for (const [code, place] of [
      ['ZA', 'South Africa'],
      ['NA', 'Namibia'],
      ['BW', 'Botswana'],
    ] as const)
      for (const label of [
        `Do you have the right to work in ${place}?`,
        `Are you legally entitled to work in ${place}?`,
        `Are you authorised to work in ${place}?`,
      ]) {
        expect(fill(yesNo(label), on[code]), label).toBe('Yes');
        for (const other of CODES.filter((one) => one !== code)) {
          expect(fill(yesNo(label), on[other]), `${other} ${label}`).toBe('ask');
          expect(fill(yesNo(label), profileOf(other, code)), `${other} ${label}`).toBe('ask');
        }
      }
  });

  it('asks about a permit, a status or a zone', () => {
    for (const code of CODES)
      for (const label of [
        'Do you have a valid work permit?',
        'Do you hold a valid South African work permit?',
        'Do you have the right to work in the SADC region?',
        'Are you entitled to work in the SADC?',
        'Do you have the right to work in Southern Africa?',
        'Are you entitled to work in Africa?',
        'Are you entitled to work anywhere outside South Africa?',
        'Are you a citizen of a SADC country?',
        'Are you a South African citizen or permanent resident?',
        'Are you a Namibian citizen or permanent resident?',
        'Are you a Botswana citizen or permanent resident?',
        'Do you have the right to work in South Africa and Namibia?',
        'Do you have a critical skills visa?',
        'Do you hold a permanent residence permit?',
        'Do you have a valid driver’s licence?',
        'Do you agree to a credit check?',
        'Are you willing to undergo a criminal record check?',
        'Do you agree to security vetting?',
        'Are you conducting business with the State?',
        'Are you related to any employee of the municipality?',
      ])
        expect(fill(yesNo(label), on[code]), `${code} ${label}`).toMatch(/^(?:ask|yourself)$/);
  });
});

describe('a permission for South Africa on other countries’ forms', () => {
  it('answers a question that names South Africa, as one that names Namibia', () => {
    for (const country of ['GB', 'CA', 'AU']) {
      const there = profileOf('ZA', country);
      expect(fill(yesNo('Are you legally entitled to work in South Africa?'), there)).toBe('Yes');
      expect(fill(yesNo('Are you legally entitled to work in this country?'), there)).toBe('ask');
      expect(fill(yesNo('Are you legally entitled to work in Africa?'), there)).toBe('ask');
    }
  });
});

describe('what is left to the person', () => {
  const expectAll = (reason: 'id' | 'sensitive', code: Code, labels: readonly string[]) => {
    for (const label of labels)
      expect(
        resolveField({ label, type: 'text' }, profileOf(code)),
        `${code} ${label}`,
      ).toMatchObject({ kind: 'yourself', reason });
  };

  it('the ID numbers and accounts', () => {
    for (const code of CODES)
      expectAll('id', code, [
        'ID number',
        'ID No.',
        'Identity number',
        'ID or passport number',
        'ID/Passport number',
        'ID',
        'Identity Document',
        'Passport number',
        'Passport',
        "Driver's licence number",
        "Driver's license number",
        'Drivers licence number',
        'Work permit number',
        'Visa number',
        'Tax number',
        'Income tax number',
        'TIN',
        'Bank name',
        'Branch code',
        'Account type',
        'Account holder',
        'Bank account number',
        'Banking details',
        'Medical aid number',
        'Pension number',
        'Certified copy of ID',
        'Copy of ID',
      ]);
    expectAll('id', 'ZA', [
      'South African ID number',
      'SA ID number',
      'RSA ID number',
      'Identity number or passport number if non-South African',
      'Income tax reference number',
      'Tax reference number',
      'SARS tax number',
      'UIF number',
      'UIF reference number',
      'Refugee ID number',
    ]);
    expectAll('id', 'NA', [
      'Namibian ID Number',
      'Namibian Identity Number',
      'Social security number',
      'Social Security Commission number',
      'SSC number',
      'NamRA TIN',
    ]);
    expectAll('id', 'BW', [
      'Omang',
      'Omang number',
      'Omang No.',
      'Omang/Passport Number',
      'Certified copy of Omang',
      'National Registration/ Omang Number (if applicable)',
      'BURS TIN',
      'Residence permit number',
    ]);
  });

  const SHARED = [
    'Title',
    'Maiden name',
    'Previous names',
    'Date of birth',
    'Age',
    'Gender',
    'Sex',
    'Race',
    'Your clan',
    'Clan',
    'Children dependent on you',
    'Nationality',
    'Citizenship',
    'Ethnicity',
    'Tribe',
    'Religion',
    'Marital status',
    'Number of dependants',
    'Number of dependent children',
    'Next of kin',
    'Disability',
    'Do you have a disability?',
    'Are you disabled?',
    'Do you require reasonable accommodation?',
    'Home language',
    'Home languages',
    'What is your home language?',
    'Have you ever been convicted of a criminal offence?',
    'Do you have a criminal record?',
    'Criminal record',
    'Do you have a pending criminal case against you?',
    'Is there any criminal or any other case pending against you?',
    'Pending criminal charges',
    'Have you ever been arrested?',
    'Have you ever been charged with a crime?',
    'Have you ever been dismissed?',
    'Have you ever been dismissed for misconduct?',
    'Have you been dismissed for misconduct from the Public Service?',
    'Have you been accused of an alleged misconduct and resigned?',
    'Do you have a pending disciplinary case?',
    'Did you resign pending disciplinary proceedings?',
    'Have you resigned from a recent job pending any disciplinary proceeding?',
    'Disciplinary record',
    'Have you been discharged or retired from the Public Service on grounds of ill-health?',
    'Have you ever been boarded on medical grounds?',
    'Do you have any chronic illnesses?',
    'What is your HIV status?',
    'Are you HIV positive?',
    'Are you insolvent?',
    'Have you ever been declared insolvent?',
    'Do you have any judgments against you?',
    'Are you blacklisted?',
    'I am under debt review',
    'Do you hold any political office in a political party?',
    'Are you an office bearer of a political party?',
    'Are you a member of a political party?',
    'Are you a refugee?',
    'Emergency contact name',
    'Photo',
  ];
  it('the personal questions', () => {
    for (const code of CODES) expectAll('sensitive', code, SHARED);
    expectAll('sensitive', 'ZA', [
      'Race (for employment equity purposes)',
      'Race (For EEA purpose)',
      'Race: African White Coloured Indian Other',
      'Population group',
      'Employment Equity',
      'Employment equity status',
      'Employment equity group',
      'EE status',
      'African, Coloured, Indian or White',
      'African',
      'Coloured',
      'I am Coloured',
      'I am African',
      'Are you African, Indian or Coloured?',
      'Are you White?',
      'Are you a foreign national?',
      'I am a foreign national',
      'Foreign national',
      'Foreign nationals',
      'Are you from a designated group?',
      'Do you belong to a designated group?',
      'Are you previously disadvantaged?',
      'Are you a previously disadvantaged individual?',
      'What is your B-BBEE status?',
      'B-BBEE status',
      'Are you a South African citizen?',
      'Are you a South African Citizen',
      'I am a South African citizen',
      'Are you a citizen of South Africa?',
      'Are you a SA citizen?',
      'Date citizenship acquired',
      'Which citizenships do you hold?',
      'Customary marriage',
    ]);
    expectAll('sensitive', 'NA', [
      'In terms of the Affirmative Action Act, please identify your classification',
      'Affirmative Action',
      'Affirmative Action classification',
      'Are you racially disadvantaged?',
      'Racially disadvantaged',
      'I am previously disadvantaged',
      'Previously disadvantaged male',
      'Are you a Namibian citizen?',
      'I am a Namibian citizen',
      'Period of residence in Namibia',
      'Traditional authority',
      'Body mass',
      'Height',
      'Have you undergone any surgery?',
      'Are you fully vaccinated?',
      'Certificate of conduct',
    ]);
    expectAll('sensitive', 'BW', [
      'Home village',
      'Home Village and Ward',
      'Ward',
      'Headman',
      'Name of chief',
      'Kgosi',
      'Totem',
      'Are you a citizen of Botswana?',
      'Are you a Motswana?',
      'I am a Motswana',
      'Citizen/Non-citizen',
      'Date of entry into Botswana',
    ]);
  });

  it('but not ordinary questions beside them', () => {
    const shared = [
      'Do you have a valid driver’s licence?',
      'Driver’s licence code',
      'Describe your experience chairing disciplinary hearings',
      'Describe your experience with payroll and UIF submissions',
      'How have you handled an employee dismissed for misconduct?',
      'What is your experience with HIV programmes?',
      'Have you managed credit records in a bank?',
      'Preferred language for correspondence',
      'Which languages do you speak?',
      'Professional registration number',
      'Notice period',
      'Highest qualification',
      'NQF level',
      'Reason for leaving',
      'Medical aid administration experience',
      'Do you agree to a credit check?',
      'Which district would you like to work in?',
      'When can you assume duty?',
    ];
    const ordinary: Record<Code, string[]> = {
      ZA: [
        ...shared,
        'SACE registration number',
        'HPCSA number',
        'Describe your experience with employment equity reporting',
        'Describe your experience improving a B-BBEE scorecard',
        'What do you know about working with previously disadvantaged communities?',
        'Have you worked across African markets?',
        'What do you know about the South African market?',
        'Equity expectations',
      ],
      NA: [...shared, 'Describe your experience writing an affirmative action report', 'Region'],
      BW: [
        ...shared,
        'Describe your work with village development committees',
        'Chief Officer role',
      ],
    };
    for (const code of CODES)
      for (const label of ordinary[code])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });

  describe('the group under an equity law', () => {
    const topics = ['affirmative action', 'employment equity', 'citizen economic empowerment'];
    const personal = (topic: string) => [
      `${topic}: your group`,
      `${topic}: your status`,
      `${topic} - your category`,
      `${topic} (please state your group)`,
      `Please indicate your ${topic} group`,
      `Please state your ${topic} group`,
      `Please select your ${topic} group`,
      `Please state your ${topic} status`,
      `Please indicate ${topic}`,
      `${topic} purposes`,
      `Race (for ${topic} purposes)`,
      `For ${topic} purposes, please identify yourself`,
      `For our ${topic} report, please state your group`,
      `In terms of the ${topic} Act, please identify your classification`,
      `How do you identify for ${topic}?`,
      `${topic} self-identification`,
      `${topic} declaration`,
      `${topic} information`,
      `Your ${topic}`,
      `Do you qualify under ${topic}?`,
      `Do you fall under ${topic}?`,
      `Which ${topic} group do you belong to?`,
      `Are you an ${topic} candidate?`,
      `Are you a beneficiary of ${topic}?`,
    ];
    const work = (topic: string) => [
      `Describe your experience with ${topic} plans`,
      `Describe your work on ${topic} reporting`,
      `your work on ${topic} reporting`,
      `Describe your ${topic} experience`,
      `Describe your experience in ${topic} data analysis`,
      `What do you know about ${topic} information requirements?`,
      `Have you written ${topic} reports?`,
      `How would you improve our ${topic} plan?`,
      `Tell us about your ${topic} training`,
    ];
    it.each(topics)('%s: the person’s own is theirs, work is ordinary', (topic) => {
      for (const label of personal(topic)) {
        for (const code of CODES)
          expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe('sensitive');
        expect(mayKeep(label, 'none'), label).toBe(false);
        expect(isNeverDrafted(label), label).toBe(true);
      }
      for (const label of work(topic)) {
        for (const code of CODES)
          expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
        expect(mayKeep(label, 'none'), label).toBe(true);
        // The shared rule on citizenship drafts nothing that says "citizen": asked instead.
        expect(isNeverDrafted(label), label).toBe(topic.startsWith('citizen'));
      }
    });

    it('South Africa’s short forms', () => {
      for (const label of [
        'Please state your EE status',
        'EE: your group',
        'Please indicate EE category',
        'Race (for EE purposes)',
        'Your B-BBEE group',
        'B-BBEE: your status',
        'Your equity status',
      ]) {
        expect(yourselfReason(label, 'en', 'ZA'), label).toBe('sensitive');
        expect(mayKeep(label, 'none'), label).toBe(false);
        expect(isNeverDrafted(label), label).toBe(true);
      }
      for (const label of [
        'Describe your experience with EE reporting',
        'Describe your work on B-BBEE verification',
        'Describe your BEE experience',
        'Describe your experience in equity research',
      ]) {
        expect(yourselfReason(label, 'en', 'ZA'), label).toBeNull();
        expect(mayKeep(label, 'none'), label).toBe(true);
        expect(isNeverDrafted(label), label).toBe(false);
      }
    });
  });

  it('is never kept when it can only be an ID, an account or an origin, on any form', () => {
    for (const label of [
      'South African ID number',
      'ID number',
      'Identity number',
      'Income tax reference number',
      'Tax reference number',
      'UIF number',
      'Namibian ID number',
      'Social security number',
      'Omang',
      'Omang number',
      'Work permit number',
      'Refugee ID number',
      'Medical aid number',
      'Pension fund number',
      'Bank account number',
      'Driver’s licence number',
      'Population group',
      'Employment equity status',
      'Previously disadvantaged male',
      'What is your HIV status?',
      'Home village',
      'Name of chief',
      'Tribe',
      'Your clan',
    ])
      expect(mayKeep(label, 'none'), label).toBe(false);
  });

  it('is kept on other countries’ forms where the words are ordinary, and never drafted', () => {
    for (const label of [
      'Have you ever been dismissed?',
      'Are you a South African citizen?',
      'Are you a Namibian citizen?',
      'Are you a Motswana?',
      'Home language',
      'Do you have any judgments against you?',
      'Have you ever been boarded on medical grounds?',
      'Do you hold any political office?',
      'Customary marriage',
      'Do you have a pending disciplinary case?',
    ]) {
      expect(mayKeep(label, 'none'), label).toBe(true);
      expect(isNeverDrafted(label), label).toBe(true);
    }
    for (const label of [
      'Are you a refugee?',
      'Have you ever been arrested?',
      'What is your HIV status?',
      'I am Coloured',
      'Are you previously disadvantaged?',
      'Affirmative Action classification',
      'Your clan',
      'Headman',
      'Name of kgosi',
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    // Bare names that mean something else elsewhere: a branch of a shop, an exam.
    for (const label of ['Branch', 'Bank name', 'Account type', 'Medical scheme']) {
      expect(mayKeep(label, 'none'), label).toBe(true);
      expect(isNeverDrafted(label), label).toBe(false);
    }
    // About work, not the person.
    for (const label of [
      'Describe your experience with employment equity reporting',
      'Describe your experience working with previously disadvantaged communities',
      'Describe your experience working with HIV positive patients',
    ])
      expect(isNeverDrafted(label), label).toBe(false);
  });

  it('takes no ordinary line out of a resume', () => {
    for (const line of [
      'Employment equity manager, Shoprite, 2018-2022',
      'Ran UIF and PAYE submissions for 300 staff',
      'Improved the B-BBEE scorecard from level 4 to level 2',
      'Branch manager, Standard Bank, Durban',
      'Omang registration drive, Gaborone, 2019',
      'Affirmative action officer, Windhoek',
      'Home language teacher (isiZulu), Pinetown',
      'Chaired disciplinary hearings',
      'HIV counsellor, Francistown',
      'Driver’s licence: Code EB',
      'SACE registered educator',
      'Medical aid claims assessor',
      'Ward manager, Groote Schuur Hospital',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the forms of other countries', () => {
  /** Words of the three countries, on a form elsewhere. */
  const LABELS = [
    ...['Title', 'Name', 'Names', 'Full name', 'Full names', 'Surname', 'First names'],
    ...['Address', 'Physical address', 'Postal address', 'Residential address', 'PO Box'],
    ...['Suburb', 'City', 'Province', 'Region', 'State', 'District', 'Village', 'Postal code'],
    ...['Cellphone number', 'Cell phone', 'Cell number', 'Mobile', 'Home telephone'],
    ...['Expected salary', 'Expected annual salary', 'Expected annual salary (N$)', 'Expected CTC'],
    ...['Expected gross salary', 'Expected monthly salary (R)', 'Current salary', 'Notice period'],
    ...['Bank name', 'Branch', 'Branch code', 'Medical aid', 'Passport', 'SSC number', 'ID'],
    ...['Race', 'African', 'White', 'Employment Equity', 'Population group', 'Ward', 'Chief'],
    ...['Are you a South African citizen?', 'Are you a foreign national?', 'Home language'],
    ...['Have you ever been dismissed?', 'Do you have a pending criminal case?', 'Vaccinated'],
    ...['Do you require reasonable accommodation?', 'Affirmative Action', 'Certificate of conduct'],
    ...['Are you authorized to work in the United States?', 'Do you require sponsorship?'],
    ...['Are you legally entitled to work in South Africa?', 'Do you have a valid work permit?'],
  ];

  it('fill as they did without the three packs', () => {
    for (const country of ['US', 'GB', 'IE', 'AU', 'NZ', 'CA', 'SG', 'IN', 'SC', 'KE', null])
      for (const label of LABELS)
        for (const field of [{ label, type: 'text' as const }, yesNo(label)]) {
          const profile = { ...profileOf('ZA', country), items: [...fullProfile] };
          const now = resolveField(field, profile);
          const before = resolveField(field, { ...profile, packs: released });
          expect(now, `${country} ${label}`).toEqual(before);
        }
  });

  it('keep the values they got', () => {
    const us = profileOf('ZA', 'US');
    expect(fill('Address', us)).toBe('14 Oak Avenue');
    expect(fill('Postal address', us)).toBe('14 Oak Avenue');
    expect(fill('Name', us)).toBe('Thandi Grace Nkosi');
    expect(fill(list('State', ['NC', 'KZN']), us)).toBe('ask');
    for (const country of ['GB', 'IE', 'AU', 'NZ']) {
      const there = profileOf('ZA', country);
      expect(fill('Address', there), country).toBe('14 Oak Avenue');
      expect(fill('Postal address', there), country).toBe('14 Oak Avenue');
      expect(fill('Expected salary', there), country).toBe('ask');
    }
    // A year is still meant where the row says nothing of the period.
    const pounds = profileOf('ZA', 'GB', [
      ...homes.ZA.filter(({ kind }) => kind !== 'availability'),
      item('availability', { salaryAmount: 50000, salaryPeriod: 'year', salaryCurrency: 'GBP' }),
    ]);
    expect(fill('Expected salary', pounds)).toBe('50000');
    expect(fill('Expected gross salary', pounds)).toBe('50000');
  });

  it('leave only the names of the IDs to the person', () => {
    for (const country of ['US', 'CA', 'SG', 'IN', 'GB', null]) {
      for (const label of ['South African ID number', 'Omang number', 'UIF number'])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBe('id');
      for (const label of ['Bank name', 'Branch', 'African', 'Ward', 'Home language'])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBe(
          yourselfReason(label, 'en', country, { packs: released }),
        );
    }
  });
});

describe('the buttons', () => {
  it('stop before sending', () => {
    for (const name of ['Submit application', 'Apply now', 'Send application', 'Submit CV'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).toBe(
        'submit',
      );
    // Never clicked: the person decides.
    for (const name of ['Forward application', 'Register', 'Romela', 'Dien in', 'Thumela'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'step',
      );
  });
});

describe('long labels', () => {
  it('are read without a long wait', () => {
    for (const part of [
      'cell ',
      'names surname ',
      'full names ',
      'p.o. ',
      'plot ',
      'expected salary r p ',
      'Are you a South African ',
      'pending ',
      '( ',
    ]) {
      const label = part.repeat(Math.ceil(30_000 / part.length));
      for (const code of CODES) {
        const start = performance.now();
        fill(label, profileOf(code));
        southernKey(label);
        expect(performance.now() - start, `${code} ${part}`).toBeLessThan(within(4000));
      }
      const start = performance.now();
      const options = list('Province', [label, 'KZN']);
      fill(options, za);
      expect(performance.now() - start, `options ${part}`).toBeLessThan(within(4000));
    }
  });
});

describe('the mock forms', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], index) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${index}`,
          label: label!.replace(/&#39;/g, "'"),
          field: /name="(\w+)"/.exec(attributes!)![1]!,
          type: type === 'date' ? 'text' : type,
          kind: 'value' as const,
          filled: false,
          required: / required/.test(attributes!),
          ...(tag === 'select'
            ? { options: [...inside!.matchAll(/<option>(.*?)<\/option>/g)].map((one) => one[1]!) }
            : {}),
        };
      },
    );
  const planned = async (home: Code) => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${home.toLowerCase()}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const { items } = profileOf(home);
      const result = planPage({
        page: { url, title: 'Application', outline: [], fields: fields as never, buttons: [] },
        setup: {
          company: 'Acme',
          language: 'en',
          jobCountry: home,
          files: {} as never,
          items: [...items],
          answers: [],
          resume: null,
          limits: DEFAULT_AGENT_LIMITS,
        },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
      if (result.next !== 'act') throw new Error(`Planned ${result.next}`);
      const filled = result.plan.map(({ action: step, check }) => {
        const action = step as { ref: string; value?: string; option?: string };
        const name = fields.find(({ ref }) => ref === action.ref)!.field;
        // The guard agrees with every value planned.
        expect(
          check &&
            checkFill(check, { items: [...items], answers: [], language: 'en', jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      return { filled: Object.fromEntries(filled), yourself: result.yourself };
    } finally {
      await site.close();
    }
  };
  const email = expect.stringContaining('@') as string;

  it('South Africa’s', async () => {
    const { filled, yourself } = await planned('ZA');
    expect(filled).toEqual({
      surname: 'Nkosi',
      fullNames: 'Thandi Grace',
      email,
      cellphone: '+27 82 123 4567',
      residential: 'Unit 5, 14 Oak Avenue',
      suburb: 'Morningside',
      town: 'Durban',
      province: 'Kwazulu Natal',
      postalCode: '4001',
      notice: '1 month',
      expected: '540000',
    });
    expect(yourself).toEqual([
      'Title',
      'ID or passport number',
      'Date of birth',
      'Race (for employment equity purposes)',
      'Gender',
      'Do you have a disability?',
      'Are you a South African citizen?',
      'Have you ever been dismissed for misconduct?',
      'Do you have a pending criminal case against you?',
    ]);
  });

  it('Namibia’s', async () => {
    const { filled, yourself } = await planned('NA');
    expect(filled).toEqual({
      surname: 'Shikongo',
      firstNames: 'Ndapewa Selma',
      email,
      cell: '+264 81 123 4567',
      physical: '289 Frankie Fredericks Street',
      suburb: 'Olympia',
      town: 'Windhoek',
      region: 'Khomas',
      expected: '420000',
      // As "When can you start?": the notice period where no start date is saved.
      duty: '1 month',
    });
    expect(yourself).toEqual([
      'Maiden name',
      'Namibian ID Number',
      'Date of birth',
      'Citizenship',
      'Marital status',
      'Number of dependent children',
      'Affirmative Action Act: please identify your classification',
      'Work permit number',
      'Have you ever been boarded on medical grounds?',
    ]);
  });

  it('Botswana’s', async () => {
    const { filled, yourself } = await planned('BW');
    expect(filled).toEqual({
      name: 'Kagiso',
      surname: 'Molefe',
      email,
      mobile: '+267 71 234 567',
      physical: 'Plot 1234, Nelson Mandela Drive',
      town: 'Gaborone',
    });
    expect(yourself).toEqual([
      'Omang/Passport number',
      'Date of birth',
      'Nationality',
      'Gender',
      'Home village',
      'Ward',
      'Next of kin',
      'Have you ever been convicted of a criminal offence?',
    ]);
  });
});
