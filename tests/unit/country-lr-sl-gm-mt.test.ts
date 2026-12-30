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

const CODES = ['LR', 'SL', 'GM', 'MT'] as const;
type Code = (typeof CODES)[number];
const WEST = ['LR', 'SL', 'GM'] as const;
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
  LR: [
    item('person', { firstName: 'Hawa', middleName: 'Musu', lastName: 'Kollie', country: 'LR' }),
    item('address', {
      street: '15 Broad Street',
      area: 'Sinkor',
      city: 'Monrovia',
      region: 'Montserrado',
      postalCode: '1000',
      country: 'LR',
    }),
    item('phone', { number: '+231 770 554 538', primary: true }),
    item('availability', { salaryAmount: 900, salaryPeriod: 'month', salaryCurrency: 'USD' }),
  ],
  SL: [
    item('person', { firstName: 'Fatmata', middleName: '', lastName: 'Kamara', country: 'SL' }),
    item('address', {
      street: '7A Ross Road',
      area: 'Cline Town',
      city: 'Freetown',
      region: 'Western Area Urban',
      country: 'SL',
    }),
    item('phone', { number: '+232 76 123456', primary: true }),
    item('availability', { salaryAmount: 9000, salaryPeriod: 'month', salaryCurrency: 'SLE' }),
  ],
  GM: [
    item('person', { firstName: 'Isatou', middleName: '', lastName: 'Ceesay', country: 'GM' }),
    item('address', {
      street: '21 Liberation Avenue',
      city: 'Bakau',
      region: 'Kanifing',
      country: 'GM',
    }),
    item('phone', { number: '+220 301 2345', primary: true }),
    item('availability', { salaryAmount: 25000, salaryPeriod: 'month', salaryCurrency: 'GMD' }),
  ],
  MT: [
    item('person', { firstName: 'Maria', middleName: '', lastName: 'Borg', country: 'MT' }),
    item('address', {
      street: '38 Triq it-Tempji Neolitici',
      city: 'Hamrun',
      postalCode: 'HMR 1428',
      country: 'MT',
    }),
    item('phone', { number: '+356 7912 3456', primary: true }),
    item('availability', { salaryAmount: 28000, salaryPeriod: 'year', salaryCurrency: 'EUR' }),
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
      expect(pack.resume.pageSize).toBe(code === 'LR' ? 'Letter' : 'A4');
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
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'RW', 'FR', 'NG', 'KE', null] as const;
  const ORDINARY = [
    ...['NASSCORP', 'NASSIT', 'SSHFC', 'NCRA', 'Mobile money', 'Orange Money', 'Afrimoney'],
    ...['QMoney', 'NI', 'PE', 'eID', 'Voter ID', 'Skills card number', 'PE number'],
  ];
  const QUESTIONS = [
    ...['Chiefdom', 'Section', 'Settlement', 'County of origin', 'Are you Liberian?'],
    ...['Are you Maltese?', 'Dual citizenship', 'EU citizen', 'Non-EU', 'Poro', 'Amputee'],
    ...['Are you an Ebola survivor?', 'EU Disability Card', 'Conduct certificate', 'Alien'],
    ...['Citizen by birth', 'Clan', 'Member of a local council', 'Protection of minors', 'Dual'],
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
      ...['Are you Liberian?', 'Are you Maltese?', 'Chiefdom', 'Ebola survivor', 'PE', 'NCRA'],
      ...['Non-EU', 'Identity card'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['NASSCORP', 'NASSCORP number', 'NASSIT', 'NASSIT No', 'SSHFC', 'SSHFC number', 'NIN'],
      ...['NIR number', 'Citizen ID card number', 'NCRA number', 'NRA TIN', 'GRA TIN', 'Momo'],
      ...['Alien ID', 'Alien card number', 'Orange Money number', 'QMoney', 'Afrimoney number'],
      ...['Identity Card Number', 'I.D. Card Number', 'e-ID card number', 'NI number', 'PE number'],
      ...['Social Security (N.I.) Number', 'IBAN', 'BIC', 'Single permit number', 'Visa number'],
      ...['Employment licence number', 'Voter registration number', 'Birth certificate number'],
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['What is your chiefdom?', 'Which county are you from?', 'Are you a Maltese citizen?'],
      ...['Are you Sierra Leonean?', 'Are you a Gambian citizen by birth?', 'Are you an amputee?'],
      ...['Are you an Ebola survivor?', 'Have you been initiated into a secret society?'],
      ...['Are you a third country national?', 'Were you a child soldier?', 'Are you circumcised?'],
      ...['Are you registered with the CRPD?', 'Do you hold dual citizenship?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience with NASSIT and NASSCORP contributions',
      'Describe your experience working with Ebola survivors',
      'Describe your experience working with former combatants',
      'Tell us about your community work',
      'What does community mean to you?',
      'Which section of the business would you improve first?',
      'How would you support a chief executive?',
      'Describe your experience with GPS systems',
      'How do you promote good conduct in the classroom?',
      'Describe your experience in the protection of minors',
      'How would you investigate police conduct?',
      'Tell us about a program you initiated into a new market',
      'Tell us about a time you worked across zones and divisions',
    ])
      for (const country of ['US', 'GB', ...CODES])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('LR', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(asksUnkeptPart('Settlement', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('LR', country))).toBe('15 Broad Street');
    }
    expect(asksUnkeptPart('Settlement', 'GM')).toBe(true);
    // Pounds, dollars and rand were filled where another money was asked.
    const pay = (salaryCurrency: string, country: string): Profile => ({
      ...profileOf('LR', country),
      items: [item('availability', { salaryAmount: 52000, salaryPeriod: 'year', salaryCurrency })],
    });
    for (const [currency, country] of [
      ['GBP', 'GB'],
      ['AUD', 'AU'],
      ['NZD', 'NZ'],
      ['EUR', 'IE'],
    ] as const) {
      for (const money of ['LRD', 'Liberian dollars', 'SLE', 'leones', 'GMD', 'dalasi'])
        expect(fill(`Expected salary (${money})`, pay(currency, country)), money).toBe('ask');
      expect(fill('Expected salary', pay(currency, country)), country).toBe('52000');
    }
    expect(fill('Expected salary ($)', pay('AUD', 'AU'))).toBe('52000');
    expect(fill('Expected salary ($)', pay('NZD', 'NZ'))).toBe('52000');
    // "Sierra Leone" in a label is no money.
    expect(fill('Expected salary in Sierra Leone', pay('GBP', 'GB'))).toBe('52000');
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
        ...['Passport number', 'Passport No.', 'Passport', 'Driving licence number'],
        ...["Driver's license number", 'Bank Account Number', 'Name of bank', 'Copy of ID'],
        ...['Work permit number', 'Residence permit number', 'Birth certificate number', 'TIN'],
        ...['Social Security Number', 'Social Security No.', 'Tax Identification Number'],
      ],
      'id',
    );
    everyone(
      [
        ...['NIN', 'National Identification Number (NIN)', 'NIN number', 'Mobile money number'],
        ...['Mobile money', 'Voter ID', 'Voter registration number', 'Biometric ID card'],
        ...['Mobile money account', 'MoMo number'],
      ],
      'id',
      WEST,
    );
    everyone(
      [
        ...['NASSCORP', 'NASSCORP No.', 'NIR', 'NIR number', 'Citizen ID card', 'LRA TIN'],
        ...['Orange Money number', 'Lonestar MoMo', 'Alien permit number'],
      ],
      'id',
      ['LR'],
    );
    everyone(
      [
        ...['NASSIT', 'NASSIT No', 'NASSIT number', 'NCRA number', 'NRA TIN', 'Afrimoney number'],
        ...['Multi-purpose ID card', 'Orange Money'],
      ],
      'id',
      ['SL'],
    );
    everyone(
      [
        ...['SSHFC', 'SSHFC number', 'GRA TIN', 'Alien ID', 'Alien card number', 'QMoney'],
        ...['Afrimoney', 'Wave number'],
      ],
      'id',
      ['GM'],
    );
    everyone(
      [
        ...['Identity Card Number', 'Identity Card No.', 'I.D. Card Number', 'I.D. Card No'],
        ...['ID Card Number', 'Identity Card Number/Passport', 'I.D. No.', 'e-ID card number'],
        ...['Social Security (N.I.) Number', 'N.I. Number', 'NI number', 'IBAN', 'BIC', 'IBAN No'],
        ...['National Insurance number', 'PE Number', 'Income tax number', 'Residence card number'],
        ...['Single permit number', 'Employment licence number', 'Visa number', 'ID or passport'],
        ...['Skills pass number', 'Revolut account'],
      ],
      'id',
      ['MT'],
    );
  });

  it('ID cards and numbers in longer labels, never kept or drafted on any form', () => {
    const cards = (people: string, ...names: string[]) =>
      names.flatMap((name) => [
        ...[`Your ${name}`, `${people} ${name}`, `${name}/passport`, `${name} / Passport`],
        ...[`${name} or passport`, `Passport or ${name}`, `${name} details`, `Valid ${name}`],
        ...[`Please enter your ${name}`, `Copy of ${name}`],
      ]);
    const own: Record<Code, string[]> = {
      LR: [
        ...cards('Liberian', 'identity card', 'ID card', 'national ID', 'NIN', 'NASSCORP', 'TIN'),
        ...['Citizen ID card details', "Voter's card details", 'What is your national ID?'],
      ],
      SL: [
        ...cards('Sierra Leonean', 'identity card', 'ID card', 'national ID', 'NIN', 'NASSIT'),
        ...['Your NCRA', 'Multipurpose ID card details', "Voter's card no."],
      ],
      GM: [
        ...cards('Gambian', 'identity card', 'ID card', 'national ID', 'NIN', 'SSHFC', 'TIN'),
        ...['Alien card details', "Your voter's card", 'Alien ID details'],
      ],
      MT: [
        ...cards('Maltese', 'identity card', 'ID card', 'I.D. card', 'e-ID card', 'TIN'),
        ...['I.D. card no.', 'Identity card no.', 'What is your identity card?', 'Your I.D.'],
        ...['Residence card details', 'National Insurance details', 'Your social security'],
      ],
    };
    for (const code of CODES) {
      everyone(own[code], 'id', [code]);
      for (const label of own[code]) {
        expect(mayKeep(label, 'A1'), label).toBe(false);
        // `isNeverDrafted` is for personal questions; an ID's draft is refused by its label.
        expect(draftRefusal(label), label).toBe('forbidden');
        for (const country of ['US', 'GB', code])
          expect(
            resolveField({ label, type: 'textarea' }, profileOf(code, country)).kind,
            `${label} ${country}`,
          ).not.toBe('draft');
        // As before on the forms of the countries released.
        for (const country of ['US', 'GB', 'CA', 'IN', 'SG', 'NG', 'MG'])
          expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBe(
            yourselfReason(label, 'en', country, { packs: without }),
          );
      }
    }
    // The bare name stays an ordinary answer elsewhere, and is left to the person here.
    everyone(['Identity card', 'ID card'], 'id');
    everyone(['Citizen ID card', "Voter's card"], 'id', ['LR']);
    everyone(['Multipurpose ID card', "Voter's card"], 'id', ['SL']);
    everyone(['Alien card', "Voter's card"], 'id', ['GM']);
    everyone(['I.D. card', 'e-ID card', 'eID card', 'Residence card'], 'id', ['MT']);
    for (const label of ['Identity card', 'I.D. card', 'Residence card'])
      expect(yourselfReason(label, 'en', 'US'), label).toBe(
        yourselfReason(label, 'en', 'US', { packs: without }),
      );
    for (const label of [
      'Describe your experience checking identity card details',
      'Describe your PE lessons',
      'Tell us about your NI team',
    ]) {
      expect(draftRefusal(label), label).toBeNull();
      for (const country of ['US', ...CODES])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('LR', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
    }
  });

  it('a conduct certificate, a sentence and a society, wherever the label asks the person', () => {
    const conduct = [
      ...['Have you ever received a suspended sentence?', 'Suspended sentence', 'Good conduct'],
      ...['Your police conduct', 'Clean police conduct', 'Copy of police conduct', 'Conduct'],
      ...['Copy of recent police conduct', 'Copy of a recent police conduct', 'Police conduct'],
      ...['Recent police conduct certificate', 'Protection of Minors Act', 'Protection of minors'],
      ...['Are you listed under the Protection of Minors (Registration) Act?'],
      ...['Please attach your police conduct', 'Do you have a clean police conduct?'],
    ];
    const society = [
      ...['Have you ever been initiated?', 'Were you initiated into Poro?', 'Are you initiated?'],
      ...['Have you ever been initiated into a society?', 'Initiated into a society'],
      ...['Been initiated into the Bondo society', 'Were you circumcised?'],
      ...['Have you ever been a combatant?', 'Did you have Ebola?', 'Pending court cases'],
      ...['Have you any pending court case?'],
    ];
    everyone(conduct, 'sensitive', ['MT']);
    everyone(society, 'sensitive', WEST);
    for (const label of [...conduct, ...society]) expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe a program you initiated into a new market',
      'How do you promote good conduct in the classroom?',
      'How would you investigate police conduct?',
      'Describe your experience in the protection of minors',
      'How many pending court cases do you handle?',
      'Describe a project you initiated and what it changed',
    ])
      for (const country of ['US', 'GB', ...CODES])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('LR', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('where the family is from, however the form puts it', () => {
    everyone(
      [
        ...['Home County', 'Home District', 'Home Village', 'Home chiefdom', 'Home Town'],
        ...['County of origin', 'District of Origin', 'Region of origin', 'Chiefdom of origin'],
        ...['County of birth', 'District of birth', 'Town of birth', 'Place of birth'],
        ...['Tribe', 'What is your tribe?', 'Which tribe do you belong to?', 'Tribal affiliation'],
        ...['Clan', 'Ethnicity', 'Ethnic group', 'Mother tongue', 'Chiefdom', 'Your chiefdom'],
        ...['Which county are you from?', 'Which chiefdom do you come from?', 'Paramount chief'],
        ...['Which district do you hail from?', 'In which county were you born?', 'Native town'],
        ...['Where are you from?', 'Name of paramount chief', 'Dialect', 'Settlement of origin'],
      ],
      'sensitive',
      WEST,
    );
  });

  it('citizenship and status', () => {
    everyone(
      [
        ...['Nationality', 'Nationality(s)', 'Nationalities', 'Citizenship', 'Dual citizenship'],
        ...['Are you a refugee?', 'Citizen by birth', 'Citizenship by naturalization'],
        ...['Do you hold dual citizenship?', 'Do you have dual nationality?', 'Citizen'],
        ...['Which country are you a citizen of?', 'Which countries are you a citizen of?'],
        ...['Are you a dual citizen?', 'Citizenship status', 'Nationality at birth'],
      ],
      'sensitive',
    );
    everyone(
      ['Are you an ECOWAS citizen?', 'ECOWAS citizen', 'Are you a citizen of an ECOWAS state?'],
      'sensitive',
      WEST,
    );
    const own: Record<Code, string[]> = {
      LR: [
        ...['Are you Liberian?', 'Are you a Liberian citizen?', 'I am a Liberian citizen'],
        ...['Liberian citizenship', 'Liberian/Non-Liberian', 'Are you a Liberian by birth?'],
        ...['Are you a citizen of Liberia?', 'Liberian', 'Are you a Liberian national?'],
      ],
      SL: [
        ...['Are you Sierra Leonean?', 'Are you a Sierra Leonean citizen?', 'Sierra Leonean'],
        ...['Are you a citizen of Sierra Leone?', 'Are you a Sierra Leonean by birth?'],
      ],
      GM: [
        ...['Are you Gambian?', 'Are you a Gambian citizen?', 'Are you a citizen of The Gambia?'],
        ...['Gambian', 'Are you a non-Gambian?', 'Gambian citizenship'],
      ],
      MT: [
        ...['Are you Maltese?', 'Are you a Maltese citizen?', 'Are you an EU citizen?', 'Maltese'],
        ...['Are you an EU national?', 'Are you an EU/EEA citizen?', 'Non-EU', 'EU/Non-EU'],
        ...['Are you a third country national?', 'Are you a TCN?', 'Third country national'],
        ...[
          'Are you a citizen of an EU country?',
          'Maltese/EU/Non-EU',
          'Do you hold an EU passport?',
        ],
        ...['Do you have subsidiary protection?', 'Are you a citizen of Malta?'],
      ],
    };
    for (const code of CODES) everyone(own[code], 'sensitive', [code]);
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Title', 'Date of Birth', 'Age', 'Age group', 'Gender', 'Sex', 'Marital Status'],
        ...['Religion', 'What is your religion?', 'Religious belief', 'Political opinion'],
        ...['Do you have a disability?', 'Disability', 'Are you a person with a disability?'],
        ...['HIV status', 'Are you pregnant?', 'State of health', 'Trade union membership'],
        ...['Number of children', 'Next of Kin', 'Emergency contact name', "Father's name"],
        ...['Maiden name', 'Sexual orientation', 'Blood group', 'Number of dependants'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Have you ever been a member of a secret society?', 'Secret society', 'Poro', 'Bondo'],
        ...['Are you a member of the Poro society?', 'Have you been initiated?'],
        ...['Are you an ex-combatant?', 'Were you a combatant?', 'Ex-combatant', 'Amputee'],
        ...['Are you an Ebola survivor?', 'Have you ever had Ebola?', 'Ebola survivor'],
        ...['Are you war wounded?', 'Were you a member of a fighting force?'],
      ],
      'sensitive',
      WEST,
    );
    everyone(
      [
        ...['Are you registered with CRPD?', 'EU Disability Card', 'Special Identity Card'],
        ...[
          'Are you a registered person with disability?',
          'Are you a politically exposed person?',
        ],
        ...['Are you a PEP?'],
      ],
      'sensitive',
      ['MT'],
    );
  });

  it('convictions, conduct and debts', () => {
    everyone(
      [
        'Have you ever been convicted of a crime?',
        'Do you have a criminal record?',
        'Have you ever been convicted of any criminal offence?',
        ...['Do you have any pending court cases?', 'Police clearance', 'Do you have any debts?'],
        ...['Have you ever been declared bankrupt?', 'Have you ever been arrested?'],
      ],
      'sensitive',
    );
    everyone(
      [
        ...['Police conduct certificate', 'Conduct certificate', 'Clean police conduct'],
        ...['Do you have a clean conduct certificate?', 'Certificate of conduct'],
      ],
      'sensitive',
      ['MT'],
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...["Do you have a valid driver's license?", 'Job title', 'Languages spoken'],
        ...['Have you ever been dismissed from employment?', 'Registration body'],
        ...['Describe your experience working with Ebola survivors', 'Ward'],
        ...['How many NASSIT returns have you filed?', 'EU funding experience', 'Department'],
        ...['Do you have experience working with ex-combatants?', 'Section of the newspaper'],
        ...['Which citizen services have you run?', 'Are you a team player?', 'Which unit?'],
        ...['Are you EU GMP trained?', 'Do you have experience with a data protection regulator?'],
        ...['Are you willing to work in Gozo?', 'Do you require a work permit?'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the county in Liberia, the district in Sierra Leone and the region in The Gambia', () => {
    expect(addressLayout('LR').labels.region).toBe('county');
    expect(addressLayout('LR').regions).toHaveLength(15);
    expect(addressLayout('SL').labels.region).toBe('district');
    expect(addressLayout('SL').regions).toHaveLength(16);
    expect(addressLayout('GM').labels.region).toBe('region');
    expect(addressLayout('GM').regions).toHaveLength(7);
    for (const code of WEST) {
      expect(addressLayout(code).rows.flat(), code).toEqual(
        expect.arrayContaining(['street', 'area', 'city', 'region']),
      );
      expect(addressLayout(code).required, code).not.toContain('region');
    }
    expect(addressLayout('SL').rows.flat()).not.toContain('postalCode');
    expect(addressLayout('GM').rows.flat()).not.toContain('postalCode');
    expect(addressLayout('MT').rows.flat()).toEqual(
      expect.arrayContaining(['street', 'city', 'postalCode']),
    );
    expect(addressLayout('MT').rows.flat()).not.toContain('region');
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('LR'))).toBe('15 Broad Street, Sinkor, 1000 Monrovia');
    expect(addressLine(parts('SL'))).toBe('7A Ross Road, Cline Town, Freetown');
    expect(addressLine(parts('GM'))).toBe('21 Liberation Avenue, Bakau');
    expect(addressLine(parts('MT'))).toBe('38 Triq it-Tempji Neolitici, Hamrun HMR 1428');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      LR: [
        ['Home Address', '15 Broad Street'],
        ['Current Address', '15 Broad Street'],
        ['City', 'Monrovia'],
        ['City/Town', 'Monrovia'],
        ['County', 'Montserrado'],
        ['County of Residence', 'Montserrado'],
        ['Which county do you live in?', 'Montserrado'],
        ['Country', 'Liberia'],
      ],
      SL: [
        ['Residential Address', '7A Ross Road'],
        ['Town', 'Freetown'],
        ['District', 'Western Area Urban'],
        ['District of residence', 'Western Area Urban'],
        ['Country', 'Sierra Leone'],
      ],
      GM: [
        ['Address', '21 Liberation Avenue'],
        ['Town/City', 'Bakau'],
        ['Region', 'Kanifing'],
        ['Region of residence', 'Kanifing'],
        ['Country', 'Gambia'],
      ],
      MT: [
        ['Address', '38 Triq it-Tempji Neolitici'],
        ['Street', '38 Triq it-Tempji Neolitici'],
        ['Locality', 'Hamrun'],
        ['Town', 'Hamrun'],
        ['Town/Locality', 'Hamrun'],
        ['Post Code', 'HMR 1428'],
        ['Country of Residence', 'Malta'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Previous address', 'Province', 'State', 'Preferred town', 'Nearest landmark'],
      ...['Village', 'Address line 3', 'Alternative address', 'Work address'],
    ];
    const west = [
      ...['Ward', 'Section', 'Settlement', 'Constituency', 'Zone', 'Community', 'Compound'],
      ...['Postal Address', 'Mailing Address', 'P.O. Box', 'Permanent Address', 'Town/District'],
      ...['Contact person telephone', 'City/County', 'Local Government Area', 'Family address'],
    ];
    const own: Record<Code, string[]> = {
      LR: ['Region', 'District', 'Township', 'County/District'],
      SL: ['Region', 'County', 'Region/District', 'Chiefdom headquarters'],
      GM: ['District', 'County', 'Digital Address', 'Region/District', 'Google plus code'],
      MT: [
        ...['Region', 'County', 'District', 'House name', 'Name of residence', 'Island'],
        ...['Malta/Gozo', 'Malta or Gozo', 'Name / Number of residence', 'Block'],
      ],
    };
    for (const code of CODES)
      for (const label of [...shared, ...(code === 'MT' ? [] : west), ...own[code]]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds a county, a district or a region in a list however it is written, and only a whole name', () => {
    for (const name of ['Nimba', 'NIMBA COUNTY', 'Nimba County', 'County of Nimba'])
      expect(pick('County', ['Bong', name, 'Lofa'], living('LR', 'Nimba')), name).toBe(name);
    expect(pick('County', ['Rivercess County', 'River Gee'], living('LR', 'River Cess'))).toBe(
      'Rivercess County',
    );
    expect(pick('County', ['Grand Bassa', 'Grand Kru'], living('LR', 'Grand Gedeh'))).toBe('ask');
    expect(pick('District', ['Bombali', 'Bo District'], living('SL', 'Bo'))).toBe('Bo District');
    expect(pick('District', ['Bombali', 'Bonthe'], living('SL', 'Bo'))).toBe('ask');
    for (const name of ['Western Urban', 'Western Area (Urban)', 'WESTERN AREA URBAN'])
      expect(pick('District', ['Kono', name, 'Western Rural'], profileOf('SL')), name).toBe(name);
    // "Western Area" is two districts.
    expect(pick('District', ['Kono', 'Western Area'], profileOf('SL'))).toBe('ask');
    for (const name of ['KMC', 'Kanifing Municipality', 'Kanifing Municipal Council (KMC)'])
      expect(pick('Region', ['WCR', name, 'NBR'], profileOf('GM')), name).toBe(name);
    expect(
      pick('Region', ['Lower River Region', 'Upper River Region'], living('GM', 'Upper River')),
    ).toBe('Upper River Region');
    expect(pick('Region', ['Lower River', 'Upper River'], living('GM', 'Central River'))).toBe(
      'ask',
    );
    expect(regionOption('MT', 'Gozo', ['Gozo'])).toBeUndefined();
  });

  it('asks a county or district that stands beside a chiefdom or clan, unless it says where one lives', () => {
    const on = (code: Code): Profile => ({
      ...profileOf(code),
      page: { streetNumber: false, unit: false, originParts: true },
    });
    expect(fill('County', on('LR'))).toBe('ask');
    expect(fill('District', on('SL'))).toBe('ask');
    expect(fill('County of residence', on('LR'))).toBe('Montserrado');
    expect(fill('Region', on('GM'))).toBe('Kanifing');
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('LR');
    expect(fill('Surname', on)).toBe('Kollie');
    expect(fill('First Name', on)).toBe('Hawa');
    expect(fill('Middle Name', on)).toBe('Musu');
    for (const label of ['Full names', 'Full Name', 'Name'])
      expect(fill(label, on), label).toBe('Hawa Musu Kollie');
    for (const label of ['Name and Surname', 'Name & Surname'])
      expect(['Maria Borg', 'ask'], label).toContain(fill(label, profileOf('MT')));
    for (const code of CODES) {
      const beside: Profile = {
        ...profileOf(code),
        page: { streetNumber: false, unit: false, lastName: true },
      };
      expect(fill('Name', beside), code).toBe(
        { LR: 'Hawa', SL: 'Fatmata', GM: 'Isatou', MT: 'Maria' }[code],
      );
      expect(fill('Full Name', beside), code).toBe('ask');
    }
    for (const label of ['Name of referee', 'Name of guarantor', 'Supervisor’s name'])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('fills the first phone, but no second, work or WhatsApp number', () => {
    const phone: Record<Code, string> = {
      LR: '+231 770 554 538',
      SL: '+232 76 123456',
      GM: '+220 301 2345',
      MT: '+356 7912 3456',
    };
    for (const code of CODES) {
      for (const label of ['Mobile No.', 'Telephone', 'Cell phone', 'Mobile Telephone Number'])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone[code]);
      for (const label of [
        ...['Alternative Number', 'Office telephone', 'WhatsApp number', 'Home telephone'],
        ...['Landline', 'Referee telephone', 'Telephone 2'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    }
    for (const label of ['Orange number', 'Lonestar MTN number', 'Africell number', 'Tel 2'])
      for (const code of WEST) expect(fill(label, profileOf(code)), label).toBe('ask');
  });

  const paid = (code: Code, salaryCurrency: string, salaryPeriod = 'month'): Profile => ({
    ...profileOf(code),
    items: [item('availability', { salaryAmount: 5000, salaryPeriod, salaryCurrency })],
  });

  it('fills the pay wanted in the country’s money and saved period only', () => {
    const money: Record<Exclude<Code, 'LR'>, [string, string[]]> = {
      SL: ['SLE', ['SLE', 'Le', 'leones', 'new leones', 'NLe']],
      GM: ['GMD', ['GMD', 'D', 'dalasi', 'Dalasis']],
      MT: ['EUR', ['EUR', '€', 'euro']],
    };
    for (const [code, [currency, names]] of Object.entries(money) as [
      Exclude<Code, 'LR'>,
      [string, string[]],
    ][]) {
      const on = paid(code, currency);
      expect(fill('Expected monthly salary', on), code).toBe('5000');
      for (const name of names)
        expect(fill(`Expected monthly salary (${name})`, on), `${code} ${name}`).toBe('5000');
      for (const label of [
        ...['Expected Salary', 'Expected annual salary', 'Expected gross monthly salary'],
        ...['Expected net monthly salary', 'Current monthly salary', 'Expected monthly package'],
        ...["Expected monthly salary ('000)", 'Expected monthly salary (USD)', 'Salary'],
        ...['Expected monthly salary ($)', 'Expected monthly basic salary', 'Last monthly salary'],
        ...['Expected monthly salary (LRD)', 'Expected monthly salary (old leones)'],
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
    }
    expect(fill('Expected annual salary (€)', profileOf('MT'))).toBe('28000');
    expect(fill('Expected annual salary (EUR gross)', profileOf('MT'))).toBe('ask');
  });

  it('asks in Liberia which dollar is meant', () => {
    for (const currency of ['LRD', 'USD'])
      for (const label of [
        ...['Expected monthly salary', 'Expected monthly salary ($)', 'Expected salary'],
        ...['Expected monthly salary in dollars', 'Expected monthly salary (USD or LRD)'],
      ])
        expect(fill(label, paid('LR', currency)), `${currency} ${label}`).toBe('ask');
    for (const name of ['USD', 'US$', 'US dollars']) {
      expect(fill(`Expected monthly salary (${name})`, paid('LR', 'USD')), name).toBe('5000');
      expect(fill(`Expected monthly salary (${name})`, paid('LR', 'LRD')), name).toBe('ask');
    }
    for (const name of ['LRD', 'L$', 'LD', 'LD$', 'Liberian dollars']) {
      expect(fill(`Expected monthly salary (${name})`, paid('LR', 'LRD')), name).toBe('5000');
      expect(fill(`Expected monthly salary (${name})`, paid('LR', 'USD')), name).toBe('ask');
    }
  });
});

describe('leave to work', () => {
  const NAMES = { LR: 'Liberia', SL: 'Sierra Leone', GM: 'The Gambia', MT: 'Malta' };
  it('answers only from a permit for that very country', () => {
    for (const code of CODES)
      for (const label of [
        `Are you legally authorized to work in ${NAMES[code]}?`,
        `Do you have the right to work in ${NAMES[code]}?`,
        'Are you authorized to work in the country where this job is located?',
      ])
        for (const saved of ['LR', 'SL', 'GM', 'MT', 'GB', 'US', 'IT'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
  });

  it('never answers about a zone, several countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in ECOWAS?', 'Are you eligible to work in the EU?'],
        ...['Are you authorized to work in West Africa?', 'Do you have a work permit?'],
        ...['Do you require a work permit to legally work in Malta?', 'Work permit'],
        'Are you eligible to work in Liberia or Sierra Leone?',
        'Do you have the right to work without sponsorship?',
        'Must have valid work and/or residency permits allowing work in Liberia',
        'Are you an EU citizen or do you hold a valid single permit?',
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

  it('is Liberia', () => {
    all('LR', [
      ...['Liberia', 'Monrovia, Liberia', 'Monrovia, LR', 'Monrovia, Montserrado', 'Gbarnga'],
      ...['Sinkor, Monrovia, Liberia', 'Buchanan, Grand Bassa', 'Harper, Maryland, Liberia'],
      ...['Greenville, Sinoe County, Liberia', 'Paynesville, Liberia', 'Remote - Liberia'],
    ]);
  });
  it('is Sierra Leone', () => {
    all('SL', [
      ...['Sierra Leone', 'Freetown', 'Freetown, SL', 'Bo, Sierra Leone', 'Kono, Sierra Leone'],
      ...['Kenema, Eastern Province', 'Makeni, Bombali', 'Waterloo, Sierra Leone'],
      ...['Freetown or remote', 'Hastings, Sierra Leone'],
    ]);
  });
  it('is The Gambia', () => {
    all('GM', [
      ...['The Gambia', 'Gambia', 'Gambia, The', 'Banjul', 'Banjul, GM', 'Serrekunda'],
      ...['Bakau, The Gambia', 'Brikama, West Coast Region', 'Fajara, Banjul', 'Remote (Gambia)'],
    ]);
  });
  it('is Malta', () => {
    all('MT', [
      ...['Malta', 'Valletta', 'Sliema, MT', 'St. Julian’s, MT', "St Julian's, Malta", 'Gozo'],
      ...['Victoria, Gozo', 'Victoria, Malta', 'Rabat, Malta', 'Pembroke, Malta', 'Mosta'],
      ...['Malta and Gozo', 'Malta (Hybrid)', "Ta' Xbiex"],
    ]);
  });

  it('is what it was for a state or another country beside the name', () => {
    all('US', [
      ...['Malta, MT', 'Malta, Montana', 'Malta, NY', 'Malta, IL', 'Malta, ID', 'Billings, MT'],
      ...['Monrovia, CA', 'Monrovia, California', 'Monrovia / Pasadena, CA', 'Paynesville, MN'],
      ...['Freetown, MA', 'Freetown, Indiana', 'Greenville, SC', 'Harper, KS', 'Valletta, WI'],
    ]);
    all('CR', ['Liberia, Costa Rica', 'Liberia, Guanacaste', 'Guanacaste, Liberia']);
    all('GN', ['Nimba, Guinea', 'Kambia, Guinea']);
    all('CA', ['Waterloo, ON', 'Victoria, BC', 'Pembroke, ON']);
    expect(at('Cuiabá, MT')).toBe('BR');
    expect(at('Waterloo, Belgium')).toBe('BE');
    expect(at('Rabat, Morocco')).toBe('MA');
    expect(at('Malta Road, London')).toBe('GB');
  });

  it('is none for several countries, a namesake or a name others share', () => {
    all(null, [
      ...['Monrovia or Accra', 'Monrovia / Freetown', 'Freetown, Monrovia, Accra'],
      ...['Freetown and Conakry', 'Banjul or Dakar', 'Senegal, Gambia', 'London or Malta'],
      ...['Malta / London', 'Malta or Cyprus', 'Gibraltar or Malta', 'Monrovia', 'Paynesville'],
      ...['Rabat', 'Waterloo', 'Order of Malta, Rome', 'Freetown Christiania, Copenhagen'],
      ...['ECOWAS', 'West Africa'],
    ]);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('LR', ['Monrovia', 'Buchanan', 'Harper'], { url: 'https://jobs.example.com.lr/1' });
    all('SL', ['Bo', 'Kono', 'Waterloo'], { url: 'https://jobs.example.com.sl/1' });
    all('GM', ['Bakau', 'Basse'], { url: 'https://jobs.example.gm/1' });
    all('MT', ['Rabat', 'Marsa', 'Paola'], { url: 'https://jobs.example.com.mt/1' });
    expect(at('Liberia', { url: 'https://jobs.example.co.cr/1' })).toBe('CR');
    expect(at('Remote', { url: 'https://acme.com.mt/1', home: 'US' })).toBe('MT');
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Monrovia, ', 'Freetown or ', 'Malta ', 'guanacaste ', '(Gambia) '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(3000));
  });
});

describe('long labels', () => {
  it('are read fast', () => {
    const start = performance.now();
    for (const text of [
      'Are you a Liberian citizen or ',
      'chiefdom ',
      'expected salary le ',
      'eu ',
    ])
      for (const code of CODES) {
        const label = text.repeat(Math.ceil(30_000 / text.length));
        fill(label, profileOf(code));
      }
    expect(performance.now() - start).toBeLessThan(within(16_000));
  });
});

describe('the send buttons', () => {
  it('are never clicked, and those in Maltese are unknown', () => {
    for (const name of [
      ...['Submit application', 'Send application', 'Apply now', 'Submit', 'Submit Form'],
      ...['Submit and continue', 'Ibgħat', 'Applika', 'Applika issa', 'Kompli', 'Li jmiss'],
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

  it('Liberia’s', async () => {
    const { filled, yourself } = await planned('LR');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "15 Broad Street",
          "cell": "+231 770 554 538",
          "city": "Monrovia",
          "county": "Montserrado County",
          "email": "maya.okafor@example.com",
          "expected": "900",
          "firstName": "Hawa",
          "surname": "Kollie",
        },
        "yourself": [
          "Gender",
          "Date of Birth",
          "County of Origin",
          "Tribe",
          "Citizenship",
          "National Identification Number (NIN)",
          "NASSCORP Number",
          "Mobile Money Number",
        ],
      }
    `);
  });
  it('Sierra Leone’s', async () => {
    const { filled, yourself } = await planned('SL');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "7A Ross Road",
          "district": "Western Area Urban",
          "email": "maya.okafor@example.com",
          "expected": "9000",
          "fullName": "Fatmata Kamara",
          "mobile": "+232 76 123456",
          "town": "Freetown",
        },
        "yourself": [
          "Gender",
          "Age Group",
          "District of Birth",
          "Home Chiefdom",
          "NIN",
          "NASSIT Number",
        ],
      }
    `);
  });
  it('The Gambia’s', async () => {
    const { filled, yourself } = await planned('GM');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "21 Liberation Avenue",
          "email": "maya.okafor@example.com",
          "expected": "25000",
          "firstName": "Isatou",
          "lastName": "Ceesay",
          "region": "KMC",
          "tel": "+220 301 2345",
        },
        "yourself": [
          "Sex",
          "Date of Birth",
          "Nationality",
          "Ethnic Group",
          "National Identification Number",
          "TIN",
        ],
      }
    `);
  });
  it('Malta’s', async () => {
    const { filled, yourself } = await planned('MT');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "email": "maya.okafor@example.com",
          "expected": "28000",
          "locality": "Hamrun",
          "mobile": "+356 7912 3456",
          "name": "Maria",
          "postcode": "HMR 1428",
          "street": "38 Triq it-Tempji Neolitici",
          "surname": "Borg",
        },
        "yourself": [
          "Identity Card Number",
          "Social Security (N.I.) Number",
          "Date of Birth",
          "Nationality(s)",
          "Maltese / EU / Non-EU",
          "Do you require a work permit to legally work in Malta?",
          "Police Conduct Certificate",
        ],
      }
    `);
  });
});
