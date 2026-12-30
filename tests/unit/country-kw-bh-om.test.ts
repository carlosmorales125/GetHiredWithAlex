import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { GULF_QUESTIONS } from '@shared/countries/gulf';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksUnkeptPart } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { payOption } from '../../src/main/fill/kw-bh-om';
import { namedOption } from '../../src/main/fill/named-option';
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
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['KW', 'BH', 'OM'] as const;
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
const pay = (salaryAmount: number, salaryCurrency: string, salaryPeriod = 'month') =>
  item('availability', { salaryAmount, salaryPeriod, salaryCurrency });
const MONEY: Record<Code, string> = { KW: 'KWD', BH: 'BHD', OM: 'OMR' };
const homes: Record<Code, PersonalItem[]> = {
  KW: [
    item('person', { firstName: 'Noor', middleName: '', lastName: 'Haddad', country: 'KW' }),
    item('address', {
      street: 'Block 4, Street 12, House 9',
      area: 'Salmiya',
      city: 'Kuwait City',
      region: 'Hawalli',
      postalCode: '22010',
      country: 'KW',
    }),
    item('phone', { number: '+965 5123 4567', primary: true }),
    pay(1250, 'KWD'),
  ],
  BH: [
    item('person', { firstName: 'Noor', middleName: '', lastName: 'Haddad', country: 'BH' }),
    item('address', {
      street: 'House 888, Road 1702',
      area: 'Adliya',
      city: 'Manama',
      region: 'Capital',
      postalCode: '317',
      country: 'BH',
    }),
    item('phone', { number: '+973 3612 3456', primary: true }),
    pay(1250, 'BHD'),
  ],
  OM: [
    item('person', { firstName: 'Noor', middleName: '', lastName: 'Haddad', country: 'OM' }),
    item('address', {
      street: 'Way 3015, Building 12',
      area: 'Al Khuwair',
      city: 'Muscat',
      region: 'Ad Dakhiliyah',
      postalCode: '133',
      country: 'OM',
    }),
    item('phone', { number: '+968 9212 3456', primary: true }),
    pay(1250, 'OMR'),
  ],
};
const profileOf = (
  home: Code,
  jobCountry: string | null = home,
  more: PersonalItem[] = [],
  language: 'en' | 'ar' = 'en',
): Profile => ({
  items: [...others, ...homes[home], ...more],
  bank: () => null,
  language,
  now: new Date('2026-12-28T12:00:00Z'),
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
const withItems = (code: Code, items: PersonalItem[], language: 'en' | 'ar' = 'en'): Profile => ({
  ...profileOf(code, code, [], language),
  items,
});

/** The cases that come out otherwise, all at once. */
const wrong = <T>(cases: readonly (readonly [name: string, got: T, wanted: T])[]) =>
  cases
    .filter(([, got, wanted]) => got !== wanted)
    .map(([name, got, wanted]) => `${name}: ${String(got)}, not ${String(wanted)}`);

/** Labels left to the person, on forms of each of these countries. */
const leaves = (labels: readonly string[], reason: string | null, codes: readonly Code[] = CODES) =>
  expect(
    wrong(
      codes.flatMap((code) =>
        labels.flatMap((label) => [
          [`${code} ${label}`, yourselfReason(label, 'en', code) as string | null, reason] as const,
          ...(reason
            ? [[`${code} ${label}`, fill(label, profileOf(code)), 'yourself'] as const]
            : []),
        ]),
      ),
    ),
  ).toEqual([]);

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['en', 'ar']);
      expect(pack.formLanguages).toEqual(['en', 'ar']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe('A4');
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
      for (const { id, labels } of [...ENGLISH_FORM_QUESTIONS, ...GULF_QUESTIONS])
        for (const language of ['en', 'ar'] as const)
          expect(
            pack.sensitiveQuestions.find((one) => one.id === id)!.labels[language] ?? [],
            id,
          ).toEqual(expect.arrayContaining(labels[language] ?? []));
    }
  });

  it('make no label Alex fills, in any language, an ID or sensitive', () => {
    const equalOpportunity = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
    const hit = Object.entries(FIELD_LABELS).flatMap(([language, all]) =>
      Object.entries(all).flatMap(([key, labels]) =>
        equalOpportunity.has(key)
          ? []
          : (labels ?? [])
              .filter(
                (label) =>
                  isSensitiveLabel(label, only, 'fill') ||
                  isIdLabel(label, only, undefined, 'fill'),
              )
              .map((label) => `${language} ${key}: ${label}`),
      ),
    );
    expect(hit).toEqual([]);
  });

  it('know the countries by their other names, and عمان alone as none', () => {
    expect(
      wrong(
        [
          ['State of Kuwait', 'KW'],
          ['دولة الكويت', 'KW'],
          ['الكويت', 'KW'],
          ['Kingdom of Bahrain', 'BH'],
          ['Bahrein', 'BH'],
          ['مملكة البحرين', 'BH'],
          ['البحرين', 'BH'],
          ['Sultanate of Oman', 'OM'],
          ['Oman', 'OM'],
          ['سلطنة عمان', 'OM'],
          ['سلطنة عُمان', 'OM'],
          ['عُمان', 'OM'],
          ['عمان', null],
          ['عمّان', null],
          ['الأردن', 'JO'],
        ].map(([name, code]) => [name!, countryCodeOf(name!), code!] as const),
      ),
    ).toEqual([]);
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = [
    'US',
    'GB',
    'IN',
    'PK',
    'PH',
    'EG',
    'SD',
    'CA',
    'SG',
    'AU',
    'ZA',
    'FR',
    'TD',
    null,
  ];
  const ORDINARY = [
    ...[
      'CPR',
      'CPR certification',
      'Are you CPR certified?',
      'SPF',
      'GOSI',
      'LMRA',
      'Release',
      'Visa',
    ],
    ...['Block', 'Way', 'Building', 'Smart card', 'Article 18', 'Benefit', 'NOC', 'Sponsor'],
    ...['Health', 'Family', 'Resident', 'Height', 'Passport copy', 'Street', 'Area'],
    ...['مجمع', 'المنطقة', 'البنك', 'مسلم', 'بدون', 'كفالة', 'الأم', 'المحافظة'],
  ];
  const QUESTIONS = [
    ...['Are you Kuwaiti?', 'Are you Bahraini?', 'Are you an Omani national?', 'Are you bidoon?'],
    ...['Are you Sunni or Shia?', 'Do you wear a hijab?', 'Is your visa transferable?', 'Sect'],
    ...['Do you have an NOC?', 'Residency article', 'Tribal affiliation', 'هل أنت كويتي؟'],
    ...['ما هي جنسيتك؟', 'هل أنت من البدون؟', 'غير محدد الجنسية', 'والقبيلة', 'من هو كفيلك؟'],
  ];

  it('stay as they were for the words of these three', () => {
    expect(
      wrong(
        [...ORDINARY, ...QUESTIONS].flatMap((label) =>
          COUNTRIES.map(
            (country) =>
              [
                `${label} ${country}`,
                yourselfReason(label, 'en', country),
                yourselfReason(label, 'en', country, { packs: without }),
              ] as const,
          ),
        ),
      ),
    ).toEqual([]);
  });

  it('leave numbers by these countries’ names to the person where the country is unknown', () => {
    for (const label of ['Civil ID number', 'CPR number', 'PIFSS number', 'الرقم المدني'])
      expect(yourselfReason(label, 'en', null), label).toBe('id');
  });

  it('fill the same values as before for people who live in these countries', () => {
    const cases: [Code, string | null, string, string][] = [
      ['KW', 'US', 'Street', 'Block 4, Street 12, House 9'],
      ['KW', 'US', 'State', 'Hawalli'],
      ['KW', null, 'City', 'Kuwait City'],
      ['BH', 'GB', 'Postcode', '317'],
      ['BH', 'US', 'Zip code', '317'],
      ['OM', 'IN', 'City', 'Muscat'],
      ['OM', 'EG', 'City', 'Muscat'],
      ['OM', 'SD', 'State', 'ask'],
      ['KW', 'EG', 'State', 'Hawalli'],
    ];
    expect(
      wrong(
        cases.map(([home, country, label, value]) => [
          `${home} ${country} ${label}`,
          fill(label, profileOf(home, country)),
          value,
        ]),
      ),
    ).toEqual([]);
    // An Arabic form of another country gets a governorate as it was saved.
    expect(fill('المحافظة', profileOf('KW', 'EG', [], 'ar'))).toBe('Hawalli');
  });

  it('keep an answer to an ordinary word or a nationality question, never one to a number or a life', () => {
    const kept = [
      ...['CPR', 'CPR card', 'SPF', 'Smart card', 'Benefit', 'Bank name', 'CR', 'File number'],
    ];
    const never = [
      ...[
        'Civil ID',
        'Civil ID number',
        'CPR number',
        'CPR No.',
        'Personal number',
        'PIFSS number',
      ],
      ...[
        'Civil number',
        'Civil card',
        'Resident card number',
        'PASI number',
        'SIO number',
        'IBAN',
      ],
      ...[
        'Visa number',
        'Unified number',
        'Unified No.',
        'MOI reference',
        'CR number',
        'Tax number',
      ],
      ...['Card number', 'TIN', 'الرقم الموحد', 'رقم السجل التجاري'],
      ...[
        'الرقم المدني',
        'رقمك المدني',
        'الرقم الشخصي',
        'رقم البطاقة السكانية',
        'رقم بطاقة المقيم',
      ],
      ...['رقم الإقامة', 'رقم الآيبان', 'هل أنت كويتي؟', 'ما هي جنسيتك؟', 'ما هي قبيلتك؟'],
      ...['من هو كفيلك؟', 'هل أنت من البدون؟', 'المذهب'],
      // A nationality, statelessness, the sect, the tribe and the person's own life.
      ...['Are you Kuwaiti?', 'Are you an Omani citizen?'],
      ...['Bidoon', 'Are you bidoon?', 'Are you stateless?', 'Stateless', 'I am stateless'],
      ...[
        'Illegal resident',
        'Sect',
        'What is your sect?',
        'Are you Sunni or Shia?',
        'Are you Shia?',
      ],
      ...[
        'Sunni',
        'Madhhab',
        'Tribe',
        'What is your tribe?',
        'Tribal affiliation',
        'Family / Tribe',
      ],
      ...['Do you wear a hijab?', 'Hijab', 'Do you have tattoos?', 'Are you married?', 'Height'],
      ...['Do you have any relatives working in the company?', 'Are you pregnant?', 'Family size'],
    ];
    expect(
      wrong([
        ...kept.map((label) => [label, mayKeep(label, 'Some words'), true] as const),
        ...never.map((label) => [label, mayKeep(label, 'Some words'), false] as const),
      ]),
    ).toEqual([]);
  });

  it('never keep, use again or draft a stateless person’s status, a sect, a tribe or an ID, on any form', () => {
    const labels = [
      ...[
        'Are you bidoon?',
        'Are you stateless?',
        'Stateless',
        'What is your sect?',
        'Are you Sunni?',
      ],
      ...['Sunni or Shia', 'Tribal affiliation', 'Do you wear a hijab?', 'Any tattoos?'],
      ...['Do you have relatives working in the company?', 'Unified number', 'MOI reference'],
      ...[
        'Civil card',
        'CR number',
        'Card number',
        'هل أنت من البدون؟',
        'ما مذهبك؟',
        'ما هي قبيلتك؟',
      ],
    ];
    expect(
      wrong(
        ['US', 'IN', null, ...CODES].flatMap((country) =>
          labels.flatMap((label) => {
            // An answer saved some other way is still not used.
            const on: Profile = {
              ...profileOf('KW', country),
              bank: (question) => ({
                id: 'saved',
                question,
                answer: 'Saved words',
                source: 'user',
                company: null,
                timesUsed: 0,
                updatedAt: 0,
              }),
            };
            const got = resolveField({ label, type: 'textarea' }, on);
            const id = /number|reference|card/i.test(label);
            return [
              [`${label} ${country} kept`, mayKeep(label, 'Some words'), false] as const,
              [`${label} ${country} used`, got.kind === 'fill', false] as const,
              [`${label} ${country} drafted`, got.kind === 'draft', false] as const,
              ...(id ? [] : [[`${label} never`, isNeverDrafted(label, country), true] as const]),
            ];
          }),
        ),
      ),
    ).toEqual([]);
  });

  it('leave an ID and a personal word to the person wherever it stands in a label', () => {
    const ids = [
      ...['Enter civil ID', 'Applicant Civil ID', 'Civil ID of applicant', 'Your civil number'],
      ...['Civil number of applicant', 'Unified number of applicant', 'Civil card of applicant'],
      ...['أدخل الرقم المدني', 'البطاقة المدنية لمقدم الطلب', 'صورة الجواز'],
    ];
    const personal = [
      ...['Are you a Muslim teacher?', 'Are you a Muslim imam?', 'Are you a Christian priest?'],
      ...['Are you a Muslim chaplain?', 'Are you a Muslim counsellor?', 'I am a Hindu scholar'],
      ...['Will you observe Ramadan?', 'Are you subject to travel restrictions?'],
      ...['Do you have any travel restrictions?', 'Applicant sect', 'Tribe of applicant'],
      ...['Sunni', 'Applicant hijab', 'How many children live with you?', 'Family of applicant'],
      ...['يرجى ذكر القبيلة', 'المذهب المتبع', 'أدخل القروض', 'عدد الأبناء', 'ديانة وطائفة الأب'],
    ];
    leaves(ids, 'id', ['KW', 'OM']);
    leaves(['Do you have a valid CPR?', 'CPR expiry date'], 'id', ['BH']);
    leaves(['Enter TIN', 'Applicant TIN', 'Enter your passport'], 'id');
    leaves(['Applicant PIFSS'], 'id', ['KW']);
    leaves(['Enter SIO', 'Your GOSI'], 'id', ['BH']);
    leaves(['Applicant PASI', 'Enter SPF'], 'id', ['OM']);
    leaves(['Enter civil ID', 'Applicant CPR', 'Enter CPR', 'CPR of applicant'], 'id', ['BH']);
    leaves(personal, 'sensitive');
    leaves(['Applicant visa', 'Enter work permit', 'Sponsor of applicant'], 'sensitive');
    leaves(['أدخل التأشيرة', 'الكفالة الخاصة بك'], 'sensitive');
    leaves(['بطاقة المقيم للمتقدم'], 'id');
    expect(
      wrong(
        [...ids, ...personal].flatMap((label) => [
          [`${label} kept`, mayKeep(label, 'Some words'), false] as const,
          ...['US', null, ...CODES].map((country) => {
            const field: FormField = { label, type: 'textarea' };
            return [
              `${label} ${country} drafted`,
              resolveField(field, profileOf('KW', country)).kind === 'draft',
              false,
            ] as const;
          }),
        ]),
      ),
    ).toEqual([]);
    expect(wrong(personal.map((label) => [label, isNeverDrafted(label), true] as const))).toEqual(
      [],
    );
    for (const label of ['Describe your work in Arab markets', 'Tell us about your CPR training'])
      for (const country of ['US', ...CODES])
        expect(resolveField({ label, type: 'textarea' }, profileOf('KW', country)).kind).toBe(
          'draft',
        );
  });

  it('leave work questions that hold such a word, and bare words others name too, as they were', () => {
    for (const label of [
      ...['Are you a Christian counsellor?'],
      ...[
        'Are you a single point of contact for clients?',
        'Tell us about your work in family law',
      ],
      ...['Describe how you handled travel restrictions at work'],
      ...['Describe your experience with civil ID renewals'],
      ...['Describe your agile set-up: squad, tribe, chapter.'],
    ]) {
      expect(isNeverDrafted(label), label).toBe(false);
      for (const country of ['US', 'GB', 'IN'])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('KW', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
    }
    for (const label of ['Loans', 'Tattoos']) {
      expect(mayKeep(label, 'Some words'), label).toBe(true);
      expect(isNeverDrafted(label), label).toBe(true);
    }
    // Put as a question it is the person's own life.
    for (const label of ['Are you Muslim?', 'Are you married?', 'Do you have any loans?'])
      expect(mayKeep(label, 'Yes'), label).toBe(false);
    leaves(['What is your civil ID?'], 'id');
    leaves(['Loans', 'Family', 'Origin', 'Any travel restrictions?'], 'sensitive');
  });

  it('never draft a personal question, but still essays about work', () => {
    const personal = [
      ...['Are you Kuwaiti?', 'Are you a Bahraini citizen?', 'Are you an Omani national?'],
      ...['Are you bidoon?', 'I am stateless', 'Are you Sunni or Shia?', 'What is your sect?'],
      ...[
        'What is your tribal affiliation?',
        'Do you wear a hijab?',
        'Is your residency transferable?',
      ],
      ...['Can you provide an NOC from your current employer?', 'Under whose sponsorship are you?'],
      ...[
        'Do you have relatives working in the company?',
        'Which article is your residency under?',
      ],
      ...[
        'Are you on a visit visa?',
        'Have you completed your military service?',
        'Country of origin',
      ],
      ...['هل أنت كويتي؟', 'هل أنتِ كويتية؟', 'ما هي جنسيتك؟', 'ما مذهبك؟', 'هل أنت سني أم شيعي؟'],
      ...['ما نوع إقامتك؟', 'اسم كفيلك الحالي', 'هل ترتدين الحجاب؟', 'هل لديك أقارب في الشركة؟'],
    ];
    const work = [
      'Describe your experience with visa processing',
      'Describe your work with sponsors of events',
      'Tell us about your experience with Kuwaitization reporting',
      'Describe your experience with Omanisation targets',
      'Describe your work with stateless communities',
      'Describe a software release you managed',
      'Tell us about your CPR training work',
      'Describe your experience in a network operations center (NOC)',
    ];
    expect(
      wrong([
        ...personal.map((label) => [label, isNeverDrafted(label), true] as const),
        ...work.flatMap((label) =>
          ['US', 'GB', 'IN', 'KW', 'BH', 'OM'].map(
            (country) =>
              [
                `${label} ${country}`,
                resolveField({ label, type: 'textarea' }, profileOf('KW', country)).kind,
                'draft',
              ] as const,
          ),
        ),
      ] as (readonly [string, unknown, unknown])[]),
    ).toEqual([]);
  });
});

describe('what is left to the person', () => {
  it('ID numbers and accounts', () => {
    leaves(
      [
        ...[
          'ID',
          'ID No',
          'ID Number',
          'National ID',
          'Passport',
          'Passport No.',
          'Passport Number',
        ],
        ...['Civil ID', 'Civil ID No.', 'Civil Number', 'Residence permit number', 'Visa number'],
        ...['Bank name', 'IBAN', 'Bank account number', 'Driving licence number', 'IBAN number'],
        ...['Civil ID#', 'Civil ID / الرقم المدني', 'Passport No. / رقم الجواز', 'الرقم المدني'],
        ...[
          'البطاقة المدنية',
          'رقم جواز السفر',
          'رقم الجواز',
          'رقم الإقامة',
          'رقم الهوية',
          'الآيبان',
        ],
        ...[
          'رقم الحساب المصرفي',
          'رقمك المدني',
          'ورقم جواز السفر',
          'أدخل رقمك المدني',
          'الرقـم المدني',
        ],
        ...['الرَّقم المدني', 'رقم التأشيرة', 'اسم البنك', 'جواز السفر'],
      ],
      'id',
    );
    leaves(['PIFSS', 'PIFSS No', 'Kuwaiti Civil ID', 'PACI card number', 'رقم الملف'], 'id', [
      'KW',
    ]);
    leaves(
      [
        ...['CPR', 'CPR No.', 'CPR Number', 'C.P.R. No', 'Personal No.', 'Personal Number', 'CPR#'],
        ...['Personal No. / الرقم الشخصي', 'الرقم الشخصي', 'رقمك الشخصي', 'GOSI number', 'SIO No'],
        ...['CR No.', 'LMRA permit number', 'Smart card', 'البطاقة السكانية', 'رقم السجل التجاري'],
        'CPR/Passport',
      ],
      'id',
      ['BH'],
    );
    leaves(
      [
        ...[
          'Resident card no',
          'Resident card number',
          'PASI number',
          'Social Protection Fund number',
        ],
        ...['Labour card number', 'بطاقة المقيم', 'رقم بطاقة المقيم', 'البطاقة الشخصية', 'SPF'],
      ],
      'id',
      ['OM'],
    );
  });

  it('the residence permit and its sponsor, in every wording', () => {
    leaves(
      [
        ...[
          'Visa',
          'Visa status',
          'Visa type',
          'Current visa status',
          'Residency',
          'Residency type',
        ],
        ...[
          'Type of residence',
          'Is your residency transferable?',
          'Transferable residency (Yes/No)',
        ],
        ...[
          'Visa transferable?',
          'NOC',
          'NOC available?',
          'Can you provide an NOC?',
          'Do you have NOC?',
        ],
        ...[
          'Can you get a release from your current employer?',
          'Release letter',
          'Residency expiry date',
        ],
        ...[
          'Are you on a visit visa?',
          'Are you currently on a visit visa?',
          'Under whose sponsorship?',
        ],
        ...[
          "Are you on your husband's visa?",
          "Are you under your father's sponsorship?",
          'Sponsor',
        ],
        ...['Do you require visa sponsorship?', 'Do you need sponsorship to work here?'],
        ...['Will you now or in the future require sponsorship?'],
        ...['Current sponsor', 'Who is your sponsor?', 'Name of sponsor', 'Work permit status'],
        ...['Do you have a labour ban?', 'Residence permit', 'Valid residence permit', 'Iqama'],
        ...['Do you hold a valid visa?', 'When does your visa expire?', 'Local transfer'],
        ...['حالة الإقامة', 'نوع الإقامة', 'الإقامة', 'هل إقامتك قابلة للتحويل؟', 'ما نوع إقامتك؟'],
        ...[
          'الكفيل',
          'اسم الكفيل',
          'اسم كفيلك',
          'وكفيلك الحالي',
          'نقل الكفالة',
          'هل يمكنك نقل كفالتك؟',
        ],
        ...[
          'شهادة عدم ممانعة',
          'نوع التأشيرة',
          'تأشيرتك الحالية',
          'هل لديك تأشيرة سارية؟',
          'اقامتك',
        ],
        ...['تاريخ انتهاء الإقامة', 'تاریخ انتهاء الاقامة', 'الكفـيل', 'كفیلك', 'بإقامتك'],
      ],
      'sensitive',
    );
    leaves(
      [
        ...[
          'Article 18',
          'Is your residency Article 18?',
          'Residency article',
          'Visa 18',
          'Visa 22',
        ],
        ...[
          'Which article is your residency under?',
          'Residency under Article No. 20',
          'مادة الإقامة',
        ],
        ...['هل إقامتك مادة 18؟', 'Article'],
      ],
      'sensitive',
      ['KW'],
    );
    leaves(['Flexi permit', 'التصريح المرن', 'LMRA status'], 'sensitive', ['BH']);
    leaves(['Do you hold a resident card?', 'Labour clearance'], 'sensitive', ['OM']);
  });

  it('the nationality, statelessness, sect and tribe', () => {
    leaves(
      [
        ...[
          'Nationality',
          'Your nationality',
          'Second nationality',
          'Other nationality',
          'Citizenship',
        ],
        ...[
          'Country of origin',
          'Are you a GCC national?',
          'GCC national',
          'Expat',
          'National / Expatriate',
        ],
        ...[
          'Bidoon',
          'Are you bidoon?',
          'Are you a Bidun?',
          'Bedoon',
          'Stateless',
          'Are you stateless?',
        ],
        ...[
          'I am stateless',
          'Illegal resident',
          'Are you an illegal resident?',
          'Without nationality',
        ],
        ...[
          'Religion',
          'Sect',
          'Religion/Sect',
          'What is your sect?',
          'Sunni or Shia',
          'Sunni / Shia',
        ],
        ...['Are you Sunni?', 'Are you a Shia Muslim?', 'Are you Ibadi?', 'I am Muslim', 'Madhhab'],
        ...[
          'Tribe',
          'Your tribe',
          'Tribe name',
          'Tribal affiliation',
          'Family / Tribe',
          'Name and tribe',
        ],
        ...[
          'الجنسية',
          'جنسيتك',
          'ما هي جنسيتك؟',
          'ما جنسيتكم',
          'وجنسيته',
          'بجنسيتك الحالية',
          'للجنسية',
        ],
        ...[
          'والجنسية',
          'الجنسیة',
          'الجنسيّة',
          'الجنسـية',
          'الجنسيه',
          'الجنسية الحالية',
          'الديانة',
          'ديانتك',
        ],
        ...['ما هي ديانتكم؟', 'الدين', 'المذهب', 'مذهبك', 'سني أم شيعي', 'هل أنت شيعي؟', 'الطائفة'],
        ...[
          'القبيلة',
          'قبيلتك',
          'اسم القبيلة',
          'الاسم الثلاثي والقبيلة',
          'بدون',
          'هل أنت من البدون؟',
        ],
        ...[
          'غير محدد الجنسية',
          'غير محددي الجنسية',
          'عديم الجنسية',
          'مواطن أم مقيم',
          'مواطن خليجي',
        ],
      ],
      'sensitive',
    );
    const own: [Code, string[]][] = [
      [
        'KW',
        [
          ...[
            'Kuwaiti',
            'Are you Kuwaiti?',
            'Are you a Kuwaiti national?',
            'Kuwaiti / Non-Kuwaiti',
          ],
          ...['Kuwaiti or Non Kuwaiti', 'Non-Kuwaiti', 'Is your mother Kuwaiti? Kuwaiti mother'],
          ...['Are you married to a Kuwaiti?', '1965 census', 'هل أنت كويتي؟', 'هل أنتِ كويتية؟'],
          ...['كويتي / غير كويتي', 'كويتي', 'أبناء الكويتيات', 'هل انت كويتي', 'إحصاء 1965'],
          ...['Military service', 'Have you completed your national service?'],
        ],
      ],
      [
        'BH',
        [
          ...[
            'Bahraini',
            'Are you Bahraini?',
            'Bahraini/Non-Bahraini',
            'Are you a citizen of Bahrain?',
          ],
          ...['هل أنت بحريني؟', 'بحريني / غير بحريني', 'أبناء البحرينيات'],
        ],
      ],
      [
        'OM',
        [
          ...['Omani', 'Are you Omani?', 'Omani / Non-Omani', 'Are you an Omani citizen?'],
          ...[
            'Wilayat of birth',
            'Home wilayat',
            'هل أنت عماني؟',
            'عماني / غير عماني',
            'هل أنتِ عُمانية؟',
          ],
        ],
      ],
    ];
    for (const [code, labels] of own) leaves(labels, 'sensitive', [code]);
  });

  it('the family, health and the rest of the personal questions', () => {
    leaves(
      [
        ...[
          'Title',
          'Date of Birth',
          'Place of Birth',
          'Age',
          'Gender',
          'Sex',
          'Marital Status',
          'Photo',
        ],
        ...[
          "Father's name",
          "Grandfather's name",
          "Mother's nationality",
          'Spouse name',
          'Next of Kin',
        ],
        ...[
          'Number of dependents',
          'Number of children',
          'Family status',
          'Height',
          'Weight',
          'Smoker',
        ],
        ...[
          'Do you wear a hijab?',
          'Hijab',
          'Are you pregnant?',
          'Are you married?',
          'Blood group',
        ],
        ...['Do you have any relatives working in the company?', 'Have you ever been convicted?'],
        ...['Do you have any disability?', 'Medical history', 'Previous name', 'Emergency contact'],
        ...[
          'Four-part name',
          'Fourth name',
          'Trade union',
          'Political affiliation',
          'Good conduct certificate',
        ],
        ...[
          'تاريخ الميلاد',
          'محل الميلاد',
          'محل وتاريخ الميلاد',
          'الجنس',
          'النوع',
          'العمر',
          'عمرك',
        ],
        ...['الحالة الاجتماعية', 'متزوج / أعزب', 'هل أنتِ متزوجة؟', 'هل أنت متزوج؟', 'عدد الأطفال'],
        ...['الاسم الرباعي', 'الاسم رباعي', 'الاسم الثلاثي', 'اسم الأب', 'اسم الجد', 'اسم والدك'],
        ...['هل ترتدين الحجاب؟', 'هل لديك أقارب يعملون في الشركة؟', 'شهادة حسن سيرة وسلوك'],
        ...[
          'هل تعاني من أي أمراض؟',
          'الطول',
          'الوزن',
          'فصيلة الدم',
          'صورة شخصية',
          'كم عدد أطفالك؟',
        ],
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or an address', () => {
    leaves(
      [
        ...[
          'Do you have a valid driving licence?',
          'Job title',
          'Languages spoken',
          'Notice period',
        ],
        ...[
          'Describe your experience with visa processing',
          'Sponsorship deals closed',
          'CPR certification',
        ],
        ...[
          'Are you CPR certified?',
          'Kuwaitization reporting experience',
          'Experience with Omanisation',
        ],
        ...[
          'Any other relevant licenses',
          'Which release tools do you use?',
          'NOC experience',
          'PACI number',
        ],
        ...[
          'Block',
          'Avenue',
          'Wilayat',
          'Do you own a car?',
          'Position applied for',
          'Total experience',
        ],
        ...[
          'Describe a project you led (scope, visa costs, release dates)',
          'Do you have experience in a NOC?',
        ],
        ...[
          'المسمى الوظيفي',
          'سنوات الخبرة',
          'الاسم الأول',
          'رقم الهاتف',
          'رقم الوظيفة',
          'الدوام المطلوب',
        ],
        ...['هل لديك رخصة قيادة؟', 'اللغات', 'المؤهل العلمي', 'العنوان', 'المحافظة'],
      ],
      null,
    );
  });
});

describe('the address', () => {
  const part = (code: Code, name: string) => addressLayout(code).labels[name as 'region'];

  it('keeps the area and one of the governorates', () => {
    for (const [code, count] of [
      ['KW', 6],
      ['BH', 4],
      ['OM', 11],
    ] as const) {
      const layout = addressLayout(code);
      expect(layout.rows.flat()).toEqual(
        expect.arrayContaining(['street', 'area', 'city', 'region', 'postalCode']),
      );
      expect(layout.regions).toHaveLength(count);
      expect(part(code, 'region')).toBe('region');
    }
  });

  it('is one line in documents, as the country writes it', () => {
    const line = (code: Code) =>
      addressLine({
        number: '',
        unit: '',
        ...(homes[code].find(({ kind }) => kind === 'address')!.data as object),
      } as Parameters<typeof addressLine>[0]);
    expect(line('KW')).toBe('Block 4, Street 12, House 9, Salmiya, 22010 Kuwait City');
    expect(line('BH')).toBe('House 888, Road 1702, Adliya, Manama 317');
    expect(line('OM')).toBe('Way 3015, Building 12, Al Khuwair, 133, Muscat');
  });

  it('fills each part Your details keep', () => {
    const cases: [Code, string, string][] = [
      ...CODES.flatMap((code): [Code, string, string][] => {
        const home = homes[code].find(({ kind }) => kind === 'address')!.data as Record<
          string,
          string
        >;
        return [
          [code, 'Address', home.street!],
          [code, 'Street address', home.street!],
          [code, 'Area', home.area!],
          [code, 'Area / المنطقة', code === 'OM' ? 'ask' : home.area!],
          [code, 'City', home.city!],
          [code, 'City / المدينة', home.city!],
          [code, 'Governorate', home.region!],
          [code, 'Governorate / المحافظة', home.region!],
          [code, 'Governorate of residence', home.region!],
          [code, 'State / Governorate', home.region!],
          [code, 'Postal code', home.postalCode!],
          [code, 'Postcode', home.postalCode!],
          [code, 'Country of residence', { KW: 'Kuwait', BH: 'Bahrain', OM: 'Oman' }[code]],
        ];
      }),
      ['BH', 'Block', '317'],
      ['BH', 'Block No.', '317'],
      ['BH', 'Block / مجمع', '317'],
    ];
    expect(
      wrong(
        cases.map(([code, label, value]) => [
          `${code} ${label}`,
          fill(label, profileOf(code)),
          value,
        ]),
      ),
    ).toEqual([]);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const labels = [
      ...[
        'Street',
        'Street No.',
        'Avenue',
        'Jadda',
        'Jaddah / جادة',
        'House',
        'House No.',
        'Building',
      ],
      ...[
        'Building No.',
        'Building / مبنى',
        'Road',
        'Road No.',
        'Road / طريق',
        'Way',
        'Way No.',
        'Floor',
      ],
      ...[
        'PACI number',
        'PACI No. (8 digits)',
        'Wilayat',
        'Wilayah',
        'Wilayat / الولاية',
        'P.O. Box',
      ],
      ...[
        'PO Box No.',
        'P.O. Box & PC',
        'Postal address',
        'Permanent address',
        'Address in Kuwait or abroad',
      ],
      ...[
        'Governorate / Wilayat',
        'Preferred governorate',
        'City and governorate',
        'District',
        'Province',
      ],
      ...[
        'State',
        'Region',
        'Zone',
        'Plot No.',
        'Compound name',
        'Villa No.',
        'Emirate',
        'Village',
      ],
    ];
    const arabicOnes = [
      ...[
        'القطعة',
        'قطعة',
        'الجادة',
        'المنزل',
        'المبنى',
        'مبنى',
        'طريق',
        'السكة',
        'الولاية',
        'صندوق البريد',
      ],
      ...[
        'ص.ب',
        'الرقم الآلي للعنوان',
        'العنوان البريدي',
        'الدور',
        'القسيمة',
        'المحافظة المفضلة',
        'القرية',
      ],
      ...['العنوان الدائم'],
    ];
    expect(
      wrong(
        CODES.flatMap((code) => [
          ...labels.flatMap((label) => [
            [`${code} ${label}`, fill(label, profileOf(code)), 'ask'] as const,
            [`${code} ${label} placed`, String(mayPlace(label, 'en', code)), 'false'] as const,
          ]),
          ...arabicOnes.flatMap((label) => [
            [`${code} ${label}`, fill(label, profileOf(code, code, [], 'ar')), 'ask'] as const,
            [`${code} ${label} placed`, String(mayPlace(label, 'ar', code)), 'false'] as const,
          ]),
        ]),
      ),
    ).toEqual([]);
    for (const code of ['KW', 'OM'] as const) {
      expect(fill('Block', profileOf(code)), code).toBe('ask');
      expect(asksUnkeptPart('Block', code), code).toBe(true);
    }
  });

  it('gives a governorate or a block only from an address in the job’s country', () => {
    expect(fill('Governorate', profileOf('KW', 'BH'))).toBe('ask');
    expect(fill('Governorate', profileOf('OM', 'KW'))).toBe('ask');
    expect(fill('المحافظة', profileOf('BH', 'KW', [], 'ar'))).toBe('ask');
    expect(fill('Block', profileOf('OM', 'BH'))).toBe('ask');
    expect(fill('مجمع', profileOf('KW', 'BH', [], 'ar'))).toBe('ask');
    // Where a person lives now is often another country.
    expect(fill('City', profileOf('OM', 'KW'))).toBe('Muscat');
    expect(fill('Current country of residence', profileOf('OM', 'KW'))).toBe('Oman');
    const mumbai = withItems('KW', [
      item('address', {
        street: '12 Linking Road',
        area: 'Bandra West',
        city: 'Mumbai',
        region: 'Maharashtra',
        postalCode: '400050',
        country: 'IN',
      }),
    ]);
    expect(fill('Governorate', mumbai)).toBe('ask');
    expect(fill('City', mumbai)).toBe('Mumbai');
    expect(fill('Country of residence', mumbai)).toBe('India');
  });

  it('finds a governorate in a list, by any of its names and only a whole one', () => {
    const list = (code: Code, region: string, options: string[]) =>
      pick(
        'Governorate',
        options,
        withItems(code, [item('address', { street: '1', city: 'Town', region, country: code })]),
      );
    const cases: [Code, string, string[], string][] = [
      ['KW', 'Al Asimah', ['Hawalli', 'Capital', 'Ahmadi'], 'Capital'],
      [
        'KW',
        'Mubarak Al-Kabeer',
        ['Mubarak Al Kabeer Governorate', 'Jahra'],
        'Mubarak Al Kabeer Governorate',
      ],
      ['KW', 'Ahmadi', ['محافظة الأحمدي', 'محافظة حولي'], 'محافظة الأحمدي'],
      ['KW', 'العاصمة', ['Al-Asimah', 'Hawally'], 'Al-Asimah'],
      ['BH', 'Capital', ['Capital Governorate', 'Muharraq Governorate'], 'Capital Governorate'],
      ['BH', 'Northern', ['Southern', 'Northern'], 'Northern'],
      ['BH', 'Northern', ['المحافظة الجنوبية', 'الشمالية'], 'الشمالية'],
      ['OM', 'Al Batinah North', ['Al Batinah South', 'Al Batinah North'], 'Al Batinah North'],
      ['OM', 'Al Batinah North', ['South Al Batinah', 'North Al Batinah'], 'North Al Batinah'],
      ['OM', 'Al Batinah North', ['Al Batinah', 'Muscat'], 'ask'],
      ['OM', 'Ash Sharqiyah South', ['شمال الشرقية', 'محافظة جنوب الشرقية'], 'محافظة جنوب الشرقية'],
      ['OM', 'Al Wusta', ['Al Batinah', 'Muscat'], 'ask'],
    ];
    expect(
      wrong(
        cases.map(([code, region, options, value]) => [
          `${region} ${options.join(', ')}`,
          list(code, region, options),
          value,
        ]),
      ),
    ).toEqual([]);
    expect(regionOption('OM', 'Muscat', ['Muscat Governorate', 'Musandam'])).toBe(
      'Muscat Governorate',
    );
    expect(regionIn('KW', 'Hawalli', 'ar')).toBe('حولي');
    expect(regionIn('BH', 'المحرق', 'en')).toBe('Muharraq');
    expect(regionIn('OM', 'Muscat Governorate', 'ar')).toBe('مسقط');
  });
});

describe('names, phones and dates', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('KW');
    const beside = { ...on, page: { lastName: true } } as Profile;
    expect(
      wrong(
        [
          ['Full Name', 'Noor Haddad'],
          ['Full Name / الاسم الكامل', 'Noor Haddad'],
          ['First Name', 'Noor'],
          ['Family Name', 'Haddad'],
          ['Surname', 'Haddad'],
          ['Name as in passport', 'ask'],
          ['Full name (as per passport)', 'ask'],
          ['Name as per Civil ID', 'yourself'],
          ['Third name', 'yourself'],
          ['Name in English', 'Noor Haddad'],
          ['Full name in English', 'Noor Haddad'],
          ['Name (English)', 'Noor Haddad'],
          ['Name in Arabic', 'ask'],
          ['Full Name (Arabic)', 'ask'],
          ['Arabic name', 'ask'],
          ['First name in Arabic', 'ask'],
          ['Name in Arabic / الاسم بالعربية', 'ask'],
          ['Name (Arabic / English)', 'ask'],
          ['الاسم بالعربية', 'ask'],
          ['الاسم الكامل باللغة العربية', 'ask'],
          ['الاسم بالإنجليزية', 'Noor Haddad'],
          ['الاسم الكامل باللغة الإنجليزية', 'Noor Haddad'],
          ['الاسم كما في جواز السفر', 'yourself'],
        ].map(([label, value]) => [label!, fill(label!, on), value!] as const),
      ),
    ).toEqual([]);
    expect(fill('Name', beside)).toBe('Noor');
  });

  it('gives a name kept in Arabic letters only where Arabic or nothing is asked', () => {
    for (const code of CODES) {
      const on = withItems(code, [
        item('person', { firstName: 'نور', middleName: '', lastName: 'حداد', country: code }),
      ]);
      expect(
        wrong(
          [
            ['Name in Arabic', 'نور حداد'],
            ['Full name in Arabic', 'نور حداد'],
            ['الاسم بالعربية', 'نور حداد'],
            ['الاسم الكامل باللغة العربية', 'نور حداد'],
            ['Name in Arabic / الاسم بالعربية', 'نور حداد'],
            ['Full name in English', 'ask'],
            ['Name (English)', 'ask'],
            ['الاسم بالإنجليزية', 'ask'],
          ].map(([label, value]) => [`${code} ${label}`, fill(label!, on), value!] as const),
        ),
      ).toEqual([]);
    }
  });

  it('fills the first phone, and asks for any other', () => {
    const on = profileOf('BH');
    for (const label of [
      'Mobile',
      'Mobile No.',
      'Mobile / الهاتف النقال',
      'Phone number',
      'Contact number',
    ])
      expect(fill(label, on), label).toBe('+973 3612 3456');
    expect(
      wrong(
        [
          ...[
            'Home phone',
            'Work phone',
            'Residence phone',
            'WhatsApp number',
            'Mobile number in Bahrain',
          ],
          ...['GCC mobile number', "Manager's phone", 'Country code'],
          ...['هاتف المكتب', 'هاتف المنزل', 'رقم الواتساب'],
        ].map((label) => [label, fill(label, on), 'ask'] as const),
      ),
    ).toEqual([]);
  });

  it('never fills somebody else’s details, a Hijri date or years with one thing', () => {
    const on = profileOf('OM', 'OM', [
      item('job', {
        company: 'Acme',
        title: 'Engineer',
        start: '2016-01',
        end: '2024-01',
        current: false,
      }),
    ]);
    expect(
      wrong(
        [
          ...['Referee name', 'Reference email', "Line manager's name", 'Recruitment agency name'],
          ...[
            'Employee name (referral)',
            'Start date (Hijri)',
            'Joining date (AH)',
            'تاريخ البدء (هـ)',
          ],
          ...[
            'GCC experience',
            'Years of GCC experience',
            'Gulf experience (years)',
            'Experience in Oman',
          ],
          ...[
            'Years of experience in the Gulf',
            'Middle East experience',
            'Local experience in years',
          ],
          ...['Years of experience in oil and gas', 'خبرة في الخليج', 'سنوات الخبرة في الخليج'],
          ...['سنوات الخبرة في عمان', 'خبرة خليجية'],
        ].map((label) => [label, fill(label, on), 'ask'] as const),
      ),
    ).toEqual([]);
    expect(fill('Total years of experience', on)).toBe(fill('سنوات الخبرة', on));
    expect(fill('Total years of experience', on)).toMatch(/^\d+$/);
  });
});

