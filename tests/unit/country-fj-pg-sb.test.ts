import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { asksOnlyAboutWork } from '../../src/main/fill/pacific-questions';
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
import {
  FIJIAN_TO_SOLOMON_CITIES,
  FIJIAN_TO_SOLOMON_TOWN_AND_REGION,
  FIJIAN_TO_SOLOMON_TOWNS,
} from '../../src/main/jobs/fiji-png-solomons';
import { jobCountryOf } from '../../src/main/jobs/country';
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['FJ', 'PG', 'SB'] as const;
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
const homes: Record<Code, PersonalItem[]> = {
  FJ: [
    item('person', { firstName: 'Mere', middleName: 'Ana', lastName: 'Vakatawa', country: 'FJ' }),
    item('address', { street: '14 Viria Street', area: 'Vatuwaqa', city: 'Suva', country: 'FJ' }),
    item('phone', { number: '+679 912 3456', primary: true }),
    pay(2800, 'FJD'),
  ],
  PG: [
    item('person', { firstName: 'Michael', middleName: '', lastName: 'Kaupa', country: 'PG' }),
    item('address', {
      street: '22 Angau Drive',
      area: 'Boroko',
      city: 'Port Moresby',
      region: 'National Capital District',
      postalCode: '111',
      country: 'PG',
    }),
    item('phone', { number: '+675 7123 4567', primary: true }),
    pay(5200, 'PGK'),
  ],
  SB: [
    item('person', { firstName: 'Grace', middleName: '', lastName: 'Tuhanuku', country: 'SB' }),
    item('address', {
      street: '5 Mendana Avenue',
      area: 'Kukum',
      city: 'Honiara',
      region: 'Honiara',
      country: 'SB',
    }),
    item('phone', { number: '+677 741 2345', primary: true }),
    pay(6400, 'SBD'),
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

  it('are named however a form or a posting writes them, never a neighbor', () => {
    for (const [code, names] of Object.entries({
      FJ: ['Fiji', 'FIJI', 'Fiji Islands', 'Republic of Fiji'],
      PG: ['Papua New Guinea', 'PNG', 'Independent State of Papua New Guinea'],
      SB: ['Solomon Islands', 'The Solomon Islands', 'Solomon Islands (the)'],
      GN: ['Guinea', 'Republic of Guinea'],
      GW: ['Guinea-Bissau'],
      GQ: ['Equatorial Guinea'],
    }))
      for (const name of names) expect(countryCodeOf(name), name).toBe(code);
    for (const name of ['Papua', 'New Guinea', 'West Papua', 'Solomon', 'New Georgia'])
      expect(CODES, name).not.toContain(countryCodeOf(name));
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'NZ', 'FR', 'NG', 'MU', 'KE', 'GN', null];
  const ORDINARY = [
    ...['FNPF', 'NPF', 'NID', 'IRC', 'FRCS', 'VKB', 'Nasfund', 'POSF', 'CTSL', 'MyCash'],
    ...['Superannuation', 'Super fund', 'National Provident Fund', 'Voter ID', 'Account name'],
  ];
  const QUESTIONS = [
    ...['iTaukei', 'Rotuman', 'Clan', 'Tribe', 'Wantok', 'Village', 'Home province', 'Province'],
    ...['Are you Fijian?', 'PNG citizen', 'Solomon Islander', 'Permanent resident', 'Citizen'],
    ...['Church', 'Denomination', 'Date of baptism', 'Vaccinated', 'Kava', 'Betel nut'],
    ...['Police clearance', 'Landowner', 'Chief', 'Ward', 'Division', 'Ethnic groups', 'Status'],
    ...['Mother tongue', 'Title', 'National', 'Children', 'Place of origin'],
  ];

  it('stay as they were for the words of these three', () => {
    for (const label of [...ORDINARY, ...QUESTIONS])
      for (const country of COUNTRIES) {
        // An ID counts where the job's country is unknown too.
        if (country === null && ORDINARY.includes(label)) continue;
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBe(
          yourselfReason(label, 'en', country, { packs: without }),
        );
      }
  });

  it('keep an answer to an ordinary word, never one to a number', () => {
    for (const label of ['FNPF', 'NPF', 'Superannuation', 'M-PAiSA', 'Account name'])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['FNPF number', 'FNPF No', 'FNPF #', 'NID number', 'NID No.', 'Nasfund number'],
      ...['Nambawan Super #', 'Nambawan Super membership number', 'NPF number', 'SINPF number'],
      ...['Superannuation number', 'Voter registration ID number', 'IRC number', 'TIN #'],
      ...['Employee registration number', 'M-PAiSA number', 'MyCash number', 'CellMoni number'],
      ...['FRCS ID', 'VKB number', 'BSB number', 'Work permit number', 'Driving permit number'],
      ...['Passport number', 'Bank account number', 'National Provident Fund number'],
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['Are you iTaukei?', 'What is your clan?', 'Which province are you from?', 'Mataqali'],
      ...['Do you have wantoks working here?', 'Which church do you attend?', 'Are you Fijian?'],
      ...['Are you a PNG citizen?', 'Are you a Solomon Islander?', 'Do you drink kava?'],
      ...['Have you had any serious illness?', 'Are you vaccinated?', 'Are you a landowner?'],
      ...['Have you ever made a workers compensation claim?', 'Do you have a police clearance?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience working with landowners',
      'Describe your work with village communities',
      'Tell us about your work with clan groups',
      'Describe a project with churches',
      'Describe your work with ethnic groups in the highlands',
      'How would you serve different ethnic groups?',
      'Describe your experience of vaccination campaigns',
      'Describe your experience with superannuation administration',
      'Why do you want to work for the National Provident Fund?',
      'What does community mean to you?',
      'How would you grow our business across the Pacific?',
      'Describe your experience in tribal land disputes',
      'Tell us about your experience with cyclone recovery',
    ])
      for (const country of ['US', 'GB', ...CODES])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('FJ', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('leave a personal question to the person however it goes on, never drafted', () => {
    for (const label of [
      'Have you ever been diagnosed with a serious illness?',
      'Please list any serious illnesses',
      'Do you suffer from any illness or injury that affects your work?',
      'Have you been fully vaccinated?',
      'Are you fully vaccinated, and when was your last dose?',
      'How many doses of the COVID-19 vaccine have you had?',
      "Have you been paid workers' compensation?",
      'Are you a member of the Methodist Church?',
      'Are you an active member of your church?',
      'Are you baptised, and in which church?',
      'What vaccinations have you had?',
      'Vaccination details',
      'Have you had malaria, TB or hepatitis?',
      'Do you have any medical illnesses?',
      'Do you originate from Malaita?',
      'Are you related to a chief?',
      'Clan and tribe of your mother',
      'What mataqali or yavusa are you registered in?',
      'Do any of your wantoks work here?',
      'Village and district of your father',
      'Name of pastor or church leader',
      'Do you chew betel nut or smoke?',
      'Do you drink kava or alcohol?',
      'Any police charges against you?',
      'Do you hold a chiefly title or land rights?',
      'iTaukei / Indo-Fijian / Rotuman / Other (please specify)',
      'iTaukei, Indo-Fijian, Rotuman or Other',
      'Are you iTaukei, and if so from which mataqali?',
      'Which church do you attend, and who is your pastor?',
      'Are you a Christian, and which denomination?',
      'Are you a practising Catholic or Methodist?',
      'Are you a landowner in the project area?',
      'Are you Fijian by descent?',
      'Are you from Bougainville or the Highlands?',
      'Are you from Malaita Province?',
      'Is your family from Rotuma?',
      'Name of your chief and village',
      'Who is the chief of your village?',
      'Do you identify as Melanesian or Polynesian?',
      'Are you a Papua New Guinean by birth or naturalisation?',
      // A word of work after the personal one changes nothing.
      'Are you iTaukei? Community work experience',
      'Are you a Christian? Counsellor experience',
      'Have you ever made a worker compensation claim?',
      'Have you ever made a workers comp claim?',
      'Have you ever received worker comp?',
    ]) {
      for (const code of CODES)
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe('sensitive');
      // Asked and kept there as before, but never drafted.
      for (const country of ['US', 'GB', 'AU', 'IN', null]) {
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBe(
          yourselfReason(label, 'en', country, { packs: without }),
        );
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('FJ', country)).kind,
          `${country} ${label}`,
        ).not.toBe('draft');
      }
      expect(isNeverDrafted(label), label).toBe(true);
      expect(draftRefusal(label), label).not.toBeNull();
      expect(isSensitiveLabel(label, undefined, 'keep'), label).toBe(
        isSensitiveLabel(label, without, 'keep'),
      );
    }
  });

  it('are left to the person here in any wording, and stay ordinary on other countries’ forms', () => {
    for (const label of [
      // Personal, in words nobody listed.
      'Have you ever filed a claim with workers compensation?',
      'Are you a person with a serious illness or injury?',
      'Workers compensation insurance claims made by you',
      'Vaccination program attended, with dates',
      'Fijian or iTaukei community you belong to',
      'Describe your experience with a serious illness',
      'Describe your experience with malaria',
      'Have you worked with a serious illness?',
      'Have you worked in your own church community?',
      'Have you worked with other Catholic people?',
      'Have you worked with Christian groups? Which church is yours',
      'Have you worked with iTaukei communities, and are you iTaukei?',
      'Years of experience in nursing and vaccination programs',
      'Describe your work with clients while having malaria',
      'Describe your experience as a Catholic with community groups',
      // About work, asked too often on purpose.
      'Describe your experience with kava exports',
      'Describe a serious illness outbreak you managed',
      'How do you care for patients with serious illness?',
      'How would you increase the COVID vaccination rate?',
      'Describe a COVID-19 vaccination campaign you ran',
      'Are you a Christian counsellor?',
      'Are you a chief engineer?',
      'Are you a landowner liaison officer?',
      'Are you an expatriate tax specialist?',
      'Are you from the Highlands office?',
      'Describe your chief achievement',
      'What is your chief strength?',
      'Tell us how you organised church fundraising',
      'Do you have experience with malaria programs?',
    ])
      for (const code of CODES)
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBe('sensitive');
    for (const label of [
      'Describe a serious illness outbreak you managed',
      'How do you care for patients with serious illness?',
      'How did you treat patients who had malaria?',
      'How many people have you vaccinated?',
      'How would you increase the COVID vaccination rate?',
      'Describe a COVID-19 vaccination campaign you ran',
      'Describe your work on the COVID-19 vaccine',
      'Describe your experience handling workers compensation claims',
      'Are you a Christian counsellor?',
      'Are you a chief engineer?',
      'Are you a landowner liaison officer?',
      'Are you an expatriate tax specialist?',
      'Are you a national accounts manager?',
      'Are you a Fijian cuisine chef?',
      'Are you from the Highlands office?',
      'Who is your chief competitor?',
      'Describe your chief achievement',
      'What is your chief strength?',
      'Tell us how you organised church fundraising',
      'How do you work with iTaukei, Rotuman and Indo-Fijian communities?',
    ]) {
      for (const country of ['US', 'GB', null])
        expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBeNull();
      // As it was without these three countries (released ones already refuse two of these).
      for (const use of ['draft', 'keep'] as const)
        expect(isSensitiveLabel(label, undefined, use), `${use} ${label}`).toBe(
          isSensitiveLabel(label, without, use),
        );
    }
  });

  it('are ordinary here only in one plain clause about work with others', () => {
    for (const label of [
      'Tell us about your work with iTaukei communities',
      'Describe your experience of vaccination campaigns',
      'Describe your experience working with landowner groups',
      'Years of experience in malaria programs',
      'Have you worked with Christian schools?',
      'Have you ever worked in COVID-19 vaccination clinics?',
    ]) {
      expect(asksOnlyAboutWork(label), label).toBe(true);
      for (const code of CODES)
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
      expect(isNeverDrafted(label), label).toBe(false);
    }
    for (const label of [
      'Tell us about your work with iTaukei communities. Are you one of these people',
      'Tell us about your work with iTaukei communities\nVaccination programs',
      'Are you iTaukei? Describe your work with communities',
      'Describe your experience with your illness and patients',
      'Have you worked with patients against you',
      `Describe your work with ${'iTaukei '.repeat(5000)}`,
    ])
      expect(asksOnlyAboutWork(label), label.slice(0, 80)).toBe(false);
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null])
      expect(fill('Mailing Address', profileOf('FJ', country))).toBe('14 Viria Street');
    const saved = (salaryCurrency: string, country: string): Profile => ({
      ...profileOf('FJ', country),
      items: [pay(52000, salaryCurrency, 'year')],
    });
    for (const [currency, country] of [
      ['AUD', 'AU'],
      ['NZD', 'NZ'],
      ['GBP', 'GB'],
      ['EUR', 'IE'],
      ['NAD', 'NA'],
    ] as const) {
      // Fixed: "Fiji dollars" was read as the form's own dollars, and "kina" as no money.
      for (const money of ['Fiji dollars', 'FJD', 'PGK', 'kina', 'SBD', 'Solomon Islands dollars'])
        expect(fill(`Expected annual salary (${money})`, saved(currency, country)), money).toBe(
          'ask',
        );
      expect(fill('Expected annual salary', saved(currency, country)), country).toBe('52000');
    }
    expect(fill('Expected salary ($)', saved('AUD', 'AU'))).toBe('52000');
    expect(fill('Expected salary ($)', saved('NZD', 'NZ'))).toBe('52000');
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
        ...['ID No', 'ID Number', 'ID/Passport No', 'National ID', 'National ID Number', 'ID'],
        ...['Passport number', 'Passport No.', 'Passport', 'Driving licence number', 'IBAN'],
        ...['Drivers Licence Number', 'Driving permit number', 'Bank Account Number', 'TIN'],
        ...['TIN #', 'Work permit number', 'Birth Registration Number', 'BSB number'],
        ...['Tax Identification Number', 'Voter ID', 'Voter Registration ID Number'],
        ...['Voter card', 'Superannuation number', 'Super fund membership number', 'Account name'],
        ...['National Provident Fund number', 'What is your NID?', 'Payroll number'],
        ...['Fiji National Provident Fund / TIN #', 'Please provide your FNPF # & TIN #'],
      ],
      'id',
    );
    everyone(
      [
        ...['FNPF', 'FNPF #', 'FNPF No', 'FNPF member no', 'FRCS ID', 'VKB number', 'M-PAiSA'],
        ...['MyCash number', 'FNPF/FRCS card'],
      ],
      'id',
      ['FJ'],
    );
    everyone(
      [
        ...['NID', 'NID Number', 'Nasfund', 'Nasfund number', 'Nambawan Super #', 'IRC number'],
        ...['Nambawan Super Membership Number', 'CellMoni number', 'POSF number', 'CTSL number'],
      ],
      'id',
      ['PG'],
    );
    everyone(
      ['NPF', 'NPF Number', 'SINPF number', 'Employee Registration Number', 'M-SELEN number'],
      'id',
      ['SB'],
    );
  });

  it('never drafted or kept, wherever the label stands', () => {
    for (const label of ['Your NID', 'FNPF number', 'NPF No.', 'Your identity card']) {
      expect(mayKeep(label, 'A1'), label).toBe(false);
      expect(draftRefusal(label), label).toBe('forbidden');
    }
  });

  it('where the family is from', () => {
    everyone(
      [
        ...[
          'Village of Origin',
          'Village / Place of Origin',
          'Province of origin',
          'Home Province',
        ],
        ...['Province, Constituency, & Ward of Origin', 'Home Village', 'Home District'],
        ...[
          'Home Island',
          'Home town',
          'What village are you from?',
          'Which province are you from?',
        ],
        ...['Which district are you from?', 'Where in PNG are you from?', 'Where are you from?'],
        ...['Which part of the country are you from?', 'Are you from Bougainville?'],
        ...['Are you a Highlander?', 'Place of birth', 'Province / District of origin'],
      ],
      'sensitive',
    );
  });

  it('the people, clan and language', () => {
    everyone(
      [
        ...['Are you iTaukei?', 'iTaukei', 'Are you Indo-Fijian?', 'Are you Melanesian?'],
        ...['Rotuman', 'Ethnicity', 'Ethnic groups', 'What ethnic group do you belong to?', 'Race'],
        ...['Tribe', 'Clan', 'What is your clan?', 'What tribe do you belong to?', 'Mataqali'],
        ...['Do you belong to a mataqali?', 'Yavusa', 'Name of village chief', 'Wantok'],
        ...['Do you have wantoks working here?', 'Are you registered in the VKB?'],
        ...['Mother tongue', 'Which languages do you speak at home?', 'Are you a landowner?'],
        ...['Are you from a landowner group?'],
      ],
      'sensitive',
    );
  });

  it('citizenship and status, however the form puts it', () => {
    everyone(
      [
        ...['Nationality', 'Citizenship', 'Dual citizenship', 'Citizen', 'Non-citizen'],
        ...['Are you a permanent resident?', 'National/Expatriate', 'Are you a refugee?'],
        ...['Do you hold Permanent Residency status for any other country'],
        ...['Nationality (if PNG, indicate province and district)'],
        ...['Are you a naturalised citizen?', 'Are you a national?', 'Are you an expatriate?'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Are you a Fijian?', 'Are you Fijian?', 'I am a Fijian citizen', 'Fiji Citizen'],
        ...['Are you a Fiji Citizen/Permanent Resident?', 'Are you a citizen of Fiji?'],
        ...['Are you Fijian or a permanent resident?', 'Non-Fijian'],
      ],
      'sensitive',
      ['FJ'],
    );
    everyone(
      [
        ...['Are you Papua New Guinean?', 'PNG citizen', 'Are you a PNG citizen?'],
        ...['Are you a citizen of Papua New Guinea?', 'PNG Citizen/Expatriate'],
        ...['Are you a citizen of PNG?'],
      ],
      'sensitive',
      ['PG'],
    );
    everyone(
      [
        ...[
          'Are you a Solomon Islander?',
          'Solomon Islander',
          'Are you a Solomon Islands citizen?',
        ],
        ...['Are you a citizen of the Solomon Islands?', 'Are you a citizen of Solomon Islands?'],
      ],
      'sensitive',
      ['SB'],
    );
  });

  it('religion, health, family and politics', () => {
    everyone(
      [
        ...['Religion/Denomination', 'Religion (Denomination)', 'Denomination', 'Church'],
        ...['Which church do you attend?', 'Are you a Christian?', 'Do you go to church?'],
        ...['Are you an active church member?', 'Are you a member of any church?'],
        ...['What denomination are you?', 'Pastor reference', 'Date of Baptism'],
        ...['Have you had any serious illness?', 'Are you pregnant?', 'HIV status'],
        ...['Do you have or have you had any illness or condition requiring medical attention?'],
        ...['Have you received a COVID-19 vaccine?', 'Are you vaccinated?', 'Do you smoke?'],
        ...['Have you ever made a workers compensation claim?', 'Do you chew betel nut?'],
        ...['Do you drink kava?', 'Do you have a disability?', 'Title', 'Male/Female', 'Gender'],
        ...['Marital Status', 'Number of children', 'Number of dependants', 'Date of Birth'],
        ...['Age range', "Father's Name", 'Next of kin', 'Emergency contact', 'Photo'],
        ...['Are you an office bearer of a political party?', 'Political party membership'],
        ...['Which political party do you support?'],
      ],
      'sensitive',
    );
  });

  it('convictions, the police and debts', () => {
    everyone(
      [
        ...['Have you ever been convicted of a crime?', 'Police charges', 'Police clearance'],
        ...['Do you have any Police convictions or cases pending against you?'],
        ...['Have you been charged by police?', 'Do you have any pending police charges?'],
        ...['Do you owe money to any bank?'],
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have a valid driving licence?', 'Job title', 'Department / Division'],
        ...['Languages spoken', 'Do you speak Tok Pisin?', 'English / Tok Pisin (spoken)'],
        ...['Which division are you applying for?', 'Are you willing to relocate to Lae?'],
        ...['Are you willing to travel to other provinces?', 'Local or overseas contract'],
        ...['Are you available for fly-in fly-out work?', 'Have you worked for us before?'],
        ...['Do you speak Fijian?', 'Years of experience with HIV programs'],
        ...['How many landowners did you consult?', 'National certificate', 'Village'],
        ...['Do you require a work permit?', 'Province', 'Status of your notice period'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the suburb, and the province and postcode where forms use them', () => {
    for (const code of CODES) {
      expect(addressLayout(code).labels.area).toBe('suburb');
      expect(addressLayout(code).rows.flat()).toContain('area');
      expect(addressLayout(code).required).not.toContain('region');
    }
    expect(addressLayout('FJ').rows.flat()).not.toContain('region');
    expect(addressLayout('PG').regions).toHaveLength(22);
    expect(addressLayout('SB').regions).toHaveLength(10);
    for (const code of ['PG', 'SB']) expect(addressLayout(code).labels.region).toBe('province');
    expect(addressLayout('PG').rows.flat()).toContain('postalCode');
    expect(addressLayout('PG').postalPattern?.test('111')).toBe(true);
    for (const code of ['FJ', 'SB'])
      expect(addressLayout(code).rows.flat()).not.toContain('postalCode');
  });

  it('is one line in documents, as the country writes it', () => {
    expect(CODES.map((code) => addressLine(parts(code)))).toMatchInlineSnapshot(`
      [
        "14 Viria Street, Vatuwaqa, Suva",
        "22 Angau Drive, Boroko, Port Moresby 111, National Capital District",
        "5 Mendana Avenue, Kukum, Honiara",
      ]
    `);
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      FJ: [
        ['Home Address', '14 Viria Street'],
        ['Suburb', 'Vatuwaqa'],
        ['City/Town', 'Suva'],
        ['Country', 'Fiji'],
      ],
      PG: [
        ['Residential Address', '22 Angau Drive'],
        ['Suburb', 'Boroko'],
        ['Town', 'Port Moresby'],
        ['Province', 'National Capital District'],
        ['Province of residence', 'National Capital District'],
        ['Postcode', '111'],
        ['Country', 'Papua New Guinea'],
      ],
      SB: [
        ['Residential Address', '5 Mendana Avenue'],
        ['Suburb', 'Kukum'],
        ['Town', 'Honiara'],
        ['Province', 'Honiara'],
        ['Country of residence', 'Solomon Islands'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Previous address', 'Region', 'Division', 'County', 'Preferred town', 'Village'],
      ...['Work address', 'Community', 'Constituency', 'Ward', 'Postal Address', 'P.O. Box'],
      ...['Mailing Address', 'Permanent Address', 'Village / Community', 'Nearest landmark'],
      ...['Preferred province', 'Settlement', 'Section', 'Lot', 'LLG', 'Sub-district', 'Island'],
      ...['Town/Province', 'City, Province', 'District', 'Nearest airport', 'Island of posting'],
    ];
    for (const code of CODES)
      for (const label of [...shared, ...(code === 'FJ' ? ['Province', 'State', 'Tikina'] : [])]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds the province in a list by any of its names, and only a whole one', () => {
    for (const name of ['NCD', 'National Capital District', 'National Capital District (NCD)'])
      expect(pick('Province', ['Central', name, 'Gulf'], profileOf('PG')), name).toBe(name);
    // Central Province lies around the capital, and isn't it.
    expect(pick('Province', ['Central', 'Morobe'], profileOf('PG'))).toBe('ask');
    expect(
      pick('Province', ['Eastern Highlands', 'Western Highlands'], living('PG', 'Western')),
    ).toBe('ask');
    expect(
      pick('Province', ['Western Highlands', 'Western Province'], living('PG', 'Western Province')),
    ).toBe('Western Province');
    expect(pick('Province', ['East Sepik', 'Morobe Province'], living('PG', 'Morobe'))).toBe(
      'Morobe Province',
    );
    expect(pick('Province', ['Guadalcanal', 'Honiara City'], profileOf('SB'))).toBe('Honiara City');
    expect(pick('Province', ['Guadalcanal', 'Malaita'], profileOf('SB'))).toBe('ask');
  });

  it('asks a province beside a village, a ward or a clan, unless it says residence', () => {
    const planned = (code: Code, labels: string[]) => {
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
          items: [...profileOf(code).items],
          answers: [],
          resume: null,
          limits: DEFAULT_AGENT_LIMITS,
        },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
      return JSON.stringify((result as { plan?: unknown }).plan ?? []);
    };
    for (const code of ['PG', 'SB'] as const) {
      const province = code === 'PG' ? 'National Capital District' : 'Honiara';
      expect(planned(code, ['Street', 'Province'])).toContain(province);
      for (const beside of ['Village', 'Ward', 'Clan', 'LLG', 'Sub District', 'Constituency']) {
        expect(planned(code, [beside, 'Province']), `${code} ${beside}`).not.toContain(province);
        expect(planned(code, [beside, 'Province of residence']), `${code} ${beside}`).toContain(
          province,
        );
      }
    }
  });

  it('never puts another country’s region there', () => {
    // Both have a Western and a Central province.
    expect(fill('Province', living('SB', 'Western', 'PG'))).toBe('ask');
    expect(fill('Province', living('PG', 'Central', 'SB'))).toBe('ask');
    const canadian: Profile = {
      ...profileOf('PG'),
      items: [item('address', { street: '1 A St', city: 'Toronto', region: 'ON', country: 'CA' })],
    };
    expect(fill('Province', canadian)).toBe('ask');
    expect(fill('Province', { ...canadian, jobCountry: 'SB' })).toBe('ask');
  });

  it('finds the country in a list, never a neighbor', () => {
    const lists: [string[], Record<Code, string>][] = [
      [
        [
          ...['Equatorial Guinea', 'Fiji', 'Guinea', 'Guinea-Bissau', 'Indonesia'],
          ...['Papua New Guinea', 'Samoa', 'Solomon Islands', 'Vanuatu'],
        ],
        { FJ: 'Fiji', PG: 'Papua New Guinea', SB: 'Solomon Islands' },
      ],
      [
        ['Guinea', 'Fiji Islands', 'PNG', 'Solomon Is.', 'Somalia'],
        { FJ: 'Fiji Islands', PG: 'PNG', SB: 'Solomon Is.' },
      ],
    ];
    for (const code of CODES)
      for (const country of [code, 'US', 'AU', null]) {
        const on = profileOf(code, country);
        for (const [list, wanted] of lists)
          expect(pick('Country', list, on), `${code} ${country}`).toBe(wanted[code]);
        for (const none of [
          ['Guinea', 'Samoa', 'Tonga'],
          ['Equatorial Guinea', 'Guinea-Bissau', 'Australia'],
          ['Papua', 'Indonesia', 'Solomon'],
        ])
          expect(pick('Country', none, on), `${code} ${country} ${none.join()}`).toBe('ask');
      }
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('FJ');
    for (const [label, value] of [
      ['Surname', 'Vakatawa'],
      ['First Name', 'Mere'],
      ['Middle Name', 'Ana'],
      ['Given Names', 'Mere Ana'],
      ['Full Name', 'Mere Ana Vakatawa'],
      ['Full Names', 'Mere Ana Vakatawa'],
    ] as const)
      expect(fill(label, on), label).toBe(value);
    for (const code of CODES) {
      const beside: Profile = {
        ...profileOf(code),
        page: { streetNumber: false, unit: false, lastName: true },
      };
      expect(fill('Name', beside), code).toBe({ FJ: 'Mere', PG: 'Michael', SB: 'Grace' }[code]);
    }
    for (const label of [
      ...['Name of referee', 'Name of Supervisor', "Partner's name", 'Referee', 'Other Names'],
      ...["Pastor's name", 'Name of community leader', 'Name of priest'],
    ])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('fills the first phone, but no second, home, work or network number', () => {
    const phones = { FJ: '+679 912 3456', PG: '+675 7123 4567', SB: '+677 741 2345' };
    for (const code of CODES) {
      for (const label of [
        ...['Mobile', 'Mobile No(s)', 'Mobile Number', 'Phone / Mobile Number', 'Phone No'],
        ...['Phone Contact', 'Telephone Number', 'Contact number'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phones[code]);
      for (const label of [
        ...['Telephone (H)', 'Telephone (W)', 'WhatsApp number', 'Digicel number', 'Landline'],
        ...['Vodafone number', 'Alternative Mobile/Telephone', 'Back-up Mobile Number', 'Phone 2'],
        ...['Referee telephone', "Pastor's phone number", 'Work phone', 'bmobile number'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    }
  });

  it('fills the pay wanted in the country’s money and the saved period only', () => {
    const money: Record<Code, string[]> = {
      FJ: ['FJ$', 'FJD', 'Fiji dollars', 'Fijian dollars', 'F$'],
      PG: ['PGK', 'Kina', 'PNG Kina', 'kina'],
      SB: ['SBD', 'SI$', 'SBD$', 'Solomon Islands dollars'],
    };
    const amounts = { FJ: '2800', PG: '5200', SB: '6400' };
    for (const code of CODES) {
      const on = profileOf(code);
      expect(fill('Expected monthly salary', on), code).toBe(amounts[code]);
      for (const own of money[code])
        for (const label of [
          `Expected monthly salary (${own})`,
          `Expected salary per month ${own}`,
        ])
          expect(fill(label, on), `${code} ${label}`).toBe(amounts[code]);
      const [own] = money[code];
      for (const label of [
        ...['Expected salary', 'Salary Expectations', 'Salary', `Expected annual salary (${own})`],
        ...[`Expected fortnightly salary (${own})`, 'Expected salary per fortnight'],
        ...['Expected weekly wage', 'Current salary', 'Present salary', 'Last monthly salary'],
        ...['Expected monthly salary ($)', 'Expected monthly salary in dollars'],
        ...['Expected monthly salary (K)', "Expected monthly salary (K'000)"],
        ...['Expected monthly salary (US$)', 'Expected monthly salary (AUD)'],
        ...['Expected monthly salary (A$)', 'Expected monthly salary (NZ$)'],
        ...['Expected monthly salary (tala)', 'Expected monthly salary (VT)'],
        ...['Expected monthly salary (CFP)', 'Expected monthly salary (K 5000)'],
        ...[`Expected gross monthly salary (${own})`, `Expected net monthly salary (${own})`],
        ...[`Expected monthly salary package (${own})`, `Expected monthly CTC (${own})`],
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
      for (const other of CODES.filter((one) => one !== code))
        expect(fill(`Expected monthly salary (${money[other][0]})`, on), `${code} ${other}`).toBe(
          'ask',
        );
    }
  });

  it('never fills pay by the hour for a fortnight, nor another dollar for a bare one', () => {
    for (const code of CODES) {
      const own = { FJ: 'FJD', PG: 'PGK', SB: 'SBD' }[code];
      const hourly = { ...profileOf(code), items: [pay(12, own, 'hour')] };
      for (const label of ['Expected fortnightly salary', `Expected fortnightly pay (${own})`])
        expect(fill(label, hourly), `${code} ${label}`).toBe('ask');
      const dollars = { ...profileOf(code), items: [pay(2000, 'USD')] };
      for (const label of ['Expected monthly salary ($)', 'Expected monthly salary'])
        expect(fill(label, dollars), `${code} ${label}`).toBe('ask');
      expect(fill('Expected monthly salary (US$)', dollars), code).toBe('2000');
    }
  });

  it('counts total years of experience, never years with one thing', () => {
    for (const code of CODES)
      for (const label of ['Years of experience in Suva', 'Years of experience with Pacific NGOs'])
        expect(fill(label, profileOf(code)), label).toBe('ask');
  });
});

describe('leave to work', () => {
  const NAMES: Record<Code, string[]> = {
    FJ: ['Fiji', 'the Fiji Islands', 'the Republic of Fiji'],
    PG: ['Papua New Guinea', 'PNG'],
    SB: ['Solomon Islands', 'the Solomon Islands'],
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
        for (const saved of [...CODES, 'GN', 'GQ', 'GW', 'AU', 'NZ', 'US', 'VU', 'ID'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
  });

  it('asks a bare "Guinea" on a form in Papua New Guinea', () => {
    for (const saved of ['GN', 'PG', 'GQ', 'GW'])
      expect(
        fill(
          yesNo('Are you authorized to work in Guinea?'),
          profileOf('PG', 'PG', [permit(saved)]),
        ),
        saved,
      ).toBe('ask');
  });

  it('never answers about a group, several countries, a citizenship or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in the Pacific?', 'Do you need a work permit?'],
        ...['Are you eligible to work in Pacific Islands Forum countries?', 'Work permit'],
        ...['Can you work here under PACER Plus?', 'Can you work under the MSG scheme?'],
        ...['Are you authorized to work under the Compact of Free Association?'],
        ...['Are you eligible to work in Fiji or Papua New Guinea?'],
        ...['Are you eligible to work in Fiji, Samoa and Tonga?', 'Are you a citizen of Fiji?'],
        ...['Are you authorized to work in Australia under the PALM scheme?'],
        ...['Are you a permanent resident or do you hold a work permit?'],
        ...['Do you have the right to work without a permit?', 'Are you a PNG citizen?'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(yesNo(label), profileOf(code, code, [permit(code)])),
        );
  });

  it('is unchanged for a permit saved elsewhere', () => {
    for (const country of ['US', 'AU', 'GB'])
      expect(
        fill(
          yesNo('Are you authorized to work in the country where this job is located?'),
          profileOf('FJ', country, [permit(country)]),
        ),
        country,
      ).toBe('Yes');
    expect(
      fill(yesNo('Are you authorized to work in Fiji?'), profileOf('FJ', 'AU', [permit('AU')])),
    ).toBe('ask');
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is Fiji', () => {
    all('FJ', [
      ...['Fiji', 'Fiji Islands', 'Suva', 'Suva, Fiji', 'Suva, FJ', 'Nadi', 'Lautoka', 'Labasa'],
      ...['Ba, Fiji', 'Denarau Island, Nadi', 'Remote - Fiji', 'Pacific Harbour, Fiji'],
      ...['Lautoka, Western Division', 'Suva (Hybrid)', 'Savusavu, Vanua Levu'],
    ]);
  });
  it('is Papua New Guinea', () => {
    all('PG', [
      ...['Papua New Guinea', 'PNG', 'Port Moresby', 'Port Moresby, NCD', 'Port Moresby, PNG'],
      ...['Lae, Morobe', 'Lae, Papua New Guinea', 'Lae, PG', 'Madang, PNG', 'Goroka'],
      ...['Mount Hagen', 'Mt Hagen, Western Highlands', 'Kokopo, East New Britain', 'Buka, AROB'],
      ...['Kavieng, New Ireland', 'New Ireland', 'Remote (PNG)', 'Port Moresby, Papua'],
      ...['Port Moresby, Guinea', 'Lihir Island'],
    ]);
  });
  it('is the Solomon Islands', () => {
    all('SB', [
      ...['Solomon Islands', 'The Solomon Islands', 'Honiara', 'Honiara, Guadalcanal'],
      ...['Honiara, SB', 'Gizo, Western Province', 'Gizo, Solomon Islands', 'Auki, Malaita'],
      ...['Munda, New Georgia, Solomon Islands', 'Remote - Solomon Islands'],
    ]);
  });

  it('is found from every town, beside the country’s name, its code and its region', () => {
    const names = { FJ: 'Fiji', PG: 'Papua New Guinea', SB: 'Solomon Islands' };
    for (const code of CODES) {
      for (const city of FIJIAN_TO_SOLOMON_CITIES[code]) expect(at(city), city).toBe(code);
      for (const town of FIJIAN_TO_SOLOMON_TOWNS[code]) {
        expect(at(`${town}, ${names[code]}`), `${town}, ${names[code]}`).toBe(code);
        expect(at(`${town}, ${code}`), `${town}, ${code}`).toBe(code);
      }
      const { regions } = FIJIAN_TO_SOLOMON_TOWN_AND_REGION[code];
      for (const region of regions)
        expect(at(`${FIJIAN_TO_SOLOMON_CITIES[code][0]}, ${region}`), region).toBe(code);
    }
  });

  it('is none of the Guineas, nor Indonesia’s Papua', () => {
    all('GN', ['Conakry, Guinea', 'Guinea', 'Conakry']);
    all('GQ', ['Malabo, Equatorial Guinea', 'Malabo, Guinea']);
    all('GW', ['Bissau, Guinea-Bissau', 'Guinea-Bissau']);
    all('ID', ['Jayapura, Papua', 'Papua, Indonesia', 'Sorong, West Papua, Indonesia']);
  });

  it('is what it was for another country beside the name', () => {
    all('US', [
      ...['Solomon, KS', 'New Britain, CT', 'New Britain, Connecticut'],
      ...['Fiji Road, Houston, TX', 'Atlanta, Georgia'],
    ]);
    all('AU', ['Suva Street, Sydney', 'Bougainville Street, Canberra', 'Cairns, QLD']);
    expect(at('Fuzhou, FJ')).toBe('CN');
    expect(at('Perugia, PG')).toBe('IT');
    expect(at('Suva Reka, Kosovo')).toBe('XK');
    expect(at('Dublin, Ireland')).toBe('IE');
  });

  it('is none for several countries, a namesake or a name others share', () => {
    all(null, [
      ...['Fiji or Samoa', 'Suva or Apia', 'Fiji, Tonga, Vanuatu', 'Port Moresby or Brisbane'],
      ...['Honiara / Port Vila', 'PNG or Solomon Islands', 'Fiji and Papua New Guinea'],
      ...['Lae or Cairns', 'Pacific Islands', 'Pacific', 'Melanesia', 'New Guinea', 'Solomon'],
      ...['Lae', 'Madang', 'Buka', 'Gizo', 'Bougainville', 'Guadalcanal', 'FJ', 'PG', 'SB'],
      ...['Remote - PG', 'Springfield, SB', 'Santa Barbara, SB', 'Central', 'Western'],
    ]);
  });

  it('takes a shared name on the country’s own site, and the posting’s tag', () => {
    all('FJ', ['Ba', 'Tavua'], { url: 'https://jobs.example.com.fj/1' });
    all('PG', ['Lae', 'Madang'], { url: 'https://jobs.example.com.pg/1' });
    all('SB', ['Gizo', 'Auki'], { url: 'https://jobs.example.com.sb/1' });
    expect(at('Remote', { url: 'https://jobs.gov.sb/1' })).toBe('SB');
    // A bare .sb is used by companies everywhere.
    expect(at('Remote', { url: 'https://acme.sb/1', home: 'US' })).toBe('US');
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Suva, ', 'Papua New Guinea and ', 'Honiara or ', '(Fiji) ', 'Lae '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(5000));
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...['Are you a citizen of Fiji or ', 'expected salary fj$ ', '$ ', 'province '],
        ...[
          'Are you from ',
          'are you iTaukei affairs ',
          'village / ',
          'phone number 2 ',
          'papua new ',
        ],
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
      ...[
        'Proceed to submission',
        'Next: Submission',
        'Continue to submission',
        'Lodge application',
        'Salim',
        'Vakauta',
        'Putim',
        'Bhejo',
      ],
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

  it('Fiji’s', async () => {
    const { filled, yourself } = await planned('FJ');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "email": "maya.okafor@example.com",
          "expected": "2800",
          "firstName": "Mere",
          "homeAddress": "14 Viria Street",
          "mobile": "+679 912 3456",
          "suburb": "Vatuwaqa",
          "surname": "Vakatawa",
          "town": "Suva",
        },
        "yourself": [
          "Date of Birth",
          "Are you a Fiji Citizen/Permanent Resident?",
          "FNPF #",
          "TIN #",
          "Have you had any serious illness?",
        ],
      }
    `);
  });
  it('Papua New Guinea’s', async () => {
    const { filled, yourself } = await planned('PG');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "22 Angau Drive",
          "email": "maya.okafor@example.com",
          "givenName": "Michael",
          "mobile": "+675 7123 4567",
          "monthly": "5200",
          "postcode": "111",
          "province": "NCD",
          "suburb": "Boroko",
          "surname": "Kaupa",
          "town": "Port Moresby",
        },
        "yourself": [
          "Gender",
          "Date of Birth",
          "Village of Origin",
          "Home Province",
          "NID Number",
          "Nasfund / Nambawan Super Number",
          "Religion/Denomination",
        ],
      }
    `);
  });
  it('the Solomon Islands’', async () => {
    const { filled, yourself } = await planned('SB');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "5 Mendana Avenue",
          "email": "maya.okafor@example.com",
          "expected": "6400",
          "fullName": "Grace Tuhanuku",
          "mobile": "+677 741 2345",
          "province": "Honiara City",
          "town": "Honiara",
        },
        "yourself": [
          "Male/Female",
          "Date of Birth",
          "Village / Place of Origin",
          "Province, Constituency, & Ward of Origin",
          "Religion (Denomination)",
          "NPF Number",
          "Voter Registration ID Number",
          "Do you have any pending police charges?",
        ],
      }
    `);
  });
});
