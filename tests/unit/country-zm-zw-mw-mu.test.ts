import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout, regionOption } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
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

const CODES = ['ZM', 'ZW', 'MW', 'MU'] as const;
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
  ZM: [
    item('person', { firstName: 'Mwansa', middleName: 'Grace', lastName: 'Phiri', country: 'ZM' }),
    item('address', {
      street: '21 Independence Avenue',
      area: 'Northmead',
      city: 'Lusaka',
      region: 'Lusaka',
      country: 'ZM',
    }),
    item('phone', { number: '+260 977 123456', primary: true }),
    item('availability', { salaryAmount: 20000, salaryPeriod: 'month', salaryCurrency: 'ZMW' }),
  ],
  ZW: [
    item('person', { firstName: 'Rudo', middleName: '', lastName: 'Moyo', country: 'ZW' }),
    item('address', {
      street: '34 Lucie Lane',
      area: 'Avondale',
      city: 'Harare',
      region: 'Harare',
      country: 'ZW',
    }),
    item('phone', { number: '+263 77 212 3456', primary: true }),
    item('availability', { salaryAmount: 1500, salaryPeriod: 'month', salaryCurrency: 'USD' }),
  ],
  MW: [
    item('person', { firstName: 'Chikondi', middleName: '', lastName: 'Banda', country: 'MW' }),
    item('address', {
      street: '12 Kamuzu Highway',
      area: 'Chichiri',
      city: 'Blantyre',
      region: 'Blantyre',
      postalCode: '309070',
      country: 'MW',
    }),
    item('phone', { number: '+265 991 23 45 67', primary: true }),
    item('availability', { salaryAmount: 1500000, salaryPeriod: 'month', salaryCurrency: 'MWK' }),
  ],
  MU: [
    item('person', { firstName: 'Priya', middleName: '', lastName: 'Ramgoolam', country: 'MU' }),
    item('address', {
      street: '10 Royal Road',
      area: 'Floréal',
      city: 'Curepipe',
      postalCode: '74101',
      country: 'MU',
    }),
    item('phone', { number: '+230 5 712 3456', primary: true }),
    item('availability', { salaryAmount: 50000, salaryPeriod: 'month', salaryCurrency: 'MUR' }),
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
});