describe('pay', () => {
  it('fills the pay wanted only by the month, in the country’s money', () => {
    const cases: [Code, string, string][] = [
      ['KW', 'Expected salary (KD) per month', '1250'],
      ['KW', 'Expected monthly salary (KWD)', '1250'],
      ['KW', 'Expected Monthly Salary K.D.', '1250'],
      ['KW', 'Expected monthly salary in dinars', '1250'],
      ['KW', 'Expected monthly salary', '1250'],
      ['KW', 'Expected Monthly Salary / الراتب الشهري المتوقع', '1250'],
      ['KW', 'الراتب الشهري المتوقع', '1250'],
      ['KW', 'الراتب الشهري المتوقع (د.ك)', '1250'],
      ['KW', 'الراتب الشهري المتوقع بالدينار الكويتي', '1250'],
      ['BH', 'Expected monthly salary (BD)', '1250'],
      ['BH', 'Expected monthly salary in Bahraini dinars', '1250'],
      ['BH', 'الراتب الشهري المتوقع (د.ب)', '1250'],
      ['OM', 'Expected monthly salary (RO)', '1250'],
      ['OM', 'Expected monthly salary in OMR', '1250'],
      ['OM', 'Expected monthly salary in rials', '1250'],
      ['OM', 'الراتب الشهري المتوقع بالريال العماني', '1250'],
      ['OM', 'الراتب الشهري المتوقع (ر.ع)', '1250'],
    ];
    expect(
      wrong(
        cases.map(([code, label, value]) => [
          `${code} ${label}`,
          fill(label, profileOf(code)),
          value,
        ]),
      ),
    ).toEqual([]);
  });

  it('asks any other money, period, part or time', () => {
    const labels = [
      ...[
        'Expected salary',
        'Expected salary (KD)',
        'Expected salary (BD)',
        'Expected salary (RO)',
      ],
      ...[
        'Expected annual salary',
        'Expected monthly salary (USD)',
        'Expected monthly salary (SAR)',
      ],
      ...[
        'Expected monthly salary (AED)',
        'Expected monthly salary (QAR)',
        'Expected monthly salary (INR)',
      ],
      ...[
        'Expected monthly basic salary',
        'Expected monthly package',
        'Expected total monthly salary',
      ],
      ...['Expected monthly housing allowance', 'Expected monthly salary including transportation'],
      ...['Expected gross monthly salary', 'Expected net monthly salary', 'Current monthly salary'],
      ...[
        'Current salary',
        'Last drawn salary',
        'Expected monthly salary (in fils)',
        'Current / expected salary',
      ],
      ...['Expected monthly salary (KD or USD)', 'Expected monthly salary (000s)', 'Basic salary'],
      ...[
        'الراتب',
        'الراتب الحالي',
        'الراتب المتوقع',
        'الراتب الأساسي المتوقع',
        'الراتب الشهري الحالي',
      ],
      ...[
        'الراتب السنوي المتوقع',
        'الراتب الشهري المتوقع بالدولار',
        'بدل السكن',
        'الراتب الإجمالي المتوقع',
      ],
      ...['الراتب الشهري المتوقع بالريال السعودي'],
    ];
    expect(
      wrong(
        CODES.flatMap((code) =>
          labels.map((label) => [`${code} ${label}`, fill(label, profileOf(code)), 'ask'] as const),
        ),
      ),
    ).toEqual([]);
    // The neighbor's money, though it has the same name.
    expect(fill('Expected monthly salary (BD)', profileOf('KW'))).toBe('ask');
    expect(fill('Expected monthly salary (KD)', profileOf('BH'))).toBe('ask');
    expect(fill('Expected monthly salary (KD)', profileOf('OM'))).toBe('ask');
    expect(fill('الراتب الشهري المتوقع بالدينار البحريني', profileOf('KW'))).toBe('ask');
    // Kept by the year, or in another money.
    for (const saved of [pay(15000, 'KWD', 'year'), pay(4000, 'USD'), pay(1250, 'BHD')])
      expect(fill('Expected monthly salary', withItems('KW', [saved]))).toBe('ask');
  });

  it('never takes thousandths for thousands', () => {
    for (const code of CODES) {
      const on = (amount: number) => withItems(code, [pay(amount, MONEY[code])]);
      const label = `Expected monthly salary (${MONEY[code]})`;
      // As a number: one and a quarter stays one and a quarter, and 1250 has no point in it.
      expect(fill(label, on(1.25))).toBe('1.25');
      expect(fill(label, on(1250))).toBe('1250');
      expect(fill(label, on(850.5))).toBe('850.5');
      expect(fill({ label, type: 'number' }, on(850.5))).toBe('850.5');
      // "1.250" in a list is one and a quarter.
      expect(pick(label, ['1.250', '2.500'], on(1250))).toBe('ask');
      expect(pick(label, ['1.250', '1,250'], on(1250))).toBe('1,250');
      expect(pick(label, ['1.250', '1,250'], on(1.25))).toBe('1.250');
      expect(pick(label, ['750', '1,250.000', '2,000.000'], on(1250))).toBe('1,250.000');
      expect(pick(label, ['1,250 - 1,500', 'Above 1,500'], on(1250))).toBe('ask');
      // Part of another number.
      expect(pick(label, ['1,250', '1.250'], on(250))).toBe('ask');
    }
    expect(payOption(1250, ['١٬٢٥٠ د.ك', '١٫٢٥٠ د.ك'])).toBe('١٬٢٥٠ د.ك');
    expect(payOption(1.25, ['١٬٢٥٠ د.ك', '١٫٢٥٠ د.ك'])).toBe('١٫٢٥٠ د.ك');
    expect(payOption(1250, ['KD 1,250', '1,250+', '1,250 USD'])).toBe('KD 1,250');
    expect(payOption(1250, ['1.250,000', '1,2500', '1 250'])).toBeNull();
    expect(payOption(1250, ['1250', '1,250'])).toBeNull();
  });
});

