import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { withoutMaori, withUnitFirst } from '../../src/main/fill/australasia';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['AU', 'NZ'] as const;
type Code = (typeof CODES)[number];
const only = { AU: COUNTRY_PACKS.AU!, NZ: COUNTRY_PACKS.NZ! };
const released = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => code !== 'AU' && code !== 'NZ'),
);

const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const homes: Record<Code, PersonalItem[]> = {
  AU: [
    item('person', {
      firstName: 'Olivia',
      middleName: 'Rose',
      lastName: 'Nguyen',
      preferredName: 'Liv',
      country: 'AU',
    }),
    item('address', {
      street: '18 King Street',
      unit: 'Unit 4',
      city: 'Newtown',
      region: 'NSW',
      postalCode: '2042',
      country: 'AU',
    }),
    item('phone', { number: '+61 412 345 678', primary: true }),
    item('availability', {
      salaryAmount: 95000,
      salaryPeriod: 'year',
      salaryCurrency: 'AUD',
      noticePeriod: '4 weeks',
    }),
    item('authorization', { country: 'AU', authorized: 'yes', needsSponsorship: 'no' }),
  ],
  NZ: [
    item('person', {
      firstName: 'Aroha',
      middleName: 'Mere',
      lastName: 'Walker',
      country: 'NZ',
    }),
    item('address', {
      street: '236 Majoribanks Street',
      area: 'Mount Victoria',
      city: 'Wellington',
      postalCode: '6011',
      country: 'NZ',
    }),
    item('phone', { number: '+64 21 123 4567', primary: true }),
    item('availability', {
      salaryAmount: 85000,
      salaryPeriod: 'year',
      salaryCurrency: 'NZD',
      noticePeriod: '4 weeks',
    }),
    item('authorization', { country: 'NZ', authorized: 'yes', needsSponsorship: 'no' }),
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
const au = profileOf('AU');
const nz = profileOf('NZ');
/** The same person with another address. */
const living = (home: Code, address: Record<string, string>, page?: Profile['page']): Profile => ({
  ...profileOf(home),
  items: [
    ...others,
    ...homes[home].filter(({ kind }) => kind !== 'address'),
    item('address', { street: '1 Main Street', country: home, ...address }),
  ],
  ...(page ? { page } : {}),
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
      expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
    }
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
    ['Sydney', 'AU'],
    ['Parramatta NSW 2150', 'AU'],
    ['Perth, WA', 'AU'],
    ['Adelaide, SA', 'AU'],
    ['Melbourne, Victoria', 'AU'],
    ['Remote, Australia', 'AU'],
    ['Auckland', 'NZ'],
    ['Christchurch, Canterbury', 'NZ'],
    ['Hamilton, Waikato', 'NZ'],
    ['Wellington, New Zealand', 'NZ'],
    ['Vancouver, WA', 'US'],
    ['Seattle, WA', 'US'],
    ['Yellowknife, NT', 'CA'],
    ['Newcastle', null],
    ['Hamilton', null],
    ['Australia or New Zealand', null],
    ['Sydney or London', null],
  ])('%s: %s', (location, country) => {
    expect(at(location)).toBe(country);
  });

  it('from the site', () => {
    expect(at('Newcastle', 'https://jobs.example.com.au/1')).toBe('AU');
    expect(at('Hamilton', 'https://jobs.example.co.nz/1')).toBe('NZ');
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const australia = addressLayout('AU');
    expect(australia.rows.flat()).toEqual(
      expect.arrayContaining(['street', 'city', 'region', 'postalCode']),
    );
    expect(australia.rows.flat()).not.toContain('area');
    const newZealand = addressLayout('NZ');
    expect(newZealand.rows.flat()).toEqual(
      expect.arrayContaining(['street', 'area', 'city', 'postalCode']),
    );
    expect(newZealand.rows.flat()).not.toContain('region');
  });

  it('fills the parts Your details keep', () => {
    for (const label of ['Address', 'Residential address', 'Street address', 'Home address'])
      expect(fill(label, au), label).toBe('Unit 4, 18 King Street');
    for (const label of ['Suburb', 'Suburb/Town', 'Suburb or Town', 'City', 'Town/City'])
      expect(fill(label, au), label).toBe('Newtown');
    for (const label of ['State', 'State/Territory', 'State or Territory'])
      expect(fill(label, au), label).toBe('NSW');
    for (const label of ['Postcode', 'Post code']) expect(fill(label, au), label).toBe('2042');
    expect(fill('Country', au)).toBe('Australia');

    for (const label of ['Address', 'Residential Address', 'Permanent residential address'])
      expect(fill(label, nz), label).toBe('236 Majoribanks Street');
    expect(fill('Suburb', nz)).toBe('Mount Victoria');
    for (const label of ['Town/City', 'Town/ City', 'City', 'Town'])
      expect(fill(label, nz), label).toBe('Wellington');
    expect(fill('Post Code', nz)).toBe('6011');
    expect(fill('Country', nz)).toBe('New Zealand');
  });

  it('writes the unit before the number, unless the page has a field for it', () => {
    const home = { street: '18 King Street', country: 'AU' };
    expect(withUnitFirst({ ...home, unit: '4' }, 'AU', false)).toBe('4/18 King Street');
    expect(withUnitFirst({ ...home, unit: '4B' }, 'NZ', false)).toBe('4B/18 King Street');
    expect(withUnitFirst({ ...home, unit: 'Level 2' }, 'AU', false)).toBe(
      'Level 2, 18 King Street',
    );
    expect(withUnitFirst({ ...home, unit: '4' }, 'AU', true)).toBe('18 King Street');
    expect(withUnitFirst({ ...home, unit: '' }, 'AU', false)).toBe('18 King Street');
    // Only at home there, and only on their forms.
    expect(withUnitFirst({ ...home, unit: '4' }, 'US', false)).toBe('18 King Street');
    expect(withUnitFirst({ ...home, unit: '4' }, null, false)).toBe('18 King Street');
    expect(withUnitFirst({ ...home, unit: '4', country: 'US' }, 'AU', false)).toBe(
      '18 King Street',
    );
    // Not when Alex doesn't know the page, or "Address line 2" stands beside it.
    const unseen = { ...au };
    delete unseen.page;
    expect(fill('Address', unseen)).toBe('18 King Street');
    expect(fill('Address line 1', { ...au, page: { streetNumber: false, unit: true } })).toBe(
      '18 King Street',
    );
    expect(fill('Address', profileOf('AU', 'US'))).toBe('18 King Street');
  });

  it('never gives a big city as the suburb, nor a suburb as the city beside one', () => {
    const sydney = { city: 'Sydney', region: 'NSW' };
    expect(fill('Suburb', living('AU', { ...sydney, postalCode: '2042' }))).toBe('ask');
    expect(fill('Suburb', living('AU', { ...sydney, postalCode: '2000' }))).toBe('Sydney');
    expect(fill('Suburb/City', living('AU', { ...sydney, postalCode: '2042' }))).toBe('Sydney');
    expect(fill('Suburb', living('AU', { city: 'Geelong', postalCode: '3220' }))).toBe('ask');
    const beside = { streetNumber: false, unit: false, suburb: true };
    expect(fill('City', living('AU', { city: 'Newtown', postalCode: '2042' }, beside))).toBe('ask');
    expect(fill('City', living('AU', { ...sydney, postalCode: '2042' }, beside))).toBe('Sydney');
  });

  it('finds the state in a list by its code or its name, and only an Australian one', () => {
    const codes = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'];
    const names = ['New South Wales', 'South Australia', 'Victoria', 'Western Australia'];
    expect(fill(list('State', codes), au)).toBe('NSW');
    expect(fill(list('State', names), au)).toBe('New South Wales');
    expect(fill(list('State', ['Victoria (VIC)', 'New South Wales (NSW)']), au)).toBe(
      'New South Wales (NSW)',
    );
    expect(fill(list('State', ['VIC - Victoria', 'NSW - New South Wales']), au)).toBe(
      'NSW - New South Wales',
    );
    expect(fill(list('State', ['Victoria', 'Queensland']), au)).toBe('ask');
    expect(fill(list('State', ['NSW/ACT', 'VIC']), au)).toBe('ask');
    const inSeattle = living('AU', { city: 'Seattle', region: 'WA', country: 'US' });
    expect(fill(list('State', codes), inSeattle)).toBe('ask');
    expect(fill(list('State', names), inSeattle)).toBe('ask');
    expect(fill(list('State', names), living('AU', { city: 'Perth', region: 'WA' }))).toBe(
      'Western Australia',
    );
  });

  it('asks what isn’t the home or isn’t kept, and lets no model place it', () => {
    for (const [label, on] of [
      ['Region', au],
      ['Region', nz],
      ['PO Box', au],
      ['Which state are you applying for?', au],
      ['Preferred state', au],
      ['Home address (street, suburb, state, postcode)', au],
      ['Full Postal Address (and Postcode)', nz],
      ['RD number', nz],
      ['What is your current city and state?', au],
    ] as const)
      expect(fill(label, on), label).toBe('ask');
    for (const code of CODES)
      for (const label of ['Region', 'Preferred state'])
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
  });
});

