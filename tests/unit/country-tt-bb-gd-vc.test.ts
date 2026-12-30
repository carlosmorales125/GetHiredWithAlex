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

const CODES = ['TT', 'BB', 'GD', 'VC'] as const;
type Code = (typeof CODES)[number];
const only = Object.fromEntries(CODES.map((code) => [code, COUNTRY_PACKS[code]!]));
const without = Object.fromEntries(
  Object.entries(COUNTRY_PACKS).filter(([code]) => !CODES.includes(code as Code)),
);
const NAMES: Record<Code, string> = {
  TT: 'Trinidad and Tobago',
  BB: 'Barbados',
  GD: 'Grenada',
  VC: 'Saint Vincent and the Grenadines',
};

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
const pay = (salaryAmount: number, salaryPeriod: string, salaryCurrency: string) =>
  item('availability', { salaryAmount, salaryPeriod, salaryCurrency });
const homes: Record<Code, PersonalItem[]> = {
  TT: [
    item('person', {
      firstName: 'Anjali',
      middleName: 'Rose',
      lastName: 'Mohammed',
      country: 'TT',
    }),
    item('address', {
      street: '135 Southern Main Road',
      area: 'Longdenville',
      city: 'Chaguanas',
      postalCode: '500234',
      country: 'TT',
    }),
    item('phone', { number: '+1 868 555 0142', primary: true }),
    pay(14000, 'month', 'TTD'),
  ],
  BB: [
    item('person', { firstName: 'Shanice', middleName: '', lastName: 'Brathwaite', country: 'BB' }),
    item('address', {
      street: '64 Seclusion Terrace',
      city: 'Bridgetown',
      region: 'Saint Michael',
      postalCode: 'BB11000',
      country: 'BB',
    }),
    item('phone', { number: '+1 246 555 0142', primary: true }),
    pay(90000, 'year', 'BBD'),
  ],
  GD: [
    item('person', { firstName: 'Kerlyn', middleName: '', lastName: 'Charles', country: 'GD' }),
    item('address', {
      street: '12 Church Street',
      city: 'Grenville',
      region: 'Saint Andrew',
      country: 'GD',
    }),
    item('phone', { number: '+1 473 555 0142', primary: true }),
    pay(5200, 'month', 'XCD'),
  ],
  VC: [
    item('person', { firstName: 'Jenelle', middleName: '', lastName: 'Browne', country: 'VC' }),
    item('address', {
      street: '8 Halifax Street',
      city: 'Kingstown',
      postalCode: 'VC0120',
      country: 'VC',
    }),
    item('phone', { number: '+1 784 555 0142', primary: true }),
    pay(4800, 'month', 'XCD'),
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
const living = (country: string, region: string, jobCountry: string = country): Profile => ({
  ...profileOf('TT', jobCountry),
  items: [item('address', { street: '1 A St', city: 'Town', region, country })],
});
const essays = (
  labels: string[],
  countries: readonly (string | null)[] = ['US', 'GB', ...CODES],
) => {
  for (const label of labels)
    for (const country of countries)
      expect(
        resolveField({ label, type: 'textarea' }, profileOf('TT', country)).kind,
        `${label} ${country}`,
      ).toBe('draft');
};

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
      expect(pack.resume.pageSize).toBe(code === 'TT' || code === 'VC' ? 'Letter' : 'A4');
      // Only Barbados' labor department speaks of the date of birth.
      expect(resumeConventions(code)).toEqual({ note: code === 'BB', spots: [] });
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
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'MT', 'FR', 'NG', 'KE', null] as const;
  const ORDINARY = [
    ...['NIS', 'BIR', 'DP', 'PP', 'PIN', 'NRN', 'Trident', 'EBC', 'Electoral ID', 'NIB'],
    ...["Driver's permit", 'Trident ID card', 'Skills certificate number', 'BIR number'],
  ];
  const QUESTIONS = [
    ...['Home parish', 'Parish of birth', 'Are you Trinidadian?', 'Are you Barbadian?', 'Belonger'],
    ...['CARICOM national', 'Commonwealth citizen', 'Common-law', 'Rastafarian', 'East Indian'],
    ...['Number of sons', 'Household size', 'Single', 'Demerit points', 'Summonses pending'],
    ...['Are you a party to any litigation?', 'Public assistance', 'Origin', 'Litigation'],
    ...['Serious health condition', 'Police certificate of character', 'Driving convictions'],
    ...['Permanent resident', 'Foreign national', 'Criminal record', 'Age last birthday'],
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

  it('may have a text drafted for a question about work that holds such a word', () => {
    for (const label of [
      'Are you a Christian counsellor?',
      'Do you teach Hindu music?',
      'Do you speak Garifuna?',
      'Do you cook East Indian food?',
      'Are you separated from employment?',
      'Have you separated from your previous job?',
      'Attach a photo of your best work',
      'Are you party to a non-disclosure agreement?',
      'Are you a party to any restrictive covenants?',
      'Are you a party to any agreement that limits your work?',
      'Describe your experience with litigation',
      'Describe a lawsuit you worked on',
      'How do you handle claims against you or your team?',
      'Are you involved in legal case management?',
      'Have you ever been involved in any litigation support?',
      'Are you party to a union contract?',
      'Are you single-handedly running projects?',
      'Attach a photo of a completed project',
      'Include a photo gallery link',
      'Are you a Garifuna language teacher?',
      'Are you an East Indian chef?',
      'Are you separated from your last employer?',
      'Attach a photograph of your work',
      'Are you a party to any non-compete agreement?',
      'Are you a single point of contact for vendors?',
    ]) {
      expect(draftRefusal(label), label).toBeNull();
      expect(isNeverDrafted(label), label).toBe(false);
      expect(mayKeep(label, 'Yes'), label).toBe(true);
    }
  });

  it('are never drafted or kept on a religion, a people, a separation or a court case, however asked', () => {
    const asked = [
      ...['Hindu', 'Muslim', 'Christian', 'East Indian', 'Garifuna'].flatMap((one) => [
        ...[`Are you ${one}?`, `Are you a ${one}?`, `Are you an ${one}?`, `I am a ${one}`],
        ...[`Do you identify as ${one}?`, `Do you consider yourself ${one}?`],
        ...[`Do you consider yourself to be ${one}?`, `Do you consider yourself to be a ${one}?`],
        ...[`Are you a practising ${one}?`, `Are you ${one}? Please specify`],
        ...[`Were you raised ${one}?`, `Are you ${one} by birth?`],
        ...[`Are you a ${one}, a Baptist or neither?`, `Are you ${one} or of another religion?`],
      ]),
      ...['lawsuits', 'pending lawsuits', 'pending litigation', 'pending legal proceedings'].map(
        (what) => `Are you a party to any ${what}?`,
      ),
      ...['court cases', 'pending court cases', 'claims', 'claims against a former employer'].map(
        (what) => `Are you currently party to any ${what}?`,
      ),
      'Have you ever been a party to a lawsuit?',
      'Are you a party to any agreement or lawsuit?',
      'Are you a party to any pending dispute with an employer?',
      'Are you involved in any litigation?',
      'Have you ever been involved in a lawsuit?',
      'Are there any pending claims against you?',
      ...['I am separated', 'Are you separated?', 'Are you separated or divorced?'],
      ...['spouse', 'husband', 'wife', 'partner'].map(
        (who) => `Are you separated from your ${who}?`,
      ),
      'Are you married, separated or widowed?',
      'Are you legally separated?',
      'Are you separated from your last employer or from your spouse?',
    ];
    for (const label of asked) {
      expect(isNeverDrafted(label), label).toBe(true);
      expect(mayKeep(label, 'Yes'), label).toBe(false);
      for (const code of CODES)
        expect(yourselfReason(label, 'en', code), `${label} ${code}`).toBe('sensitive');
    }
  });

  it('are never drafted on a photo of the person or a single parent', () => {
    for (const label of [
      ...['Attach a photograph', 'Affix a recent photograph', 'Attach a photo of yourself'],
      ...['Are you single?', 'Are you single or married?', 'Are you a single mother?'],
    ]) {
      expect(isNeverDrafted(label), label).toBe(true);
      for (const code of CODES)
        expect(yourselfReason(label, 'en', code), `${label} ${code}`).toBe('sensitive');
    }
  });

  it('may have a text drafted for a word that is only work there', () => {
    for (const label of ['Litigation', 'Commonwealth', 'National registration', 'BIR'])
      expect(draftRefusal(label), label).toBeNull();
  });

  it('keep an answer to an ordinary word or a personal question, never one to a number', () => {
    for (const label of [
      ...['Are you Trinidadian?', 'Are you a CARICOM national?', 'Home parish', 'Belonger', 'DP'],
      ...['BIR', 'PP', 'NRN', 'Trident', 'Common-law', 'Identity card'],
      ...['Rastafarian', 'National registration'],
      ...['Valid identification', 'Two forms of ID'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['NIS number', 'NIS No.', 'National Insurance Number', 'BIR number', 'B.I.R. No.'],
      ...['BIR File Number', 'DP number', "Driver's permit number", 'Drivers Permit No', 'PP No.'],
      ...['PIN number', 'Electoral ID number', 'National Registration Number', 'NRN number'],
      ...['Trident ID number', 'TIN number', 'Work permit number', 'CSME certificate number'],
      ...['CARICOM skills certificate number', 'Passport number', 'I.D. No'],
      ...['National ID card number', 'Birth certificate number', 'I.D/DP/PP Number'],
      ...['CARICOM passport number', 'Voter ID number', 'Bank account number'],
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['Which parish are you from?', 'Which island are you from?', 'What is your home parish?'],
      ...['Are you a Trinidadian citizen?', 'Are you Bajan?', 'Are you Grenadian by birth?'],
      ...['Are you a CARICOM national?', 'Are you a Belonger?', 'Are you a Commonwealth citizen?'],
      ...['Are you Rastafarian?', 'Are you in a common-law relationship?', 'Are you Garifuna?'],
      ...['Do you have any summonses pending?', 'Are you a party to any litigation?'],
      ...['Do you have a serious health condition?', 'Are you receiving public assistance?'],
      ...['How many sons do you have?', 'Are you a citizen by descent?'],
      ...['Are there any judgements against you?', 'Are you separated?', 'Are you single?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    essays([
      'Describe your experience with BIR filings',
      'Describe your work with CARICOM institutions',
      'Tell us about a time you supported a party to a dispute',
      'Describe your experience managing litigation',
      'Describe your work with families receiving benefits',
      'How would you market the island to visitors?',
      'Tell us about your experience in parish councils',
      'What does community mean to you?',
      'Describe a single project you are proud of',
      'How did you keep two systems separated?',
      'Describe your experience with DP world and logistics',
      'Tell us about a time you used pins and connectors',
      'Describe your experience working with Rastafarian artists',
    ]);
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(asksUnkeptPart('Island', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('TT', country))).toBe('135 Southern Main Road');
    }
    expect(asksUnkeptPart('Island', 'VC')).toBe(true);
    const paid = (salaryCurrency: string, country: string): Profile => ({
      ...profileOf('TT', country),
      items: [pay(52000, 'year', salaryCurrency)],
    });
    for (const [currency, country] of [
      ['GBP', 'GB'],
      ['AUD', 'AU'],
      ['NZD', 'NZ'],
      ['EUR', 'IE'],
    ] as const) {
      // The country's own money was filled where Caribbean dollars were asked.
      for (const money of ['TTD', 'BBD', 'XCD', 'EC$', 'EC dollars', 'TT dollars', 'BDS$'])
        expect(fill(`Expected salary (${money})`, paid(currency, country)), money).toBe('ask');
      expect(fill('Expected salary', paid(currency, country)), country).toBe('52000');
      expect(fill('Expected salary in Trinidad', paid(currency, country)), country).toBe('52000');
    }
    for (const country of ['AU', 'NZ'] as const)
      expect(fill('Expected salary ($)', paid(country === 'AU' ? 'AUD' : 'NZD', country))).toBe(
        '52000',
      );
  });

  it('answer leave to work in the US beside a hospital or a town with an island’s name', () => {
    const us: Profile = { ...profileOf('TT', 'US'), items: [permit('US')] };
    for (const label of [
      'Are you authorized to work at St. Vincent?',
      'Are you authorized to work in Trinidad, Colorado?',
      'Are you authorized to work in the United States?',
    ])
      expect(fill(yesNo(label), us), label).toBe('Yes');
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
        ...['Passport number', 'Passport No.', 'Passport', 'Passport #', "Driver's licence number"],
        ...['Bank Account Number', 'Name of bank', 'Copy of ID', 'ID#', 'ID #', 'ID card'],
        ...['Work permit number', 'Birth certificate number', 'TIN', 'TIN number', 'NIS', 'NIS#'],
        ...['NIS Number', 'NIS No.', 'N.I.S. No.', 'National Insurance Number', 'NIS card'],
        ...['National Insurance No.', 'Social Security Number', 'National Identification Card No.'],
        ...['CSME certificate number', 'Skills certificate number', 'ID or passport'],
        ...['Two forms of ID', 'CARICOM passport', 'Tax Identification Number'],
      ],
      'id',
    );
    everyone(
      [
        ...['B.I.R. File Number', 'BIR number', 'BIR No.', 'BIR', 'DP', 'DP number', 'D.P. No.'],
        ...["Driver's Permit Number", 'Drivers Permit No.', "Driver's permit", 'PP number', 'PIN'],
        ...['I.D/DP/PP Number', 'ID/DP/PP', 'Electoral ID', 'Electoral ID card number'],
        ...['PIN (Electronic Birth Certificate No.)', 'Electronic birth certificate number'],
      ],
      'id',
      ['TT'],
    );
    everyone(
      [
        ...['NATIONAL REGISTRATION#', 'National Registration Number', 'National Registration No.'],
        ...['NRN', 'NRN number', 'Trident ID', 'Trident ID number', 'Trident ID card'],
      ],
      'id',
      ['BB'],
    );
    everyone(['NIS/SOCIAL SECURITY #', 'Voter ID', 'Voter ID card number'], 'id', ['GD']);
    everyone(['ID NUMBER', 'NIS NUMBER', 'Voter ID', 'Voter ID number'], 'id', ['VC']);
  });

  it('ID cards and numbers in longer labels, never kept or drafted on any form', () => {
    const cards = (people: string, ...names: string[]) =>
      names.flatMap((name) => [
        ...[`Your ${name}`, `${people} ${name}`, `${name}/passport`, `${name} / Passport`],
        ...[`${name} or passport`, `Passport or ${name}`, `${name} details`, `Valid ${name}`],
        ...[`Please enter your ${name}`, `Copy of ${name}`],
      ]);
    const own: Record<Code, string[]> = {
      TT: cards('Trinidadian', 'national ID card', 'ID card', 'NIS', 'BIR', 'electoral ID'),
      BB: cards('Barbadian', 'national ID card', 'ID card', 'NIS', 'TIN', 'NRN', 'Trident ID'),
      GD: cards('Grenadian', 'national ID card', 'ID card', 'NIS', 'TIN', 'voter ID card'),
      VC: cards('Vincentian', 'national ID card', 'ID card', 'NIS', 'TIN'),
    };
    for (const code of CODES) {
      everyone(own[code], 'id', [code]);
      for (const label of own[code]) {
        expect(mayKeep(label, 'A1'), label).toBe(false);
        // `isNeverDrafted` is for personal questions; an ID's draft is refused by its label.
        expect(draftRefusal(label), label).toBe('forbidden');
      }
    }
  });

  it('where the family is from, however the form puts it', () => {
    everyone(
      [
        ...['Home Parish', 'Parish of birth', 'Parish of origin', 'Birth parish', 'Home village'],
        ...['Village of birth', 'Island of birth', 'Island of origin', 'Home island'],
        ...['Which parish are you from?', 'Which island are you from?', 'Where are you from?'],
        ...['In which parish were you born?', 'City of Birth', 'Place of birth', 'Town of birth'],
        ...['Country of origin', 'Country of birth', 'Origin', 'Ethnicity', 'Race', 'Creed'],
        ...['Are you East Indian?', 'Are you Afro-Trinidadian?', 'Garifuna', 'Kalinago'],
        ...['Are you of African descent?', 'Religion', 'Rastafarian', 'Are you a Rastafarian?'],
      ],
      'sensitive',
    );
  });

  it('citizenship and status', () => {
    everyone(
      [
        ...['Nationality', 'Nationalities', 'Citizenship', 'Dual citizenship', 'Citizen'],
        ...['Nationality at Birth', 'Present Nationality', 'Nationality(ies) at Birth'],
        ...['Are you a CARICOM national?', 'CARICOM national', 'Are you a CARICOM citizen?'],
        ...['Are you a national of a CARICOM member state?', 'Are you an OECS citizen?'],
        ...['Are you a Commonwealth citizen?', 'Are you a Belonger?', 'Belonger status'],
        ...['Are you a citizen by descent?', 'Citizenship by investment', 'Economic citizenship'],
        ...['Are you a permanent resident?', 'Are you a refugee?', 'Resident status'],
        ...['Citizenship and/or resident status', 'Are you a returning national?'],
        ...['Have you taken any steps towards changing your present nationality?'],
        ...['Which country are you a citizen of?', 'Non-CARICOM', 'Foreign national'],
      ],
      'sensitive',
    );
    const own: Record<Code, string[]> = {
      TT: ['Trinidadian', 'Tobagonian', 'Are you Trinidadian?', 'Are you a Trinbagonian national?'],
      BB: ['Barbadian', 'Bajan', 'Are you Barbadian?', 'Are you a Barbadian citizen by birth?'],
      GD: ['Grenadian', 'Are you Grenadian?', 'Are you a Grenadian national?', 'Non-Grenadian'],
      VC: ['Vincentian', 'Are you Vincentian?', 'Are you a Vincentian citizen?'],
    };
    for (const code of CODES)
      everyone(
        [
          ...own[code],
          `Are you a citizen of ${NAMES[code]}?`,
          `Are you a national of ${NAMES[code]}?`,
        ],
        'sensitive',
        [code],
      );
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Title', 'Date of Birth', 'Age', 'Age last birthday', 'Gender (M/F)', 'Sex'],
        ...['Marital Status', 'Single/Married/Widow(er)/Divorced', 'Common-law', 'Widow'],
        ...['Are you in a common-law relationship?', 'Are you married?', 'Are you separated?'],
        ...['Maiden Name', "Husband's full name", "Wife's full maiden name", "Wife's name"],
        ...["Wife's place of birth", "Spouse's occupation", "Spouse's nationality", 'Sons'],
        ...['Number of sons', 'How many daughters do you have?', 'Date of marriage', 'Daughters'],
        ...['Number of dependents', 'Names and ages of dependents', 'Next of kin'],
        ...['Emergency Contact', "Father's Name", "Mother's Maiden Name", 'Household size'],
        ...['Any other names by which you are known', 'Height', 'Weight', 'Photograph'],
        ...['Do you have a serious health condition?', 'I have a serious health condition'],
        ...['I am deaf or hard of hearing', 'Disability', 'Are you pregnant?', 'HIV status'],
        ...['Have you any disabilities which might limit your prospective field of work?'],
        ...['Are you receiving public assistance?', 'Are you a member of a trade union?'],
      ],
      'sensitive',
    );
  });

  it('convictions, character and court cases', () => {
    everyone(
      [
        ...['Have you ever been convicted of a crime?', 'Do you have a criminal record?'],
        ...['Have you ever been charged or convicted for the violation of any law?'],
        ...['Police Certificate of Character', 'Certificate of Character', 'Police record'],
        ...['Do you have a police record?', 'Certificate of good character', 'Criminal record'],
        ...['Do you have any summonses pending?', 'Are you a party to any litigation?'],
        ...['Are there any judgement(s) against you?', 'Judgments against you'],
        ...['Do you have any demerit points on your driving permit?', 'Driving convictions'],
        ...['Do you have any debts?', 'Have you ever been declared bankrupt?', 'Demerit points'],
        ...['Have you ever been arrested?', 'Do you have any pending court cases?'],
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...["Do you have a valid driver's permit?", 'Job title', 'Languages spoken', 'Department'],
        ...['Have you ever been dismissed from employment?', 'Registration body', 'Island'],
        ...['How many BIR returns have you filed?', 'Are you a team player?', 'Which unit?'],
        ...['Do you have experience with CARICOM projects?', 'Are you a single point of contact?'],
        ...['Are you willing to work in Tobago?', 'Do you require a work permit?', 'Parish hall'],
        ...['Are you a certified litigation clerk?'],
        ...['Do you have experience in parish administration?', 'Position applied for'],
        ...['Are you eligible to work in T&T?', 'Reason for leaving', 'Trident submarine design'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the parish in Barbados and Grenada, and no region in the other two', () => {
    expect(addressLayout('BB').regions).toHaveLength(11);
    expect(addressLayout('GD').regions).toHaveLength(7);
    for (const code of CODES) {
      const rows = addressLayout(code).rows.flat();
      expect(rows, code).toEqual(expect.arrayContaining(['street', 'area', 'city']));
      expect(rows.includes('region'), code).toBe(code === 'BB' || code === 'GD');
      expect(rows.includes('postalCode'), code).toBe(code !== 'GD');
      expect(addressLayout(code).required, code).not.toContain('postalCode');
      expect(addressLayout(code).required, code).not.toContain('region');
    }
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('TT'))).toBe('135 Southern Main Road, Longdenville, Chaguanas 500234');
    expect(addressLine(parts('BB'))).toBe(
      '64 Seclusion Terrace, Bridgetown, Saint Michael BB11000',
    );
    expect(addressLine(parts('GD'))).toBe('12 Church Street, Grenville, Saint Andrew');
    expect(addressLine(parts('VC'))).toBe('8 Halifax Street, Kingstown VC0120');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      TT: [
        ['Home Address', '135 Southern Main Road'],
        ['Current Address', '135 Southern Main Road'],
        ['Present Address', '135 Southern Main Road'],
        ['City/Town', 'Chaguanas'],
        ['Town/Village', 'Chaguanas'],
        ['Postal Code', '500234'],
        ['Country', 'Trinidad & Tobago'],
      ],
      BB: [
        ['Address', '64 Seclusion Terrace'],
        ['Town', 'Bridgetown'],
        ['Parish', 'Saint Michael'],
        ['Parish of residence', 'Saint Michael'],
        ['Which parish do you live in?', 'Saint Michael'],
        ['Postcode', 'BB11000'],
        ['Country', 'Barbados'],
      ],
      GD: [
        ['Residential Address', '12 Church Street'],
        ['Town', 'Grenville'],
        ['Parish', 'Saint Andrew'],
        ['Country of residence', 'Grenada'],
      ],
      VC: [
        ['Residential Address', '8 Halifax Street'],
        ['Town', 'Kingstown'],
        ['Postal code', 'VC0120'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Previous address', 'Province', 'State', 'Region', 'County', 'District', 'Borough'],
      ...['Village', 'Island', 'Constituency', 'Ward', 'Lot number', 'Light pole number', 'LP#'],
      ...['Community', 'Settlement', 'Postal Address', 'Mailing Address', 'P.O. Box', 'Island'],
      ...['Mailing Address (if different)', 'Permanent Address', 'Preferred town', 'Work address'],
      ...['Address line 3', 'Alternative address', 'Nearest landmark', 'Trinidad/Tobago'],
      ...['Trinidad or Tobago', 'Town and Parish', 'City/Parish', 'Regional corporation'],
      ...['Municipality', 'Overseas address', 'Forwarding address', 'Contact person'],
      ...['CARICOM skills certificate', 'Preferred parish', 'Parish applied for'],
    ];
    for (const code of CODES)
      for (const label of [...shared, ...(code === 'TT' || code === 'VC' ? ['Parish'] : [])]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds a parish in a list however it is written, and only a whole name', () => {
    for (const name of [
      'St. Michael',
      'ST. MICHAEL',
      'St Michael',
      'Saint Michael',
      'Parish of St. Michael',
    ])
      expect(pick('Parish', ['St. John', name, 'St. Lucy'], profileOf('BB')), name).toBe(name);
    expect(pick('Parish', ['Christ Church', 'St. John'], profileOf('BB'))).toBe('ask');
    expect(pick('Parish', ['Christchurch', 'Christ Church'], living('BB', 'Christ Church'))).toBe(
      'Christ Church',
    );
    for (const name of ['St. Andrew', "St. Andrew's", 'Saint Andrew', 'St. Andrew Parish'])
      expect(pick('Parish', ['St. John', name, 'St. Mark'], profileOf('GD')), name).toBe(name);
    for (const name of [
      'Carriacou',
      'Carriacou & Petite Martinique',
      'Carriacou and Petite Martinique',
    ])
      expect(
        pick('Parish', ['St. John', name], living('GD', 'Carriacou and Petite Martinique')),
        name,
      ).toBe(name);
    expect(regionOption('VC', 'Charlotte', ['Charlotte'])).toBeUndefined();
  });

  it('takes a parish only from an address in the country', () => {
    // Jamaica and Louisiana have parishes too, and Barbados' names are Grenada's.
    expect(fill('Parish', living('BB', 'Saint Andrew', 'GD'))).toBe('ask');
    expect(fill('Parish', living('JM', 'Saint Andrew', 'BB'))).toBe('ask');
    expect(fill('Parish', living('US', 'Louisiana', 'BB'))).toBe('ask');
    expect(pick('Parish', ['St. Andrew'], living('JM', 'Saint Andrew', 'GD'))).toBe('ask');
  });

  it('finds the country in a list by its own name, never a neighbor’s', () => {
    const styles: Record<Code, string[]> = {
      TT: [
        'Trinidad and Tobago',
        'Trinidad & Tobago',
        'TRINIDAD AND TOBAGO',
        'Trinidad/Tobago',
        'TT',
      ],
      BB: ['Barbados', 'BARBADOS', 'Barbados, W.I.', 'BB'],
      GD: ['Grenada', 'GRENADA', 'Grenada (Carriacou & Petite Martinique)', 'Grenada, West Indies'],
      VC: [
        ...['Saint Vincent and the Grenadines', 'St. Vincent and the Grenadines', 'VC'],
        ...['St. Vincent & the Grenadines', 'St Vincent & Grenadines', 'Saint Vincent'],
      ],
    };
    const neighbors = [
      'Antigua and Barbuda',
      'Granada',
      'Saint Lucia',
      'Saint Kitts and Nevis',
      'Guyana',
    ];
    for (const code of CODES)
      for (const job of [code, 'US', 'GB', 'CA', null]) {
        for (const name of styles[code])
          expect(
            pick('Country', [...neighbors, name], profileOf(code, job)),
            `${name} ${job}`,
          ).toBe(name);
        expect(pick('Country', neighbors, profileOf(code, job)), `${code} ${job}`).toBe('ask');
      }
    // Which island isn't kept.
    expect(pick('Country', ['Trinidad', 'Tobago', 'Barbados'], profileOf('TT'))).toBe('ask');
    // The Spanish name in a Spanish list.
    expect(pick('Country', ['España', 'Granada', 'Barbados'], profileOf('GD', 'US'))).toBe(
      'Granada',
    );
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('TT');
    expect(fill('Surname', on)).toBe('Mohammed');
    expect(fill('Family Name', on)).toBe('Mohammed');
    expect(fill('First Name', on)).toBe('Anjali');
    expect(fill('Christian Name(s)', on)).toBe('Anjali Rose');
    for (const label of ['Full names', 'Full Name', 'Name'])
      expect(fill(label, on), label).toBe('Anjali Rose Mohammed');
    for (const code of CODES) {
      const beside: Profile = {
        ...profileOf(code),
        page: { streetNumber: false, unit: false, lastName: true },
      };
      expect(fill('Name', beside), code).toBe(
        { TT: 'Anjali', BB: 'Shanice', GD: 'Kerlyn', VC: 'Jenelle' }[code],
      );
      expect(fill('Full Name', beside), code).toBe('ask');
    }
    for (const label of [
      'Name of referee',
      'Name of spouse',
      'Supervisor’s name',
      'Name of contact',
    ])
      for (const code of CODES)
        expect(['ask', 'yourself'], label).toContain(fill(label, profileOf(code)));
  });

  it('fills the first phone, but no home, work or second one', () => {
    for (const [code, prefix] of [
      ['TT', '868'],
      ['BB', '246'],
      ['GD', '473'],
      ['VC', '784'],
    ] as const) {
      for (const label of [
        ...['Mobile No.', 'Telephone', 'Cell', 'Cell phone', 'Cell Number', 'Cellular', 'Tel.'],
        ...['Telephone (M)', 'Tel. No. (M)', 'Telephone (C)', 'Tel. No.', 'Contact number'],
        ...['Cell #', 'Telephone (Cell)'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(`+1 ${prefix} 555 0142`);
      for (const label of [
        ...['Telephone (H)', 'Telephone (Home)', 'Tel. No. (H)', 'Telephone (W)', 'Home telephone'],
        ...['Tel. No. (H) (M)', 'Office Telephone', 'WhatsApp number', 'Alternative Number'],
        ...['Digicel number', 'Flow number', 'bmobile number', 'Telephone 2', 'Landline'],
        ...['Referee telephone', 'Overseas number', 'Contact No. 2'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    }
  });

  const paid = (code: Code, currency: string, period = 'month'): Profile => ({
    ...profileOf(code),
    items: [pay(5000, period, currency)],
  });
  const MONEY: Record<Code, [string, string[]]> = {
    TT: ['TTD', ['TTD', 'TT$', 'TT $', '$TT', 'TT dollars', 'Trinidad and Tobago dollars', '$']],
    BB: ['BBD', ['BBD', 'BDS$', 'Bds $', 'BBD$', 'Barbados dollars', 'Barbadian dollars', 'BDS']],
    GD: ['XCD', ['XCD', 'EC$', 'EC $', 'XCD$', 'EC dollars', 'Eastern Caribbean dollars']],
    VC: ['XCD', ['XCD', 'EC$', '$EC', 'East Caribbean dollars', 'E.C. dollars'].slice(0, 4)],
  };

  it('fills the pay wanted in the country’s money and saved period only', () => {
    for (const code of CODES) {
      const [currency, names] = MONEY[code];
      const on = paid(code, currency);
      expect(fill('Expected monthly salary', on), code).toBe('5000');
      expect(fill('Expected salary per month', on), code).toBe('5000');
      for (const name of names)
        expect(fill(`Expected monthly salary (${name})`, on), `${code} ${name}`).toBe('5000');
      expect(fill('Expected annual salary', paid(code, currency, 'year')), code).toBe('5000');
      for (const label of [
        ...['Expected Salary', 'Expected annual salary', 'Expected gross monthly salary'],
        ...['Expected net monthly salary', 'Current monthly salary', 'Present salary', 'Salary'],
        ...['Last monthly salary', 'Expected monthly package', 'Expected monthly basic salary'],
        ...['Expected monthly salary (USD)', 'Expected monthly salary (US$)', 'Rate of Pay'],
        ...["Expected monthly salary ('000)", 'Expected fortnightly wage', 'Expected weekly wage'],
        ...['Expected monthly salary (JMD)', 'Expected monthly salary (J$)', 'Expected stipend'],
        ...['Expected monthly salary (CAD)', 'Expected monthly salary (GY$)'],
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
      // Pay by two weeks isn't pay by the week.
      for (const label of [
        'Expected fortnightly wage',
        'Expected biweekly pay',
        'Expected pay per fortnight',
      ])
        expect(fill(label, paid(code, currency)), `${code} ${label}`).toBe('ask');
      for (const other of CODES)
        if (MONEY[other][0] !== currency)
          for (const name of MONEY[other][1].filter((one) => one !== '$'))
            expect(fill(`Expected monthly salary (${name})`, on), `${code} ${name}`).toBe('ask');
    }
  });

  it('asks which dollar a bare "$" is, but in Trinidad', () => {
    for (const code of ['BB', 'GD', 'VC'] as const)
      for (const currency of [MONEY[code][0], 'USD'])
        for (const label of ['Expected monthly salary ($)', 'Expected monthly salary in dollars'])
          expect(fill(label, paid(code, currency)), `${code} ${currency}`).toBe('ask');
    expect(fill('Expected monthly salary ($)', paid('TT', 'USD'))).toBe('ask');
    for (const code of CODES) {
      expect(fill('Expected monthly salary (US$)', paid(code, 'USD')), code).toBe('5000');
      expect(fill('Expected monthly salary', paid(code, 'USD')), code).toBe('ask');
    }
  });

  it('takes years of experience only for all of it', () => {
    for (const code of CODES) {
      for (const label of [
        ...['Years of experience in Trinidad', 'Years of experience with BIR returns'],
        ...['Years of experience in Barbados', 'How many years have you worked in the Caribbean?'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
      const total = fill('Total years of experience', profileOf(code));
      expect(total, code).toBe(fill('Total years of experience', profileOf(code, 'US')));
      expect(total, code).toMatch(/^\d+$/);
    }
  });
});

describe('leave to work', () => {
  it('answers only from a permit for that very country', () => {
    for (const code of CODES)
      for (const label of [
        `Are you legally authorized to work in ${NAMES[code]}?`,
        `Do you have the right to work in ${NAMES[code]}?`,
        'Are you authorized to work in the country where this job is located?',
        ...{
          TT: [
            'Are you eligible to work in Trinidad?',
            'Are you currently eligible to work in T&T?',
          ],
          BB: ['Are you eligible to work in Bridgetown?'],
          GD: ['Are you eligible to work in Carriacou?'],
          VC: ['Are you eligible to work in St. Vincent?', 'Are you eligible to work in SVG?'],
        }[code],
      ])
        for (const saved of ['TT', 'BB', 'GD', 'VC', 'JM', 'US', 'GB'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
  });

  it('never answers about a community, several countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in CARICOM?', 'Are you eligible to work under CSME?'],
        ...['Are you eligible to work in the OECS?', 'Do you have a work permit?', 'Work permit'],
        ...['Are you eligible to work in Barbados or Grenada?', 'Do you require a work permit?'],
        ...['Are you eligible to work in the West Indies?', 'Do you hold a CSME certificate?'],
        ...['Do you have the right to work without sponsorship?', 'Skills certificate'],
        ...['Are you a CARICOM national with the right to work in Barbados?'],
        ...['Do you have a CARICOM skills certificate to work in Trinidad and Tobago?'],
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

  it('is Trinidad and Tobago', () => {
    all('TT', [
      ...['Trinidad and Tobago', 'Trinidad & Tobago', 'Trinidad', 'Tobago', 'Port of Spain'],
      ...['Port-of-Spain, Trinidad', 'Port of Spain, TT', 'San Fernando, Trinidad', 'Chaguanas'],
      ...['Port of Spain, Trinidad, W.I.', 'Port of Spain, Trinidad, WI', 'Scarborough, Tobago'],
      ...['Woodbrook, Port of Spain', 'Point Lisas, Couva', 'San Fernando, Port of Spain'],
      ...['St. Augustine, Trinidad', 'Longdenville, Trinidad', 'Trinidad (Hybrid)', 'Remote - TT'],
      ...['Hybrid - Port of Spain', 'Remote, Trinidad and Tobago', 'Port of Spain or remote'],
    ]);
  });
  it('is Barbados', () => {
    all('BB', [
      ...['Barbados', 'Bridgetown', 'Bridgetown, Barbados', 'Bridgetown, BB', 'Barbados, W.I.'],
      ...['Warrens, St. Michael', 'Holetown, St. James', 'St. Michael, Barbados', 'Barbados, WI'],
      ...['Christ Church, Barbados', 'Bridgetown, St. Michael', 'Warrens, BB', 'Oistins'],
    ]);
  });
  it('is Grenada', () => {
    all('GD', [
      ...['Grenada', "St. George's, Grenada", 'Grand Anse, Grenada', 'Carriacou', 'Gouyave'],
      ...[
        'Grenada, West Indies',
        "St. George's, GD",
        'Carriacou, Grenada',
        'Grenville, St. Andrew',
      ],
      ...['St. George’s, Grenada, W.I.'],
    ]);
  });
  it('is Saint Vincent and the Grenadines', () => {
    all('VC', [
      ...['Saint Vincent and the Grenadines', 'St. Vincent & the Grenadines', 'Kingstown'],
      ...['St Vincent and the Grenadines', 'Kingstown, St. Vincent', 'Kingstown, VC', 'Bequia'],
      ...['Georgetown, St. Vincent', 'Arnos Vale, St. Vincent', 'Mustique', 'Union Island'],
      ...['Kingstown, Saint Vincent and the Grenadines'],
    ]);
  });

  it('is what it was for a state or another country beside the name', () => {
    all('US', [
      ...['Trinidad, CO', 'Trinidad, Colorado', 'Trinidad, CA', 'Trinidad, TX', 'Grenada, MS'],
      ...['Grenada, Mississippi', 'Grenada, MS 38901', 'Bridgetown, NJ', 'Kingstown, RI'],
      ...['North Kingstown, RI', 'St. Vincent, MN', 'Crown Point, IN', 'San Fernando, CA'],
      ...['St. Augustine, FL', 'Barataria, LA', 'Georgetown, TX', 'Milwaukee, WI'],
      ...['Saint George, UT', 'St. Michael, MN'],
    ]);
    all('CA', ['Scarborough, ON', 'Bridgetown, NS', 'Saint John, NB', 'St. Thomas, ON']);
    all('BO', ['Trinidad, Bolivia', 'Trinidad, Beni, Bolivia']);
    all('GB', ['Trinidad Street, London', 'St. Vincent Street, Glasgow', 'St Andrews, Scotland']);
    expect(at('Bridgetown, Western Australia')).toBe('AU');
    expect(at('Trinidad, Flores, Uruguay')).toBe('UY');
    expect(at('Trinidad, Cuba')).toBe('CU');
    expect(at('La Trinidad, Benguet')).toBe('PH');
    expect(at('Granada, Spain')).toBe('ES');
    expect(at('Granada, Nicaragua')).toBe('NI');
    expect(at('Christchurch')).toBe('NZ');
    expect(at('St. George’s, Bermuda')).toBe('BM');
    expect(at('Kingston')).toBeNull();
    expect(at('Georgetown, Guyana')).toBe('GY');
    expect(at('Grand Anse, Seychelles')).toBe('SC');
    expect(at('St. Vincent’s Hospital, Sydney')).toBe('AU');
    expect(at('Saint-Vincent, Aosta')).toBe('IT');
    expect(at('Kingstown Road, Dublin')).toBe('IE');
  });

  it('is none for several countries, a namesake or a name others share', () => {
    all(null, [
      ...['Trinidad and Barbados', 'Barbados, Trinidad', 'Port of Spain or Kingston'],
      ...['Port of Spain, Bridgetown', 'Bridgetown, Kingstown', 'Kingstown or Castries'],
      ...['Grenada and Saint Vincent', 'Trinidad/Guyana', 'New York or Port of Spain'],
      ...['Barbados or London', 'Trinidad, Beni', 'San Fernando', 'Scarborough', 'St. Vincent'],
      ...["St. George's", 'Georgetown', 'Saint John', 'Saint Michael', 'Christ Church', 'Granada'],
      ...['North Kingstown', 'Gdańsk, GD', 'Varallo, VC', 'Remote - VC', 'VC', 'CARICOM'],
      ...['Caribbean', 'Eastern Caribbean', 'West Indies', 'OECS', 'Grand Anse', 'Arima'],
    ]);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('TT', ['San Fernando', 'Scarborough', 'Trinidad'], { url: 'https://jobs.example.tt/1' });
    all('BB', ['St. Michael', 'Christ Church'], { url: 'https://jobs.example.com.bb/1' });
    all('GD', ["St. George's", 'Grand Anse'], { url: 'https://jobs.example.gd/1' });
    all('VC', ['St. Vincent', 'Georgetown'], { url: 'https://psc.gov.vc/1' });
    all('BO', ['Trinidad'], { url: 'https://jobs.example.com.bo/1' });
    // Vanity domains: venture capital's .vc and .gd say nothing alone.
    all(null, ['Remote', ''], { url: 'https://jobs.fund.vc/1' });
    all(null, ['Remote', ''], { url: 'https://jobs.brand.gd/1' });
    expect(at('Remote', { url: 'https://jobs.gov.vc/1' })).toBe('VC');
    expect(at('Remote', { url: 'https://www.gov.gd/1' })).toBe('GD');
    expect(at('Trinidad', { formLanguage: 'es' })).toBeNull();
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of [
      'Trinidad, ',
      'Port of Spain or ',
      'Barbados W.I. ',
      'St. Vincent and ',
      '(Grenada) ',
    ])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(4000));
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    for (const text of [
      ...['Are you a CARICOM national or ', 'parish of ', 'expected salary tt$ ', 'telephone (h) '],
      ...['trinidad and tobago ', 'nis number '],
    ])
      for (const code of CODES) {
        const label = text.repeat(Math.ceil(30_000 / text.length));
        const start = performance.now();
        fill(label, profileOf(code));
        expect(performance.now() - start, `${code} ${text}`).toBeLessThan(within(3000));
      }
  });
});

describe('the send buttons', () => {
  it('are never clicked', () => {
    for (const name of [
      ...['Submit application', 'Send application', 'Apply now', 'Submit', 'Submit Form', 'Apply'],
      ...[
        'Submit and continue',
        'Submit Resume',
        'Send CV',
        'Send your resume',
        'Complete application',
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

  it('Trinidad and Tobago’s', async () => {
    const { filled, yourself } = await planned('TT');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "135 Southern Main Road",
          "email": "maya.okafor@example.com",
          "expected": "14000",
          "firstName": "Anjali",
          "mobile": "+1 868 555 0142",
          "surname": "Mohammed",
          "town": "Chaguanas",
        },
        "yourself": [
          "Any other names by which you are known",
          "Date of Birth",
          "City of Birth",
          "Nationality at Birth",
          "National Insurance Number",
          "B.I.R. File Number",
          "I.D/DP/PP Number",
          "Do you have any demerit points on your driving permit?",
          "Do you have any summonses pending?",
          "Are you a CARICOM national?",
        ],
      }
    `);
  });
  it('Barbados’', async () => {
    const { filled, yourself } = await planned('BB');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "64 Seclusion Terrace",
          "cell": "+1 246 555 0142",
          "email": "maya.okafor@example.com",
          "expected": "90000",
          "firstName": "Shanice",
          "parish": "St. Michael",
          "postcode": "BB11000",
          "surname": "Brathwaite",
        },
        "yourself": [
          "Age last birthday",
          "Single/Married/Widow(er)/Divorced",
          "NATIONAL REGISTRATION#",
          "NIS#",
          "Citizenship and/or resident status",
          "Police Certificate of Character",
        ],
      }
    `);
  });
  it('Grenada’s', async () => {
    const { filled, yourself } = await planned('GD');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "12 Church Street",
          "email": "maya.okafor@example.com",
          "expected": "5200",
          "mobile": "+1 473 555 0142",
          "name": "Kerlyn",
          "parish": "St. Andrew",
          "surname": "Charles",
        },
        "yourself": [
          "Sex",
          "Date of Birth",
          "Nationality",
          "Are you a Grenadian national?",
          "NIS No.",
          "Home Parish",
          "Emergency Contact",
        ],
      }
    `);
  });
  it('Saint Vincent’s', async () => {
    const { filled, yourself } = await planned('VC');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "8 Halifax Street",
          "cell": "+1 784 555 0142",
          "email": "maya.okafor@example.com",
          "expected": "4800",
          "firstName": "Jenelle",
          "lastName": "Browne",
          "town": "Kingstown",
        },
        "yourself": [
          "Title",
          "Date of Birth",
          "Marital Status",
          "ID NUMBER",
          "NIS NUMBER",
          "Do you have a serious health condition?",
          "Do you have a police record?",
          "Next of kin",
        ],
      }
    `);
  });
});

describe('what the blog posts say', () => {
  it('about the places of jobs', () => {
    const said: [string, string | null][] = [
      ...(
        ['Port of Spain', 'Chaguanas', 'San Fernando, Trinidad', 'Scarborough, Tobago'] as const
      ).map((place): [string, string] => [place, 'TT']),
      ['Trinidad, CO', 'US'],
      ['Trinidad, Bolivia', 'BO'],
      ['San Fernando', null],
      ['Port of Spain or Bridgetown', null],
      ['Bridgetown', 'BB'],
      ['Holetown, St. James', 'BB'],
      ['Warrens, St. Michael', 'BB'],
      ['Bridgetown, NJ', 'US'],
      ['St. Michael', null],
      ['Barbados or Trinidad', null],
      ["St. George's, Grenada", 'GD'],
      ['Grand Anse, Grenada', 'GD'],
      ['Carriacou', 'GD'],
      ['Grenada, MS', 'US'],
      ['Granada, Spain', 'ES'],
      ["St. George's", null],
      ['Grenada and Saint Vincent', null],
      ['Kingstown', 'VC'],
      ['Georgetown, St. Vincent', 'VC'],
      ['Bequia', 'VC'],
      ['Kingstown, RI', 'US'],
      ['St. Vincent', null],
      ['Kingstown or Castries', null],
    ];
    for (const [place, country] of said) expect(at(place), place).toBe(country);
  });

  it('about what Alex fills and asks', () => {
    const said: [Code, string, string][] = [
      ['TT', 'Current Address', '135 Southern Main Road'],
      ['TT', 'Town/City', 'Chaguanas'],
      ['TT', 'Borough', 'ask'],
      ['TT', 'Light Pole Number', 'ask'],
      ['TT', 'Trinidad or Tobago', 'ask'],
      ['TT', 'Region', 'ask'],
      ['TT', 'Mailing Address', 'ask'],
      ['TT', 'Expected monthly salary (TT$)', '14000'],
      ['TT', 'Expected monthly salary ($)', '14000'],
      ['TT', 'Expected fortnightly salary (TT$)', 'ask'],
      ['TT', 'Present salary', 'ask'],
      ['BB', 'Parish', 'Saint Michael'],
      ['BB', 'Postcode', 'BB11000'],
      ['BB', 'Expected annual salary (BDS$)', '90000'],
      ['BB', 'Expected annual salary ($)', 'ask'],
      ['BB', 'Expected gross annual salary (BDS$)', 'ask'],
      ['GD', 'Parish', 'Saint Andrew'],
      ['GD', 'Village', 'ask'],
      ['GD', 'Expected monthly salary (EC$)', '5200'],
      ['GD', 'Expected monthly salary ($)', 'ask'],
      ['VC', 'Residential Address', '8 Halifax Street'],
      ['VC', 'Town', 'Kingstown'],
      ['VC', 'Island', 'ask'],
      ['VC', 'Parish', 'ask'],
      ['VC', 'Postal Address', 'ask'],
      ['VC', 'Expected monthly salary (XCD)', '4800'],
      ['VC', 'Expected monthly salary (EC$)', '4800'],
    ];
    for (const [code, label, answer] of said)
      expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(answer);
    for (const code of CODES) {
      expect(fill('Telephone (H)', profileOf(code)), code).toBe('ask');
      expect(fill('Telephone (W)', profileOf(code)), code).toBe('ask');
    }
  });
});