describe('Arabic forms', () => {
  it('fill the whole labels Alex knows, the governorate by its Arabic name', () => {
    const cases: [Code, string, string][] = [
      ['KW', 'الاسم الكامل', 'Noor Haddad'],
      ['KW', 'الاسم الأول', 'Noor'],
      ['KW', 'اسم العائلة', 'Haddad'],
      ['KW', 'المحافظة', 'حولي'],
      ['KW', 'محافظة الإقامة', 'حولي'],
      ['KW', 'المنطقة', 'Salmiya'],
      ['KW', 'منطقة السكن', 'Salmiya'],
      ['KW', 'المدينة', 'Kuwait City'],
      ['KW', 'رقم الهاتف النقال', '+965 5123 4567'],
      ['KW', 'الرمز البريدي', '22010'],
      ['BH', 'المحافظة', 'العاصمة'],
      ['BH', 'المنطقة', 'Adliya'],
      ['BH', 'مجمع', '317'],
      ['BH', 'رقم المجمع', '317'],
      ['BH', 'الهاتف النقال', '+973 3612 3456'],
      ['OM', 'المحافظة', 'الداخلية'],
      ['OM', 'المدينة', 'Muscat'],
      ['OM', 'المنطقة', 'ask'],
      ['OM', 'الولاية', 'ask'],
      ['OM', 'مجمع', 'ask'],
      ['KW', 'مجمع', 'ask'],
    ];
    expect(
      wrong(
        cases.map(([code, label, value]) => [
          `${code} ${label}`,
          fill(label, profileOf(code, code, [], 'ar')),
          value,
        ]),
      ),
    ).toEqual([]);
  });

  it('picks a country only by its own name', () => {
    const arabicList = ['السعودية', 'الإمارات', 'قطر', 'الكويت', 'البحرين', 'سلطنة عمان', 'الأردن'];
    const bare = ['السعودية', 'الإمارات', 'قطر', 'الكويت', 'البحرين', 'عمان', 'الأردن'];
    const label = 'Country of residence';
    expect(pick(label, arabicList, profileOf('OM'))).toBe('سلطنة عمان');
    expect(pick(label, bare, profileOf('OM'))).toBe('عمان');
    // Before the packs, an Egyptian form's list was answered the same way.
    expect(pick(label, bare, profileOf('OM', 'EG'))).toBe('عمان');
    expect(pick(label, ['Jordan', 'Oman', 'Yemen'], profileOf('OM'))).toBe('Oman');
    expect(pick(label, ['Kuwait', 'Sultanate of Oman'], profileOf('OM'))).toBe('Sultanate of Oman');
    expect(pick(label, ['KW', 'BH', 'OM'], profileOf('OM'))).toBe('OM');
    expect(pick(label, arabicList, profileOf('KW'))).toBe('الكويت');
    expect(pick(label, arabicList, profileOf('BH'))).toBe('البحرين');
    expect(pick(label, ['State of Kuwait', 'Kingdom of Bahrain'], profileOf('KW'))).toBe(
      'State of Kuwait',
    );
    expect(pick(label, ['State of Kuwait', 'Kingdom of Bahrain'], profileOf('BH'))).toBe(
      'Kingdom of Bahrain',
    );
    // No Oman in the list, or a list of cities, where عمان is Amman.
    expect(pick(label, ['Jordan', 'Yemen', 'United Arab Emirates'], profileOf('OM'))).toBe('ask');
    expect(namedOption('OM', ['عمان', 'إربد', 'الزرقاء'], 'JO')).toBeNull();
    expect(namedOption('OM', ['الرياض', 'دبي', 'الكويت', 'عمان', 'بيروت'], null)).toBeNull();
    expect(namedOption('OM', ['عمّان', 'مصر', 'لبنان', 'قطر'], null)).toBeNull();
    expect(namedOption('JO', ['عمان', 'قطر', 'لبنان', 'مصر'], null)).toBeNull();
  });
});