describe('other countries’ forms', () => {
  const COUNTRIES = [
    ...(['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'NZ', 'RW', 'FR', 'SC', 'KE', 'UG', 'TZ'] as const),
    ...(['NG', 'GH', 'PH', 'ZA', 'NA', 'BW', null] as const),
  ];
  const ORDINARY = [
    ...[
      'NRC',
      'TPIN',
      'NAPSA',
      'NHIMA',
      'NSSA',
      'ZIMRA',
      'NIC',
      'TAN',
      'BRN',
      'MRA',
      'Chief',
      'TA',
    ],
    ...['NRC number', 'NAPSA number', 'NSSA number', 'BP number', 'TAN number', 'Juice'],
    ...['Occupation permit', 'Residence permit'],
  ];
  const QUESTIONS = [
    ...['Are you Zambian?', 'Zimbabwean citizen', 'Malawian', 'Village', 'Village/District'],
    ...['Traditional Authority', 'Name of chief', 'Village headman', 'Creed', 'Colour'],
    ...['Financial commitments', 'Nature of offence', 'Have you ever been prosecuted?'],
    ...['Are you a permanent resident of Malawi?', 'Certificate of character'],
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

  it('keep an answer to an ordinary word or a personal question, never one to a number', () => {
    for (const label of [
      ...['NRC', 'TPIN', 'NAPSA', 'TAN', 'Village', 'Village/District', 'TA'],
      ...['Are you Zambian?', 'Zimbabwean citizen', 'Creed'],
      ...['Financial commitments', 'Nature of offence', 'Occupation permit'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['NRC number', 'NRC No.', 'National Registration Card Number', 'TPIN number', 'TPIN No'],
      ...['NAPSA number', 'NHIMA No', 'NSSA number', 'BP number', 'EC number', 'NIC number'],
      ...['National Identity Card No.', 'TAN number', 'Tax account number', 'NCID number'],
      ...['National ID Number', 'MSCE examination number', 'ZIMSEC candidate number'],
      ...['Passport/Certificate No.', 'Certificate of naturalisation number'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['Are you a Zambian citizen?', 'Are you Malawian?', 'What is the name of your chief?'],
      ...['What is your totem?', 'Which caste do you belong to?', 'What is your creed?'],
      ...['Have you ever been prosecuted?', 'Do you have any financial commitments?'],
      'How long is your period of residence in Zimbabwe?',
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your work with chiefs and headmen in rural villages',
      'Describe your experience with NRC',
      'Describe your experience of tax filings with TPIN registration',
      'Describe an investigation you led',
      'Describe your chief achievement',
      'Describe a project you ran with rural communities',
      'What does community mean to you?',
      'How do you advise clients on their financial commitments?',
    ])
      for (const country of ['US', 'GB', ...CODES])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('ZM', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(fill('Mailing Address', profileOf('ZM', country))).toBe('21 Independence Avenue');
      expect(fill('Permanent Address', profileOf('MU', country))).toBe('10 Royal Road');
    }
    // Pounds were filled where Mauritian rupees or Zimbabwe's money were asked by code.
    const pounds = item('availability', {
      salaryAmount: 52000,
      salaryPeriod: 'year',
      salaryCurrency: 'GBP',
    });
    const on: Profile = { ...profileOf('ZM', 'GB'), items: [pounds] };
    for (const label of ['Expected salary (MUR)', 'Expected salary (ZWG)', 'Expected salary (ZMW)'])
      expect(fill(label, on), label).toBe('ask');
    expect(fill('Expected salary (£)', on)).toBe('52000');
    // A US permit answered for a city it isn't for.
    expect(
      fill(yesNo('Are you authorized to work in Lusaka?'), profileOf('ZM', 'US', [permit('US')])),
    ).toBe('ask');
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
        ...['ID No', 'ID Number', 'I.D. No', 'ID/Passport No', 'National ID', 'National ID Number'],
        ...[
          'National ID No',
          'Passport number',
          'Passport No.',
          'Passport',
          'Driving licence number',
        ],
        ...["Driver's Licence No", 'Bank Account Number', 'Name of bank', 'Mobile money number'],
        ...['National Identity Card No.', 'Work permit number', 'Copy of ID', 'Payroll number'],
        ...['Pension number', 'Tax Identification Number', 'Social security number'],
      ],
      'id',
    );
    everyone(
      [
        ...['NRC', 'NRC Number', 'NRC No.', 'National Registration Card', 'NRC/Passport No'],
        ...['National Registration Card Number', 'TPIN', 'TPIN Number', 'NAPSA No.', 'NAPSA'],
        ...['NAPSA membership number', 'NHIMA Number', 'Grade 12 examination number'],
      ],
      'id',
      ['ZM'],
    );
    everyone(
      [
        ...['NSSA', 'NSSA No', 'NSSA Number', 'BP Number', 'EC Number', 'ZIMSEC candidate number'],
        ...['National Registration Number', 'EcoCash', 'Metal ID', 'ID/Passport number'],
      ],
      'id',
      ['ZW'],
    );
    everyone(['TPIN', 'TPIN No', 'MSCE examination number', 'Malawi ID', 'NRB number'], 'id', [
      'MW',
    ]);
    everyone(
      [
        ...['NIC', 'NIC Number', 'NIC No', 'National Identity Card', 'TAN', 'Tax Account Number'],
        ...['NCID', 'BRN', 'NPF number', 'Passport/Certificate No.', 'Occupation permit'],
      ],
      'id',
      ['MU'],
    );
  });

  it('where the family is from, however the form puts it', () => {
    everyone(
      [
        ...['Tribe', 'Tribe/Clan', 'What is your tribe?', 'Which tribe do you belong to?', 'Clan'],
        ...['Ethnicity', 'Ethnic group', 'Home language', 'Mother tongue', 'First language'],
        ...['Place of origin', 'Place of birth', 'Home District', 'Home Village', 'Home Province'],
        ...['District of Origin', 'Village of origin', 'Province of origin', 'Ancestral home'],
        ...['Which district do you come from?', 'Where are you from?', 'Race', 'Are you Black?'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Chief', 'Name of Chief', 'Chief/Headman', 'Headman', 'Village Headman', 'T/A', 'TA'],
        ...['Traditional Authority', 'T/A and District', 'Totem', 'What is your totem?'],
        ...['Village and T/A', 'Paramount chief of your tribe', 'Chiefdom'],
      ],
      'sensitive',
      ['ZM', 'ZW', 'MW'],
    );
    everyone(
      ['Village', 'Village, T/A, District', 'Village/District', 'Name of village'],
      'sensitive',
      ['MW'],
    );
    everyone(
      ['Caste', 'Creed', 'What is your caste?', 'Which community do you belong to?', 'Colour'],
      'sensitive',
      ['MU'],
    );
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Title', 'Date of Birth', 'Age', 'Sex', 'Gender', 'Marital Status', 'Maiden Name'],
        ...['Previous Surname', 'Nationality', 'Citizenship', 'Citizenship status', 'Religion'],
        ...['Are you a citizen by birth?', 'Dual citizenship', 'Are you a refugee?'],
        ...['Do you have a disability?', 'Nature of disability', 'Are you a person with albinism?'],
        ...['HIV status', 'Are you living with HIV?', 'Chronic illness', 'Pregnant'],
        ...["Father's Name", "Mother's Name", 'Name of spouse', 'Names of children', 'Spouse'],
        ...['Number of dependants', 'Next of Kin', 'Next of Kin Phone No.', 'Emergency contact'],
        ...[
          'Passport photo',
          'Trade union membership',
          'Political party',
          'Family responsibilities',
        ],
      ],
      'sensitive',
    );
    const nationals = { ZM: 'Zambian', ZW: 'Zimbabwean', MW: 'Malawian', MU: 'Mauritian' };
    const names = { ZM: 'Zambia', ZW: 'Zimbabwe', MW: 'Malawi', MU: 'Mauritius' };
    for (const code of CODES)
      everyone(
        [
          nationals[code],
          `Are you ${nationals[code]}?`,
          `Are you a ${nationals[code]} citizen?`,
          `Are you a ${nationals[code]} national?`,
          `I am a ${nationals[code]} citizen`,
          `Are you a citizen of ${names[code]}?`,
          `Date of entry into ${names[code]}`,
        ],
        'sensitive',
        [code],
      );
  });

  it('convictions, dismissals, investigations and debts', () => {
    everyone(
      [
        ...[
          'Have you ever been convicted of any criminal offence?',
          'Police clearance certificate',
        ],
        ...['Have you ever been dismissed from employment?', 'Have you ever been arrested?'],
        ...['Do you have any pending court cases?', 'Are you under investigation?'],
        ...['Have you ever been declared bankrupt?', 'Credit history'],
      ],
      'sensitive',
    );
    everyone(
      [
        'Have you been the subject of an investigation/enquiry for any offence during the last 10 years?',
        'Have you ever been prosecuted before a court of law for any offence and subsequently found guilty?',
        "Do you have any financial commitment on your own or any third party's behalf?",
        ...['Under investigation by Police/ICAC', 'Certificate of Character', 'MCIB'],
      ],
      'sensitive',
      ['MU'],
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have a valid driving licence?', 'Job title', 'Languages spoken'],
        ...['Zambian citizen or permanent resident?', 'Malawian citizen or valid work permit?'],
        ...['Describe your experience working with people living with HIV', 'Ward', 'Plot No'],
        ...['How many investigations have you led?', 'Your work with village headmen'],
        ...['Community projects you led', 'Chief accountant experience', 'Reporting line'],
        ...['Qualifications verified by ZAQA?', 'Teaching council registration'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
    for (const code of ['ZM', 'ZW', 'MU'] as const)
      expect(yourselfReason('Village', 'en', code), code).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the province in Zambia and Zimbabwe, the district in Malawi and no region in Mauritius', () => {
    expect(addressLayout('ZM').labels.region).toBe('province');
    expect(addressLayout('ZM').regions).toHaveLength(10);
    expect(addressLayout('ZW').labels.region).toBe('province');
    expect(addressLayout('ZW').regions).toHaveLength(10);
    expect(addressLayout('MW').labels.region).toBe('district');
    expect(addressLayout('MW').regions).toHaveLength(28);
    expect(addressLayout('MU').rows.flat()).not.toContain('region');
    expect(addressLayout('ZW').rows.flat()).not.toContain('postalCode');
    for (const code of CODES) {
      expect(addressLayout(code).rows.flat(), code).toEqual(
        expect.arrayContaining(['street', 'area', 'city']),
      );
      expect(addressLayout(code).required, code).not.toContain('postalCode');
      expect(addressLayout(code).required, code).not.toContain('region');
    }
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('ZM'))).toBe('21 Independence Avenue, Northmead, Lusaka');
    expect(addressLine(parts('ZW'))).toBe('34 Lucie Lane, Avondale, Harare');
    expect(addressLine(parts('MW'))).toBe('12 Kamuzu Highway, Chichiri, 309070 Blantyre');
    expect(addressLine(parts('MU'))).toBe('10 Royal Road, Floréal, Curepipe 74101');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      ZM: [
        ['Residential Address', '21 Independence Avenue'],
        ['Physical Address', '21 Independence Avenue'],
        ['Suburb', 'Northmead'],
        ['Town/City', 'Lusaka'],
        ['Province', 'Lusaka'],
        ['Province of Residence', 'Lusaka'],
        ['Country of residence', 'Zambia'],
      ],
      ZW: [
        ['Home Address', '34 Lucie Lane'],
        ['Suburb', 'Avondale'],
        ['City', 'Harare'],
        ['Province', 'Harare'],
        ['Country', 'Zimbabwe'],
      ],
      MW: [
        ['Residential Address', '12 Kamuzu Highway'],
        ['Town', 'Blantyre'],
        ['District', 'Blantyre'],
        ['District of Residence', 'Blantyre'],
        ['Which district do you live in?', 'Blantyre'],
        ['Postcode', '309070'],
        ['Country', 'Malawi'],
      ],
      MU: [
        ['Residential Address', '10 Royal Road'],
        ['Locality', 'Floréal'],
        ['Town', 'Curepipe'],
        ['Village/Town', 'Curepipe'],
        ['Town/Village', 'Curepipe'],
        ['Postal Code', '74101'],
        ['Country', 'Mauritius'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Ward', 'Constituency', 'Plot No', 'Plot/House No', 'Stand No', 'Estate', 'Zone'],
      ...['Postal Address', 'P.O. Box', 'P O Box', 'Private Bag', 'P/Bag', 'Contact Address'],
      ...['Address for Correspondence', 'Previous address', 'Permanent Address', 'State'],
      ...['County', 'Region', 'Nearest town', 'Preferred district', 'Province and District'],
      ...['Permanent Place of Residence (Province and District)', 'Town/District'],
      'In which district would you like to work?',
    ];
    const own: Record<Code, string[]> = {
      ZM: ['District', 'Village', 'Compound'],
      ZW: ['District', 'Village', 'Growth point'],
      MW: ['Province', 'Suburb/District'],
      MU: ['District', 'Village', 'Province', 'Postal Region', 'House/Appt No.'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    for (const code of CODES)
      for (const label of ['Ward', 'P.O. Box', 'Postal Address', 'Region', 'Preferred district'])
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
  });

  it('never fills a Malawian district from an address elsewhere', () => {
    for (const home of ['ZM', 'ZW'] as const)
      expect(fill('District', profileOf(home, 'MW')), home).toBe('ask');
  });

  it('finds a province or a district in a list, and only a whole name', () => {
    expect(pick('Province', ['Copperbelt Province', 'Lusaka Province'], profileOf('ZM'))).toBe(
      'Lusaka Province',
    );
    expect(pick('Province', ['Western', 'North-Western'], living('ZM', 'Western'))).toBe('Western');
    expect(pick('Province', ['North-Western'], living('ZM', 'Western'))).toBe('ask');
    expect(pick('Province', ['Northern', 'North Western'], living('ZM', 'North-Western'))).toBe(
      'North Western',
    );
    expect(
      pick(
        'Province',
        ['Mashonaland East', 'Mashonaland West Province'],
        living('ZW', 'Mashonaland West'),
      ),
    ).toBe('Mashonaland West Province');
    expect(pick('District', ['BLANTYRE DISTRICT', 'Zomba'], profileOf('MW'))).toBe(
      'BLANTYRE DISTRICT',
    );
    expect(pick('District', ['Blantyre City', 'Zomba'], profileOf('MW'))).toBe('ask');
    expect(pick('District', ['Nkhatabay', 'Rumphi'], living('MW', 'Nkhata Bay'))).toBe('Nkhatabay');
    expect(regionOption('MU', 'Moka', ['Moka'])).toBeUndefined();
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      expect(fill('Surname', on)).toMatch(/^(?:Phiri|Moyo|Banda|Ramgoolam)$/);
      expect(fill('First Name', on)).toMatch(/^(?:Mwansa|Rudo|Chikondi|Priya)/);
      for (const label of ['Full names', 'Full Name', 'Name'])
        expect(fill(label, on), `${code} ${label}`).toMatch(/ (?:Phiri|Moyo|Banda|Ramgoolam)$/);
      expect(fill('Names', on)).toBe('ask');
      for (const label of [
        'Name of referee',
        'Name of supervisor',
        'Contact Person',
        'Employer’s name',
      ])
        expect(['ask', 'yourself', 'Acme'], label).toContain(fill(label, on));
    }
  });

  it('fills the first phone, but no second, home, work or WhatsApp number', () => {
    const phone = {
      ZM: '+260 977 123456',
      ZW: '+263 77 212 3456',
      MW: '+265 991 23 45 67',
      MU: '+230 5 712 3456',
    };
    for (const code of CODES) {
      for (const label of ['Mobile No.', 'Telephone Number', 'Contact Number', 'Cell No.', 'Cell'])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone[code]);
      for (const label of [
        ...['Alternative Contact Number', 'Office telephone', 'Home Tel No', 'Phone No Home'],
        ...['Mobile number (WhatsApp)', 'Referee telephone', 'Landline', 'Phone No Office'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
  });

  it('fills the pay wanted only by the month, in the country’s money and as a plain figure', () => {
    const amount = { ZM: '20000', ZW: '1500', MW: '1500000', MU: '50000' };
    const money: Record<Code, string[]> = {
      ZM: ['ZMW', 'Kwacha', 'Zambian Kwacha', 'in ZMW'],
      ZW: ['USD', 'US$', 'US dollars'],
      MW: ['MWK', 'MK', 'Kwacha', 'Malawi Kwacha', 'Malawian Kwacha'],
      MU: ['MUR', 'Rs', 'Rs.', 'rupees', 'Mauritian rupees'],
    };
    const others: Record<Code, string[]> = {
      ZM: ['MWK', 'Malawi Kwacha', 'USD', '$', 'ZAR', 'MUR', 'K'],
      ZW: ['ZiG', 'ZWG', 'ZWL', 'ZWL$', 'Z$', 'RTGS', '$', 'ZAR', 'R', 'dollars', 'local currency'],
      MW: ['ZMW', 'Zambian Kwacha', 'USD', '$', 'ZAR', 'K'],
      MU: ['INR', 'Indian rupees', 'USD', '$', 'EUR', 'SCR', 'Seychelles rupees', '₹'],
    };
    for (const code of CODES) {
      for (const name of money[code]) {
        const label = `Expected monthly salary (${name})`;
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(amount[code]);
        expect(fill(`Expected salary (${name})`, profileOf(code)), `${code} ${name}`).toBe('ask');
      }
      for (const name of others[code])
        expect(fill(`Expected monthly salary (${name})`, profileOf(code)), `${code} ${name}`).toBe(
          'ask',
        );
      expect(fill('Expected monthly salary', profileOf(code)), code).toBe(
        code === 'ZW' ? 'ask' : amount[code],
      );
      for (const label of [
        ...['Expected Salary', 'Salary Expected : Rs', 'Expected annual salary', 'Current Salary'],
        ...['Expected gross monthly salary (USD)', 'Expected net salary per month', 'Daily rate'],
        ...['Expected monthly CTC', 'Expected monthly basic pay', 'Expected monthly package'],
        ...[
          "Expected monthly salary ('000)",
          'Present monthly salary',
          'Last monthly salary drawn',
        ],
        ...['Expected weekly pay', 'Expected monthly cost to company'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
    // Pay saved in ZiG fills only where the form says ZiG.
    const zig: Profile = {
      ...profileOf('ZW'),
      items: [
        item('availability', { salaryAmount: 30000, salaryPeriod: 'month', salaryCurrency: 'ZWG' }),
      ],
    };
    expect(fill('Expected monthly salary (ZiG)', zig)).toBe('30000');
    for (const label of ['Expected monthly salary', 'Expected monthly salary (USD)'])
      expect(fill(label, zig), label).toBe('ask');
  });
});

describe('leave to work', () => {
  const NAMES = { ZM: 'Zambia', ZW: 'Zimbabwe', MW: 'Malawi', MU: 'Mauritius' };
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
  });

  it('never answers about a zone, several countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in SADC?', 'Are you eligible to work in COMESA?'],
        ...['Are you authorized to work in Southern Africa?', 'Do you have a work permit?'],
        ...['Are you eligible to work in the SADC region?', 'Can you work in the Indian Ocean?'],
        ...['Are you eligible to work in Zambia or Zimbabwe?', 'Do you hold an occupation permit?'],
        'Are you entitled to work in Malawi, Zambia and Zimbabwe?',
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

  it('is Zambia', () => {
    all('ZM', [
      ...['Zambia', 'Lusaka', 'Lusaka, Zambia', 'Lusaka, ZM', 'Woodlands, Lusaka', 'Kitwe'],
      ...['Ndola, Copperbelt', 'Lusaka Province', 'Copperbelt Province', 'Livingstone, Zambia'],
      ...['Kasama, Northern, Zambia', 'Mansa, Zambia', 'Chipata, Eastern Province'],
      ...['Victoria Falls, Zambia', 'Remote - Zambia', 'Lusaka (Hybrid)', 'Kabwe, Central'],
    ]);
  });

  it('is Zimbabwe', () => {
    all('ZW', [
      ...['Zimbabwe', 'Harare', 'Harare, ZW', 'Avondale, Harare', 'Bulawayo', 'Harare / Bulawayo'],
      ...['Gweru, Midlands', 'Mashonaland East', 'Matabeleland North', 'Kadoma, Zimbabwe'],
      ...['Norton, Zimbabwe', 'Victoria Falls', 'Remote (Zimbabwe)', 'Midlands, Zimbabwe'],
    ]);
  });

  it('is Malawi', () => {
    all('MW', [
      ...['Malawi', 'Lilongwe', 'Lilongwe, MW', 'Area 47, Lilongwe', 'Blantyre, Malawi', 'Mzuzu'],
      ...['Chichiri, Blantyre, Malawi', 'Zomba', 'Mwanza, Malawi', 'Lilongwe District'],
      ...['Salima, Malawi', 'Mzuzu, Northern Region', 'Lilongwe or Blantyre'],
    ]);
  });

  it('is Mauritius', () => {
    all('MU', [
      ...['Mauritius', 'Port Louis', 'Port Louis, Mauritius', 'Curepipe', 'Quatre Bornes'],
      ...['Ebene, Mauritius', 'Ebène, Maurice', 'Ebene Cybercity', 'Vacoas-Phoenix'],
      ...['Phoenix, Mauritius', 'Rose Hill, Mauritius', 'Moka, Mauritius', 'Rodrigues, Mauritius'],
      ...['Port-Louis, Maurice', 'Grand Baie'],
    ]);
  });

  it('is what it was for a state or another country beside the name', () => {
    all('US', ['Lusaka, TX', 'Phoenix, AZ', 'Livingstone, NJ', 'Norton, VA']);
    all('GB', ['Blantyre, Scotland', 'Blantyre, South Lanarkshire', 'Blantyre, Glasgow']);
    all('GB', ['Harare Road, London', 'Midlands, UK', 'West Midlands']);
    expect(at('Port-Louis, Guadeloupe')).toBe('GP');
    expect(at('Port-Louis, France')).toBe('FR');
    expect(at('Port-Louis, Bretagne')).toBe('FR');
    expect(at('Kadoma, Osaka')).toBe('JP');
    expect(at('Mansa, Punjab, India')).toBe('IN');
    expect(at('Mwanza')).toBe('TZ');
    expect(at('Malawi Road, Nairobi')).toBe('KE');
  });

  it('is none for several countries, a part of the world or a name others share', () => {
    all(null, [
      ...['Lusaka or Harare', 'Lusaka, Harare', 'Zambia, Zimbabwe, Malawi', 'Zambia/Malawi'],
      ...['Harare, Lusaka and Lilongwe', 'Johannesburg or Harare', 'Harare, Johannesburg'],
      ...['Port Louis / Paris', 'Lilongwe, London', 'Nairobi, Lusaka', 'Dar es Salaam or Lusaka'],
      ...['Lusaka, Zambia and London, UK', 'New York, NY or Lusaka, Zambia', 'Gaborone, Lusaka'],
      ...['Southern Africa', 'SADC', 'Livingstone', 'Mansa', 'Kasama', 'Kadoma', 'Blantyre'],
      ...['Salima', 'Dowa', 'Ebene', 'Phoenix', 'Moka', 'Rose Hill', 'Rodrigues', 'Port-Louis'],
      ...['Port-Louis (56)', 'Midlands', 'Central', 'Eastern', 'Southern', 'Western', 'Northern'],
    ]);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('ZM', ['Livingstone', 'Mansa', 'Kasama'], { url: 'https://jobs.example.co.zm/1' });
    all('ZW', ['Kadoma', 'Midlands', 'Norton'], { url: 'https://jobs.example.co.zw/1' });
    all('MW', ['Blantyre', 'Dowa'], { url: 'https://jobs.example.co.mw/1' });
    all('MU', ['Ebene', 'Moka', 'Phoenix'], { url: 'https://jobs.example.mu/1' });
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Lusaka, ', 'Harare or ', 'port louis ', '(Malawi) ', 'port-louis ('])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(3000));
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    const start = performance.now();
    for (const text of [
      'Are you a Zambian citizen or ',
      'home village ',
      't/a ',
      'zambian kwacha ',
    ])
      for (const code of CODES) fill(text.repeat(Math.ceil(30_000 / text.length)), profileOf(code));
    expect(performance.now() - start).toBeLessThan(within(12_000));
  });
});

describe('the send buttons', () => {
  it('are never clicked, and those in local languages are unknown', () => {
    for (const name of [
      ...[
        'Submit application',
        'Send application',
        'Apply now',
        'Submit',
        'Apply',
        'Click to apply',
      ],
      // Bemba, Nyanja, Shona, Ndebele and Creole; not checked by a speaker.
      ...['Tumeni', 'Tumizani', 'Tumira', 'Thumela', 'Avoye', 'Pitilizani', 'Kontinye'],
    ])
      expect(clickKind({ name, role: 'button' } as never), name).not.toBe('go_on');
  });
});

describe('a district beside a village', () => {
  const filled = (code: Code, labels: string[]) => {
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
        jobCountry: code,
        files: {} as never,
        items: profileOf(code).items as never,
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

  it('is where the family is from, unless it says where the person lives', () => {
    expect(filled('MW', ['District'])).toBe(true);
    for (const part of ['Village', 'Home Village', 'T/A', 'Traditional Authority', 'Name of chief'])
      expect(filled('MW', ['District', part]), part).toBe(false);
    expect(filled('MW', ['District of residence', 'Village', 'T/A'])).toBe(true);
    expect(filled('ZM', ['Province', 'Village', 'Chief'])).toBe(false);
    expect(filled('ZM', ['Province', 'District'])).toBe(true);
    // Kenya's rule stays its own.
    expect(filled('MU', ['Town/Village', 'Village'])).toBe(true);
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
      if (result.next !== 'act') throw new Error(`Planned ${result.next}`);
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
  const email = expect.stringContaining('@') as string;

  // Pay is saved by the month here, and the forms ask it by the year: asked.
  it('Zambia’s', async () => {
    const { filled, yourself } = await planned('ZM');
    expect(filled).toEqual({
      surname: 'Phiri',
      firstName: 'Mwansa',
      email,
      mobile: '+260 977 123456',
      address: '21 Independence Avenue',
      town: 'Lusaka',
      province: 'Lusaka Province',
    });
    expect(yourself).toEqual([
      ...['Date of Birth', 'NRC Number', 'NAPSA No.', 'Nationality', 'Marital Status'],
      'Next of Kin Phone No.',
    ]);
  });

  it('Zimbabwe’s', async () => {
    const { filled, yourself } = await planned('ZW');
    expect(filled).toEqual({
      fullName: 'Rudo Moyo',
      email,
      phone: '+263 77 212 3456',
      address: '34 Lucie Lane',
      suburb: 'Avondale',
      city: 'Harare',
      province: 'Harare',
    });
    expect(yourself).toEqual(['Gender', 'Age', 'National ID No', 'Religion', 'Totem']);
  });

  it('Malawi’s', async () => {
    const { filled, yourself } = await planned('MW');
    expect(filled).toEqual({
      firstName: 'Chikondi',
      surname: 'Banda',
      email,
      mobile: '+265 991 23 45 67',
      address: '12 Kamuzu Highway',
      town: 'Blantyre',
      postcode: '309070',
      livesIn: 'Blantyre',
    });
    expect(yourself).toEqual([
      ...['Date of Birth', "Father's Name", 'Nationality', 'National ID Number', 'Home Village'],
      'T/A',
    ]);
  });

  it('Mauritius’', async () => {
    const { filled, yourself } = await planned('MU');
    expect(filled).toEqual({
      surname: 'Ramgoolam',
      firstName: 'Priya',
      email,
      mobile: '+230 5 712 3456',
      address: '10 Royal Road',
      town: 'Curepipe',
      postcode: '74101',
    });
    expect(yourself).toEqual([
      ...['Title', 'Maiden Name', 'Marital Status', 'Date of Birth', 'National Identity Card No.'],
      'Nationality',
      'Have you been the subject of an investigation/enquiry for any offence during the last 10 years?',
      "Do you have any financial commitment on your own or any third party's behalf?",
    ]);
  });

  it('never keep a number asked by its bare name, in a question or an upload', () => {
    for (const label of [
      ...['What is your NRC?', 'Upload your NRC', 'NRC front', 'Certified copy of NRC'],
      ...['What is your TPIN?', 'Please provide your TPIN', 'Do you have a TPIN?'],
      ...['Zimbabwean ID', 'Malawi ID', 'Upload NIC', 'Your TAN', 'Your NCID'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
    // The refugee council, the network card and the color stay ordinary.
    for (const label of [
      ...['Describe your NRC project', 'Do you have NRC licensing experience?'],
      ...['Have you installed a NIC?', 'What shades of tan do you stock?'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
  });
});
