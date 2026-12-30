import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionIn, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { countryCodeOf } from '@shared/countries/names';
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
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['LS', 'SZ', 'SS', 'SD'] as const;
type Code = (typeof CODES)[number];
const SUDANS = ['SS', 'SD'] as const;
const SOUTHERN = ['LS', 'SZ'] as const;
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
const homes: Record<Code, PersonalItem[]> = {
  LS: [
    item('person', { firstName: 'Lineo', middleName: 'Mary', lastName: 'Mokoena', country: 'LS' }),
    item('address', {
      street: '14 Kingsway',
      city: 'Maseru',
      region: 'Maseru',
      postalCode: '100',
      country: 'LS',
    }),
    item('phone', { number: '+266 5812 3456', primary: true }),
    pay(12000, 'LSL'),
  ],
  SZ: [
    item('person', { firstName: 'Nomcebo', middleName: '', lastName: 'Dlamini', country: 'SZ' }),
    item('address', {
      street: '14 Gwamile Street',
      city: 'Mbabane',
      region: 'Hhohho',
      postalCode: 'H100',
      country: 'SZ',
    }),
    item('phone', { number: '+268 7612 3456', primary: true }),
    pay(12000, 'SZL'),
  ],
  SS: [
    item('person', { firstName: 'Achol', middleName: 'Mary', lastName: 'Deng', country: 'SS' }),
    item('address', {
      street: 'Airport Road',
      area: 'Hai Cinema',
      city: 'Juba',
      region: 'Central Equatoria',
      postalCode: '',
      country: 'SS',
    }),
    item('phone', { number: '+211 921 234 567', primary: true }),
    pay(900000, 'SSP'),
  ],
  SD: [
    item('person', { firstName: 'Amna', middleName: '', lastName: 'Osman', country: 'SD' }),
    item('address', {
      street: 'Al Mak Nimir Street',
      area: 'Al Riyadh',
      city: 'Khartoum',
      region: 'Khartoum',
      postalCode: '11111',
      country: 'SD',
    }),
    item('phone', { number: '+249 91 234 5678', primary: true }),
    pay(600000, 'SDG'),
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
  now: new Date('2026-12-27T12:00:00Z'),
  jobCountry,
});
const arabic = (more: PersonalItem[] = []) => profileOf('SD', 'SD', more, 'ar');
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
const living = (code: Code, region: string, language: 'en' | 'ar' = 'en'): Profile => ({
  ...profileOf(code, code, [], language),
  items: [item('address', { street: '1 A St', city: 'Town', region, country: code })],
});

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      const languages = code === 'SD' ? ['en', 'ar'] : ['en'];
      expect(pack.languages).toEqual(languages);
      expect(pack.formLanguages).toEqual(languages);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.resume.pageSize).toBe('A4');
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
      for (const source of pack.sources) expect(source.read).toBe('2026-12-27');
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

  it('know the countries by their other names', () => {
    for (const [name, code] of [
      ['Swaziland', 'SZ'],
      ['Kingdom of Eswatini', 'SZ'],
      ['Kingdom of Lesotho', 'LS'],
      ['Republic of South Sudan', 'SS'],
      ['Republic of the Sudan', 'SD'],
      ['السودان', 'SD'],
      ['جنوب السودان', 'SS'],
    ])
      expect(countryCodeOf(name!), name).toBe(code);
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'ZA', 'KE', 'FR', 'EG', 'TD', null];
  const ORDINARY = [
    ...['SRA number', 'RSL number', 'Personal number', 'PIN', 'ENPF', 'Bankak', 'EcoCash'],
    ...['National service', 'Section', 'Chief', 'Military service', 'National number'],
    ...['Royal kraal', 'Graded tax', 'MoMo', 'الخدمة الوطنية', 'بنكك'],
  ];
  const QUESTIONS = [
    ...['Home state', 'State of origin', 'Payam of origin', 'Are you Sudanese?', 'Are you Swazi?'],
    ...['Are you a Lesotho citizen?', 'Home chiefdom', 'Ethnic group', 'Are you an IDP?'],
    'Have you ever served in the army?',
  ];

  it('stay as they were for the words of these four', () => {
    for (const label of [...ORDINARY, ...QUESTIONS])
      for (const country of COUNTRIES) {
        // An ID counts where the job's country is unknown too.
        if (country === null && ['Bankak', 'بنكك'].includes(label)) continue;
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBe(
          yourselfReason(label, 'en', country, { packs: without }),
        );
      }
  });

  it('keep an answer to an ordinary word or a personal question, never one to a number', () => {
    for (const label of [
      ...['SRA number', 'RSL number', 'National service', 'Are you Sudanese?'],
      ...['Are you a Lesotho citizen?', 'Are you Swazi?', 'Have you ever served in the army?'],
      ...['Section', 'Graded tax'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['National Identity Number', 'EcoCash number', 'EcoCash', 'M-Pesa number', 'MoMo'],
      ...['Graded tax number', 'ENPF number', 'Personal Identity Number', 'PIN number'],
      ...['Nationality ID number', 'm-GURUSH number', 'Nationality certificate number'],
      ...['National Number', 'Sudanese ID', 'Bankak', 'Bankak account', 'TIN number'],
      ...['الرقم الوطني', 'رقم جواز السفر', 'رقم بنكك'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['What is your tribe?', 'Which state are you from?', 'Are you a Sudanese citizen?'],
      ...[
        'Are you Swazi?',
        'What is your home chiefdom?',
        'Are you an internally displaced person?',
      ],
      ...['Have you completed your national service?', 'Were you a member of any armed group?'],
      ...['Are you a Mosotho?', 'What is your ethnic group?', 'State of origin'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience working with internally displaced persons',
      'Describe your experience working with chiefs and payam administrators',
      'Describe your work with returnees in Upper Nile',
      'Why do you want to work in Darfur?',
      'Tell us about chiefdom outreach work you have done',
    ])
      for (const country of ['US', 'GB', 'SS', 'SD'])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('SS', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('read places, names and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(asksUnkeptPart('Locality', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('SS', country))).toBe('Airport Road');
    }
    expect(asksUnkeptPart('Locality', 'SD')).toBe(true);
    // South Africa's pay labels read the same words as before.
    const on: Profile = { ...profileOf('LS', 'ZA'), items: [pay(12000, 'ZAR')] };
    expect(fill('Expected monthly salary (R)', on)).toBe('12000');
    expect(fill('Expected monthly salary (GBP)', on)).toBe('ask');
    expect(fill('Expected monthly salary (LSL)', on)).toBe('ask');
    const pounds: Profile = { ...on, jobCountry: 'GB', items: [pay(52000, 'GBP', 'year')] };
    expect(fill('Expected salary (pounds)', pounds)).toBe('52000');
  });

  it('leave Egypt’s, Chad’s, Djibouti’s and the Comoros’ Arabic forms alone', () => {
    const cases: [string, string, string][] = [
      ['TD', 'الولاية', 'Khartoum'],
      ['TD', 'المدينة', 'Khartoum'],
      ['DJ', 'الحي', 'Al Riyadh'],
      ['KM', 'العنوان', 'Al Mak Nimir Street'],
    ];
    for (const [country, label, value] of cases)
      expect(fill(label, profileOf('SD', country, [], 'ar')), `${country} ${label}`).toBe(value);
    for (const country of ['TD', 'DJ', 'KM'])
      expect(fill('الراتب المتوقع بالجنيه', profileOf('SD', country, [], 'ar')), country).toBe(
        'ask',
      );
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
        ...['ID No', 'ID Number', 'National ID Number', 'Passport number', 'Passport No'],
        ...['Passport', 'Driving licence number', 'Bank Account Number', 'Name of bank', 'TIN'],
        ...['TIN Number', 'Birth certificate number', 'Copy of ID', 'Work permit number'],
      ],
      'id',
    );
    everyone(
      [
        ...['National Identity Number', 'RSL TIN', 'LRA number', 'M-Pesa', 'EcoCash number'],
        'Nomoro ea boitsibiso',
      ],
      'id',
      ['LS'],
    );
    everyone(
      [
        ...['PIN', 'PIN No', 'Personal Identity Number (PIN)', 'Personal Identification Number'],
        ...['Graded Tax Number', 'Graded tax', 'ENPF Number', 'ERS TIN', 'MoMo number'],
      ],
      'id',
      ['SZ'],
    );
    everyone(
      [
        ...['Nationality ID', 'Nationality ID Number', 'Nationality Certificate No'],
        ...['Nationality certificate', 'Personal Number', 'm-GURUSH number', 'NIC'],
      ],
      'id',
      ['SS'],
    );
    everyone(
      ['National Number', 'National No', 'Civil registry number', 'Bankak account', 'Sudanese ID'],
      'id',
      ['SD'],
    );
  });

  it('where the family is from, however the form puts it', () => {
    everyone(
      [
        ...['Tribe', 'What is your tribe?', 'Which tribe do you belong to?', 'Clan', 'Ethnicity'],
        ...['Place of birth', 'Home Village', 'Village of origin', 'Mother tongue'],
        ...['Name of Chief', 'District of origin'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Chief', 'Chiefdom', 'Umphakatsi', 'Inkhundla', 'Your chiefdom', 'Home region'],
        'Letter from your chief',
      ],
      'sensitive',
      ['SZ'],
    );
    everyone(['Chief', 'Headman', "Chief's letter", 'Lebitso la morena'], 'sensitive', ['LS']);
    everyone(
      [
        ...['State of Origin', 'County of origin', 'Payam of origin', 'Boma of origin'],
        ...['Home State', 'Home County', 'Home Payam', 'State of birth', 'Tribal affiliation'],
        ...['Which state do you come from?', 'What county are you from?', 'Ethnic group'],
        ...['Are you an IDP?', 'Are you a returnee?', 'Locality of origin'],
      ],
      'sensitive',
      SUDANS,
    );
  });

  it('the personal questions of the law and of the forms read', () => {
    everyone(
      [
        ...['Title', 'Date of Birth', 'Age', 'Sex', 'Gender', 'Marital Status', 'Religion'],
        ...['Nationality', 'Citizenship', 'Are you living with any disabilities?', 'HIV status'],
        ...['Have you ever been convicted of any crime?', 'Emergency Contact Details'],
        ...['Next of Kin', 'Number of dependants', 'Political party', 'Trade union'],
        ...['Are you pregnant?', 'Do you have any chronic illness?', 'Photo'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Military service', 'Have you ever served in the army?', 'Military service status'],
        'Are you or were you a member of any armed group?',
      ],
      'sensitive',
      SUDANS,
    );
    everyone(
      [
        ...['National Service', 'National service status', 'National service certificate'],
        ...['Have you completed your national service?', 'Are you exempted from national service?'],
        ...['Are you Sudanese?', 'Are you a Sudanese citizen?', 'I am a Sudanese national'],
      ],
      'sensitive',
      ['SD'],
    );
    everyone(
      ['Are you South Sudanese?', 'Are you a South Sudanese national?', 'South Sudanese'],
      'sensitive',
      ['SS'],
    );
    everyone(['Are you a Mosotho?', 'Are you a citizen of Lesotho?'], 'sensitive', ['LS']);
    everyone(['Are you Swazi?', 'Are you a Swazi citizen?', 'Swazi'], 'sensitive', ['SZ']);
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have a valid driving licence?', 'Job title', 'Languages spoken', 'Village'],
        ...['Are you a Sudanese citizen or resident?', 'Swazi citizen or valid work permit?'],
        ...['Describe your experience working with internally displaced persons'],
        ...['Which tribal languages have you taught?', 'Years of humanitarian experience'],
        ...['Describe your work with chiefs', 'Which states have you worked in?'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });

  it('the same in Arabic on Sudanese forms', () => {
    for (const [label, reason] of [
      ...[
        'الرقم الوطني',
        'رقم الهوية',
        'رقم جواز السفر',
        'رقم الحساب',
        'الرقم الضريبي',
        'بنكك',
      ].map((one) => [one, 'id'] as const),
      ...[
        ...['تاريخ الميلاد', 'مكان الميلاد', 'الجنسية', 'الحالة الاجتماعية', 'الديانة', 'القبيلة'],
        ...['النوع', 'العمر', 'اسم الأب', 'الخدمة الوطنية', 'موقف الخدمة الوطنية'],
        ...['هل أديت الخدمة الوطنية؟', 'الخدمة العسكرية', 'هل أنت سوداني؟', 'هل أنت نازح؟'],
        'الولاية الأصلية',
      ].map((one) => [one, 'sensitive'] as const),
    ]) {
      expect(yourselfReason(label, 'ar', 'SD'), label).toBe(reason);
      expect(fill(label, arabic()), label).toBe('yourself');
    }
  });
});

describe('the address', () => {
  const data = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the district in Lesotho, the region in Eswatini and the state in the two Sudans', () => {
    const regions = {
      LS: ['district', 10],
      SZ: ['region', 4],
      SS: ['state', 13],
      SD: ['state', 18],
    };
    for (const code of CODES) {
      expect(addressLayout(code).labels.region, code).toBe(regions[code][0]);
      expect(addressLayout(code).regions, code).toHaveLength(regions[code][1] as number);
      expect(addressLayout(code).rows.flat(), code).toEqual(
        expect.arrayContaining(['street', 'city', 'region']),
      );
      expect(addressLayout(code).required, code).not.toContain('postalCode');
    }
    expect(addressLayout('SS').rows.flat()).not.toContain('postalCode');
    for (const code of SUDANS) expect(addressLayout(code).labels.area).toBe('neighborhood');
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(data('LS'))).toBe('14 Kingsway, Maseru 100');
    expect(addressLine(data('SZ'))).toBe('14 Gwamile Street, Mbabane, H100');
    expect(addressLine(data('SS'))).toBe('Airport Road, Hai Cinema, Juba');
    expect(addressLine(data('SD'))).toContain('Khartoum');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      LS: [
        ['Physical Address', '14 Kingsway'],
        ['Residential Address', '14 Kingsway'],
        ['Town/City', 'Maseru'],
        ['District', 'Maseru'],
        ['District of residence', 'Maseru'],
        ['Postal Code', '100'],
        ['Country of residence', 'Lesotho'],
      ],
      SZ: [
        ['Home Address', '14 Gwamile Street'],
        ['Town', 'Mbabane'],
        ['Region', 'Hhohho'],
        ['Postal Code', 'H100'],
        ['Country', 'Eswatini'],
      ],
      SS: [
        ['Current Address', 'Airport Road'],
        ['Residential Area', 'Hai Cinema'],
        ['City', 'Juba'],
        ['State', 'Central Equatoria'],
        ['State of residence', 'Central Equatoria'],
        ['Which state do you live in?', 'Central Equatoria'],
        ['Country', 'South Sudan'],
      ],
      SD: [
        ['Address', 'Al Mak Nimir Street'],
        ['Neighbourhood', 'Al Riyadh'],
        ['City', 'Khartoum'],
        ['State', 'Khartoum'],
        ['Postal code', '11111'],
        ['Country', 'Sudan'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Village', 'Ward', 'Constituency', 'Plot No', 'Council', 'Location', 'Zone'],
      ...['Postal Address', 'P.O. Box', 'P. O. Box', 'Permanent Address', 'Contact Address'],
      ...['Previous address', 'Province', 'Town / District', 'Nearest town', 'Preferred district'],
      ...['In which state would you like to work?', 'County'],
    ];
    const own: Record<Code, string[]> = {
      LS: ['Region', 'State', 'Community Council', 'Private Bag'],
      SZ: ['District', 'State', 'Private Bag'],
      SS: ['Payam', 'Boma', 'County', 'Region', 'District', 'State/County', 'County/Payam'],
      SD: ['Locality', 'Administrative Unit', 'Block', 'Block No', 'Square', 'Region', 'District'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds a district, a region or a state in a list, and only a whole name', () => {
    expect(pick('District', ['Berea', 'Maseru District'], profileOf('LS'))).toBe('Maseru District');
    expect(pick('District', ['Maseru Urban', 'Leribe'], profileOf('LS'))).toBe('ask');
    for (const [saved, listed] of [
      ['Butha-Buthe', 'Botha-Bothe'],
      ["Mohale's Hoek", 'Mohales Hoek'],
      ['Qacha’s Nek', "QACHA'S NEK"],
    ])
      expect(pick('District', ['Berea', listed!], living('LS', saved!)), saved).toBe(listed);
    expect(pick('Region', ['Hhohho Region', 'Manzini'], profileOf('SZ'))).toBe('Hhohho Region');
    expect(pick('State', ['Eastern Equatoria', 'Central Equatoria State'], profileOf('SS'))).toBe(
      'Central Equatoria State',
    );
    expect(
      pick(
        'State',
        ['Northern Bahr el-Ghazal', 'Western Bahr el-Ghazal'],
        living('SS', 'Western Bahr el Ghazal'),
      ),
    ).toBe('Western Bahr el-Ghazal');
    expect(
      pick('State', ['White Nile', 'Blue Nile', 'River Nile'], living('SD', 'Blue Nile')),
    ).toBe('Blue Nile');
    expect(pick('State', ['Al Jazirah', 'Sennar'], living('SD', 'Gezira'))).toBe('Al Jazirah');
    expect(pick('State', ['Northern State', 'North Darfur'], living('SD', 'Northern'))).toBe(
      'Northern State',
    );
    expect(pick('State', ['North Darfur', 'South Darfur'], living('SD', 'Darfur'))).toBe('ask');
    expect(regionOption('GB', 'Kent', ['Kent'])).toBeUndefined();
  });

  it('asks a "State" beside a payam or boma, unless it says where the person lives', () => {
    const filled = (labels: string[]) => {
      const result = planPage({
        page: {
          url: 'https://jobs.example.com/apply',
          title: 'Application',
          outline: [],
          fields: labels.map((label, index) => ({
            ref: `e${index}`,
            label,
            type: 'text',
            kind: 'value',
            filled: false,
            required: false,
          })) as never,
          buttons: [],
        },
        setup: {
          company: 'Acme',
          language: 'en',
          jobCountry: 'SS',
          files: {} as never,
          items: [...(profileOf('SS').items as PersonalItem[])],
          answers: [],
          resume: null,
          limits: DEFAULT_AGENT_LIMITS,
        },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
      return (
        result.next === 'act' &&
        result.plan.some(({ action }) => (action as { ref: string }).ref === 'e0')
      );
    };
    expect(filled(['State'])).toBe(true);
    for (const part of ['Payam', 'Boma']) expect(filled(['State', part]), part).toBe(false);
    expect(filled(['State of residence', 'Payam'])).toBe(true);
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('LS');
    expect(fill('Surname', on)).toBe('Mokoena');
    expect(fill('Full Names', on)).toBe('Lineo Mary Mokoena');
    // The revenue service's form: "Surname", then "Full Names".
    const beside = { ...on, page: { lastName: true } as never };
    expect(fill('Full Names', beside)).toBe('Lineo Mary');
    expect(fill('Full Name', beside)).toBe('ask');
    for (const code of SUDANS)
      for (const label of [
        ...['Third Name', 'Fourth name', 'Name in four parts', 'Second name'],
        ...['Name of Referee', 'Name of supervisor'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    expect(fill('Full Name', profileOf('SS'))).toBe('Achol Mary Deng');
  });

  it('fills the first phone, but no second, work or WhatsApp number', () => {
    const phone = {
      LS: '+266 5812 3456',
      SZ: '+268 7612 3456',
      SS: '+211 921 234 567',
      SD: '+249 91 234 5678',
    };
    for (const code of CODES) {
      for (const label of ['Mobile No.', 'Telephone', 'Phone Number', 'Cell phone'])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone[code]);
      for (const label of [
        ...['Alternative Number', 'Alt Cell', 'Office telephone', 'Mobile number (WhatsApp)'],
        ...['Referee telephone', 'Work phone'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
    for (const code of SOUTHERN) expect(fill('Cell', profileOf(code))).toBe(phone[code]);
  });

  it('fills the pay wanted only by the month, in the country’s money and as a plain figure', () => {
    const amount = { LS: '12000', SZ: '12000', SS: '900000', SD: '600000' };
    const money: Record<Code, string[]> = {
      LS: ['LSL', 'Maloti', 'M'],
      SZ: ['SZL', 'Emalangeni', 'E'],
      SS: ['SSP', 'South Sudanese Pounds', 'South Sudanese pound - SSP'],
      SD: ['SDG', 'Sudanese pounds', 'Sudanese Pounds, SDG'],
    };
    for (const code of CODES) {
      for (const label of [
        'Expected monthly salary',
        'Salary expectations per month',
        ...money[code].map((name) => `Expected monthly salary (${name})`),
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(amount[code]);
      for (const label of [
        ...['Expected Salary', 'Expected annual salary', 'Expected gross monthly salary'],
        ...['Expected net salary per month', 'Current Salary', 'Expected monthly CTC'],
        ...["Expected monthly salary ('000)", 'Expected monthly salary (USD)', 'Daily rate'],
        ...['Expected monthly salary (R)', 'Expected monthly salary (in millions)'],
        ...['Expected monthly salary (£)', 'Expected monthly salary (EUR)'],
        ...['Expected monthly basic pay', 'Current monthly salary', 'Expected weekly pay'],
        ...CODES.filter((other) => other !== code).map(
          (other) => `Expected monthly salary (${money[other][1]})`,
        ),
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
      expect(fill(`Expected salary (${money[code][0]})`, profileOf(code)), code).toBe('ask');
    }
    // "Pounds" are the United Kingdom's, Egypt's or either Sudan's.
    for (const code of SUDANS)
      for (const saved of ['GBP', 'EGP', 'SSP', 'SDG'])
        expect(
          fill('Expected monthly salary in pounds', { ...profileOf(code), items: [pay(5, saved)] }),
          `${code} ${saved}`,
        ).toBe('ask');
  });
});

describe('Sudanese forms in Arabic', () => {
  it('fill the whole labels Alex knows, the state by its Arabic name', () => {
    const on = arabic([permit('SD')]);
    for (const [label, value] of [
      ['الاسم الكامل', 'Amna Osman'],
      ['الاسم الأول', 'Amna'],
      ['اسم العائلة', 'Osman'],
      ['Name / الاسم', 'Amna Osman'],
      ['Surname / اللقب', 'Osman'],
      ['رقم الهاتف', '+249 91 234 5678'],
      ['العنوان', 'Al Mak Nimir Street'],
      ['الحي', 'Al Riyadh'],
      ['المدينة', 'Khartoum'],
      ['City / المدينة', 'Khartoum'],
      ['الولاية', 'الخرطوم'],
      ['ولاية الإقامة', 'الخرطوم'],
      ['State / الولاية', 'Khartoum'],
      ['الرمز البريدي', '11111'],
    ])
      expect(fill(label!, on), label).toBe(value);
    expect(pick('الولاية', ['ولاية الخرطوم', 'ولاية كسلا'], on)).toBe('ولاية الخرطوم');
    expect(pick('الولاية', ['Khartoum', 'Kassala'], on)).toBe('Khartoum');
    expect(pick('State', ['الخرطوم', 'كسلا'], profileOf('SD'))).toBe('الخرطوم');
    expect(regionIn('SD', 'Al Jazirah', 'ar')).toBe('الجزيرة');
    expect(regionIn('SD', 'النيل الأبيض', 'en')).toBe('White Nile');
    expect(regionIn('SD', 'Somewhere', 'ar')).toBe('Somewhere');
    expect(pick('الولاية', ['النيل الازرق', 'النيل الابيض'], living('SD', 'Blue Nile', 'ar'))).toBe(
      'النيل الازرق',
    );
  });

  it('ask the locality, the unit, an address by post and anything else, never placed by a model', () => {
    for (const label of [
      ...['المحلية', 'الوحدة الإدارية', 'المربع', 'القرية', 'العنوان البريدي', 'صندوق البريد'],
      ...['هاتف العمل', 'رقم هاتف آخر', 'الولاية المفضلة للعمل', 'اسم المدير', 'اسم المرجع'],
      ...['Locality / المحلية', 'State / المدينة', 'Address / المدينة'],
    ]) {
      expect(fill(label, arabic()), label).toBe('ask');
      expect(mayPlace(label, 'ar', 'SD'), label).toBe(false);
    }
  });

  it('fill the pay wanted only by the month and in Sudanese pounds', () => {
    for (const label of [
      ...['الراتب الشهري المتوقع', 'الراتب الشهري المتوقع بالجنيه السوداني'],
      ...['الراتب المتوقع شهريا', 'Expected monthly salary / الراتب الشهري المتوقع'],
      'Expected salary / الراتب الشهري المتوقع',
      'الراتب الشهري المتوقع (SDG)',
    ])
      expect(fill(label, arabic()), label).toBe('600000');
    for (const label of [
      ...['الراتب المتوقع', 'الراتب الحالي', 'الراتب الشهري الحالي', 'الراتب السنوي المتوقع'],
      ...['الراتب الشهري المتوقع بالدولار', 'الراتب الشهري المتوقع بالجنيه المصري'],
      ...['الراتب الشهري المتوقع (USD)', 'الراتب الأساسي الشهري المتوقع'],
      ...['Expected annual salary / الراتب الشهري المتوقع', 'Current salary / الراتب المتوقع'],
    ])
      expect(fill(label, arabic()), label).toBe('ask');
    const dollars: Profile = { ...arabic(), items: [pay(900, 'USD')] };
    for (const label of [
      ...['الراتب الشهري المتوقع بالجنيه السوداني', 'الراتب الشهري المتوقع'],
      'الراتب الشهري المتوقع (SDG)',
    ])
      expect(fill(label, dollars), label).toBe('ask');
  });

  it('answer about leave to work only for Sudan', () => {
    const plain = 'هل يحق لك العمل في السودان؟';
    const field = (label: string): FormField => ({ label, type: 'radio', options: ['نعم', 'لا'] });
    expect(fill(field(plain), arabic([permit('SD')]))).toBe('نعم');
    for (const saved of ['SS', 'EG', 'GB'])
      expect(fill(field(plain), arabic([permit(saved)])), saved).toBe('ask');
    for (const label of ['هل يحق لك العمل في جنوب السودان؟', 'هل يحق لك العمل في مصر؟'])
      expect(fill(field(label), arabic([permit('SD')])), label).toBe('ask');
  });
});

describe('leave to work', () => {
  const NAMES = { LS: 'Lesotho', SZ: 'Eswatini', SS: 'South Sudan', SD: 'Sudan' };
  it('answers only from a permit for that very country', () => {
    for (const code of CODES)
      for (const label of [
        `Are you legally authorized to work in ${NAMES[code]}?`,
        `Do you have the right to work in ${NAMES[code]}?`,
        'Are you authorized to work in the country where this job is located?',
      ])
        for (const saved of [...CODES, 'ZA', 'KE', 'GB', 'US'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
    expect(
      fill(
        yesNo('Do you have the right to work in Swaziland?'),
        profileOf('SZ', 'SZ', [permit('SZ')]),
      ),
    ).toBe('Yes');
  });

  it('never answers about a zone, several countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in the EAC?', 'Are you eligible to work in SADC?'],
        ...['Are you eligible to work in COMESA?', 'Are you eligible to work in the SACU region?'],
        ...['Are you authorized to work in IGAD countries?', 'Do you have a work permit?'],
        ...['Are you eligible to work in the Arab League?', 'Are you eligible to work in Africa?'],
        'Are you eligible to work in Sudan or South Sudan?',
        'Are you eligible to work in Lesotho and South Africa?',
        'Do you have the right to work without sponsorship?',
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(yesNo(label), profileOf(code, code, [permit(code)])),
        );
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is Lesotho', () => {
    all('LS', [
      ...['Lesotho', 'Maseru', 'Maseru, Lesotho', 'Maseru, LS', 'Maseru (Hybrid)', 'Leribe'],
      ...['Roma, Lesotho', 'Roma, LS', 'Berea, Lesotho', "Mohale's Hoek", 'Remote - Lesotho'],
      ...['Thaba-Tseka', 'Kingdom of Lesotho', 'Maseru District'],
    ]);
  });

  it('is Eswatini', () => {
    all('SZ', [
      ...['Eswatini', 'Swaziland', 'Mbabane', 'Manzini', 'Matsapha', 'Mbabane, SZ', 'Siteki'],
      ...['Big Bend, Eswatini', 'Piggs Peak', 'Mbabane, Swaziland', 'Ezulwini, Hhohho'],
    ]);
  });

  it('is South Sudan', () => {
    all('SS', [
      ...['South Sudan', 'Juba', 'Juba, South Sudan', 'Juba, SS', 'Malakal', 'Bentiu', 'Rumbek'],
      ...['Bor, South Sudan', 'Wau, South Sudan', 'Bor, SS', 'Aweil', 'Malakal, Upper Nile'],
      ...['Remote, South Sudan', 'Central Equatoria', 'Republic of South Sudan'],
      'Aweil, Northern Bahr el Ghazal',
    ]);
  });

  it('is Sudan', () => {
    all('SD', [
      ...['Sudan', 'Khartoum', 'Khartoum, Sudan', 'Khartoum, SD', 'Port Sudan', 'Omdurman'],
      ...['Port Sudan, Red Sea', 'Kassala', 'El Fasher, North Darfur', 'Darfur', 'Nyala'],
      ...['Gezira, Sudan', 'الخرطوم', 'السودان', 'بورتسودان', 'أم درمان', 'Khartoum State'],
      ...['Khartoum / Port Sudan', 'Red Sea State, Sudan'],
    ]);
  });

  it('is what it was for a state or another country beside the name', () => {
    all('US', ['Sioux Falls, SD', 'Aberdeen, SD', 'Sudan, TX', 'Berea, KY', 'Big Bend, TX']);
    expect(at('Sudan Road, London')).toBe('GB');
    expect(at('Bor, Serbia')).toBe('RS');
    expect(at('Hurghada, Red Sea')).toBe('EG');
    expect(at('Durban, Berea')).toBe('ZA');
    expect(at('Roma')).toBe('IT');
    expect(at('Lower Juba, Somalia')).toBe('SO');
    expect(at('Wau, Papua New Guinea')).toBe('PG');
    // Swiss and Italian codes, read as these countries until now.
    expect(at('Zurich, SZ')).toBe('CH');
    expect(at('Sassari, SS')).toBe('IT');
  });

  it('is none for several countries, a bare code or a name others share', () => {
    all(null, [
      ...['Juba or Khartoum', 'Juba, Khartoum', 'Sudan, South Sudan', 'Sudan/South Sudan'],
      ...['Lesotho, Eswatini', 'Maseru, Bloemfontein', 'Nairobi or Juba', 'Juba / Nairobi'],
      ...['Cairo or Khartoum', 'Khartoum, Addis Ababa', 'Mbabane, Maputo', 'London, Juba'],
      ...['Lesotho, Botswana, South Africa', 'Chad and Sudan', 'Ethiopia, Sudan', 'Egypt/Sudan'],
      ...['San Diego (SD)', 'Remote - SD', 'SD', 'SS', 'LS', 'SZ', 'Leeds, LS'],
      ...['Berea', 'Bor', 'Wau', 'Unity', 'Lakes', 'Northern', 'Red Sea', 'Blue Nile', 'Abyei'],
      ...['Upper Nile', 'Big Bend', 'Singa'],
    ]);
    // Somalia's region, not a part of Juba.
    all('SO', ['Kismayo, Lower Juba']);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('LS', ['Berea'], { url: 'https://jobs.example.co.ls/1' });
    all('SS', ['Bor', 'Wau', 'Unity', 'Abyei'], { url: 'https://jobs.example.gov.ss/1' });
    all('SD', ['Gezira', 'Red Sea', 'Singa'], { url: 'https://jobs.example.sd/1' });
    all('EG', ['Red Sea'], { url: 'https://jobs.example.com.eg/1' });
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
    expect(at('Remote', { formLanguage: 'ar-SD', home: 'US' })).toBe('SD');
    // Arabic alone tells no country.
    expect(at('Remote', { formLanguage: 'ar', home: 'SD' })).toBe('SD');
    expect(at('Remote', { formLanguage: 'ar', home: null })).toBe(null);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Maseru, ', 'Juba or ', 'and ', 'port ', '(Sudan) ', 'south sudan '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(5000));
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...['Are you a Sudanese citizen or ', 'home chiefdom ', 'expected sudanese pounds '],
        ...['الراتب الشهري المتوقع ', 'state of ', 'payam ', '( m '],
      ]) {
        const long = text.repeat(Math.ceil(30_000 / text.length));
        for (const code of CODES) {
          const start = performance.now();
          fill(long, profileOf(code));
          // Arabic letters take over a second on any country's form, as before these four.
          expect(performance.now() - start, `${code} ${text}`).toBeLessThan(
            /\p{Script=Arabic}/u.test(text) ? 8000 : 4000,
          );
        }
      }
      // The limits above are the check; all of them together only need time on a busy computer.
    },
    within(60_000),
  );
});

describe('the send buttons', () => {
  it('are never clicked, in English or Arabic', () => {
    for (const name of [
      ...['Submit application', 'Send application', 'Apply now', 'Submit', 'Romela', 'Kenya kopo'],
      ...['Thumela', 'Faka sicelo', 'إرسال', 'إرسال الطلب', 'تقديم الطلب', 'قدم الآن'],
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

  it('Lesotho’s', async () => {
    const { filled, yourself } = await planned('LS');
    expect(filled).toEqual({
      surname: 'Mokoena',
      fullNames: 'Lineo Mary',
      address: '14 Kingsway',
      town: 'Maseru',
      district: 'Maseru District',
      cell: '+266 5812 3456',
      email,
      expected: '12000',
    });
    expect(yourself).toEqual([
      'Title',
      'Date of Birth',
      'Nationality',
      'Passport No',
      'National Identity Number',
      'Name of Chief',
      'Are you living with any disabilities?',
      'Have you ever been convicted of any crime?',
      'Emergency Contact Details',
    ]);
  });

  it('Eswatini’s', async () => {
    const { filled, yourself } = await planned('SZ');
    expect(filled).toEqual({
      surname: 'Dlamini',
      firstName: 'Nomcebo',
      address: '14 Gwamile Street',
      town: 'Mbabane',
      region: 'Hhohho',
      postcode: 'H100',
      cell: '+268 7612 3456',
      email,
      expected: '12000',
    });
    expect(yourself).toEqual([
      'Personal Identity Number (PIN)',
      'Graded Tax Number',
      'Date of Birth',
      'Sex',
      'Marital Status',
      'Inkhundla',
      'Chiefdom',
      'Next of Kin',
    ]);
  });

  it('South Sudan’s', async () => {
    const { filled, yourself } = await planned('SS');
    expect(filled).toEqual({
      fullName: 'Achol Mary Deng',
      address: 'Airport Road',
      area: 'Hai Cinema',
      town: 'Juba',
      state: 'Central Equatoria State',
      phone: '+211 921 234 567',
      email,
      authorized: 'Yes',
      expected: '900000',
    });
    expect(yourself).toEqual([
      'Sex',
      'Date of Birth',
      'Nationality ID Number',
      'Tribe',
      'State of Origin',
    ]);
  });

  it('Sudan’s in English', async () => {
    const { filled, yourself } = await planned('SD');
    expect(filled).toEqual({
      firstName: 'Amna',
      lastName: 'Osman',
      email,
      mobile: '+249 91 234 5678',
      address: 'Al Mak Nimir Street',
      neighborhood: 'Al Riyadh',
      city: 'Khartoum',
      state: 'Khartoum State',
      expected: '600000',
    });
    expect(yourself).toEqual([
      "Grandfather's Name",
      'Date of birth',
      'Nationality',
      'National Number',
      'National Service',
      'Tribe',
    ]);
  });

  it('Sudan’s in Arabic', async () => {
    const { filled, yourself } = await planned('SD', 'sdar', 'ar');
    expect(filled).toEqual({
      fullName: 'Amna Osman',
      email,
      phone: '+249 91 234 5678',
      address: 'Al Mak Nimir Street',
      area: 'Al Riyadh',
      city: 'Khartoum',
      state: 'الخرطوم',
      pay: '600000',
    });
    expect(yourself).toEqual([
      'الرقم الوطني',
      'تاريخ الميلاد',
      'الجنسية / Nationality',
      'الحالة الاجتماعية',
      'الخدمة الوطنية',
      'القبيلة',
    ]);
  });
});