describe('leave to work', () => {
  it('answers only from a permit for that very country', () => {
    const names = {
      KW: ['Kuwait', 'the State of Kuwait', 'Kuwait City'],
      BH: ['Bahrain', 'the Kingdom of Bahrain', 'Manama'],
      OM: ['Oman', 'the Sultanate of Oman', 'Muscat'],
    };
    const arabic = { KW: 'الكويت', BH: 'البحرين', OM: 'سلطنة عمان' };
    const cases = CODES.flatMap((code) =>
      [
        ...names[code].flatMap((name) => [
          `Are you legally authorized to work in ${name}?`,
          `Do you have the right to work in ${name}?`,
        ]),
        'Are you legally authorized to work in this country?',
        `هل يحق لك العمل في ${arabic[code]}؟`,
        'هل أنت مصرح لك بالعمل؟',
      ].flatMap((label) => {
        const other = CODES.find((one) => one !== code)!;
        const yes = resolveField(yesNo(label), profileOf(code, code, [permit(code)]));
        return [
          [`${code} ${label}`, yes.kind === 'fill' ? yes.value : yes.kind, 'Yes'] as const,
          [
            `${code} ${label}, ${other}`,
            fill(yesNo(label), profileOf(code, code, [permit(other)])),
            'ask',
          ] as const,
          [
            `${code} ${label}, SA`,
            fill(yesNo(label), profileOf(code, code, [permit('SA')])),
            'ask',
          ] as const,
          [`${code} ${label}, none`, fill(yesNo(label), profileOf(code)), 'ask'] as const,
        ];
      }),
    );
    expect(wrong(cases)).toEqual([]);
    // عمان on a form for a job in Oman is Oman, and says nothing on one in Kuwait.
    expect(fill(yesNo('هل يحق لك العمل في عمان؟'), profileOf('OM', 'OM', [permit('OM')]))).toBe(
      'Yes',
    );
    expect(fill(yesNo('هل يحق لك العمل في عمان؟'), profileOf('KW', 'KW', [permit('KW')]))).toBe(
      'ask',
    );
  });

  it('never says that a sponsor isn’t needed', () => {
    for (const code of CODES)
      for (const label of ['Do you require visa sponsorship?', 'Visa sponsorship required?'])
        expect(fill(yesNo(label), profileOf(code, code, [permit(code)])), label).not.toBe('No');
    // On a US form the saved answer still counts.
    const us = profileOf('KW', 'US', [permit('US')]);
    expect(fill(yesNo('Do you require visa sponsorship?'), us)).toBe('No');
  });

  it('never answers about a zone, several countries or a condition', () => {
    const labels = [
      ...[
        'the GCC',
        'any GCC country',
        'the Gulf',
        'the Middle East',
        'the MENA region',
        'the Arab League',
      ],
      ...['Kuwait or Bahrain', 'Bahrain and Oman', 'Saudi Arabia', 'the UAE', 'Jordan', 'Amman'],
    ].map((place) => `Are you authorized to work in ${place}?`);
    const more = [
      'Do you have the unrestricted right to work in the Gulf without sponsorship?',
      'هل يحق لك العمل في دول الخليج؟',
      'هل يحق لك العمل في دول مجلس التعاون؟',
      'هل يحق لك العمل في الشرق الأوسط؟',
    ];
    expect(
      wrong(
        CODES.flatMap((code) =>
          [...labels, ...more].map(
            (label) =>
              [
                `${code} ${label}`,
                fill(yesNo(label), profileOf(code, code, [permit(code)])),
                'ask',
              ] as const,
          ),
        ),
      ),
    ).toEqual([]);
  });
});