describe('names, contact details, pay and leave to work', () => {
  it('fills the person’s own', () => {
    for (const label of ['First name(s)', 'Given names'])
      expect(fill(label, au), label).toBe('Olivia Rose');
    expect(fill('First Name', au)).toBe('Olivia');
    for (const label of ['Surname', 'Family name', 'Last name'])
      expect(fill(label, au), label).toBe('Nguyen');
    expect(fill('Preferred name', au)).toBe('Liv');
    for (const label of ['Mobile', 'Mobile Phone No.', 'Contact number'])
      expect(fill(label, au), label).toBe('+61 412 345 678');
    for (const label of ['Home phone', 'Home Phone No.', 'Work phone', 'Work Phone No'])
      for (const on of [au, nz]) expect(fill(label, on), label).toBe('ask');
    expect(fill('What is your current notice period?', au)).toBe('4 weeks');
  });

  it('never fills a referee’s details', () => {
    for (const label of [
      'Referee name',
      'Referee 1 name',
      'Referee 1: Name',
      'Name of referee',
      'Referee email',
      'Referee 1 phone',
      'Referees',
    ])
      for (const on of [au, nz]) expect(fill(label, on), label).toBe('ask');
  });

  it('fills the pay wanted only in its own currency and terms', () => {
    for (const label of ['Salary expectations', 'What are your salary expectations?'])
      for (const [on, value] of [
        [au, '95000'],
        [nz, '85000'],
      ] as const)
        expect(fill(label, on), label).toBe(value);
    expect(fill('Expected salary (AUD per annum)', au)).toBe('95000');
    expect(fill('What are your salary expectations in NZD?', nz)).toBe('85000');
    for (const label of [
      'Current salary',
      'Expected salary including super',
      'Expected salary (excluding super)',
      'Salary expectation + super',
      'Expected salary (USD)',
      'What are your salary expectations in NZD?',
      'Expected day rate',
      'Expected hourly rate',
      'What is your current salary expectation (include OTE if applicable)?',
      'Total remuneration package expected',
    ])
      expect(fill(label, au), label).toBe('ask');
    for (const label of ['Expected salary (incl. KiwiSaver)', 'Expected salary (AUD)'])
      expect(fill(label, nz), label).toBe('ask');
  });

  it('answers only the plain question on leave to work, from that country’s permission', () => {
    for (const label of [
      'Are you legally entitled to work in Australia?',
      'Do you have the right to work in Australia?',
    ]) {
      expect(fill(yesNo(label), au), label).toBe('Yes');
      expect(fill(yesNo(label), nz), label).toBe('ask');
      expect(fill(yesNo(label), profileOf('NZ', 'AU')), label).toBe('ask');
    }
    for (const label of [
      'Are you legally entitled to work in New Zealand?',
      'Are you authorised to work in NZ?',
      'Do you have the legal right to work in Aotearoa New Zealand?',
    ]) {
      expect(fill(yesNo(label), nz), label).toBe('Yes');
      expect(fill(yesNo(label), au), label).toBe('ask');
      expect(fill(yesNo(label), profileOf('AU', 'NZ')), label).toBe('ask');
    }
  });

  it('asks about a status, a visa or a zone', () => {
    for (const label of [
      'Working rights',
      'What best describes your eligibility to work in Australia?',
      'Do you have full working rights in Australia?',
      'Are you an Australian citizen or permanent resident?',
      'Are you an Australian citizen, permanent resident or visa holder?',
      'Are you an Australian citizen / permanent resident?',
      'I am an Australian citizen or permanent resident',
      'Do you hold Australian citizenship or permanent residency?',
      'Do you have the right to work in Australia and New Zealand?',
      'Are you covered by the Trans-Tasman Travel Arrangement?',
      'Visa subclass',
      'Visa expiry date',
    ])
      expect(fill(yesNo(label), au), label).toBe('ask');
    for (const label of [
      'Are you a New Zealand citizen or resident?',
      'Are you a New Zealand Citizen / Permanent Resident?',
      'Are you a New Zealand citizen, resident or visa holder?',
      'If not, do you have resident status?',
      'Describe your right to work in New Zealand',
    ])
      expect(fill(yesNo(label), nz), label).toBe('ask');
    expect(
      fill(
        list('Are you legally entitled to work in New Zealand?', [
          'Yes, I am a NZ or Australian citizen',
          'Yes, I have a visa',
          'No',
        ]),
        nz,
      ),
    ).toBe('ask');
  });
});

