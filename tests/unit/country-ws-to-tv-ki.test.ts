import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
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
import {
  SAMOAN_TO_KIRIBATI_CITIES,
  SAMOAN_TO_KIRIBATI_TOWNS,
} from '../../src/main/jobs/samoa-tonga-tuvalu-kiribati';
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['WS', 'TO', 'TV', 'KI'] as const;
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
const pay = (salaryAmount: number, salaryCurrency: string) =>
  item('availability', { salaryAmount, salaryPeriod: 'month', salaryCurrency });
const homes: Record<Code, PersonalItem[]> = {
  WS: [
    item('person', { firstName: 'Sina', middleName: 'Malia', lastName: 'Leota', country: 'WS' }),
    item('address', {
      street: 'Beach Road',
      area: 'Matautu',
      city: 'Apia',
      postalCode: 'WS1339',
      country: 'WS',
    }),
    item('phone', { number: '+685 72 12345', primary: true }),
    pay(2800, 'WST'),
  ],
  TO: [
    item('person', { firstName: 'Mele', middleName: '', lastName: 'Fifita', country: 'TO' }),
    item('address', {
      street: 'Taufaʻahau Road',
      area: 'Kolofoʻou',
      city: "Nuku'alofa",
      region: 'Tongatapu',
      country: 'TO',
    }),
    item('phone', { number: '+676 771 5123', primary: true }),
    pay(2400, 'TOP'),
  ],
  TV: [
    item('person', { firstName: 'Lita', middleName: '', lastName: 'Teo', country: 'TV' }),
    item('address', {
      street: 'Te Vao Road',
      city: 'Vaiaku',
      region: 'Funafuti',
      postalCode: 'TUV150',
      country: 'TV',
    }),
    item('phone', { number: '+688 90 1234', primary: true }),
    pay(1300, 'AUD'),
  ],
  KI: [
    item('person', { firstName: 'Tioti', middleName: '', lastName: 'Baraniko', country: 'KI' }),
    item('address', {
      street: 'Main Road',
      city: 'Bairiki',
      region: 'South Tarawa',
      postalCode: 'KI0101',
      country: 'KI',
    }),
    item('phone', { number: '+686 7201 2345', primary: true }),
    pay(1500, 'AUD'),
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
const living = (code: Code, region: string, jobCountry: string = code): Profile => ({
  ...profileOf(code, jobCountry),
  items: [item('address', { street: '1 A St', city: 'Town', region, country: code })],
});
const paid = (salaryCurrency: string, jobCountry: string | null, salaryPeriod = 'month') => ({
  ...profileOf('WS', jobCountry),
  items: [item('availability', { salaryAmount: 2000, salaryPeriod, salaryCurrency })],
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

  it('are named however a form or a posting writes them, never American Samoa', () => {
    for (const [code, names] of Object.entries({
      WS: ['Samoa', 'Western Samoa', 'Independent State of Samoa', 'SAMOA', 'Samoa (Western)'],
      AS: ['American Samoa', 'Samoa, American', 'Samoa (American)', 'AMERICAN SAMOA'],
      TO: ['Tonga', 'Kingdom of Tonga'],
      TV: ['Tuvalu'],
      KI: ['Kiribati', 'Republic of Kiribati'],
    }))
      for (const name of names) expect(countryCodeOf(name), name).toBe(code);
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'NZ', 'VU', 'FR', 'NG', 'MU', 'KE', null];
  const ORDINARY = [
    ...['NPF', 'KPF', 'TNPF', 'NRBF', 'RFB', 'Provident Fund', 'Retirement Fund', 'MyCash'],
    ...['Digital ID', 'Voter ID', 'Identity card', 'Mobile money', 'M-Tala', 'M-PAiSA'],
  ];
  const QUESTIONS = [
    ...['Home island', 'Home village', 'Village', 'Island', 'District', 'Abam', 'Estate', 'Chief'],
    ...['Matai title', 'Noble', 'Church', 'Denomination', 'Congregation', 'Pastor', 'Baptism'],
    ...['Are you Samoan?', 'Are you Tongan?', 'Are you a Pacific Islander?', 'Permanent resident'],
    ...['National', 'Citizen', 'Children', 'Police record', 'Discipline record', 'Health'],
    ...['Family commitments', 'Medical report', 'Community status', 'Commonwealth citizen'],
    ...['Do you smoke?', 'Father', 'Blood group', 'Spouse', 'Present nationality'],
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
      ...['NPF', 'KPF', 'Provident Fund', 'MyCash', 'Identity card'],
      ...['Home island', 'Church', 'Church name'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['NPF number', 'NPF No.', 'NPF #', 'KPF number', 'KPF No', 'KPF #', 'TNPF number'],
      ...['TNPF membership number', 'NRBF number', 'RFB No.', 'Provident Fund number'],
      ...['Retirement Fund number', 'SDIN', 'Digital ID number', 'National ID number'],
      ...['M-Tala number', 'M-PAiSA account', 'Mobile wallet number', 'TongaPass number'],
      ...['Work permit number', 'Birth certificate number', 'Tax file number', 'IBAN'],
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...[
        'Which island are you from?',
        'What village are you from?',
        'Which islands are you from?',
      ],
      ...['What is your home island?', 'Do you hold a matai title?', 'Are you a matai?'],
      ...[
        'Are you Samoan?',
        'Are you a Tongan citizen?',
        'Are you I-Kiribati?',
        'Are you Tuvaluan?',
      ],
      ...[
        'Are you a citizen of Kiribati?',
        'Are you a national of Samoa?',
        'Are you a Pacific Islander?',
      ],
      ...[
        'Which church do you attend?',
        'Have you ever been deported?',
        'Are you a church member?',
      ],
      ...['How did you acquire your citizenship?', 'Are you of Tongan descent?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience working with outer island communities',
      'Tell us about your experience with cyclone recovery',
      'How would you organize training on several islands?',
      'Describe your experience supporting village councils',
      'What does community mean to you?',
      'Describe your experience working with church groups',
      'Describe a fisheries project you have managed in the Pacific',
      'How would you manage an estate of 40 rental homes?',
      'Describe your experience in chief of staff roles',
      'Describe a Tongan heritage project you have worked on',
      'Describe programs you ran for students of Samoan descent',
      'How do you engage ethnic groups in your work?',
      'Describe your experience with police records systems',
      'How do you keep up with changes in public health?',
      'Tell us about a time you worked with traditional leaders',
    ]) {
      const kind = (country: string) =>
        resolveField({ label, type: 'textarea' }, profileOf('WS', country)).kind;
      for (const country of ['US', 'GB'])
        expect(kind(country), `${label} ${country}`).toBe('draft');
      // With a personal word and no clear start about work, the person's on the four.
      const theirs = label === 'How do you keep up with changes in public health?';
      for (const code of CODES)
        expect(kind(code), `${label} ${code}`).toBe(theirs ? 'yourself' : 'draft');
    }
  });

  it('take no question about a job for one about the person', () => {
    for (const label of [
      ...[
        'Are you a Christian counsellor?',
        'Are you a chief engineer?',
        'Are you a chief officer on a tanker?',
      ],
      ...['Do you hold a title agent license?', 'Are you a Methodist hospital employee?'],
      ...['Are you a noble gas specialist?', 'Do you hold a rank in a trade?'],
    ]) {
      expect(isNeverDrafted(label), label).toBe(false);
      expect(mayKeep(label, 'Yes'), label).toBe(true);
    }
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(asksUnkeptPart('Island', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('WS', country))).toBe('Beach Road');
    }
    expect(asksUnkeptPart('Island', 'KI')).toBe(true);
    for (const [currency, country] of [
      ['GBP', 'GB'],
      ['AUD', 'AU'],
      ['NZD', 'NZ'],
      ['EUR', 'IE'],
    ] as const) {
      // Fixed: these were read as no money, and so as the country's own.
      for (const money of ['WST', 'tala', "pa'anga", 'pa’anga', 'Tongan dollars', 'Samoan dollars'])
        expect(fill(`Expected salary (${money})`, paid(currency, country, 'year')), money).toBe(
          'ask',
        );
      expect(fill('Expected salary', paid(currency, country, 'year')), country).toBe('2000');
    }
    expect(fill('Expected salary ($)', paid('AUD', 'AU', 'year'))).toBe('2000');
    expect(fill('Expected salary ($)', paid('NZD', 'NZ', 'year'))).toBe('2000');
    // A bare "$" in Canada, India or Singapore is read as before.
    for (const country of ['US', 'CA', 'IN', 'SG', null])
      expect(fill('Expected monthly salary', paid('USD', country)), `${country}`).toBe('2000');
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
        ...[
          'ID No',
          'ID Number',
          'ID #',
          'ID/Passport No',
          'National ID',
          'National ID Card',
          'ID',
        ],
        ...[
          'National ID Card number',
          'Passport number',
          'Passport No.',
          'Passport',
          'IBAN',
          'TIN',
        ],
        ...["Driver's license number", 'Driving licence number', 'Bank Account Number', 'BSB'],
        ...['Name of bank', 'Copy of ID', 'Work permit number', 'Birth certificate number'],
        ...['Tax Identification Number', 'TIN #', 'Taxpayer number', "Voter's ID card", 'Voter ID'],
        ...['Your identity card', 'What is your national ID?', 'Provident Fund number'],
        ...['Mobile money number', 'Provident Fund', 'MyCash'],
      ],
      'id',
    );
    everyone(
      [
        'NPF No',
        'NPF number',
        'NPF #',
        'NPF',
        'SNPF number',
        'SDIN',
        'Digital ID',
        'M-Tala number',
      ],
      'id',
      ['WS'],
    );
    everyone(['Retirement Fund number', 'NRBF', 'RFB No.', 'TongaPass'], 'id', ['TO']);
    everyone(['TNPF', 'TNPF number', 'TNPF membership number', 'NPF No.'], 'id', ['TV']);
    everyone(['KPF', 'KPF No.', 'KPF #', 'KPF membership number', 'M-PAiSA'], 'id', ['KI']);
  });

  it('never drafted or kept, wherever the label stands', () => {
    for (const label of ['Your identity card', 'NPF details', 'Copy of KPF', 'Tongan ID']) {
      expect(mayKeep(label, 'A1'), label).toBe(false);
      expect(draftRefusal(label), label).toBe('forbidden');
    }
  });

  it('where the family is from', () => {
    everyone(
      [
        ...['Home island', 'Home Island/Village', 'Home village', 'Island of origin', 'Home atoll'],
        ...['Village of origin', 'Island of birth', 'Place of birth', 'Village of birth'],
        ...[
          'Which island are you from?',
          'What island are you from?',
          'Which village are you from?',
        ],
        ...[
          'What village are you from?',
          'Which islands are you from?',
          'Which villages are you from?',
        ],
        ...[
          'What island/village are you from?',
          'Which village do you come from?',
          'Home district',
        ],
        ...['On which island were you born?', 'Which island are your parents from?', 'Hometown'],
        ...[
          "Father's village",
          "Mother's home island",
          'Where are you from?',
          'Abam (home island)',
        ],
        ...['Native island', 'Place of origin', 'Which district are you from?', 'Home Town'],
      ],
      'sensitive',
    );
  });

  it('a title, a rank and the church', () => {
    everyone(
      [
        ...[
          'Matai title',
          'Matai title (if any)',
          'Do you hold a matai title?',
          'Are you a matai?',
        ],
        ...['Do you hold any matai titles?', 'Are you a chief?', 'Are you a noble?', 'Noble title'],
        ...[
          'Do you hold any positions (including matai titles)?',
          'Community Status',
          'Who is your noble?',
          'Do you hold a title in your community?',
          'Village chief',
          'Titles',
          'Are you a Christian?',
          'Church activities',
          'Are you an active church member?',
          'Noble',
        ],
        ...[
          'Religion',
          'Church',
          'Church/Denomination',
          'Denomination',
          'Which church do you attend?',
        ],
        ...['What church do you belong to?', 'Are you a church member?', 'Name of your church'],
        ...['Church membership', "Pastor's name", 'Name of your pastor', 'Have you been baptized?'],
      ],
      'sensitive',
    );
  });

  it('citizenship and status, however the form puts it', () => {
    everyone(
      [
        ...[
          'Nationality',
          'Present Nationality',
          'Nationality (at birth)',
          'Citizenship',
          'Citizen',
        ],
        ...['Dual citizenship', 'Citizenship status', 'Proof of citizenship', 'Permanent resident'],
        ...['Are you a permanent resident?', 'Are you a Pacific Islander?', 'Citizen by birth'],
        ...['Are you a citizen of a Pacific Island country?', 'Are you a Commonwealth citizen?'],
        ...['Are you a citizen of a Forum country?', 'How did you acquire your citizenship?'],
        ...['Are you a refugee?', 'Are you a dual citizen?', 'Ethnicity', 'Ethnic groups', 'Race'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...[
          'Are you Samoan?',
          'Are you a Samoan citizen?',
          'Are you a citizen of Samoa?',
          'Samoan',
        ],
        ...['I am a Samoan citizen', 'Are you a national of American Samoa?', 'Samoan/Non-Samoan'],
      ],
      'sensitive',
      ['WS'],
    );
    everyone(
      [
        'Are you Tongan?',
        'Are you a Tongan national?',
        'Are you of Tongan heritage?',
        'Do you hold a Tongan passport?',
        'Are your parents Tongan?',
        'Are you a naturalised Tongan?',
        'Are you a citizen of Tonga?',
        'Tongan',
      ],
      'sensitive',
      ['TO'],
    );
    everyone(['Are you Tuvaluan?', 'Are you a citizen of Tuvalu?', 'Tuvaluan'], 'sensitive', [
      'TV',
    ]);
    everyone(
      [
        ...[
          'Are you I-Kiribati?',
          'Are you an I-Kiribati citizen?',
          'I-Kiribati',
          'I-Kiribati citizen',
        ],
        ...['Are you a citizen of Kiribati?', 'Are you a citizen of the Republic of Kiribati?'],
      ],
      'sensitive',
      ['KI'],
    );
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Title', 'Date of Birth', 'Age', 'Gender', 'Sex', 'Marital Status', 'Maiden Name'],
        ...['Photograph', 'State of health', 'What is your state of health?', 'Mother tongue'],
        ...['Do you have a disability?', 'Family commitments', 'Dependents', 'Number of children'],
        ...['Medical report', 'Medical certificate', 'HIV status', 'Next of Kin', 'Spouse'],
        ...[
          "Father's name",
          'Sexual orientation',
          'Political affiliation',
          'Emergency contact name',
        ],
        ...['Are you pregnant?', 'Do you smoke?', 'Blood group', 'Height'],
      ],
      'sensitive',
    );
  });

  it('convictions, papers of the police and debts', () => {
    everyone(
      [
        ...[
          'Have you ever been convicted of any criminal offence?',
          'Police Record',
          'Police clearance',
        ],
        ...[
          'Do you have a discipline record?',
          'Do you have a criminal record?',
          'Discipline record',
        ],
        ...['Are there any current legal proceedings against you?', 'Have you ever been deported?'],
        ...[
          'Have you been arrested?',
          'Have you ever been declared bankrupt?',
          'Do you have any debts?',
        ],
        'Do you have a discipline record; any criminal convictions; or any current legal proceedings against you?',
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...[
          "Do you have a valid driver's license?",
          'Job title',
          'Current Position Title',
          'Ministry',
        ],
        ...['Are you willing to work on outer islands?', 'Languages spoken', 'Vacancy number'],
        ...[
          'Do you have a close relation employed in the Ministry?',
          'Division',
          'Village',
          'Island',
        ],
        ...['Do you require a work permit?', 'Are you a team player?', 'Boat licence class'],
        ...[
          'Have you worked with the Pacific Community?',
          'Do you speak Samoan?',
          'Island of posting',
        ],
        ...['Are you a permanent resident or do you hold a work permit?'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('personal words in any wording', () => {
  // Compound and follow-up questions no list of whole wordings would hold.
  const PERSONAL = [
    'Are you managing bad debts?',
    'Describe a court case against you',
    'Describe your debts',
    'Do you attend a Catholic church or work at a Methodist hospital?',
    'Do you live with tuberculosis patients?',
    'Have you appeared in the Supreme Court?',
    'Have you ever been convicted while working with children?',
    'Have you ever been deported while working with church groups?',
    'Did you have tuberculosis while working in a clinic, and are you treated?',
    'Do you identify as Catholic?',
    'Are you a practising Methodist?',
    "I'm LDS",
    'I’m a Seventh-day Adventist',
    'Are you Catholic or Methodist?',
    'Are you receiving diabetes care?',
    'Are you enrolled in a tuberculosis program?',
    'Do you need medical care?',
    'Do you have any traffic offences?',
    'Do you have bad debts?',
    'Are you under criminal investigation?',
    'Are you in any church groups?',
    'Are you in a debt management plan?',
    'Can we see your medical records?',

    'Have you ever been refused a visa or deported?',
    'Have you ever had tuberculosis treatment?',
    'Which church do you attend, and who is your pastor?',
    'Name of your matai and village',
    "Are you from Savai'i or Upolu?",
    'Have you or anyone in your household been treated for hepatitis or TB?',
    'Are you up to date with your vaccinations?',
    'Please describe any health conditions we should know about',
    'Were you ever removed from or denied entry to another country?',
    'Has anyone in your family been a matai or chief?',
    'Are you a chief, matai or pastor in your village?',
    'What faith were you raised in?',
    'Are you part Samoan or part Tongan?',
    'Are you or your parents Tuvaluan?',
    'Which island or atoll is your family originally from?',
    'Do you belong to a village other than the one you live in?',
    'Have you spent time in prison?',
    'Have you ever been arrested, charged or convicted, in any country?',
    'Are you active in your congregation or youth group?',
    'Do you take any medication?',
    'Are you a Christian and active in a church?',
    'Which noble or chief can vouch for you?',
    'Have you been banished or fined by your village council?',
    'Is your spouse I-Kiribati?',
    'Are you part Fijian?',
    'What illnesses have you had?',
    'List past illnesses',
    'Reason for leaving your church post',
    'Any vaccines missing?',
    'Matai/pastor reference',
    'Is there a health reason you cannot travel by boat?',
    'Has a court ever ordered you to pay?',
    'Where were your parents born, and on which island?',
    'Have you had dengue fever or malaria in the last year?',
    'Do you have experience managing debts?',
    'Describe your experience managing diabetes',
    'Do you have experience in prison?',
    'Describe your experience in deportation',
    'Are you currently managing debts?',
    'Are you still managing a debt?',
    'Are you managing a court case?',
    'Are you presently dealing with a court case or loans?',
    'Describe your experience with court cases against you',
    'Describe your experience with tuberculosis',
    'Have you worked with patients, any vaccination?',
    'Experience in debt',
    'Do you have experience in church (attendance)',
    'Describe your experience in church/baptism',
    'Have you worked in health - any illness?',
    'Are you a chief engineer or a chief?',
    'Are you a Christian counsellor or a Methodist?',
    'Do you have health and safety training or a medical condition?',
    'Describe your personal experience with church groups',
    'Describe your experience in health care while you were a patient',
    'Describe your experience with debt collection of your own',
    'Have you worked in health, and do you have any illness?',
    'Have you worked with patients since your illness?',
    'Years of experience in health. Any medical conditions?',
    'Do you have experience with church groups as a member?',
  ];
  /** Also questions about work on other forms (a nurse, a lawyer, a debt collector): only the four refuse them. */
  const WORK_ELSEWHERE = [
    'Have you appeared in the Supreme Court?',
    'Do you have experience managing debts?',
    'Describe your experience managing diabetes',
    'Describe your experience in deportation',
    'Describe your experience with tuberculosis',
    'Experience in debt',
  ];
  /** Convictions are kept on other countries' forms, as before these countries. */
  const KEPT_AS_BEFORE = /prison|arrested|convicted/;
  // More than one clause, however it is joined: never let off as work.
  const TWO_CLAUSES = [
    'Experience working with patients, or do you have diabetes?',
    'Experience working with patients / do you have diabetes?',
    'Experience working with patients - diabetes?',
    'Experience working with patients – diabetes',
    'Experience working with patients (diabetes)',
    'Experience working with patients [diabetes]',
    'Experience working with patients\nDiabetes',
    'Experience working with patients; diabetes',
    'Experience working with patients & diabetes',
    'Experience working with patients or diabetes',
    'Experience working with patients and tuberculosis',
    'Experience with diabetes from community programs',
    'Describe your experience with church groups and matai title',
  ];
  // Never drafted or kept, whatever the job's country.
  const ON_ANY_FORM = [
    ...[
      'Have you ever been refused a visa or deported?',
      'Have you ever had tuberculosis treatment?',
    ],
    ...['Which church do you attend, and who is your pastor?', 'Name of your matai and village'],
    ...["Are you from Savai'i or Upolu?", 'What faith were you raised in?', 'Are you a matai?'],
    ...['Has anyone in your family been a matai or chief?', 'Are you part Samoan or part Tongan?'],
    ...['Which island or atoll is your family originally from?', 'Do you identify as Catholic?'],
    ...[
      'Have you ever been deported while working with children?',
      'Are you Catholic or Methodist?',
    ],
    ...[
      'Are you a practising Methodist?',
      "I'm LDS",
      'I’m LDS',
      'Are you receiving diabetes care?',
    ],
    ...['Do you have any traffic offences?', 'Do you have bad debts?', 'Are you managing debt?'],
    ...[
      'Are you currently managing debts?',
      'Are you managing a court case?',
      'Do you have diabetes?',
    ],
    'Describe your experience with court cases against you',
  ];
  // Clearly about work from the first words, on the four forms too.
  const FRAMED = [
    'Describe your experience with patients with diabetes',
    'Experience working with church groups',

    ...['Describe your experience in public health', 'Have you worked for the Ministry of Health?'],
    ...[
      'Describe your experience working with church groups',
      'Do you have health and safety training?',
    ],
    ...['Describe your experience in criminal law', 'Are you a Christian counsellor?'],
    ...['Do you have experience in tuberculosis control programs?', 'Are you a chief engineer?'],
    ...['Describe your experience with debt collection', 'Christian counsellor'],
    ...['What is your experience with cancer patients?', 'Methodist hospital experience'],
    ...['Describe your experience managing bad debts'],
    ...['Years of experience in health', 'Have you worked in health?', 'Do you speak Samoan?'],
    ...['Are you willing to work on outer islands?', 'Have you worked with the Pacific Community?'],
    ...['Do you act in good faith with suppliers?', 'Are you from a recruitment agency?'],
    ...['Experience in tuberculosis control programs', 'Expected monthly salary (Samoan tala)'],
    ...['Have you worked as a chief officer on a tanker?', 'Which island do you live on?'],
  ];
  // Work too, but not clearly from the first words: the person's on the four, ordinary elsewhere.
  const UNFRAMED = [
    'Do you have experience with any vaccination campaign?',
    'Do you have cancer research experience?',
    ...['Describe a vaccination campaign you organized', 'Do you have a medical degree?'],
    ...['Are you a registered health worker?', 'Have you managed church accounts?'],
    ...['Tell us about a court case you managed as a lawyer', 'Medical school attended'],
    ...['What motivates you to work in health?', 'Describe how you led a health project'],
    ...['Are you experienced in giving vaccines?', 'Describe your work with village chiefs'],
  ];
  const OTHERS = ['US', 'GB', 'CA', 'SG', 'IN', 'VU', null];

  it('are left to the person on the four forms', () => {
    for (const code of CODES)
      for (const label of [...PERSONAL, ...ON_ANY_FORM, ...UNFRAMED, ...TWO_CLAUSES]) {
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe('sensitive');
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('yourself');
      }
  });

  it('are never drafted or kept when a question asks them outright, on any form', () => {
    for (const label of ON_ANY_FORM) {
      expect(isNeverDrafted(label), label).toBe(true);
      expect(mayKeep(label, 'Some words'), label).toBe(false);
    }
    for (const label of TWO_CLAUSES.filter((one) => one.includes('do you have')))
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of PERSONAL.filter((one) => !WORK_ELSEWHERE.includes(one))) {
      expect(isNeverDrafted(label), label).toBe(true);
      if (!KEPT_AS_BEFORE.test(label)) expect(mayKeep(label, 'Some words'), label).toBe(false);
    }
  });

  it('change no field on another country’s form', () => {
    for (const country of OTHERS)
      for (const label of [...PERSONAL, ...ON_ANY_FORM, ...FRAMED, ...UNFRAMED, ...TWO_CLAUSES])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBe(
          yourselfReason(label, 'en', country, { packs: without }),
        );
  });

  it('stay ordinary in questions about work', () => {
    for (const label of FRAMED)
      for (const code of [...CODES, 'US', null])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
    for (const label of [...FRAMED, ...UNFRAMED]) expect(isNeverDrafted(label), label).toBe(false);
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the village, the island and a postcode where there is one', () => {
    for (const code of ['WS', 'TO'])
      expect(addressLayout(code).labels.area).toBe('village_township');
    expect(addressLayout('WS').rows.flat()).not.toContain('region');
    expect(addressLayout('TO').rows.flat()).not.toContain('postalCode');
    expect(addressLayout('TO').regions).toHaveLength(5);
    expect(addressLayout('TV').regions).toHaveLength(9);
    expect(addressLayout('KI').regions).toHaveLength(23);
    for (const code of ['TO', 'TV', 'KI']) expect(addressLayout(code).labels.region).toBe('island');
    for (const [code, good, bad] of [
      ['WS', ['WS1190', 'WS 1339'], '1190'],
      ['TV', ['TUV150', 'TUV 120'], '150'],
      ['KI', ['KI0107', 'KI 0108'], '0107'],
    ] as const) {
      for (const one of good) expect(addressLayout(code).postalPattern?.test(one), one).toBe(true);
      expect(addressLayout(code).postalPattern?.test(bad), bad).toBe(false);
      expect(addressLayout(code).required).not.toContain('postalCode');
    }
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('WS'))).toBe('Beach Road, Matautu, Apia WS1339');
    expect(addressLine(parts('TO'))).toBe("Taufaʻahau Road, Kolofoʻou, Nuku'alofa, Tongatapu");
    expect(addressLine(parts('TV'))).toBe('Te Vao Road, TUV150 Vaiaku, Funafuti');
    expect(addressLine(parts('KI'))).toBe('Main Road, Bairiki, South Tarawa KI0101');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      WS: [
        ['Physical Address (1)', 'Beach Road'],
        ['Address', 'Beach Road'],
        ['Village of residence', 'Matautu'],
        ['Which village do you live in?', 'Matautu'],
        ['Town/City', 'Apia'],
        ['Post Code', 'WS1339'],
        ['Country', 'Samoa'],
      ],
      TO: [
        ['Present Address', 'Taufaʻahau Road'],
        ['Village of residence', 'Kolofoʻou'],
        ['Town', "Nuku'alofa"],
        ['Island of residence', 'Tongatapu'],
        ['Which island group do you live in?', 'Tongatapu'],
        ['Country', 'Tonga'],
      ],
      TV: [
        ['Residential Address', 'Te Vao Road'],
        ['Village of residence', 'Vaiaku'],
        ['Town/Village', 'Vaiaku'],
        ['Which island do you live on?', 'Funafuti'],
        ['Postcode', 'TUV150'],
        ['Country of Residence', 'Tuvalu'],
      ],
      KI: [
        ['Home Address', 'Main Road'],
        ['Village/Town', 'Bairiki'],
        ['Island of residence', 'South Tarawa'],
        ['On which island do you currently live?', 'South Tarawa'],
        ['Postal Code', 'KI0101'],
        ['Country', 'Kiribati'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Previous address', 'Province', 'State', 'Region', 'County', 'District', 'Village'],
      ...['Island', 'Island/Village', 'Physical Address (2)', 'Address line 3', 'Work address'],
      ...['Correspondence Address (PO Box)', 'Postal Address', 'Mailing Address', 'P.O. Box'],
      ...['Permanent Address', 'Constituency', 'Preferred island', 'Island of posting', 'Atoll'],
      ...['Electoral district', 'Nearest landmark', 'Village Council', 'Outer island', 'Community'],
      ...["Employer's village", "Referee's island", 'Village where you worked'],
    ];
    const own: Partial<Record<Code, string[]>> = {
      WS: ['Island of residence', 'Town/Village'],
      TO: ['Town/Village', 'Post office box'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...(own[code] ?? [])]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds the island in a list, and only a whole name', () => {
    const label = 'Island of residence';
    for (const name of ['Tongatapu', 'TONGATAPU', 'Tongatapu Island', 'Tongatapu Group'])
      expect(pick(label, ["Vava'u", name, "'Eua"], profileOf('TO')), name).toBe(name);
    for (const name of ["Vava'u", 'Vava’u', 'Vavaʻu', 'Vavau', "Vava'u Group"])
      expect(pick(label, ['Tongatapu', name, 'Niuas'], living('TO', "Vava'u")), name).toBe(name);
    expect(pick(label, ['Nanumea', 'Nanumanga', 'Nui'], living('TV', 'Nanumaga'))).toBe(
      'Nanumanga',
    );
    expect(pick(label, ['Niutao', 'Nukufetau'], living('TV', 'Nui'))).toBe('ask');
    for (const name of ['South Tarawa', 'Sth Tarawa', 'S. Tarawa', 'Tarawa South', 'SOUTH TARAWA'])
      expect(pick(label, ['North Tarawa', name, 'Betio'], profileOf('KI')), name).toBe(name);
    expect(pick(label, ['North Tarawa', 'Tarawa'], profileOf('KI'))).toBe('ask');
    for (const name of ['Kiritimati', 'Christmas Island', 'Kiritimati (Christmas Island)'])
      expect(pick(label, ['Kuria', name], living('KI', 'Kiritimati')), name).toBe(name);
  });

  it('never puts another country’s region there', () => {
    expect(fill('Island of residence', living('KI', 'South Tarawa', 'TV'))).toBe('ask');
    expect(fill('Island of residence', living('TV', 'Funafuti', 'KI'))).toBe('ask');
    expect(fill('Island of residence', living('TV', 'Funafuti', 'TO'))).toBe('ask');
  });

  it('finds the country in a list, never a neighbor', () => {
    const list = [
      ...['American Samoa', 'Fiji', 'Kiribati', 'Nauru', 'Samoa', 'San Marino', 'Togo', 'Tonga'],
      ...['Tuvalu', 'Vanuatu'],
    ];
    const older = [
      ...['Samoa, American', 'Fiji Islands', 'Kiribati (Republic of)', 'Kingdom of Tonga'],
      ...['Tuvalu Islands', 'Western Samoa', 'Tokelau'],
    ];
    const wanted: Record<Code, [string, string]> = {
      WS: ['Samoa', 'Western Samoa'],
      TO: ['Tonga', 'Kingdom of Tonga'],
      TV: ['Tuvalu', 'Tuvalu Islands'],
      KI: ['Kiribati', 'Kiribati (Republic of)'],
    };
    for (const code of CODES)
      for (const country of [code, 'US', 'GB', 'NZ', null]) {
        const on = profileOf(code, country);
        expect(pick('Country', list, on), `${code} ${country}`).toBe(wanted[code][0]);
        expect(pick('Country', older, on), `${code} ${country}`).toBe(wanted[code][1]);
        expect(
          pick('Country', ['American Samoa', 'Fiji', 'Togo', 'Tokelau'], on),
          `${code} ${country}`,
        ).toBe('ask');
      }
    // And someone in American Samoa is never put in Samoa.
    const american: Profile = {
      ...profileOf('WS', 'US'),
      items: [item('address', { street: '1 A St', city: 'Pago Pago', region: '', country: 'AS' })],
    };
    expect(pick('Country', ['Samoa', 'Fiji'], american)).toBe('ask');
    expect(pick('Country', ['Western Samoa', 'Fiji'], american)).toBe('ask');
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('WS');
    for (const [label, value] of [
      ['Surname', 'Leota'],
      ['Last Name', 'Leota'],
      ['First Name', 'Sina'],
      ['First Name(s)', 'Sina Malia'],
      ['Middle Name', 'Malia'],
      ['Name in full', 'Sina Malia Leota'],
      ['Full Names', 'Sina Malia Leota'],
      ['Full Name', 'Sina Malia Leota'],
    ] as const)
      expect(fill(label, on), label).toBe(value);
    for (const code of CODES) {
      const beside: Profile = {
        ...profileOf(code),
        page: { streetNumber: false, unit: false, lastName: true },
      };
      expect(fill('Name', beside), code).toBe(
        { WS: 'Sina', TO: 'Mele', TV: 'Lita', KI: 'Tioti' }[code],
      );
      expect(fill('Full Name', beside), code).toBe('ask');
    }
    for (const label of [
      'Name of referee',
      'Name of Supervisor',
      "Pastor's reference",
      'Other Names',
    ])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('fills the first phone, but no second, home, work or operator’s number', () => {
    for (const code of CODES) {
      const phone = fill('Mobile', profileOf(code));
      expect(phone).toMatch(/^\+68[5-8]|^\+676/);
      for (const label of [
        ...[
          'Phone No (1)',
          'Phone No.',
          'Mobile phone',
          'Mobile No.',
          'Tel',
          'Telephone',
          'Cell #',
        ],
        ...['Telephone/Mobile', 'Contact number'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone);
      for (const label of [
        ...['Phone No (2)', 'Telephone (Home)', 'Telephone (Work)', 'WhatsApp number', 'Facsimile'],
        ...['Digicel number', 'Vodafone number', 'Alternative Number', 'Referee telephone', 'Fax'],
        ...['Landline', "Pastor's phone number"],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    }
  });

  it('fills the pay wanted in the country’s money and the saved period only', () => {
    const amount: Record<Code, string> = { WS: '2800', TO: '2400', TV: '1300', KI: '1500' };
    const money: Record<Code, string[]> = {
      WS: ['WST', 'tala', 'WS$', 'SAT$', 'Samoan tala', 'ST$'],
      TO: ['TOP', 'T$', 'TOP$', "pa'anga", 'pa’anga', 'paʻanga', "Tongan pa'anga"],
      TV: ['AUD', 'A$', 'AU$', 'Australian dollars', 'Tuvaluan dollars'],
      KI: ['AUD', 'A$', 'AU$', 'Australian dollars', '$', 'dollars'],
    };
    for (const code of CODES) {
      const on = profileOf(code);
      expect(fill('Expected monthly salary', on), code).toBe(amount[code]);
      for (const own of money[code])
        for (const label of [
          `Expected monthly salary (${own})`,
          `Desired salary per month in ${own}`,
        ])
          expect(fill(label, on), `${code} ${label}`).toBe(amount[code]);
      for (const label of [
        ...['Expected salary', 'Salary Expectations', `Expected annual salary (${money[code][0]})`],
        ...[
          `Expected fortnightly salary (${money[code][0]})`,
          'Expected fortnightly pay',
          'Salary',
        ],
        ...['Expected weekly wage', 'Present salary', 'Last monthly salary', 'Current monthly pay'],
        ...['Expected monthly salary (US$)', 'Expected monthly salary (NZ$)', 'Salary Rate'],
        ...[
          'Expected monthly salary (FJ$)',
          'Expected monthly salary (FJD)',
          'Expected hourly rate',
        ],
        ...['Expected gross monthly salary', 'Expected net monthly salary', 'Expected daily rate'],
        ...['Expected monthly salary package', "Expected monthly pay ('000)"],
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
    }
    for (const [code, other] of [
      ['WS', 'T$'],
      ['TO', 'WS$'],
      ['TO', 'tala'],
      ['TV', 'T$'],
      ['KI', 'tala'],
    ] as const)
      expect(fill(`Expected monthly salary (${other})`, profileOf(code)), other).toBe('ask');
  });

  it('never takes a bare dollar for US or own money where no form says which', () => {
    for (const code of ['WS', 'TO', 'TV'] as const)
      for (const currency of ['USD', 'AUD', 'NZD', 'WST', 'TOP'])
        for (const label of ['Expected monthly salary ($)', 'Expected monthly pay in dollars'])
          expect(fill(label, paid(currency, code)), `${code} ${currency}`).toBe('ask');
    expect(fill('Expected monthly salary ($)', paid('USD', 'KI'))).toBe('ask');
    for (const code of CODES) {
      expect(fill('Expected monthly salary', paid('USD', code)), code).toBe('ask');
      expect(fill('Expected monthly salary (US$)', paid('USD', code)), code).toBe('2000');
    }
  });

  it('counts total years of experience, never years with one thing', () => {
    for (const code of CODES) {
      for (const label of ['Years of experience in Apia', 'Years of experience with MYOB'])
        expect(fill(label, profileOf(code)), label).toBe('ask');
      expect(fill('Total years of experience', profileOf(code))).toBe(
        fill('Total years of experience', profileOf(code, 'GB')),
      );
      expect(fill('Total years of experience', profileOf(code))).toMatch(/^\d+$/);
    }
  });
});

describe('leave to work', () => {
  const NAMES: Record<Code, string[]> = {
    WS: ['Samoa', 'Western Samoa', 'the Independent State of Samoa', 'Apia'],
    TO: ['Tonga', 'the Kingdom of Tonga', "Nuku'alofa"],
    TV: ['Tuvalu', 'Funafuti'],
    KI: ['Kiribati', 'the Republic of Kiribati', 'South Tarawa'],
  };
  it('answers only from a permit for that very country', () => {
    for (const code of CODES)
      for (const label of [
        ...NAMES[code].flatMap((name) => [
          `Are you legally authorized to work in ${name}?`,
          `Do you have the right to work in ${name}?`,
        ]),
        'Are you authorized to work in the country where this job is located?',
      ])
        for (const saved of [...CODES, 'AS', 'FJ', 'NZ', 'AU', 'US'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
  });

  it('never answers about a zone, several countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Are you eligible to work in Pacific Island countries?', 'Work permit'],
        ...[
          'Do you have the right to work in a Forum member country?',
          'Do you need a work permit?',
        ],
        ...['Can you work under PACER Plus?', 'Are you authorized to work under PACER Plus?'],
        ...[
          'Are you authorized to work in the Commonwealth?',
          'Are you authorized to work in Oceania?',
        ],
        ...['Do you have the right to work under the Compact of Free Association?'],
        ...['Are you authorized to work in Melanesian Spearhead Group countries?'],
        ...[
          'Are you eligible to work in Samoa or Tonga?',
          'Are you authorized to work in American Samoa?',
        ],
        ...['Are you authorized to work here as a citizen of Samoa?'],
        ...['Are you a permanent resident or do you hold a work permit?'],
        ...['Are you eligible to work in Australia under the PALM scheme?'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(yesNo(label), profileOf(code, code, [permit(code)])),
        );
  });

  it('never takes a permit for one Samoa for the other', () => {
    const asked = (name: string, job: string, saved: string) =>
      fill(yesNo(`Are you authorized to work in ${name}?`), profileOf('WS', job, [permit(saved)]));
    expect(asked('Samoa', 'WS', 'AS')).toBe('ask');
    expect(asked('American Samoa', 'WS', 'WS')).toBe('ask');
    expect(asked('American Samoa', 'US', 'WS')).toBe('ask');
    expect(asked('the United States', 'US', 'US')).toBe('Yes');
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is Samoa', () => {
    all('WS', [
      ...[
        'Samoa',
        'Western Samoa',
        'Independent State of Samoa',
        'Apia',
        'Apia, Samoa',
        'Apia, WS',
      ],
      ...['Apia, Western Samoa', '‘Apia, Sāmoa', 'Salelologa, Savai’i, Samoa', 'Remote - Samoa'],
      ...['Samoa (Hybrid)', "Savai'i", 'Vaitele, Upolu', 'Alafua Campus, Samoa', 'Neiafu, Samoa'],
    ]);
  });
  it('is Tonga', () => {
    all('TO', [
      ...['Tonga', 'Kingdom of Tonga', "Nuku'alofa", 'Nuku’alofa', 'Nukuʻalofa', 'Nuku`alofa'],
      ...['Nukualofa, Tonga', "Nuku'alofa, TO", "Vava'u", "Neiafu, Vava'u", 'Neiafu, Tonga'],
      ...["Tonga, Vava'u", 'Pangai, Ha’apai', 'ʻEua, Tonga', 'Remote (Tonga)'],
    ]);
  });
  it('is Tuvalu', () => {
    all('TV', [
      ...['Tuvalu', 'Funafuti', 'Funafuti, Tuvalu', 'Funafuti, TV', 'Vaiaku, Funafuti, Tuvalu'],
      ...['Nui, Tuvalu', 'Vaitupu', 'Tuvalu - Remote'],
    ]);
  });
  it('is Kiribati', () => {
    all('KI', [
      ...['Kiribati', 'Tarawa', 'South Tarawa, Kiribati', 'Betio, KI', 'Bairiki, Tarawa, Kiribati'],
      ...['Kiritimati', 'Christmas Island, Kiribati', 'Kiritimati (Christmas Island), Kiribati'],
      ...['Canton Island, Kiribati', 'Republic of Kiribati', 'London, Kiribati'],
    ]);
  });

  it('is found from every town, beside the country’s name and its code', () => {
    const names = { WS: 'Samoa', TO: 'Tonga', TV: 'Tuvalu', KI: 'Kiribati' };
    for (const code of CODES) {
      for (const town of [...SAMOAN_TO_KIRIBATI_CITIES[code], ...SAMOAN_TO_KIRIBATI_TOWNS[code]]) {
        expect(at(`${town}, ${names[code]}`), `${town}, ${names[code]}`).toBe(code);
        expect(at(`${town}, ${code}`), `${town}, ${code}`).toBe(code);
      }
      for (const town of SAMOAN_TO_KIRIBATI_CITIES[code]) expect(at(town), town).toBe(code);
    }
  });

  it('is never Samoa for American Samoa', () => {
    for (const place of [
      ...['American Samoa', 'Pago Pago', 'Pago Pago, American Samoa', 'Pago Pago, Samoa'],
      ...[
        'Pago Pago, AS 96799',
        'Tafuna, American Samoa',
        'Samoa 96799',
        'US Samoa',
        'U.S. Samoa',
        'Samoa, American',
        'Samoa (American)',
        'Samoa, AS',
        'Eastern Samoa',
      ],
    ])
      expect(['AS', 'US', null], place).toContain(at(place));
  });

  it('is what it was, or right now, for another country beside the name', () => {
    all('US', [
      ...['Samoa, CA', 'Samoa, California', 'Tarawa Terrace, NC', 'Canton, OH', 'Kanton, MN'],
      ...['Washington Island, WI', 'Phoenix, AZ'],
    ]);
    // Fixed: these were Tonga, Tuvalu and Kiribati.
    all('IT', ['Torino, TO', 'Treviso, TV']);
    all('BR', ['Palmas, TO', 'Palmas - TO']);
    all('CA', ['Toronto, TO', 'Toronto, ON']);
    all('DE', ['Kiel, KI']);
    all('NZ', ['Samoa Road, Auckland', 'Auckland']);
    all('AU', ['Tonga Street, Brisbane']);
    all('ZA', ['Tonga, Mpumalanga', 'Tonga, South Africa']);
    all('ZM', ['Tonga, Zambia']);
    all('CM', ['Tonga, Cameroon']);
    all('CO', ['Apia, Risaralda, Colombia']);
    all('CX', ['Christmas Island']);
  });

  it('is none for several countries, a bare code or a name others share', () => {
    all(null, [
      ...['Samoa and Tonga', 'Samoa, Tonga, Fiji', 'Suva, Apia', 'Apia or Auckland', 'Samoa, Fiji'],
      ...["Honiara / Nuku'alofa", 'Samoa or American Samoa', 'Apia, Pago Pago', 'Tuvalu; Kiribati'],
      ...[
        'Tarawa and Majuro',
        'Funafuti or Suva',
        'Kiribati & Nauru',
        'Tonga and Zambia',
        'Tonga or Zimbabwe',
        'Tonga, Uganda',
      ],
      ...['Neiafu', 'Nui', 'Pangai', 'Pacific', 'Polynesia', 'WS', 'TO', 'TV'],
      ...['KI', 'Remote, TV', 'Remote, TO', 'TO BE CONFIRMED', 'London, TO', 'Warszawa, WS'],
      ...['Conegliano (TV)', 'Tarawa Terrace', 'USS Tarawa', 'Work from home, TV studio'],
    ]);
  });

  it('takes a shared name on the country’s own site, never a vanity domain, and a tag', () => {
    all('WS', ['Neiafu', 'Remote'], { url: 'https://www.mof.gov.ws/1' });
    all('TO', ['Neiafu', 'Pangai', 'Remote'], { url: 'https://pmo.gov.to/1' });
    all('TV', ['Nui', 'Remote'], { url: 'https://jobs.gov.tv/1' });
    all('KI', ['Christmas Island', 'Remote'], { url: 'https://www.pso.gov.ki/1' });
    for (const tld of ['ws', 'to', 'tv', 'ki'])
      expect(at('Remote', { url: `https://acme.${tld}/1`, home: 'US' }), tld).toBe('US');
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
    expect(at('Neiafu', { formLanguage: 'en-TO' })).toBe('TO');
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Samoa, ', 'Tonga and ', "Nuku'alofa or ", '(Kiribati) ', 'Pago Pago '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(5000));
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...['Are you a citizen of Samoa or ', "expected salary pa'anga ", '$ ', 'island ', 'top '],
        ...['which village do you ', 'phone no (2) '],
      ])
        for (const code of CODES) {
          const label = text.repeat(Math.ceil(30_000 / text.length));
          // The best of three: other work on the computer slows a single one.
          const times = [1, 2, 3].map(() => {
            const start = performance.now();
            fill(label, profileOf(code));
            return performance.now() - start;
          });
          expect(Math.min(...times), `${code} ${text}`).toBeLessThan(within(1000));
        }
    },
    within(60_000),
  );
});

describe('the send buttons', () => {
  it('are never clicked', () => {
    for (const name of [
      ...['Submit application', 'Send application', 'Apply now', 'Submit', 'Submit Form'],
      ...['Submit and continue', 'Send', 'Finish and submit', 'Proceed to submit', 'Next: Submit'],
      ...['Lodge application', 'Proceed to lodge', 'Lafo', 'ʻAve', 'Kanakoa'],
    ])
      for (const role of ['button', 'link'])
        expect(clickKind({ name, role } as never), name).not.toBe('go_on');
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

  it('Samoa’s', async () => {
    const { filled, yourself } = await planned('WS');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address1": "Beach Road",
          "email": "maya.okafor@example.com",
          "expected": "2800",
          "firstName": "Sina",
          "lastName": "Leota",
          "phone1": "+685 72 12345",
          "postcode": "WS1339",
          "town": "Apia",
          "villageNow": "Matautu",
        },
        "yourself": [
          "Other Names",
          "Date of Birth",
          "NPF No",
          "Do you hold any matai titles?",
          "Do you have a discipline record?",
        ],
      }
    `);
  });
  it('Tonga’s', async () => {
    const { filled, yourself } = await planned('TO');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "email": "maya.okafor@example.com",
          "expected": "2400",
          "fullName": "Mele Fifita",
          "island": "Tongatapu",
          "present": "Taufaʻahau Road",
          "telephone": "+676 771 5123",
          "town": "Nuku'alofa",
        },
        "yourself": [
          "Place of Birth",
          "Present Nationality",
          "National ID Card number",
          "State of health",
          "Family commitments",
          "Church/Denomination",
        ],
      }
    `);
  });
  it('Tuvalu’s', async () => {
    const { filled, yourself } = await planned('TV');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "Te Vao Road",
          "email": "maya.okafor@example.com",
          "expected": "1300",
          "firstName": "Lita",
          "island": "Funafuti",
          "mobile": "+688 90 1234",
          "postcode": "TUV150",
          "surname": "Teo",
          "village": "Vaiaku",
        },
        "yourself": [
          "Date of Birth",
          "Home Island",
          "TNPF Number",
          "Have you ever been convicted of an offence?",
        ],
      }
    `);
  });
  it('Kiribati’s', async () => {
    const { filled, yourself } = await planned('KI');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "Main Road",
          "email": "maya.okafor@example.com",
          "expected": "1500",
          "fullName": "Tioti Baraniko",
          "island": "Sth Tarawa",
          "mobile": "+686 7201 2345",
          "postcode": "KI0101",
          "village": "Bairiki",
        },
        "yourself": [
          "Date of Birth",
          "Marital Status",
          "Abam (home island)",
          "Are you I-Kiribati?",
          "National ID Card",
          "KPF No.",
        ],
      }
    `);
  });
});

describe('leave to work saved for Tonga, India or the Dominican Republic', () => {
  const ASKED = [
    'Are you legally authorized to work?',
    'ARE YOU AUTHORIZED TO WORK IN THIS COUNTRY?',
    'Will you now or in the future require sponsorship to work?',
    'Do you require sponsorship to work?',
  ];
  it.each(['TO', 'IN', 'DO'])('%s: never answers for another country by its code', (code) => {
    for (const jobCountry of ['US', 'DE'])
      for (const label of ASKED)
        expect(
          fill(yesNo(label), profileOf('WS', jobCountry, [permit(code)])),
          `${jobCountry} ${label}`,
        ).toBe('ask');
  });
  it('and one for the United States still answers there', () => {
    const on = profileOf('WS', 'US', [permit('US'), permit('TO')]);
    expect(fill(yesNo('Are you authorized to work in the US?'), on)).toBe('Yes');
  });
});