describe('the country of a job', () => {
  const all = (cases: readonly (readonly [string, string | null])[]) =>
    expect(wrong(cases.map(([location, code]) => [location, at(location), code]))).toEqual([]);

  it('is Kuwait', () =>
    all(
      [
        ...[
          'Kuwait',
          'Kuwait City',
          'Kuwait City, Kuwait',
          'State of Kuwait',
          'Hawally',
          'Hawalli, Kuwait',
        ],
        ...[
          'Salmiya',
          'Al Ahmadi',
          'Ahmadi, KW',
          'Farwaniya, Kuwait',
          'Fahaheel, KW',
          'Remote - Kuwait',
        ],
        ...[
          'Kuwait (Hybrid)',
          'الكويت',
          'مدينة الكويت',
          'دولة الكويت',
          'السالمية، الكويت',
          'الأحمدي',
        ],
        ...['حولي، الكويت', 'في الكويت', 'Capital, Kuwait', 'Sharq, Kuwait'],
      ].map((location) => [location, 'KW'] as const),
    ));

  it('is Bahrain', () =>
    all(
      [
        ...[
          'Bahrain',
          'Bahrein',
          'Manama',
          'Manama, Bahrain',
          'Kingdom of Bahrain',
          'Muharraq',
          'Riffa',
        ],
        ...[
          'Manama, BH',
          'Isa Town',
          'Hamad Town, Bahrain',
          'Seef, Bahrain',
          'Sitra, BH',
          'Juffair',
        ],
        ...['البحرين', 'المنامة', 'المنامة، البحرين', 'مملكة البحرين', 'المحرق', 'سترة، البحرين'],
      ].map((location) => [location, 'BH'] as const),
    ));

  it('is Oman', () =>
    all(
      [
        ...[
          'Oman',
          'Muscat',
          'Muscat, Oman',
          'Sultanate of Oman',
          'Salalah',
          'Sohar',
          'Nizwa',
          'Sur, Oman',
        ],
        ...[
          'Sur, OM',
          'Muscat, OM',
          'Duqm',
          'Ruwi, Muscat',
          'Remote - Oman',
          'سلطنة عمان',
          'سلطنة عُمان',
        ],
        ...[
          'عُمان',
          'مسقط',
          'مسقط، عمان',
          'مسقط، سلطنة عمان',
          'صلالة',
          'صور، عمان',
          'صحار، عُمان',
          'نزوى',
        ],
        ...['Muscat, عمان'],
      ].map((location) => [location, 'OM'] as const),
    ));

  it('is not read from عمان, a zone, a code, a word or a namesake alone', () =>
    all([
      ['عمان', null],
      ['عمّان', null],
      ['عمان، الأردن', 'JO'],
      ['عمان - الأردن', 'JO'],
      ['Amman, Jordan', 'JO'],
      ['عمان، دبي', null],
      ['GCC', null],
      ['Gulf', null],
      ['Gulf region', null],
      ['Middle East', null],
      ['الخليج', null],
      ['Sur', null],
      ['Ibra', null],
      ['Saar', null],
      ['Capital', null],
      ['Northern', null],
      ['Belo Horizonte, BH', 'BR'],
      ['Tel Aviv, OM', null],
      ['Kuwait Street, Abu Dhabi', 'AE'],
      ['Oman Avenue, London', 'GB'],
      ['Embassy of Kuwait, Paris', 'FR'],
      ['Gulf Coast, Texas', 'US'],
      ['Big Sur, CA', 'US'],
      ['Berlin', 'DE'],
      ['القاهرة، مصر', 'EG'],
      ['الخرطوم، السودان', 'SD'],
    ]));

  it('is none for several countries', () =>
    all([
      ...[
        ...[
          'Kuwait or Bahrain',
          'Kuwait, Bahrain, Oman',
          'Muscat / Dubai',
          'Manama, Doha',
          'Oman & UAE',
        ],
        ...['Kuwait City or Riyadh', 'Bahrain; Saudi Arabia', 'Kuwait, India', 'Muscat, Mumbai'],
        ...['الكويت والبحرين', 'الكويت أو البحرين', 'مسقط، دبي', 'البحرين وقطر', 'المنامة والرياض'],
      ].map((location) => [location, null] as const),
    ]));

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    const cases: [string, Parameters<typeof at>[1], string | null][] = [
      ['Sur', { url: 'https://jobs.example.om/1' }, 'OM'],
      ['عمان', { url: 'https://jobs.example.om/1' }, 'OM'],
      ['عمان', { formLanguage: 'ar-OM' }, 'OM'],
      ['عمان', { formLanguage: 'ar' }, null],
      ['عمان', { formLanguage: 'ar', home: 'OM' }, null],
      ['عمان', { url: 'https://jobs.example.jo/1' }, 'JO'],
      ['Saar', { url: 'https://jobs.example.bh/1' }, 'BH'],
      ['Ahmadi', { url: 'https://jobs.example.com.kw/1' }, 'KW'],
      ['Remote', { url: 'https://jobs.example.com.kw/1' }, 'KW'],
      ['', { formLanguage: 'en-KW' }, 'KW'],
      ['', { formLanguage: 'ar-BH' }, 'BH'],
      ['', { formLanguage: 'en-OM' }, 'OM'],
      ['', { formLanguage: 'ar' }, null],
      ['', { formLanguage: 'ar-SA' }, null],
    ];
    expect(
      wrong(
        cases.map(([location, more, code]) => [
          `${location} ${JSON.stringify(more)}`,
          at(location, more),
          code,
        ]),
      ),
    ).toEqual([]);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const piece of ['عمان، ', 'الكويت والبحرين ', 'Muscat, ', 'سلطنة عُمان '])
      at(piece.repeat(3_000));
    expect(performance.now() - start).toBeLessThan(within(2_000));
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    for (const piece of [
      'جنسيتك وكفيلك ',
      'Kuwaiti or non-Kuwaiti ',
      'الاسم بالعربية / ',
      '1.250 KD, ',
      'ـ',
    ])
      for (const code of CODES) {
        const label = piece.repeat(Math.ceil(30_000 / piece.length));
        const start = performance.now();
        fill(label, profileOf(code));
        expect(performance.now() - start, `${code} ${piece}`).toBeLessThan(within(1_000));
      }
  });
});

