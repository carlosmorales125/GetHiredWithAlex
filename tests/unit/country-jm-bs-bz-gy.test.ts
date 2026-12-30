import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import {
  isIdLabel,
  isNeverDrafted,
  isSensitiveLabel,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['JM', 'BS', 'BZ', 'GY'] as const;
type Code = (typeof CODES)[number];
const only = Object.fromEntries(CODES.map((code) => [code, COUNTRY_PACKS[code]!]));
const without = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => !CODES.includes(code as Code)),
);

const at = (
  location: string,
  {
    url = 'https://jobs.example.com/1',
    formLanguage = 'en',
    home = null,
  }: { url?: string; formLanguage?: string; home?: string | null } = {},
) => jobCountryOf({ location, url, formLanguage, home });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  JM: [
    item('person', {
      firstName: 'Shanice',
      middleName: 'Marie',
      lastName: 'Bailey',
      country: 'JM',
    }),
    item('address', {
      street: '15 Molynes Road',
      city: 'Kingston 10',
      region: 'St. Andrew',
      country: 'JM',
    }),
    item('phone', { number: '+1 876 555 0134', primary: true }),
    item('availability', { salaryAmount: 250000, salaryPeriod: 'month', salaryCurrency: 'JMD' }),
  ],
  BS: [
    item('person', { firstName: 'Deandra', middleName: '', lastName: 'Rolle', country: 'BS' }),
    item('address', {
      street: '12 Shirley Street',
      city: 'Nassau',
      region: 'New Providence',
      country: 'BS',
    }),
    item('phone', { number: '+1 242 555 0134', primary: true }),
    item('availability', { salaryAmount: 48000, salaryPeriod: 'year', salaryCurrency: 'BSD' }),
  ],
  BZ: [
    item('person', {
      firstName: 'Kareem',
      middleName: 'Luis',
      lastName: 'Castillo',
      country: 'BZ',
    }),
    item('address', {
      street: '2 C Street',
      area: 'Kings Park',
      city: 'Belize City',
      region: 'Belize',
      country: 'BZ',
    }),
    item('phone', { number: '+501 610 1234', primary: true }),
    item('availability', { salaryAmount: 36000, salaryPeriod: 'year', salaryCurrency: 'BZD' }),
  ],
  GY: [
    item('person', { firstName: 'Anjali', middleName: '', lastName: 'Persaud', country: 'GY' }),
    item('address', {
      street: '45 Robb Street',
      area: 'Lacytown',
      city: 'Georgetown',
      region: 'Region 4 (Demerara-Mahaica)',
      postalCode: '4130106',
      country: 'GY',
    }),
    item('phone', { number: '+592 609 1234', primary: true }),
    item('availability', { salaryAmount: 300000, salaryPeriod: 'month', salaryCurrency: 'GYD' }),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
): Profile => ({
  items: [...others, ...homes[home], ...more],
  bank: () => null,
  language: 'en',
  now: new Date('2026-12-27T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const pick = (label: string, options: string[], on: Profile) =>
  fill({ label, type: 'select', options }, on);
const permit = (country: string) =>
  item('authorization', { country, authorized: 'yes', needsSponsorship: 'no' });
const yesNo = (label: string): FormField => ({ label, type: 'radio', options: ['Yes', 'No'] });
const living = (code: Code, region: string): Profile => ({
  ...profileOf(code),
  items: [item('address', { street: '1 A St', city: 'Town', region, country: code })],
});

describe('the packs', () => {
  it('are registered, unchecked, with their language and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['en']);
      expect(pack.formLanguages).toEqual(['en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe(code === 'GY' ? 'A4' : 'Letter');
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
      for (const source of pack.sources) expect(source.read).toBe('2026-12-28');
    }
  });

  it('hold every shared question once', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      for (const list of [pack.idFields, pack.sensitiveQuestions]) {
        const ids = list.map(({ id }) => id);
        expect(new Set(ids).size, code).toBe(ids.length);
      }
      for (const { id, labels } of ENGLISH_FORM_QUESTIONS)
        expect(pack.sensitiveQuestions.find((one) => one.id === id)!.labels.en ?? [], id).toEqual(
          expect.arrayContaining(labels.en ?? []),
        );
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

describe('other countries’ forms', () => {
  const COUNTRIES = [
    'US',
    'GB',
    'CA',
    'SG',
    'IN',
    'AU',
    'RW',
    'FR',
    'NG',
    'KE',
    'MU',
    null,
  ] as const;
  const ORDINARY = [
    ...['TRN', 'NIS', 'NIS number', 'NIB', 'SSB', 'SSN', 'NHT', 'GUIN', 'RIDN', 'NIDS', 'NHI'],
    ...['Social Security', 'National Insurance', 'National Insurance number', 'Document number'],
    ...['Skills certificate number', 'CXC candidate number', 'MMG', 'Lynk', 'Identity card', 'ID'],
  ];
  const QUESTIONS = [
    ...['Parish', 'Parish of birth', 'Home island', 'Village', 'Island', 'Are you Jamaican?'],
    ...['Are you a CARICOM national?', 'Belonger', 'Commonwealth citizen', 'Common law union'],
    ...['Permanent resident', 'Legal status', 'Police record', 'Single', 'Maya', 'Creole'],
    ...['Are you Amerindian?', 'CSME certificate', 'Citizen', 'Kids', 'Decorations', 'Prefix'],
    ...['Have you ever been dismissed?', 'Citizenship by investment', 'Free movement', 'Status'],
  ];

  it('stay as they were for the words of these four', () => {
    for (const label of [...ORDINARY, ...QUESTIONS])
      for (const country of COUNTRIES) {
        // An ID counts where the job's country is unknown too.
        if (country === null && ORDINARY.includes(label)) continue;
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBe(
          yourselfReason(label, 'en', country, { packs: without }),
        );
      }
  });

  it('fill the same values, whoever applies', () => {
    const LABELS = [
      ...['Full name', 'Name', 'Address', 'City', 'Parish', 'State', 'State/Province', 'Region'],
      ...['District', 'Island', 'Village', 'Permanent address', 'Mailing address', 'Country'],
      ...['Phone', 'Mobile', 'Tel', 'Expected salary', 'Expected salary ($)', 'Postal code'],
      ...['Expected monthly salary', 'Nationality', 'Social Security Number', 'Title'],
    ];
    const seen = Object.fromEntries(
      (['US', 'GB', 'CA', 'IN', 'SG', null] as const).map((country) => [
        String(country),
        LABELS.map((label) => `${label}: ${fill(label, profileOf('JM', country))}`),
      ]),
    );
    expect(seen).toMatchInlineSnapshot(`
      {
        "CA": [
          "Full name: Shanice Marie Bailey",
          "Name: Shanice Marie Bailey",
          "Address: 15 Molynes Road",
          "City: Kingston 10",
          "Parish: ask",
          "State: St. Andrew",
          "State/Province: St. Andrew",
          "Region: St. Andrew",
          "District: ask",
          "Island: ask",
          "Village: ask",
          "Permanent address: 15 Molynes Road",
          "Mailing address: 15 Molynes Road",
          "Country: Jamaica",
          "Phone: +1 876 555 0134",
          "Mobile: +1 876 555 0134",
          "Tel: +1 876 555 0134",
          "Expected salary: 250000",
          "Expected salary ($): 250000",
          "Postal code: ask",
          "Expected monthly salary: 250000",
          "Nationality: yourself",
          "Social Security Number: yourself",
          "Title: ask",
        ],
        "GB": [
          "Full name: Shanice Marie Bailey",
          "Name: Shanice Marie Bailey",
          "Address: 15 Molynes Road",
          "City: Kingston 10",
          "Parish: ask",
          "State: St. Andrew",
          "State/Province: St. Andrew",
          "Region: ask",
          "District: ask",
          "Island: ask",
          "Village: ask",
          "Permanent address: 15 Molynes Road",
          "Mailing address: 15 Molynes Road",
          "Country: Jamaica",
          "Phone: +1 876 555 0134",
          "Mobile: +1 876 555 0134",
          "Tel: ask",
          "Expected salary: ask",
          "Expected salary ($): ask",
          "Postal code: ask",
          "Expected monthly salary: ask",
          "Nationality: yourself",
          "Social Security Number: yourself",
          "Title: yourself",
        ],
        "IN": [
          "Full name: Shanice Marie Bailey",
          "Name: Shanice Marie Bailey",
          "Address: 15 Molynes Road",
          "City: Kingston 10",
          "Parish: ask",
          "State: St. Andrew",
          "State/Province: St. Andrew",
          "Region: St. Andrew",
          "District: ask",
          "Island: ask",
          "Village: ask",
          "Permanent address: ask",
          "Mailing address: 15 Molynes Road",
          "Country: Jamaica",
          "Phone: +1 876 555 0134",
          "Mobile: +1 876 555 0134",
          "Tel: ask",
          "Expected salary: 250000",
          "Expected salary ($): 250000",
          "Postal code: ask",
          "Expected monthly salary: 250000",
          "Nationality: yourself",
          "Social Security Number: yourself",
          "Title: ask",
        ],
        "SG": [
          "Full name: Shanice Marie Bailey",
          "Name: Shanice Marie Bailey",
          "Address: 15 Molynes Road",
          "City: Kingston 10",
          "Parish: ask",
          "State: St. Andrew",
          "State/Province: St. Andrew",
          "Region: St. Andrew",
          "District: St. Andrew",
          "Island: ask",
          "Village: ask",
          "Permanent address: 15 Molynes Road",
          "Mailing address: 15 Molynes Road",
          "Country: Jamaica",
          "Phone: +1 876 555 0134",
          "Mobile: +1 876 555 0134",
          "Tel: ask",
          "Expected salary: 250000",
          "Expected salary ($): 250000",
          "Postal code: ask",
          "Expected monthly salary: 250000",
          "Nationality: yourself",
          "Social Security Number: yourself",
          "Title: ask",
        ],
        "US": [
          "Full name: Shanice Marie Bailey",
          "Name: Shanice Marie Bailey",
          "Address: 15 Molynes Road",
          "City: Kingston 10",
          "Parish: ask",
          "State: St. Andrew",
          "State/Province: St. Andrew",
          "Region: St. Andrew",
          "District: ask",
          "Island: ask",
          "Village: ask",
          "Permanent address: 15 Molynes Road",
          "Mailing address: 15 Molynes Road",
          "Country: Jamaica",
          "Phone: +1 876 555 0134",
          "Mobile: +1 876 555 0134",
          "Tel: ask",
          "Expected salary: 250000",
          "Expected salary ($): 250000",
          "Postal code: ask",
          "Expected monthly salary: 250000",
          "Nationality: yourself",
          "Social Security Number: yourself",
          "Title: ask",
        ],
        "null": [
          "Full name: Shanice Marie Bailey",
          "Name: Shanice Marie Bailey",
          "Address: 15 Molynes Road",
          "City: Kingston 10",
          "Parish: ask",
          "State: St. Andrew",
          "State/Province: St. Andrew",
          "Region: St. Andrew",
          "District: ask",
          "Island: ask",
          "Village: ask",
          "Permanent address: 15 Molynes Road",
          "Mailing address: 15 Molynes Road",
          "Country: Jamaica",
          "Phone: +1 876 555 0134",
          "Mobile: +1 876 555 0134",
          "Tel: ask",
          "Expected salary: 250000",
          "Expected salary ($): 250000",
          "Postal code: ask",
          "Expected monthly salary: 250000",
          "Nationality: yourself",
          "Social Security Number: yourself",
          "Title: ask",
        ],
      }
    `);
  });

  it('keep an answer to an ordinary word or a personal question, never one to a number', () => {
    for (const label of [
      ...['Are you Jamaican?', 'Are you a CARICOM national?', 'Belonger', 'Common law union'],
      ...['Home island', 'CSME certificate', 'NHT'],
      ...['Legal status', 'Have you ever been dismissed?', 'Island'],
      ...['Identity card', 'Lynk', 'MMG'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['TRN', 'TRN number', 'T.R.N.', 'TRN #', 'Tax Registration Number', 'NIS number', 'NIS #'],
      ...['N.I.S. No', 'NHT number', 'NIDS number', 'National Identification Number', 'NIB number'],
      ...['NIB No', 'NIB #', 'National Insurance number', 'SSB number', 'SSB No', 'SSN', 'SS #'],
      ...['Social Security Number', 'GUIN', 'RIDN', 'Guyana Unique Identification Number', 'TIN #'],
      ...['CARICOM skills certificate number', 'CSME certificate number', 'CXC candidate number'],
      ...['Voter registration number', 'Work permit number', 'Birth certificate number', 'NIN'],
      ...['Spousal permit number', 'Card access number', 'CSEC candidate No', 'Electoral number'],
      ...['Food handlers permit number', 'National ID number', 'NIS/TIN'],
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['Which parish are you from?', 'Which island were you born on?', 'Are you a Bahamian?'],
      ...['Are you a CARICOM national?', 'Are you a Belonger?', 'Are you a Commonwealth citizen?'],
      ...['Do you hold a CSME certificate?', 'Do you have a CARICOM skills certificate?'],
      ...['Are you Amerindian?', 'Are you a Rastafarian?', 'Are you of Haitian descent?'],
      ...['Are you in a common-law union?', 'Do you have any kids?', 'Are you divorced?'],
      ...['Have you ever been deported?', 'Has judgment ever been entered against you?'],
      ...['Have you ever been discharged from any employment?', 'Have you ever been fired?'],
      ...['Do you have a clean police record?', 'Are you a Guyanese citizen by descent?'],
      ...['Are you a citizen of the Commonwealth of the Bahamas?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience with NHT returns',
      'Describe your experience working with indigenous communities',
      'Describe your experience working with Amerindian villages',
      'Describe your experience advising on CSME rules',
      'Tell us about your knowledge of common law',
      'Describe your experience as a common law lawyer',
      'How would you handle a police report?',
      'How would you engage kids in reading?',
      'Describe a project that was terminated early',
      'Tell us about a policy you introduced under the free movement of goods',
      'Describe a parish program you ran',
      'What would you do for the island’s visitors?',
      'Tell us about a time you separated two problems',
      'How do you keep a team motivated through hurricane season?',
      'Describe your experience with BS 7671 wiring',
      'Tell us about a village you helped rebuild',
    ])
      for (const country of ['US', 'GB', ...CODES])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('JM', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(asksUnkeptPart('Settlement', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('JM', country))).toBe('15 Molynes Road');
      expect(fill('State', profileOf('JM', country))).toBe('St. Andrew');
    }
    expect(asksUnkeptPart('Settlement', 'BS')).toBe(true);
    const pay = (salaryCurrency: string, country: string): Profile => ({
      ...profileOf('JM', country),
      items: [item('availability', { salaryAmount: 52000, salaryPeriod: 'year', salaryCurrency })],
    });
    for (const [currency, country] of [
      ['GBP', 'GB'],
      ['AUD', 'AU'],
      ['NZD', 'NZ'],
      ['EUR', 'IE'],
    ] as const) {
      // Australian and New Zealand dollars were filled where another country's were asked by their name.
      for (const money of [
        ...['JMD', 'J$', 'Jamaican dollars', 'Bahamian dollars', 'BZD', 'BZ$', 'Belize dollars'],
        ...['GYD', 'G$', 'Guyana dollars', 'Guyanese dollars', 'B$'],
      ])
        expect(fill(`Expected salary (${money})`, pay(currency, country)), money).toBe('ask');
      expect(fill('Expected salary', pay(currency, country)), country).toBe('52000');
    }
    expect(fill('Expected salary ($)', pay('AUD', 'AU'))).toBe('52000');
    expect(fill('Expected salary ($)', pay('NZD', 'NZ'))).toBe('52000');
    expect(fill('Expected salary (Jamaica)', pay('GBP', 'GB'))).toBe('52000');
  });

  it('find the Bahamas and Guyana in a list of countries by name, and no neighbor', () => {
    const from = (country: string, job: string | null): Profile => ({
      ...profileOf('JM', job),
      items: [item('address', { street: '1 A St', city: 'Town', region: '', country })],
    });
    for (const job of ['US', 'GB', 'BS', 'GY', 'JM', null]) {
      for (const name of [
        ...['Bahamas', 'The Bahamas', 'Bahamas, The', 'Bahamas (the)', 'BAHAMAS'],
        ...['Commonwealth of the Bahamas', 'BS'],
      ])
        expect(pick('Country', ['Barbados', name, 'Bahrain'], from('BS', job)), name).toBe(name);
      for (const name of ['Guyana', 'Co-operative Republic of Guyana', 'GUYANA', 'GY'])
        expect(
          pick('Country', ['French Guiana', 'Guinea', name, 'Guyane'], from('GY', job)),
          name,
        ).toBe(name);
      expect(pick('Country', ['French Guiana', 'Guinea', 'Guernsey'], from('GY', job))).toBe('ask');
      expect(pick('Country', ['Jamaica', 'Japan'], from('JM', job))).toBe('Jamaica');
      expect(pick('Country', ['Belgium', 'Belize', 'Benin'], from('BZ', job))).toBe('Belize');
      expect(pick('Country', ['Trinidad & Tobago', 'Barbados'], from('BS', job))).toBe('ask');
    }
  });
});

describe('what is left to the person', () => {
  const everyone = (labels: string[], reason: string, codes: readonly Code[] = CODES) => {
    for (const code of codes)
      for (const label of labels) {
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe(reason);
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('yourself');
      }
  };

  it('ID numbers and accounts', () => {
    everyone(
      [
        ...['ID No', 'ID Number', 'ID/Passport No', 'National ID', 'National ID No', 'ID'],
        ...['Passport number', 'Passport No.', 'Passport', 'Passport No', 'TIN', 'Copy of ID'],
        ...["Driver's License Number", "Driver's Licence", 'Driving licence number', 'Voter ID'],
        ...['Bank Account Number', 'Name of bank', 'Work permit number', 'Your passport number'],
        ...['Birth certificate number', 'Tax Identification Number', 'Identity card', 'ID card'],
        ...['CSME certificate number', 'CXC candidate number', 'What is your national ID?'],
        ...['Social Security Number', 'National Insurance Number', 'Copy of your passport'],
      ],
      'id',
    );
    everyone(
      [
        ...[
          'TRN',
          'TRN: - -',
          'T.R.N.',
          'TRN Number',
          'TRN No.',
          'Your TRN',
          'TRN/Passport number',
        ],
        ...['Tax Registration Number', 'Taxpayer Registration Number (TRN)', 'NIS', 'NIS #'],
        ...['NIS Number', 'NIS No.', 'N.I.S. Number', 'National Insurance Scheme number', 'NIDS'],
        ...[
          'National Identification Number',
          'NHT',
          'NHT Number',
          'Copy of TRN',
          'TRN card number',
        ],
        ...["Jamaican driver's licence", 'Jamaican Passport', 'Lynk', 'Please enter your TRN'],
      ],
      'id',
      ['JM'],
    );
    everyone(
      [
        ...['NIB', 'NIB Number', 'NIB #', 'NIB No.', 'N.I.B. number', 'National Insurance'],
        ...['National Insurance Board number', 'NIB Card', 'Copy of NIB', 'Your NIB number'],
        ...["Voter's card", 'Bahamian passport', 'Spousal permit number'],
      ],
      'id',
      ['BS'],
    );
    everyone(
      [
        ...['SSB', 'SSB Number', 'SSB #', 'Social Security', 'Social Security No.', 'SSN', 'SS #'],
        ...['Social Security Card', 'Copy of social security card', 'Social Security Board number'],
        ...['Your social security number', 'Belizean passport', 'DigiWallet', 'NHI number'],
      ],
      'id',
      ['BZ'],
    );
    everyone(
      [
        ...['NIS', 'NIS Number', 'NIS #', 'TIN Number', 'GRA TIN', 'GUIN', 'RIDN', 'NIS/TIN'],
        ...['Guyana Unique Identification Number', 'Digital ID', 'Digital ID card number'],
        ...['National Identification Card Number', 'NIS card number', 'Document number', 'MMG'],
        ...['Card access number', 'Guyanese passport', 'Your GUIN'],
      ],
      'id',
      ['GY'],
    );
  });

  it('ID cards and numbers in longer labels, never kept or drafted on any form', () => {
    const own: Record<Code, string[]> = {
      JM: ['TRN', 'NIS', 'NIDS', 'Voter ID', 'TIN', 'national ID', 'identity card'],
      BS: ['NIB', 'Voter ID', 'TIN', 'national ID', 'identity card'],
      BZ: ['SSB', 'Social Security', 'Voter ID', 'TIN', 'national ID', 'identity card'],
      GY: ['NIS', 'GUIN', 'Voter ID', 'TIN', 'national ID', 'identity card'],
    };
    for (const code of CODES) {
      const labels = own[code].flatMap((name) => [
        ...[`Your ${name}`, `${name}/passport`, `${name} or passport`, `Passport or ${name}`],
        ...[`${name} details`, `Valid ${name}`, `Please enter your ${name}`, `Copy of ${name}`],
      ]);
      everyone(labels, 'id', [code]);
      for (const label of labels) {
        expect(mayKeep(label, 'A1'), label).toBe(false);
        expect(draftRefusal(label), label).toBe('forbidden');
        for (const country of ['US', 'GB', 'CA', 'IN', 'SG', 'NG', 'MT'])
          expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBe(
            yourselfReason(label, 'en', country, { packs: without }),
          );
      }
    }
  });

  it('where the person or the family is from, however the form puts it', () => {
    everyone(
      [
        ...['Parish of Birth', 'Parish of birth:', 'Birth parish', 'Home parish', 'Home village'],
        ...['Island of birth', 'Island of origin', 'Home Island', 'Family Island', 'Home town'],
        ...['District of birth', 'Region of birth', 'Place of birth', 'Country of Birth'],
        ...['Which parish are you from?', 'In which parish were you born?', 'Hometown'],
        ...['Which island are you from?', 'Which village do you come from?', 'Where are you from?'],
        ...['Where were you born?', 'What is your home town?', 'Village of origin'],
      ],
      'sensitive',
    );
  });

  it('citizenship and status', () => {
    everyone(
      [
        ...['Nationality', 'Nationality/Nationalities', 'Nationality at birth', 'Citizenship'],
        ...['Country of Citizenship', 'Dual citizenship', 'Are you a refugee?', 'Citizen'],
        ...['Do you hold dual citizenship?', 'Which country are you a citizen of?'],
        ...['Are you a CARICOM national?', 'CARICOM national', 'Are you a CARICOM citizen?'],
        ...['Are you a citizen of a CARICOM member state?', 'Are you a national of CARICOM?'],
        ...['Are you a Commonwealth citizen?', 'Commonwealth citizen', 'Belonger'],
        ...['Do you have Belonger status?', 'Are you a citizen by investment?', 'Economic citizen'],
        ...['Citizenship by investment', 'Citizenship by descent', 'Citizen by naturalization'],
        ...['Do you hold a CSME certificate?', 'CSME certificate', 'Are you a CSME national?'],
        ...['Do you have a CARICOM skills certificate?', 'Are you a CARICOM skilled national?'],
        ...['Do you have a certificate of recognition of CARICOM skills qualification?'],
        ...['Permanent resident', 'Work permit holder', 'Legal status', 'Immigration status'],
      ],
      'sensitive',
    );
    const own: Record<Code, string[]> = {
      JM: ['Jamaican', 'Jamaica'],
      BS: ['Bahamian', 'the Bahamas'],
      BZ: ['Belizean', 'Belize'],
      GY: ['Guyanese', 'Guyana'],
    };
    for (const code of CODES) {
      const [people, country] = own[code] as [string, string];
      everyone(
        [
          ...[`Are you ${people}?`, `Are you a ${people}?`, `Are you a ${people} citizen?`],
          ...[`Are you a ${people} national?`, `I am a ${people} citizen`, people],
          ...[`Are you a citizen of ${country}?`, `${people}/Non-${people}`, `Non-${people}`],
          ...[`${people} citizenship`, `Are you a ${people} by birth?`, `${people} citizen`],
          ...[`Do you hold a ${people} passport?`, `Are you a ${people} by descent?`],
        ],
        'sensitive',
        [code],
      );
    }
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Title', 'Prefix', 'Date of Birth', 'Age', 'Gender', 'Sex', 'Marital Status'],
        ...['Religion', 'What is your religion?', 'Denomination', 'Political opinion', 'Race'],
        ...['Ethnicity', 'Ethnic origin', 'Are you of East Indian descent?', 'Are you Amerindian?'],
        ...[
          'Are you a Rastafarian?',
          'Are you baptized?',
          'Are you Garifuna?',
          'Are you a Maroon?',
        ],
        ...['Do you belong to an indigenous community?', 'Disability', 'Maiden name', 'Single'],
        ...[
          'Are you single?',
          'Are you married?',
          'Are you legally separated?',
          'Common Law Union',
        ],
        ...['Are you in a common law union?', 'Common-law spouse', 'Name of common-law spouse'],
        ...[
          'Number of children',
          'Do you have any kids?',
          'Do you have children?',
          "Spouse's name",
        ],
        ...['How many children do you have?', "Father's name", "Mother's maiden name", 'Siblings'],
        ...['Next of Kin', 'Emergency contact name', 'Emergency contact No', 'HIV status'],
        ...['Are you in good health?', 'Are you pregnant?', 'Are you vaccinated?', 'Vaccination'],
        ...['Medical Conditions/ Disabilities', 'Trade union membership', 'Sexual orientation'],
        ...['Passport size photograph', 'Decorations', 'Do you suffer from any ailment?'],
      ],
      'sensitive',
    );
  });

  it('convictions, cases, dismissals and debts', () => {
    everyone(
      [
        'Have you ever been convicted of a crime?',
        'Have you ever been convicted of or cautioned for any offence?',
        'Do you have a criminal record?',
        ...['Police Record', 'Police report', 'Police certificate', 'Police clearance'],
        ...[
          'Do you have a valid police record?',
          'Copy of police record',
          'Certificate of character',
        ],
        ...['Have you ever been arrested?', 'Have you ever been deported?'],
        'Have any civil proceedings ever been instituted against you?',
        'Has judgment ever been entered against you in any civil proceedings?',
        'Have you ever disobeyed any order of any court?',
        'Do you have any other legal proceedings pending against you?',
        'Do you have any court matters pending?',
        'Have you ever been discharged from any employment?',
        'Have you ever been dismissed?',
        'Have you ever been fired from a job?',
        'Have you been asked to resign?',
        'Have you ever been declared bankrupt?',
        'Do you have any debts?',
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...["Do you have a valid driver's license?", 'Job title', 'Languages spoken', 'Department'],
        ...['Describe your experience working with Amerindian villages', 'Which unit?', 'Parish'],
        ...['How many NHT returns have you filed?', 'Are you a team player?', 'Region', 'Island'],
        ...['Do you have a food handler’s permit?', 'CSEC subjects', 'Number of CXC subjects'],
        ...['Do you require a work permit?', 'Are you willing to relocate to a Family Island?'],
        ...['Have you ever worked for the Supreme Court?', 'Reason for leaving', 'Village'],
        ...['Have you ever been employed by the Central Bank?', 'Social media experience'],
        ...['Do you have any friends or relatives working at the bank?', 'Hurricane experience'],
        ...['Are you a single point of contact for clients?'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the parish, the island, the district or the region', () => {
    expect(addressLayout('JM').regions).toHaveLength(14);
    expect(addressLayout('BS').regions).toHaveLength(19);
    expect(addressLayout('BS').labels.region).toBe('island');
    expect(addressLayout('BZ').regions).toHaveLength(6);
    expect(addressLayout('BZ').labels.region).toBe('district');
    expect(addressLayout('GY').regions).toHaveLength(10);
    expect(addressLayout('GY').labels.region).toBe('region');
    expect(addressLayout('GY').regions[3]!.key).toBe('Region 4 (Demerara-Mahaica)');
    for (const code of CODES)
      expect(addressLayout(code).rows.flat(), code).toEqual(
        expect.arrayContaining(['street', 'city', 'region']),
      );
    for (const code of ['JM', 'BS', 'BZ'])
      expect(addressLayout(code).rows.flat(), code).not.toContain('postalCode');
    expect(addressLayout('GY').rows.flat()).toContain('postalCode');
    expect(addressLayout('GY').required).not.toContain('postalCode');
    expect(addressLayout('GY').postalPattern!.test('4130106')).toBe(true);
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('JM'))).toBe('15 Molynes Road, Kingston 10, St. Andrew');
    expect(addressLine(parts('BS'))).toBe('12 Shirley Street, Nassau, New Providence');
    expect(addressLine(parts('BZ'))).toBe('2 C Street, Kings Park, Belize City');
    expect(addressLine(parts('GY'))).toBe('45 Robb Street, Lacytown, Georgetown, 4130106');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      JM: [
        ['Home Address', '15 Molynes Road'],
        ['Current Address', '15 Molynes Road'],
        ['City', 'Kingston 10'],
        ['City/Town', 'Kingston 10'],
        ['Parish', 'St. Andrew'],
        ['Parish of Residence', 'St. Andrew'],
        ['Which parish do you live in?', 'St. Andrew'],
        ['Parish/ State/ Province', 'St. Andrew'],
        ['Country', 'Jamaica'],
      ],
      BS: [
        ['Street Address', '12 Shirley Street'],
        ['City/Town/Settlement', 'Nassau'],
        ['Town', 'Nassau'],
        ['Island', 'New Providence'],
        ['Island of residence', 'New Providence'],
        ['Which island do you live on?', 'New Providence'],
        ['Country', 'Bahamas'],
      ],
      BZ: [
        ['Street', '2 C Street'],
        ['City / Town / Village', 'Belize City'],
        ['District', 'Belize'],
        ['District of residence', 'Belize'],
        ['Country', 'Belize'],
      ],
      GY: [
        ['Home Address', '45 Robb Street'],
        ['Town', 'Georgetown'],
        ['Region', 'Region 4 (Demerara-Mahaica)'],
        ['Region of residence', 'Region 4 (Demerara-Mahaica)'],
        ['Postal Code', '4130106'],
        ['Country', 'Guyana'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Previous address', 'Province', 'State', 'County', 'Preferred town', 'Nearest landmark'],
      ...['Village', 'Settlement', 'Community', 'Constituency', 'Ward', 'Address line 3', 'Lot'],
      ...['Postal Address', 'Mailing Address', 'P.O. Box', 'PO Box', 'Permanent Address'],
      ...['Mailing Address (If different from Home Address)', 'Work address', 'Town/Parish'],
      ...['City/Island', 'Family address', 'Preferred island', 'Post Office', 'Section', 'Cay'],
      ...['Which island would you like to work on?', 'Address of employer'],
    ];
    const own: Record<Code, string[]> = {
      JM: ['Region', 'District', 'Island', 'Preferred parish', 'Parish and town'],
      BS: ['Region', 'District', 'Parish', 'Islands you can work on', 'Island and settlement'],
      BZ: ['Region', 'Parish', 'Island', 'Preferred district', 'Town/District'],
      GY: ['District', 'Parish', 'Island', 'Preferred region', 'Region where you wish to work'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('fills no parish, island, district or region from an address elsewhere', () => {
    const label = { JM: 'Parish', BS: 'Island', BZ: 'District', GY: 'Region' };
    for (const code of CODES) {
      const abroad: Profile = {
        ...profileOf(code),
        items: [
          item('address', { street: '1 A St', city: 'Cork', region: 'Ontario', country: 'CA' }),
        ],
      };
      expect(fill(label[code], abroad), code).toBe('ask');
    }
  });

  it('finds the region in a list however it is written, and only a whole name', () => {
    for (const name of ['St. Ann', 'St Ann', 'Saint Ann', 'ST. ANN', 'St. Ann Parish'])
      expect(pick('Parish', ['St. Andrew', name, 'St. James'], living('JM', 'St. Ann')), name).toBe(
        name,
      );
    expect(pick('Parish', ['Kingston', 'St. Andrew'], living('JM', 'St. Ann'))).toBe('ask');
    expect(pick('Parish', ['Kingston', 'St. Ann'], living('JM', 'St. Andrew'))).toBe('ask');
    // One option for two parishes is neither.
    expect(pick('Parish', ['Kingston & St. Andrew', 'St. Ann'], living('JM', 'St. Andrew'))).toBe(
      'ask',
    );
    for (const name of [
      'New Providence',
      'N.P.',
      'New Providence (Nassau)',
      'Nassau/New Providence',
    ])
      expect(pick('Island', ['Abaco', name, 'Grand Bahama'], profileOf('BS')), name).toBe(name);
    for (const name of ['Exuma', 'The Exumas', 'Exuma & Cays', 'Exuma and Cays'])
      expect(pick('Island', ['Eleuthera', name], living('BS', 'Exuma')), name).toBe(name);
    expect(pick('Island', ['North Andros', 'South Andros'], living('BS', 'Andros'))).toBe('ask');
    expect(pick('Island', ['Long Island', 'Cat Island'], living('BS', 'Crooked Island'))).toBe(
      'ask',
    );
    for (const name of ['Belize', 'Belize District', 'BELIZE DISTRICT'])
      expect(pick('District', ['Cayo', name, 'Belize City'], profileOf('BZ')), name).toBe(name);
    expect(pick('District', ['Belize City', 'Cayo'], profileOf('BZ'))).toBe('ask');
    for (const name of [
      ...['Region 4', '4', 'Region No. 4', 'Region #4', 'Region Four', 'Demerara-Mahaica'],
      ...['Region 4 - Demerara-Mahaica', 'Region 4 – Demerara-Mahaica', '4 - Demerara-Mahaica'],
      ...['Region 4 (Demerara-Mahaica)', 'Region 4: Demerara-Mahaica', 'Demerara/Mahaica'],
      ...['Demerara-Mahaica (Region 4)', 'REGION 4', 'Region 4, Demerara Mahaica'],
    ])
      expect(
        ['ask', name].filter((one) => name !== 'Demerara/Mahaica' || one === 'ask'),
        name,
      ).toContain(pick('Region', ['Region 3', name, 'Region 10'], profileOf('GY')));
    expect(pick('Region', ['Region 4', 'Region 10'], profileOf('GY'))).toBe('Region 4');
    expect(pick('Region', ['Region 1', 'Region 2'], living('GY', 'Region 10'))).toBe('ask');
    expect(pick('Region', ['Region 1', 'Region 10'], living('GY', 'Region 1'))).toBe('Region 1');
    expect(pick('Region', ['Mahaica-Berbice', 'Region 6'], profileOf('GY'))).toBe('ask');
    expect(regionOption('US', 'St. James', ['St. James'])).toBeUndefined();
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('JM');
    expect(fill('Surname', on)).toBe('Bailey');
    expect(fill('First Name', on)).toBe('Shanice');
    expect(fill('Given Name(s)', on)).toBe('Shanice Marie');
    expect(fill('Middle Name', on)).toBe('Marie');
    for (const label of ['Full names', 'Full Name', 'Name', 'Full Name (First Middle Last)'])
      expect(fill(label, on), label).toBe('Shanice Marie Bailey');
    for (const code of CODES) {
      const beside: Profile = {
        ...profileOf(code),
        page: { streetNumber: false, unit: false, lastName: true },
      };
      expect(fill('Name', beside), code).toBe(
        { JM: 'Shanice', BS: 'Deandra', BZ: 'Kareem', GY: 'Anjali' }[code],
      );
      expect(fill('Full Name', beside), code).toBe('ask');
      for (const label of [
        ...['Name of referee', 'Name of guarantor', 'Supervisor’s name', 'Name of Pastor'],
        ...['Name of Justice of the Peace', 'JP’s address', 'Justice of the Peace telephone'],
        ...['Name of school principal', 'Name of supervisor', "Referee's email", 'JP Name'],
      ]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
    }
  });

  it('fills the first phone, but no second, work or WhatsApp number', () => {
    const phone: Record<Code, string> = {
      JM: '+1 876 555 0134',
      BS: '+1 242 555 0134',
      BZ: '+501 610 1234',
      GY: '+592 609 1234',
    };
    for (const code of CODES) {
      for (const label of [
        ...[
          'Mobile No',
          'Telephone',
          'Cell phone',
          'Cell',
          'Cel',
          'Tel',
          'Tel #',
          'Contact Number',
        ],
        ...['Primary contact number', 'Telephone (Cell)', 'Mobile Phone'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone[code]);
      for (const label of [
        ...['Alternative Number', 'Office telephone', 'WhatsApp number', 'Home No', 'Home Phone'],
        ...[
          'Landline',
          'Telephone 2',
          'Secondary contact number',
          'Telephone (Home)',
          'Work Phone',
        ],
        ...['Tel#: (H) (Cel) (W)', 'Digicel number', 'Flow number', 'Emergency contact No'],
        ...['Telephone (Business)', 'Other No', 'Digi number', 'Contact number 2'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    }
  });

  const paid = (code: Code, salaryCurrency: string, salaryPeriod = 'month'): Profile => ({
    ...profileOf(code),
    items: [item('availability', { salaryAmount: 5000, salaryPeriod, salaryCurrency })],
  });
  const MONEY: Record<Code, [string, string[]]> = {
    JM: ['JMD', ['JMD', 'J$', 'JA$', 'Jamaican dollars', 'JMD$', 'Jamaica dollars']],
    BS: ['BSD', ['BSD', 'B$', 'BS$', 'Bahamian dollars', 'BSD$']],
    BZ: ['BZD', ['BZD', 'BZ$', 'BZ $', 'Belize dollars', 'Belizean dollars']],
    GY: ['GYD', ['GYD', 'G$', 'GY$', 'Guyana dollars', 'Guyanese dollars']],
  };

  it('fills the pay wanted only in the money the label names, for the period it names', () => {
    for (const code of CODES) {
      const [currency, names] = MONEY[code];
      const on = paid(code, currency);
      for (const name of names) {
        expect(fill(`Expected monthly salary (${name})`, on), `${code} ${name}`).toBe('5000');
        expect(fill(`Expected monthly salary (${name})`, paid(code, 'USD')), name).toBe('ask');
        expect(fill(`Expected annual salary (${name})`, on), name).toBe('ask');
        expect(fill(`Expected weekly pay (${name})`, on), name).toBe('ask');
        for (const more of ['gross', 'net', 'basic', 'package', "'000", 'K'])
          expect(fill(`Expected monthly salary (${name} ${more})`, on), `${name} ${more}`).toBe(
            'ask',
          );
        expect(fill(`Current monthly salary (${name})`, on), name).toBe('ask');
        expect(fill(`Last monthly salary (${name})`, on), name).toBe('ask');
        // No period named.
        expect(fill(`Expected salary (${name})`, on), name).toBe('ask');
        expect(fill(`Expected hourly rate (${name})`, on), name).toBe('ask');
      }
      for (const name of ['USD', 'US$', 'US dollars']) {
        expect(fill(`Expected monthly salary (${name})`, paid(code, 'USD')), name).toBe('5000');
        expect(fill(`Expected monthly salary (${name})`, on), name).toBe('ask');
      }
      for (const other of CODES)
        if (other !== code)
          for (const name of MONEY[other][1])
            // "BS$" and "B$" are nobody else's here.
            for (const salaryCurrency of [currency, 'USD'])
              expect(
                fill(`Expected monthly salary (${name})`, paid(code, salaryCurrency)),
                `${code} ${name}`,
              ).toBe('ask');
    }
  });

  it('asks which dollar is meant', () => {
    for (const code of CODES)
      for (const currency of [MONEY[code][0], 'USD'])
        for (const label of [
          ...['Expected monthly salary', 'Expected monthly salary ($)', 'Expected salary'],
          ...[
            'Expected monthly salary in dollars',
            'Kindly indicate your annual salary expectation.',
          ],
          ...[
            'Ending Annual Basic Pay Rate',
            'Total Annual Package',
            'Salary',
            'Expected fortnightly pay',
          ],
        ])
          expect(fill(label, paid(code, currency)), `${currency} ${label}`).toBe('ask');
  });
});

describe('leave to work', () => {
  const NAMES = { JM: 'Jamaica', BS: 'The Bahamas', BZ: 'Belize', GY: 'Guyana' };
  it('answers only from a permit for that very country', () => {
    for (const code of CODES)
      for (const label of [
        `Are you legally authorized to work in ${NAMES[code]}?`,
        `Do you have the right to work in ${NAMES[code]}?`,
        'Are you authorized to work in the country where this job is located?',
      ])
        for (const saved of [...CODES, 'GB', 'US', 'TT', 'BB'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
    expect(
      fill(
        yesNo('Do you have the right to work in the Commonwealth of the Bahamas?'),
        profileOf('BS', 'BS', [permit('BS')]),
      ),
    ).toBe('Yes');
  });

  it('never answers about a zone, several countries, a certificate or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in CARICOM?', 'Are you eligible to work in the CSME?'],
        ...['Are you authorized to work in the Caribbean?', 'Do you have a work permit?'],
        ...['Are you authorized to work in the OECS?', 'Work permit', 'Do you need a work permit?'],
        ...['Are you eligible to work in the Commonwealth?', 'Can you work in the West Indies?'],
        ...['Are you authorized to work in Central America?', 'Legal status to work in Belize'],
        'Are you eligible to work in Jamaica or Guyana?',
        'Are you eligible to work in any CARICOM member state?',
        'Do you have the right to work without sponsorship?',
        'Do you have the right to work under the CSME?',
        'Do you have the right to work as the spouse of a citizen?',
        'Are you a CARICOM national with a skills certificate?',
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(yesNo(label), profileOf(code, code, [permit(code)])),
        );
  });

  it('is as before on a US form', () => {
    const us = profileOf('JM', 'US', [permit('US')]);
    expect(fill(yesNo('Are you authorized to work in the United States?'), us)).toBe('Yes');
    expect(fill(yesNo('Are you authorized to work in Jamaica?'), us)).toBe('ask');
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is Jamaica', () => {
    all('JM', [
      ...['Jamaica', 'Kingston, Jamaica', 'Kingston, JM', 'Kingston 10', 'Kingston, St. Andrew'],
      ...['Jamaica, W.I.', 'Kingston 5, Jamaica W.I.', 'Montego Bay', 'Montego Bay, St. James'],
      ...['Mandeville, Manchester', 'Falmouth, Trelawny', 'New Kingston', 'Ocho Rios, St. Ann'],
      ...['Spanish Town, St. Catherine', 'Portland, Jamaica', 'Remote - Jamaica', 'Remote - JM'],
      ...['Manchester, Jamaica', 'Hanover, Jamaica', 'Santa Cruz, St. Elizabeth, Jamaica'],
    ]);
  });
  it('is the Bahamas', () => {
    all('BS', [
      ...['Bahamas', 'The Bahamas', 'Bahamas, The', 'Nassau, Bahamas', 'Nassau, The Bahamas'],
      ...['Nassau, BS', 'Nassau, New Providence', 'Nassau, N.P.', 'Freeport, Grand Bahama'],
      ...[
        'Nassau, New Providence District, Bahamas',
        'George Town, Exuma',
        'San Salvador, Bahamas',
      ],
      ...['Long Island, Bahamas', 'Marsh Harbour, Abaco', 'Eleuthera', 'Paradise Island'],
    ]);
  });
  it('is Belize', () => {
    all('BZ', [
      ...['Belize', 'Belize City', 'Belmopan', 'Belmopan, BZ', 'San Pedro, Ambergris Caye'],
      ...['San Ignacio, Cayo', 'San Ignacio, Belize', 'Corozal, Belize', 'Punta Gorda, Belize'],
      ...['Orange Walk', 'Dangriga, Stann Creek', 'Belize District', 'Toledo, Belize'],
    ]);
  });
  it('is Guyana', () => {
    all('GY', [
      ...['Guyana', 'Georgetown, Guyana', 'Georgetown, GY', 'Georgetown, Region 4', 'Lethem'],
      ...['Georgetown, Demerara-Mahaica', 'Guyana, Georgetown', 'New Amsterdam, Berbice'],
      ...[
        'Linden, Region 10',
        'Linden, Guyana',
        'East Bank Demerara',
        'Co-operative Republic of Guyana',
      ],
    ]);
  });

  it('is what it was for a state or another country beside the name', () => {
    all('US', [
      ...['Jamaica, NY', 'Jamaica, New York', 'Jamaica, Queens, NY', 'Jamaica Plain, MA'],
      ...['Jamaica Plain, Boston, MA', 'Jamaica, VT', 'Kingston, NY', 'Kingston, TN'],
      ...['Georgetown, TX', 'Georgetown, Washington, DC', 'Nassau, NY', 'Nassau County, NY'],
      ...['Freeport, TX', 'Freeport, ME', 'Mandeville, LA', 'Falmouth, MA', 'New Providence, NJ'],
      ...['Punta Gorda, FL', 'Toledo, OH', 'Linden, NJ', 'Portland, OR', 'Long Island, NY'],
      ...['Hanover, NH', 'Santa Cruz, CA', 'Bahama Breeze, Orlando, FL', 'Queens, NY'],
    ]);
    all('CA', ['Kingston, ON', 'Kingston, Ontario', 'Hanover, ON', 'Kingston, Ontario or Toronto']);
    all('GB', ['Kingston upon Thames', 'Manchester', 'Falmouth, Cornwall', 'Jamaica Road, London']);
    expect(at('Jamaica Street, Glasgow')).toBe('GB');
    expect(at('Kingston, Tasmania')).toBe('AU');
    expect(at('Hanover, Germany')).toBe('DE');
    expect(at('George Town, Cayman Islands')).toBe('KY');
    expect(at('San Salvador, El Salvador')).toBe('SV');
    expect(at('San Ignacio, Argentina')).toBe('AR');
    expect(at('Bolzano (BZ)')).toBe('IT');
    expect(at('St. Peter Port, GY1 1AA')).toBe('GG');
  });

  it('is never French Guiana, nor a Guinea', () => {
    all('GF', ['French Guiana', 'French Guyana', 'Cayenne, French Guiana', 'Guyana (French)']);
    all('GN', ['Guinea', 'Conakry, Guinea']);
    expect(at('Guyane')).toBeNull();
  });

  it('is none for several countries, a namesake or a name others share', () => {
    all(null, [
      ...['Kingston', 'Georgetown', 'Nassau', 'Freeport', 'San Ignacio', 'Corozal', 'Linden'],
      ...[
        'Jamaica Plain',
        'Jamaica, Queens',
        'Nassau County',
        'Falmouth',
        'Portland',
        'Remote, BS',
      ],
      ...['Jamaica or Barbados', 'Jamaica, Barbados, Trinidad and Tobago', 'La Paz, BS'],
      ...['Kingston, Jamaica or Nassau, Bahamas', 'Nassau, Bahamas / Miami, FL', 'Caribbean'],
      ...['Belize, Guatemala, Honduras', 'Guyana / Suriname', 'Georgetown, Guyana & Paramaribo'],
      ...['Georgetown, Penang', 'Montego Bay or Miami', 'CARICOM'],
    ]);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('JM', ['Kingston', 'Mandeville', 'Manchester', 'St. Ann', 'Portland'], {
      url: 'https://jobs.example.com.jm/1',
    });
    all('BS', ['Nassau', 'Freeport', 'Long Island'], { url: 'https://jobs.example.com.bs/1' });
    for (const url of ['https://jobs.example.com.bz/1', 'https://jobs.example.bz/1'])
      all('BZ', ['San Ignacio', 'Corozal'], { url });
    for (const url of ['https://jobs.example.com.gy/1', 'https://jobs.example.gy/1'])
      all('GY', ['Georgetown', 'Linden'], { url });
    expect(at('Remote', { url: 'https://jobs.example.gov.gy/1', home: 'US' })).toBe('GY');
    expect(at('Remote', { url: 'https://www.example.org.bz/1', home: 'US' })).toBe('BZ');
    // Domains sold worldwide: they say nothing of a remote job.
    expect(at('Remote', { url: 'https://strate.gy/1', home: 'US' })).toBe('US');
    expect(at('Remote', { url: 'https://acme.bz/1', home: 'US' })).toBe('US');
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Kingston, ', 'Jamaica or ', 'jamaica plain ', 'queens, jamaica ', '(BS) '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(3000));
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    for (const text of [
      ...['Are you a Jamaican citizen or ', 'parish / ', 'island ', 'city / town / village '],
      ...['expected salary j$ ', 'caricom ', '( h ) ( ', 'your '],
    ])
      for (const code of CODES) {
        const label = text.repeat(Math.ceil(30_000 / text.length));
        const start = performance.now();
        fill(label, profileOf(code));
        expect(performance.now() - start, `${code} ${text}`).toBeLessThan(within(4000));
      }
  });
});

describe('the send buttons', () => {
  it('are never clicked, and those of other languages of Belize are unknown', () => {
    for (const name of [
      ...['Submit application', 'Send application', 'Apply now', 'Submit', 'Submit Form'],
      ...['Submit and continue', 'Proceed to submit', 'Next: Submit', 'Apply for this job'],
      ...['Next: Send', 'Enviar solicitud', 'Send it een', 'Continue and apply', 'Submit resume'],
    ])
      expect(clickKind({ name, role: 'button' } as never), name).not.toBe('go_on');
  });
});

describe('the mock forms', () => {
  const fieldsOf = (html: string) =>
    [...html.matchAll(/<label>(.*?) <(input|select)([^>]*)>(.*?)<\/label>/g)].map(
      ([, label, tag, attributes, inside], index) => {
        const type = tag === 'select' ? 'select' : /type="(\w+)"/.exec(attributes!)![1]!;
        return {
          ref: `e${index}`,
          label: label!,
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
      if (result.next !== 'act') throw new Error(`Planned ${JSON.stringify(result).slice(0, 400)}`);
      const filled = result.plan.map(({ action: one, check }) => {
        const action = one as { ref: string; value?: string; option?: string };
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

  it('Jamaica’s', async () => {
    const { filled, yourself } = await planned('JM');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "15 Molynes Road",
          "city": "Kingston 10",
          "email": "maya.okafor@example.com",
          "expected": "250000",
          "firstName": "Shanice",
          "lastName": "Bailey",
          "mobile": "+1 876 555 0134",
          "parish": "Saint Andrew",
        },
        "yourself": [
          "Gender",
          "Date of Birth",
          "Parish of Birth",
          "Nationality",
          "TRN",
          "NIS #",
        ],
      }
    `);
  });
  it('the Bahamas’', async () => {
    const { filled, yourself } = await planned('BS');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "city": "Nassau",
          "email": "maya.okafor@example.com",
          "expected": "48000",
          "given": "Deandra",
          "island": "New Providence (Nassau)",
          "mobile": "+1 242 555 0134",
          "street": "12 Shirley Street",
          "surname": "Rolle",
        },
        "yourself": [
          "Maiden Name",
          "Sex",
          "Marital Status",
          "Bahamian/Non-Bahamian",
          "NIB Number",
          "Police Record",
        ],
      }
    `);
  });
  it('Belize’s', async () => {
    const { filled, yourself } = await planned('BZ');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "city": "Belize City",
          "district": "Belize District",
          "email": "maya.okafor@example.com",
          "expected": "36000",
          "firstName": "Kareem",
          "lastName": "Castillo",
          "middleName": "Luis",
          "primary": "+501 610 1234",
          "street": "2 C Street",
        },
        "yourself": [
          "Date of Birth",
          "Gender",
          "Legal status to work in Belize",
          "Social Security Number",
        ],
      }
    `);
  });
  it('Guyana’s', async () => {
    const { filled, yourself } = await planned('GY');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "45 Robb Street",
          "cell": "+592 609 1234",
          "email": "maya.okafor@example.com",
          "expected": "300000",
          "fullName": "Anjali Persaud",
          "region": "Region 4",
          "town": "Georgetown",
        },
        "yourself": [
          "Title",
          "Date of Birth",
          "Nationality",
          "Marital Status",
          "NIS Number",
          "TIN",
          "Do you have any other legal proceedings pending against you?",
        ],
      }
    `);
  });
});