describe('labels in Māori and English', () => {
  it('fill by their English half when Alex knows every Māori word', () => {
    for (const [label, value] of [
      ['Ingoa / Name', 'Aroha Mere Walker'],
      ['Ingoa tuatahi / First name', 'Aroha'],
      ['Ingoa whānau / Surname', 'Walker'],
      ['Surname / Ingoa whanau', 'Walker'],
      ['Waea pūkoro / Mobile', '+64 21 123 4567'],
      ['Wāhi noho / Address', '236 Majoribanks Street'],
    ] as const)
      expect(fill(label, nz), label).toBe(value);
    expect(fill('Īmēra / Email', nz)).toContain('@');
    expect(yourselfReason('Rā whānau / Date of birth', 'en', 'NZ')).toBe('sensitive');
  });

  it('are asked otherwise, and when there is no English', () => {
    for (const label of [
      'Ingoa o te kura / Name',
      'Ingoa kaitautoko / Name',
      'Ingoa whānau / Name',
      'Ingoa tuatahi / Name',
      'Whānau name',
      'Waea kaitautoko / Phone',
      'Ingoa',
      'Īmēra',
    ])
      expect(fill(label, nz), label).toBe('ask');
  });

  it('leave a label in English as it is', () => {
    for (const text of ['name', 'to', 'post / postal', 'reports to', 'o', 'phone - mobile'])
      expect(withoutMaori(text)).toBe(text);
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
    expectAll('id', 'AU', [
      'Tax File Number',
      'Tax File Number (TFN)',
      'TFN',
      'Medicare number',
      'Medicare card number',
      'Centrelink reference number',
      'CRN',
      'Passport number',
      'Passport',
      "Driver's licence number",
      'Driver licence number',
      'Working with Children Check number',
      'WWCC number',
      'Blue Card number',
      'NDIS Worker Screening number',
      'Visa grant number',
      'ABN',
      'Superannuation fund name',
      'Super fund member number',
      'Member number',
      'BSB',
      'Account number',
      'Account name',
    ]);
    expectAll('id', 'NZ', [
      'IRD number',
      'IRD',
      'NHI number',
      'NHI',
      'Passport number',
      "Driver's licence number",
      'KiwiSaver',
      'KiwiSaver provider',
      'Bank account number',
    ]);
  });

  it('the personal questions', () => {
    const shared = [
      'Title',
      'Previous names',
      'Former surname',
      'Date of birth',
      'Age',
      'Gender',
      'Pronouns',
      'Nationality',
      'Citizenship',
      'Ethnicity',
      'Religion',
      'Marital status',
      'Next of kin',
      'Emergency contact name',
      'Do you have a disability?',
      'Criminal history',
      'Have you ever been convicted of a criminal offence?',
      'Do you have charges pending?',
      'Do you have an injury or medical condition that may affect your work?',
      'Vaccination status',
      'Are you an undischarged bankrupt?',
    ];
    expectAll('sensitive', 'AU', [
      ...shared,
      'Are you of Aboriginal and/or Torres Strait Islander origin?',
      'Do you identify as Aboriginal or Torres Strait Islander?',
      'Aboriginal and/or Torres Strait Islander',
      'Indigenous status',
      'Language other than English spoken at home',
      'Do you speak a language other than English at home?',
      'Are you an Australian citizen?',
      'I am an Australian citizen',
      'Are you a citizen of Australia?',
      'I am Aboriginal',
      'I identify as Torres Strait Islander',
      'What citizenships do you hold/have you previously held?',
      'Have you ever made a workers compensation claim?',
      'HECS debt',
    ]);
    expectAll('sensitive', 'NZ', [
      ...shared,
      'Iwi',
      'Iwi/Hapū',
      'Hapu',
      'Iwi affiliation(s)',
      'Are you of Māori descent?',
      'Do you identify as Maori?',
      'Are you a New Zealand citizen?',
      'I am a New Zealand citizen',
      'Are you a citizen of New Zealand?',
      'I am Māori',
      'Do you consider yourself to be of Pacific descent?',
      'Have you had an injury or medical condition caused by gradual process?',
      'Have you received police diversion?',
      'Are you awaiting sentencing?',
    ]);
  });

  it('but not ordinary questions beside them', () => {
    const ordinary: Record<Code, string[]> = {
      AU: [
        'Describe your experience working with Aboriginal and Torres Strait Islander communities',
        'Do you hold a current Working with Children Check?',
        "Do you hold a current driver's licence?",
        'Are you willing to undergo a National Police Check?',
        'Do you have an ABN?',
        'Experience with Medicare billing',
        'Selection criteria',
        'AHPRA registration number',
      ],
      NZ: [
        'Describe your experience working with iwi and hapū',
        'How would you honour Te Tiriti o Waitangi in this role?',
        'Do you speak te reo Māori?',
        "Do you hold a current New Zealand driver's licence?",
        'Teacher registration number',
      ],
    };
    for (const code of CODES)
      for (const label of ordinary[code])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });

  it('is never kept when it can only be an ID, and the rest is on other forms', () => {
    for (const label of ['Tax File Number', 'IRD number', 'NHI number', 'Centrelink number'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    for (const label of ['Member number', 'Injury', 'Student loan'])
      expect(mayKeep(label, 'none'), label).toBe(true);
  });

  it('takes no ordinary line out of a resume', () => {
    for (const line of [
      'Led Medicare billing for 12 clinics',
      'Worked with Aboriginal and Torres Strait Islander communities in Alice Springs',
      'Iwi liaison at Ngāi Tahu, 2015-2019',
      'Superannuation fund administration, AustralianSuper',
      'KiwiSaver product owner at a bank',
      'IRD, Wellington: analyst',
      'Injury prevention program for 300 staff',
      'Working with Children Check (current)',
      'Full driver licence',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the forms of other countries', () => {
  /** Words of the two countries, on a form elsewhere. */
  const LABELS = [
    ...['Title', 'Suburb', 'City', 'State', 'Region', 'Address', 'Street address', 'Postcode'],
    ...['First name(s)', 'Given names', 'Full name', 'Preferred name', 'Mobile', 'Home phone'],
    ...['Salary expectations', 'Expected salary', 'Current salary', 'Notice period'],
    ...['Medicare number', 'Member number', 'Account name', 'Passport', 'ABN', 'CRN', 'USI'],
    ...['Injury', 'Vaccination status', 'Iwi', 'Indigenous status', 'Language spoken at home'],
    ...['Charges pending', 'Student loan', 'Ingoa / Name', 'Waea / Phone', 'Marae'],
    ...['Are you an Australian citizen?', 'Dual citizenship', 'Client number', 'Tax number'],
    ...['Are you authorized to work in the United States?', 'Do you require sponsorship?'],
  ];

  it('fill as they did without the two packs', () => {
    for (const country of ['US', 'CA', 'SG', 'IN', 'SC', 'ZA', null])
      for (const label of LABELS)
        for (const field of [{ label, type: 'text' as const }, yesNo(label)]) {
          const profile = { ...profileOf('AU', country), items: [...fullProfile] };
          const now = resolveField(field, profile);
          const before = resolveField(field, { ...profile, packs: released });
          expect(now, `${country} ${label}`).toEqual(before);
        }
  });

  it('leave only the names of the IDs to the person', () => {
    for (const country of ['US', 'CA', 'SG', 'IN', 'GB', null]) {
      for (const label of ['Tax File Number', 'IRD number', 'NHI number'])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBe('id');
      for (const label of [
        'Medicare number',
        'Member number',
        'IRD',
        'NHI',
        'ABN',
        'Iwi',
        'Injury',
        'Super fund',
      ])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBeNull();
    }
  });

  it('keep the street, the suburb and the pay as they were', () => {
    const us = profileOf('AU', 'US');
    expect(fill('Street address', us)).toBe('18 King Street');
    expect(fill('City', us)).toBe('Newtown');
    expect(fill(list('State', ['WA', 'NSW']), us)).toBe('NSW');
  });
});

describe('the buttons', () => {
  it('stop before sending', () => {
    for (const name of [
      'Submit application',
      'Quick apply',
      'Submit expression of interest',
      'Lodge application',
    ])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).toBe(
        'submit',
      );
    // Never clicked: the person decides.
    for (const name of ['Register your interest', 'Tuku tono'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).toBe(
        'unknown',
      );
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    for (const part of ['ingoa ', 'ingoa / ', '/ - ', 'suburb ', 'te o ', 'Are you Aboriginal ']) {
      const label = part.repeat(Math.ceil(30_000 / part.length));
      for (const code of CODES) {
        const start = performance.now();
        fill(label, profileOf(code));
        withoutMaori(label);
        expect(performance.now() - start, `${code} ${part}`).toBeLessThan(within(4000));
      }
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

  it('Australia’s', async () => {
    const { filled, yourself } = await planned('AU');
    expect(filled).toEqual({
      givenNames: 'Olivia Rose',
      surname: 'Nguyen',
      email: expect.stringContaining('@') as string,
      mobile: '+61 412 345 678',
      address: 'Unit 4, 18 King Street',
      suburb: 'Newtown',
      state: 'New South Wales',
      postcode: '2042',
      expected: '95000',
    });
    expect(yourself).toEqual([
      'Title',
      'Previous names',
      'Date of birth',
      'Are you of Aboriginal and/or Torres Strait Islander origin?',
      'Are you an Australian citizen?',
      'Tax File Number (TFN)',
      'Superannuation fund name',
      'Working with Children Check number',
    ]);
  });

  it('New Zealand’s', async () => {
    const { filled, yourself } = await planned('NZ');
    expect(filled).toEqual({
      surname: 'Walker',
      firstNames: 'Aroha Mere',
      email: expect.stringContaining('@') as string,
      mobile: '+64 21 123 4567',
      address: '236 Majoribanks Street',
      suburb: 'Mount Victoria',
      town: 'Wellington',
      postcode: '6011',
      expected: '85000',
    });
    expect(yourself).toEqual([
      'Title',
      'Previous names',
      'Date of Birth',
      'Iwi',
      'Ethnicity',
      'Are you a New Zealand citizen?',
      'IRD number',
      "Driver's licence number",
      'Have you ever had a criminal conviction?',
      'Have you had an injury or medical condition caused by gradual process?',
    ]);
  });
});