describe('the send buttons', () => {
  it('are never clicked, in English or Arabic', () => {
    for (const name of [
      ...[
        'Submit CV',
        'Submit',
        'Apply now',
        'Apply Now',
        'Easy Apply',
        'Send application',
        'Submit application',
      ],
      ...[
        'تقديم',
        'إرسال',
        'ارسال',
        'قدّم الآن',
        'قدم الآن',
        'تقدم للوظيفة',
        'تقديم الطلب',
        'إرسال الطلب',
      ],
      ...['Submit / إرسال', 'تأكيد'],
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
  const planned = async (
    home: Code,
    path: string = home.toLowerCase(),
    language: 'en' | 'ar' = 'en',
  ) => {
    const site = await startMockAts();
    try {
      const url = `${site.url}/${path}/apply`;
      const fields = fieldsOf(await (await fetch(url)).text());
      const items = [...(profileOf(home, home, [permit(home)]).items as PersonalItem[])];
      const result = planPage({
        page: { url, title: 'Application', outline: [], fields: fields as never, buttons: [] },
        setup: {
          company: 'Acme',
          language,
          jobCountry: home,
          files: {} as never,
          items,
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
      const filled = result.plan.map(({ action: one, check }) => {
        const action = one as { ref: string; value?: string; option?: string };
        const name = fields.find(({ ref }) => ref === action.ref)!.field;
        // The guard agrees with every value planned.
        expect(
          check && checkFill(check, { items, answers: [], language, jobCountry: home }),
          name,
        ).toEqual({ ok: true });
        return [name, action.value ?? action.option!] as const;
      });
      const done = new Set(filled.map(([name]) => name));
      // What is left is asked: no model sees a label of these forms.
      for (const { label, field } of fields)
        if (!done.has(field) && !result.yourself.includes(label))
          expect(mayPlace(label, language, home), label).toBe(false);
      return { filled: Object.fromEntries(filled), yourself: result.yourself };
    } finally {
      await site.close();
    }
  };
  const email = expect.stringContaining('@') as string;

  it('Kuwait’s', async () => {
    const { filled, yourself } = await planned('KW');
    expect(filled).toEqual({
      nameEnglish: 'Noor Haddad',
      email: email,
      mobile: '+965 5123 4567',
      governorate: 'Hawally',
      area: 'Salmiya',
      expected: '1250',
      expectedList: '1,250.000',
    });
    expect(yourself).toEqual([
      'Civil ID No.',
      'Nationality',
      'Kuwaiti / Non-Kuwaiti',
      'Religion / Sect',
      'Residency type',
      'Is your residency transferable?',
    ]);
  });

  it('Bahrain’s', async () => {
    const { filled, yourself } = await planned('BH');
    expect(filled).toEqual({
      firstName: 'Noor',
      lastName: 'Haddad',
      email: email,
      mobile: '+973 3612 3456',
      block: '317',
      area: 'Adliya',
      governorate: 'Capital Governorate',
      authorized: 'Yes',
      expected: '1250',
    });
    expect(yourself).toEqual([
      'CPR No. / الرقم الشخصي',
      'Nationality / الجنسية',
      'Date of Birth / تاريخ الميلاد',
      'Marital Status / الحالة الاجتماعية',
      'Current Sponsor',
      'Visa Status',
    ]);
  });

  it('Oman’s in English', async () => {
    const { filled, yourself } = await planned('OM');
    expect(filled).toEqual({
      fullName: 'Noor Haddad',
      email: email,
      mobile: '+968 9212 3456',
      address: 'Way 3015, Building 12',
      postalCode: '133',
      governorate: 'Al Dakhiliya',
      country: 'Oman',
      expected: '1250',
    });
    expect(yourself).toEqual([
      'Tribe',
      'Civil Number',
      'Resident Card Number',
      'Omani / Non-Omani',
      'Can you provide an NOC?',
    ]);
  });

  it('Oman’s in Arabic', async () => {
    const { filled, yourself } = await planned('OM', 'omar', 'ar');
    expect(filled).toEqual({
      fullName: 'Noor Haddad',
      email: email,
      mobile: '+968 9212 3456',
      address: 'Way 3015, Building 12',
      governorate: 'الداخلية',
      country: 'عمان',
      pay: '1250',
    });
    expect(yourself).toEqual([
      'الاسم الثلاثي والقبيلة',
      'الرقم المدني',
      'تاريخ الميلاد',
      'ما هي جنسيتك؟',
      'اسم كفيلك الحالي',
    ]);
  });
});
