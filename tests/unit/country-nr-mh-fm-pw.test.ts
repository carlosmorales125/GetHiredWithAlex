import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { ENGLISH_FORM_QUESTIONS } from '@shared/countries/en-questions';
import { countryCodeOf } from '@shared/countries/names';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { asksOnlyAboutWork, questionsIn } from '../../src/main/fill/pacific-questions';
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
  NAURUAN_TO_PALAUAN_CITIES,
  NAURUAN_TO_PALAUAN_TOWNS,
} from '../../src/main/jobs/nauru-marshall-micronesia-palau';
import { isPrivateTopic } from '../../src/main/personal/private-topics';
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['NR', 'MH', 'FM', 'PW'] as const;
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

// The US equal-opportunity answers stay in the profile: they must never reach these forms.
const others = fullProfile.filter(
  ({ kind }) => !['address', 'person', 'availability', 'authorization', 'phone'].includes(kind),
);
const pay = (
  salaryAmount: number,
  salaryCurrency = 'USD',
  salaryPeriod: 'year' | 'month' = 'year',
) => item('availability', { salaryAmount, salaryPeriod, salaryCurrency });
const homes: Record<Code, PersonalItem[]> = {
  NR: [
    item('person', { firstName: 'Eidawa', middleName: 'Rose', lastName: 'Harris', country: 'NR' }),
    item('address', { street: '12 Ring Road', city: '', region: 'Boe', country: 'NR' }),
    item('phone', { number: '+674 555 1234', primary: true }),
    pay(19000, 'AUD'),
  ],
  MH: [
    item('person', { firstName: 'Jorelik', middleName: '', lastName: 'Lanki', country: 'MH' }),
    item('address', {
      street: '8 Lagoon Road',
      city: 'Majuro',
      region: '',
      postalCode: '96960',
      country: 'MH',
    }),
    item('phone', { number: '+692 455 1234', primary: true }),
    pay(21000),
  ],
  FM: [
    item('person', { firstName: 'Mayleen', middleName: '', lastName: 'Ehsa', country: 'FM' }),
    item('address', {
      street: '5 Kaselehlie Street',
      city: 'Kolonia',
      region: 'Pohnpei',
      postalCode: '96941',
      country: 'FM',
    }),
    item('phone', { number: '+691 920 1234', primary: true }),
    pay(18000),
  ],
  PW: [
    item('person', { firstName: 'Tutii', middleName: '', lastName: 'Rengiil', country: 'PW' }),
    item('address', {
      street: '3 Lebuu Street',
      city: 'Koror',
      region: 'Koror',
      postalCode: '96940',
      country: 'PW',
    }),
    item('phone', { number: '+680 775 1234', primary: true }),
    pay(24000),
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
const paid = (code: Code, ...saved: Parameters<typeof pay>): Profile => ({
  ...profileOf(code),
  items: [pay(...saved)],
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
      expect(pack.resume.pageSize).toBe(code === 'NR' ? 'A4' : 'Letter');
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

  it('are named however a form or a posting writes them', () => {
    for (const [code, names] of Object.entries({
      NR: ['Nauru', 'Republic of Nauru', 'Naoero', 'Republic of Naoero', 'NAURU'],
      MH: ['Marshall Islands', 'The Marshall Islands', 'Republic of the Marshall Islands'],
      FM: [
        ...['Micronesia', 'Federated States of Micronesia', 'Micronesia (Federated States of)'],
        ...['Micronesia, Federated States of', 'The Federated States of Micronesia'],
      ],
      PW: ['Palau', 'Republic of Palau', 'Belau', 'Republic of Belau', 'Palau, Republic of'],
    }))
      for (const name of names) expect(countryCodeOf(name), name).toBe(code);
    // An institute, a machine and a register everywhere else.
    for (const letters of ['RMI', 'FSM', 'ROP', 'Marshall'])
      expect(countryCodeOf(letters), letters).toBeNull();
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'NZ', 'PH', 'FR', 'NG', 'JM', 'KE', null];
  const ORDINARY = [
    ...['MISSA', 'FSMSSA', 'MiCare', 'NRO', 'Social Security', 'Voter ID', 'Identity card'],
    ...['Photo ID', 'Government ID', 'National ID'],
  ];
  const QUESTIONS = [
    ...['Home island', 'Island of birth', 'Village of origin', 'Clan', 'Iroij', 'Land rights'],
    ...['Are you Marshallese?', 'COFA citizen', 'US citizen', 'Permanent resident', 'Citizen'],
    ...['Place of origin', 'Handicap', 'Tuberculosis', 'Medical clearance', 'Felony', 'Children'],
    ...['Maiden', 'Pastor', 'Name of church', 'TB test', 'Police clearance certificate', 'Origin'],
    ...['Registered voter', 'Pacific Islander', 'Local', 'Foreigner', 'Weto', 'Hometown'],
    ...['Are you a U.S. citizen?', 'Drug testing clearance', 'Do you use tobacco?'],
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

  it('keep an answer to an ordinary word, never one to a number or a personal question', () => {
    for (const label of ['MISSA', 'FSMSSA', 'MiCare', 'NRO', 'Identity card'])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['RMI SSN', 'US/PSEUDO SSN', 'FSM SSN', 'ROP SSN', 'Social Security # (ROP)'],
      ...['Social Security No.', 'MISSA number', 'MiCare number', 'NRO number', 'NRO TIN'],
      ...['I-94 number', 'Alien registration number', 'Work permit number', 'IBAN', 'I-94'],
      ...['Birth certificate number', 'Social Security card', 'Voter registration number'],
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it(
    'never draft a personal question, but still essays about work',
    () => {
      for (const label of [
        ...['Which island are you from?', 'Which atoll is your family from?', 'Are you Palauan?'],
        ...['Are you a RMI citizen?', 'Are you a COFA citizen?', 'Are you a citizen of Palau?'],
        ...['What clan do you belong to?', 'Do you hold a traditional title?', 'Are you an alap?'],
        ...['Have you been tested for tuberculosis?', 'Have you ever had a nervous breakdown?'],
        ...['Do you chew betel nut?', 'Have you ever been exposed to radiation?'],
        ...['Have you ever forfeited bail?', 'Have you ever pled guilty to a felony?'],
        ...['Have you been deported from the United States?', 'Do you attend church?'],
        ...['Are you a Seventh-day Adventist?', 'Do you have land rights?', 'Are you Nauruan?'],
        ...['Family members who will accompany you', "Children's ages"],
      ])
        expect(isNeverDrafted(label), label).toBe(true);
      for (const label of [
        'Describe your experience treating tuberculosis patients',
        'How would you support students who lost their land to rising seas?',
        'Tell us about your experience living on a remote atoll',
        'Describe your experience working with traditional leaders',
        'Describe your experience working with church organizations',
        'What does community mean to you?',
        'Describe an island project you have managed',
        'Describe your experience with FSM scheduling software',
        'How would you run a facilities management contract?',
        'Describe your experience working in the Pacific',
        'Describe a time you worked across villages',
        'Describe your experience in a phosphate mine',
      ])
        for (const country of ['US', 'IN', 'NR', 'MH'])
          expect(
            resolveField({ label, type: 'textarea' }, profileOf('MH', country)).kind,
            `${label} ${country}`,
          ).toBe('draft');
      // Work, but not said in a clear frame: the four's own forms leave it to the person, others don't.
      for (const label of [
        'Describe your experience with nuclear waste clean-up',
        'Describe your experience with radiation safety',
        'How would you help communities affected by nuclear testing?',
        "How do you adapt a lesson to children's ages?",
      ])
        for (const country of ['US', 'IN', 'NR', 'MH'])
          expect(
            resolveField({ label, type: 'textarea' }, profileOf('MH', country)).kind,
            `${label} ${country}`,
          ).toBe(country === 'US' || country === 'IN' ? 'draft' : 'yourself');
    },
    within(60_000),
  );

  it('read places by their own rules', () => {
    for (const country of ['US', 'CA', null]) {
      expect(asksUnkeptPart('Island', country)).toBe(false);
      expect(asksUnkeptPart('Municipality', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('MH', country))).toBe('8 Lagoon Road');
    }
    for (const code of CODES) expect(asksUnkeptPart('Village', code)).toBe(true);
  });

  it('get the pay, the state and the ZIP code they got before', () => {
    const texan: Profile = {
      ...profileOf('MH', 'US'),
      items: [
        ...others,
        item('address', {
          street: '400 N Bolivar St',
          city: 'Marshall',
          region: 'TX',
          postalCode: '75670',
          country: 'US',
        }),
        pay(60000),
      ],
    };
    for (const [label, value] of [
      ['Expected salary', '60000'],
      ['Desired salary', '60000'],
      ['Desired salary ($)', '60000'],
      ['State', 'TX'],
      ['ZIP Code', '75670'],
      ['City', 'Marshall'],
    ] as const)
      expect(fill(label, texan), label).toBe(value);
    // A person from one of the four, on a US form.
    for (const [label, value] of [
      ['Zip Code', '96941'],
      ['City', 'Kolonia'],
      ['Desired salary', '18000'],
    ] as const)
      expect(fill(label, profileOf('FM', 'US')), label).toBe(value);
  });
});

describe('US equal-opportunity answers', () => {
  it('fill US forms and never one of these four', () => {
    for (const code of CODES) {
      for (const label of ['Gender', 'Race/Ethnicity', 'Veteran status', 'Disability status'])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('yourself');
      expect(
        pick('Race', ['White', 'Native Hawaiian or Other Pacific Islander'], profileOf(code)),
      ).toBe('yourself');
    }
    expect(
      pick('Gender', ['Female', 'Male', 'I prefer not to say'], profileOf('MH', 'US')),
    ).not.toBe('yourself');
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
        ...['Social Security Number', 'Social Security No.', 'Social Security #', 'SSN', 'SS #'],
        ...['Social Security', 'Passport number', 'Passport No.', 'Passport', 'IBAN', 'ID', 'TIN'],
        ...["Driver's license number", 'Bank Account Number', 'Name of bank', 'Copy of ID'],
        ...['Work permit number', 'Birth certificate number', 'Photo ID', 'Government Issued ID'],
        ...['Tax Identification Number', 'I-94 number', 'Alien registration number', 'Voter ID'],
        ...['Social Security card', 'Copy of Social Security card', 'Your identity card'],
      ],
      'id',
    );
    everyone(['NRO number', 'NRO TIN', 'TIN (NRO)', 'Nauru Revenue Office number'], 'id', ['NR']);
    everyone(['RMI SSN', 'US/PSEUDO SSN', 'MISSA', 'MISSA number', 'RMI ID'], 'id', ['MH']);
    everyone(['FSM SSN', 'FSM Social Security number', 'MiCare', 'FSMSSA number'], 'id', ['FM']);
    everyone(['Social Security # (ROP)', 'ROP SSN', 'ROP Social Security Card'], 'id', ['PW']);
  });

  it('never drafted or kept, wherever the label stands', () => {
    for (const label of ['Your identity card', 'Copy of Social Security card', 'Marshallese ID']) {
      expect(mayKeep(label, 'A1'), label).toBe(false);
      expect(draftRefusal(label), label).toBe('forbidden');
    }
  });

  it('where the family is from', () => {
    everyone(
      [
        ...['Place of Birth', 'Birthplace', 'Island of birth', 'Village of birth', 'Home Town'],
        ...['Atoll of origin', 'Island of origin', 'Municipality of origin', 'State of origin'],
        ...['Which island are you from?', 'What village are you from?', 'Home island', 'Clan'],
        ...['What atoll do you come from?', 'Which islands are you from?', 'Where are you from?'],
        ...['Which state is your family from?', 'Home village', 'Home atoll', 'Hometown', 'Tribe'],
        ...['What clan do you belong to?', 'Clan affiliation', 'Do you hold a traditional title?'],
        ...['Are you a chief?', 'Do you have land rights?', 'Name of your iroij', 'Iroij', 'Alap'],
        ...['Are you an alap?', 'Are you a landowner?', 'Place of origin', 'Home district'],
      ],
      'sensitive',
    );
  });

  it('citizenship and status, however the form puts it', () => {
    everyone(
      [
        ...['Nationality', 'If no, nationality?', 'Citizenship', 'Dual citizenship', 'Citizen'],
        ...['Are you a COFA citizen?', 'COFA status', 'Are you a U.S. citizen?', 'US citizen'],
        ...['Are you a citizen of the United States?', 'Are you a foreigner?', 'Non-citizen'],
        ...['Are you a citizen of a Freely Associated State?', 'Are you a permanent resident?'],
        ...['Permanent resident', 'Citizenship status', 'How did you acquire your citizenship?'],
        ...['Are you a Pacific Islander?', 'Are you a naturalized citizen?'],
      ],
      'sensitive',
    );
    const own: Record<Code, string[]> = {
      NR: [
        ...['Are you Nauruan?', 'Are you a Nauruan citizen?', 'Nauruan or non-Nauruan', 'Nauruan'],
        ...['Are you a citizen of Nauru?', 'Are you a citizen of Naoero?', 'Nauruan/Non-Nauruan'],
        ...['Are you dei-Naoero?', 'I am a Nauruan citizen'],
      ],
      MH: [
        ...['Citizen of Marshall Islands?', 'Are you a RMI Citizen?', 'Are you an RMI citizen?'],
        ...['Are you Marshallese?', 'Are you a citizen of the Marshall Islands?', 'RMI Citizen'],
        ...['Are you a citizen of the Republic of the Marshall Islands?', 'Marshallese'],
        ...['Are you a national of the RMI?', 'I am a Marshallese citizen'],
      ],
      FM: [
        ...['Are you an FSM citizen?', 'Are you a citizen of the FSM?', 'FSM citizen', 'Yapese'],
        ...['Are you a citizen of the Federated States of Micronesia?', 'Are you Chuukese?'],
        ...['Are you Micronesian?', 'Are you a Pohnpeian?', 'Are you Kosraean?'],
      ],
      PW: [
        ...['Are you Palauan?', 'Are you a Palauan citizen?', 'Are you a citizen of Palau?'],
        ...['Are you a citizen of the Republic of Palau?', 'Palauan/Non-Palauan', 'ROP citizen'],
        ...['Are you a citizen of the ROP?', 'I am Palauan'],
      ],
    };
    for (const code of CODES) everyone(own[code], 'sensitive', [code]);
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Date of Birth', 'Birthdate', 'Age', 'Sex', 'Gender', 'Marital Status', 'Maiden'],
        ...['Height', 'Weight', 'Height (ft)', 'Weight (lbs)', 'Next of kin', "Children's ages"],
        ...['Other names known by', 'Family members who will accompany you', 'Religion'],
        ...['Have you ever had a nervous breakdown?', 'Have you ever had tuberculosis?'],
        ...['Do you have any physical handicap or chronic disease?', 'Physical handicap'],
        ...['Do you have a physical handicap?', 'Medical Clearance Certificate', 'Handicap'],
        ...['Do you have a chronic disease?', 'Drug testing clearance', 'Do you use drugs?'],
        ...['Do you chew betel nut?', 'Have you been exposed to radiation?', 'Medical clearance'],
        ...['Emergency contact name', 'Race', 'Political affiliation', 'Do you have a disability?'],
        ...['Are you a nuclear victim?', 'Are you pregnant?', 'Do you smoke?', 'TB test'],
      ],
      'sensitive',
    );
  });

  it('the church and its pastor', () => {
    everyone(
      [
        ...['Religion', 'Church affiliation', 'Name of church', 'Which church do you attend?'],
        ...['Are you a member of a church?', 'Denomination', 'Are you a Seventh-day Adventist?'],
        ...['Are you Catholic?', 'Are you a Christian?', 'Reference from your pastor', 'Pastor'],
        ...["Pastor's name", 'Have you been baptized?', 'Do you go to church?'],
      ],
      'sensitive',
    );
    everyone(['Are you Modekngei?', 'Modekngei'], 'sensitive', ['PW']);
  });

  it('convictions and papers of the police', () => {
    everyone(
      [
        ...['Have you ever been convicted of a felony?', 'Police Clearance Certificate', 'Felony'],
        ...['Have you ever been convicted or forfeited bail?', 'Police clearance'],
        ...['Have you ever pled guilty or no contest to a felony?', 'Criminal record'],
        ...['Have you been convicted of a crime involving moral turpitude?', 'Police record'],
        ...['Have you been deported from the United States in the last ten years?', 'Debts'],
        ...['Do you have a criminal record?', 'Have you ever been arrested?'],
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a license or leave to work', () => {
    // It may be about the person.
    for (const label of [
      ...['Are you a Marshallese teacher?', 'Experience with chronic diseases'],
      'Are you Marshallese speaking?',
      'Are you a permanent resident or permit holder?',
    ])
      expect(yourselfReason(label, 'en', 'MH'), label).not.toBeNull();
    for (const code of CODES)
      for (const label of [
        ...["Do you have a valid driver's license?", 'Job title', 'Department', 'Pay level'],
        ...['Reason for leaving', 'Hobbies', 'Languages spoken', 'FSM languages you know'],
        ...['Have you ever been fired?', 'Have you ever quit a job?', 'Are you over 18?'],
        ...['Are you willing to work on an outer island?', 'Do you require a work permit?'],
        ...['Are you a team player?', 'Island', 'State', 'Village', 'Atoll', 'Municipality'],
        ...['Have you worked in tuberculosis nursing?', 'Are you a chief engineer?'],
        ...['Have you worked in radiation safety?', 'Which island would you work on?'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the district or the state, and the ZIP code', () => {
    expect(addressLayout('NR').regions).toHaveLength(14);
    expect(addressLayout('MH').regions).toHaveLength(0);
    expect(addressLayout('FM').regions).toHaveLength(4);
    expect(addressLayout('PW').regions).toHaveLength(16);
    expect(addressLayout('NR').labels.region).toBe('district');
    expect(addressLayout('FM').labels.region).toBe('state');
    expect(addressLayout('PW').labels.region).toBe('state');
    // Kept for a resume's header, but nobody must give one.
    expect(addressLayout('NR').required).not.toContain('city');
    expect(addressLayout('MH').rows.flat()).not.toContain('region');
    expect(addressLayout('NR').required).not.toContain('postalCode');
    for (const [code, right, wrong] of [
      ['NR', 'NRU68', '96960'],
      ['MH', '96960', '411001'],
      ['MH', '96970-1234', '96941'],
      ['FM', '96941', '96960'],
      ['PW', '96940', '96941'],
      ['PW', '96939', '96799'],
    ] as const) {
      expect(addressLayout(code).postalPattern?.test(right), `${code} ${right}`).toBe(true);
      expect(addressLayout(code).postalPattern?.test(wrong), `${code} ${wrong}`).toBe(false);
    }
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('NR'))).toBe('12 Ring Road, Boe');
    expect(addressLine(parts('MH'))).toBe('8 Lagoon Road, Majuro, MH 96960');
    expect(addressLine(parts('FM'))).toBe('5 Kaselehlie Street, Kolonia, Pohnpei FM 96941');
    expect(addressLine(parts('PW'))).toBe('3 Lebuu Street, Koror, PW 96940');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      NR: [
        ['Usual residential address', '12 Ring Road'],
        ['Home Address', '12 Ring Road'],
        ['District', 'Boe'],
        ['District of residence', 'Boe'],
        ['Country', 'Nauru'],
      ],
      MH: [
        ['Home Address', '8 Lagoon Road'],
        ['Street Address', '8 Lagoon Road'],
        ['Residence Address', '8 Lagoon Road'],
        ['City', 'Majuro'],
        ['ZIP', '96960'],
        ['Zip Code', '96960'],
        ['Country', 'Marshall Islands'],
      ],
      FM: [
        ['Physical Address', '5 Kaselehlie Street'],
        ['City', 'Kolonia'],
        ['State', 'Pohnpei'],
        ['Which state do you live in?', 'Pohnpei'],
        ['ZIP Code', '96941'],
        ['Country', 'Micronesia'],
      ],
      PW: [
        ['Present Address', '3 Lebuu Street'],
        ['City', 'Koror'],
        ['State', 'Koror'],
        ['Zip Code', '96940'],
        ['Country', 'Palau'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Previous address', 'Province', 'Region', 'County', 'Preferred island', 'Atoll'],
      ...['Village', 'Address line 3', 'Alternative address', 'Work address', 'Community'],
      ...['Municipality', 'Island', 'Hamlet', 'Islet', 'Mailing Address', 'P.O. Box', 'Weto'],
      ...['Physical & Mailing Address', 'P.O. Box Number or Number and Street', 'Outer island'],
      ...['Permanent Address', 'City/State Zip Code', 'City /State Zip Code', 'Country / State'],
      ...['Municipality and State', 'City and State', 'Place of permanent residence'],
      ...['Village/District', 'Island/Atoll', 'State of employment', 'Legal residence'],
    ];
    const own: Record<Code, string[]> = {
      NR: ['State', 'City/Town/Village'],
      MH: ['State', 'District'],
      FM: ['District'],
      PW: ['District'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds the district or the state in a list, and only a whole name', () => {
    for (const name of ['Boe', 'Boe District', 'BOE', 'District of Boe'])
      expect(pick('District', ['Aiwo', name, 'Yaren'], profileOf('NR')), name).toBe(name);
    expect(pick('District', ['Baiti', 'Anibare'], living('NR', 'Baitsi'))).toBe('Baiti');
    expect(pick('District', ['Denig', 'Ewa'], living('NR', 'Denigomodu'))).toBe('Denig');
    for (const name of ['Pohnpei', 'Pohnpei State', 'State of Pohnpei', 'Ponape'])
      expect(pick('State', ['Chuuk', name, 'Yap'], profileOf('FM')), name).toBe(name);
    expect(pick('State', ['Truk', 'Yap'], living('FM', 'Chuuk'))).toBe('Truk');
    expect(pick('State', ['Hawaii', 'Guam'], profileOf('FM'))).toBe('ask');
    for (const name of ['Koror', 'Koror State', 'State of Koror'])
      expect(pick('State', ['Airai', name], profileOf('PW')), name).toBe(name);
    expect(pick('State', ['Ngaremlengui', 'Ngardmau'], living('PW', 'Ngeremlengui'))).toBe(
      'Ngaremlengui',
    );
    expect(pick('State', ['Ngaraard', 'Ngardmau'], living('PW', 'Ngarchelong'))).toBe('ask');
  });

  it('never puts another country’s region there', () => {
    expect(fill('State', living('FM', 'Yap', 'PW'))).toBe('ask');
    expect(fill('State', living('PW', 'Airai', 'FM'))).toBe('ask');
    expect(fill('District', living('FM', 'Yap', 'NR'))).toBe('ask');
    const american: Profile = {
      ...profileOf('FM'),
      items: [item('address', { street: '1 A St', city: 'Hilo', region: 'HI', country: 'US' })],
    };
    for (const code of ['FM', 'PW'])
      expect(fill('State', { ...american, jobCountry: code }), code).toBe('ask');
  });

  it('finds the country in a list, never a neighbor', () => {
    const lists: string[][] = [
      ['Marshall Islands', 'Micronesia', 'Nauru', 'Palau', 'Kiribati'],
      [
        ...['Republic of the Marshall Islands', 'Federated States of Micronesia', 'Naoero'],
        ...['Republic of Palau', 'Guam'],
      ],
      [
        ...['Marshall Islands (the)', 'Micronesia (Federated States of)', 'Republic of Nauru'],
        ...['Belau', 'Northern Mariana Islands'],
      ],
      ['RMI', 'FSM', 'Republic of Naoero', 'ROP', 'CNMI'],
      ['Marshall Islands', 'Micronesia, Federated States of', 'NAURU', 'PALAU', 'Fiji'],
    ];
    const place: Record<Code, number> = { MH: 0, FM: 1, NR: 2, PW: 3 };
    for (const code of CODES)
      for (const country of [code, 'US', 'GB', null])
        for (const list of lists) {
          const on = profileOf(code, country);
          const own = list[place[code]]!;
          expect(pick('Country', list, on), `${code} ${country} ${own}`).toBe(own);
          const rest = list.filter((one) => one !== own);
          expect(pick('Country', rest, on), `${code} ${country} without ${own}`).toBe('ask');
        }
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('NR');
    for (const [label, value] of [
      ['Surname', 'Harris'],
      ['Forename', 'Eidawa'],
      ['First Name', 'Eidawa'],
      ['Middle Name', 'Rose'],
      ['Full Name', 'Eidawa Rose Harris'],
      ['Name (Last, First, Middle)', 'Harris Eidawa Rose'],
    ] as const)
      expect(fill(label, on), label).toBe(value);
    for (const code of CODES) {
      const beside: Profile = {
        ...profileOf(code),
        page: { streetNumber: false, unit: false, lastName: true },
      };
      expect(fill('Name', beside), code).toBe(
        { NR: 'Eidawa', MH: 'Jorelik', FM: 'Mayleen', PW: 'Tutii' }[code],
      );
    }
    for (const label of [
      ...['Name of referee', 'Name of Supervisor', "Spouse's name", 'Reference name'],
      ...['Name of person always able to contact you', 'Name of employer'],
    ])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('fills the first phone, but no second, home, work or message number', () => {
    for (const code of CODES) {
      const phone = fill('Mobile', profileOf(code));
      expect(phone).toMatch(/^\+(?:674|692|691|680) /);
      for (const label of [
        ...['Cell No.', 'Telephone No.', 'Mobile No.', 'Phone #', 'Mobile Phone #', 'Cell Phone'],
        ...['Telephone Number', 'Phone Number', 'Mobile Number', 'Tel'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone);
      for (const label of [
        ...['Home Phone', 'Business Phone', 'Work Phone', 'Message phone', 'Phone (Work)'],
        ...['Digicel number', 'PNCC number', 'NTA number', 'Phone 2', 'Reference phone'],
        ...["Supervisor's phone", 'Emergency phone', 'Alternate phone', 'Satellite phone'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    }
  });

  it('fills the pay wanted in the country’s money and the saved period only', () => {
    for (const code of CODES) {
      const amount = { NR: '19000', MH: '21000', FM: '18000', PW: '24000' }[code];
      const own = code === 'NR' ? ['AUD', 'A$', 'Australian dollars'] : ['USD', 'US$', '$'];
      const on = profileOf(code);
      for (const label of [
        'Expected annual salary',
        ...own.flatMap((money) => [
          `Expected annual salary (${money})`,
          `Desired salary per year (${money})`,
        ]),
      ])
        expect(fill(label, on), `${code} ${label}`).toBe(amount);
      for (const label of [
        ...['Expected salary', 'Salary Desired', 'Desired salary', 'Salary', 'Current Salary'],
        ...['Lowest pay you will accept $ per', 'Ending Salary', 'Expected hourly rate'],
        ...['Expected monthly salary', 'Expected bi-weekly salary', 'Biweekly salary expected'],
        ...['Expected fortnightly salary', 'Expected gross annual salary', 'Last annual salary'],
        ...['Expected net annual salary', 'Expected annual salary package', 'Pay level desired'],
        ...['Expected annual salary (K)', "Expected annual salary ('000)"],
        ...['Expected annual salary (FJD)', 'Expected annual salary (NZ$)'],
        ...['Expected annual salary (PGK)', 'Expected annual salary per pay period'],
        code === 'NR' ? 'Expected annual salary (US$)' : 'Expected annual salary (AUD)',
        code === 'NR' ? 'Expected annual salary ($)' : 'Expected annual salary (A$)',
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
    }
  });

  it('fills an hourly rate only from a saved one', () => {
    for (const code of ['MH', 'FM', 'PW'] as const) {
      const hourly: Profile = {
        ...profileOf(code),
        items: [item('availability', { hourlyRate: 7, salaryCurrency: 'USD' })],
      };
      expect(fill('Expected hourly rate ($)', hourly)).toBe('7');
      expect(fill('Expected annual salary ($)', hourly)).toBe('ask');
      expect(fill('Expected biweekly pay ($)', hourly)).toBe('ask');
      expect(fill('Expected hourly rate ($)', profileOf(code))).toBe('ask');
      // Pay saved in another money.
      expect(fill('Expected annual salary ($)', paid(code, 30000, 'AUD'))).toBe('ask');
      expect(fill('Expected annual salary', paid(code, 30000, 'AUD'))).toBe('ask');
    }
    expect(fill('Expected annual salary ($)', paid('NR', 30000, 'USD'))).toBe('ask');
    expect(fill('Expected annual salary', paid('NR', 30000, 'USD'))).toBe('ask');
  });

  it('counts total years of experience, never years with one thing', () => {
    for (const code of CODES) {
      for (const label of ['Years of experience in Majuro', 'Years of experience with diving'])
        expect(fill(label, profileOf(code)), label).toBe('ask');
      expect(fill('Total years of experience', profileOf(code))).toBe(
        fill('Total years of experience', profileOf(code, 'US')),
      );
    }
  });
});

describe('leave to work', () => {
  const NAMES: Record<Code, string[]> = {
    NR: ['Nauru', 'the Republic of Nauru', 'Naoero', 'the Republic of Naoero'],
    MH: ['the Marshall Islands', 'the RMI', 'the Republic of the Marshall Islands'],
    FM: ['the FSM', 'the Federated States of Micronesia', 'Micronesia'],
    PW: ['Palau', 'the Republic of Palau', 'Belau', 'the ROP'],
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
        for (const saved of [...CODES, 'US', 'AU', 'GU'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
    const eligible = 'Are you legally eligible for employment in the Republic of Palau?';
    expect(fill(yesNo(eligible), profileOf('PW', 'PW', [permit('PW')]))).toBe('Yes');
    expect(fill(yesNo(eligible), profileOf('PW', 'PW', [permit('US')]))).toBe('ask');
  });

  it('never answers about a zone, a treaty, several countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Are you authorized to work under the Compact of Free Association?'],
        ...['Are you authorized to work in the United States under COFA?', 'Work permit'],
        ...['Do you have the right to work in the Freely Associated States?'],
        ...['Are you authorized to work in the Pacific?', 'Can you work in Pacific Islands Forum'],
        ...['Do you have the right to work in Forum countries?', 'Do you need a work permit?'],
        ...['Are you authorized to work under PACER Plus?'],
        ...['Do you have the right to work in Melanesian Spearhead Group countries?'],
        ...['Are you authorized to work in the Micronesia region?'],
        ...['Are you authorized to work in Palau or the Marshall Islands?'],
        ...['Are you authorized to work in Guam?', 'Are you authorized to work in Kiribati?'],
        ...['Are you authorized to work in the Commonwealth of the Northern Mariana Islands?'],
        ...['Are you a permanent resident or do you hold a work permit?'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(yesNo(label), profileOf(code, code, [permit(code)])),
        );
  });

  it('is unchanged on US forms', () => {
    const us = 'Are you authorized to work in the United States?';
    expect(fill(yesNo(us), profileOf('MH', 'US', [permit('US')]))).toBe('Yes');
    // A permit for one of the four says nothing of the United States.
    for (const code of CODES)
      expect(fill(yesNo(us), profileOf(code, 'US', [permit(code)])), code).toBe('ask');
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is Nauru', () => {
    all('NR', [
      ...['Nauru', 'Republic of Nauru', 'Naoero', 'Republic of Naoero', 'Yaren', 'Yaren, Nauru'],
      ...['Yaren, NR', 'Aiwo, Nauru', 'Aiwo District', 'Boe, Nauru', 'Remote - Nauru'],
      ...['Aiwo District, Naoero', 'Nauru (Hybrid)', 'Meneng, Nauru', 'Nauru, Central Pacific'],
      ...['Nauru, Pacific', 'Nauru, Oceania', 'Nauru, Micronesia'],
    ]);
  });
  it('is the Marshall Islands', () => {
    all('MH', [
      ...['Marshall Islands', 'Republic of the Marshall Islands', 'Majuro', 'Majuro, MH 96960'],
      ...['Majuro, MH', 'Majuro, Marshall Islands', 'Ebeye, MH 96970', 'Ebeye, Kwajalein'],
      ...['Kwajalein Atoll', 'Majuro, RMI', 'Remote - Marshall Islands', 'Majuro MH 96960-1234'],
      ...['Delap, Majuro, MH 96960', 'Arno, Marshall Islands', 'Marshall Islands, Micronesia'],
      ...['Kwajalein Atoll, Marshall Islands', 'Uliga, MH 96960'],
    ]);
  });
  it('is Micronesia', () => {
    all('FM', [
      ...['Micronesia', 'Federated States of Micronesia', 'Micronesia, Federated States of'],
      ...['Pohnpei', 'Kolonia, Pohnpei', 'Kolonia, Pohnpei FM 96941', 'Pohnpei FM 96941'],
      ...['Colonia, Yap FM 96943', 'Colonia, Yap', 'Weno, Chuuk', 'Weno, FM 96942', 'Tofol'],
      ...['Tofol, Kosrae FM 96944', 'Palikir, Pohnpei', 'Yap, FM', 'Kolonia, Pohnpei FSM 96941'],
      ...['Yap, Micronesia', 'Chuuk State', 'Remote (Micronesia)', 'Kolonia, FSM', 'Yap State'],
      ...['Micronesia (Federated States of)', 'Yap, Federated States of Micronesia'],
    ]);
  });
  it('is Palau', () => {
    all('PW', [
      ...['Palau', 'Republic of Palau', 'Koror', 'Koror, Palau', 'Koror, PW 96940', 'Belau'],
      ...['Koror, PW', 'Melekeok, Palau', 'Ngerulmud', 'Airai, Palau', 'Koror, Palau 96940'],
      ...['Remote - Palau', 'Palau (Hybrid)', 'P.O. Box 6094, Koror, Palau 96940'],
      ...[
        'Koror, Republic of Palau',
        'Palau, Micronesia',
        'Palau, Micronesia, Pacific',
        'Palau, PW 96939',
      ],
    ]);
  });

  it('is found from every town, beside the country’s name and its code', () => {
    const names = {
      NR: 'Nauru',
      MH: 'Marshall Islands',
      FM: 'Federated States of Micronesia',
      PW: 'Palau',
    };
    for (const code of CODES) {
      for (const town of [...NAURUAN_TO_PALAUAN_CITIES[code], ...NAURUAN_TO_PALAUAN_TOWNS[code]]) {
        expect(at(`${town}, ${names[code]}`), `${town}, ${names[code]}`).toBe(code);
        expect(at(`${town}, ${code}`), `${town}, ${code}`).toBe(code);
      }
      for (const { names: written } of addressLayout(code).regions)
        expect(at(`${written[0]}, ${names[code]}`), written[0]).toBe(code);
      for (const town of NAURUAN_TO_PALAUAN_CITIES[code]) expect(at(town), town).toBe(code);
    }
  });

  it('is what it was, or right now, for another country beside the name', () => {
    all('US', [
      ...['Marshall, TX', 'Marshall, MN', 'Marshall, Texas', 'Marshalltown, IA', 'Honolulu, HI'],
      ...['Marshall, Minnesota', 'Ewa Beach, HI', 'Ewa Beach, Hawaii'],
      ...['Rita Blanca, TX', 'Laura, OH', 'Mili, TX'],
    ]);
    all('US', ['Kwajalein, Marshall Islands, US', 'Kwajalein Atoll, MH, USA']);
    all('IN', [
      ...['Mumbai, MH', 'Pune, MH', 'Pune, MH, India', 'Nagpur, MH', 'Pune, MH 411001'],
      ...['Navi Mumbai, MH', 'Thane, MH, IN', 'Nashik, Maharashtra', 'Mumbai, MH, IN'],
    ]);
    all('IN', ['Latur, MH', 'Akola, MH', 'Remote, MH'], { url: 'https://jobs.example.co.in/1' });
    all('IN', ['Latur, MH'], { formLanguage: 'en-IN' });
    all('IT', [
      ...[
        'Palau, Sardegna',
        'Palau, Sardinia',
        'Palau (SS), Italia',
        'Palau, Italy',
        'Palau (OT)',
        'Palau, SS',
      ],
      ...['Fermo, FM', 'Porto San Giorgio, FM, Italia', 'Olbia, Palau'],
    ]);
    all('ES', [
      ...['Palau-solità i Plegamans, Barcelona', 'Palau de la Música, Barcelona'],
      ...['Palau de Plegamans, España', 'Palau, Girona'],
    ]);
    all('MX', ['Palau, Coahuila', 'Palaú, Coahuila, México', 'Palau, Coahuila, Mexico']);
    all('AU', ['Nauru House, Melbourne', 'Colonial Beach, Victoria, Australia', 'Laura, QLD']);
    all('UY', ['Colonia, Uruguay', 'Colonia del Sacramento, Uruguay']);
    all('DE', ['Köln', 'Kolonia, Niemcy, Germany']);
    all('SB', ['Aiwo, Solomon Islands']);
    expect(at('Yap, Turkey')).toBe('TR');
    for (const place of ['Micronesia Mall, Guam', 'Micronesia, Guam', 'Tamuning, Guam'])
      expect(at(place), place).toBe('GU');
    expect(at('Dededo, Guam, Micronesia')).toBe(at('Dededo, Guam'));
    expect(at('Tarawa, Kiribati, Micronesia')).toBe(at('Tarawa, Kiribati'));
  });

  it('is none for several countries, a region, a namesake or a code alone', () => {
    all(null, [
      ...['Palau and Guam', 'Majuro or Honolulu', 'Marshall Islands, Palau', 'Nauru or Fiji'],
      ...['Palau, FSM, RMI', 'Nauru / Kiribati', 'Pohnpei, Chuuk, Palau', 'Koror or Majuro'],
      ...['Micronesia and the Marshall Islands', 'Nauru or Brisbane', 'Suva or Majuro'],
      ...[
        'Federated States of Micronesia, Marshall Islands and Palau',
        'Palau or Saipan',
        'Palau or United States',
      ],
      ...['Yap or Guam', 'Micronesia region', 'Micronesia, Polynesia and Melanesia', 'Pacific'],
      ...['MH', 'FM', 'PW', 'NR', 'Remote - MH', 'Remote (FM)', 'Springfield, MH', 'RMI', 'FSM'],
      ...['Marshall', 'Marshalls', 'Ewa', 'Boe', 'Yap', 'Kolonia', 'Colonia', 'Arno', 'Laura'],
      ...['100.3 FM', 'Radio 1, FM', 'Studio, FM', 'Somewhere, PW', 'Head Office, NR'],
      ...['Tarawa, Kiribati or Majuro', 'Acme FSM', 'Boulder, RMI'],
    ]);
  });

  it('is not Palau for the bare name in an Italian or Spanish posting, or on a site there', () => {
    for (const formLanguage of ['it', 'es', 'ca'])
      expect(at('Palau', { formLanguage }), formLanguage).toBeNull();
    expect(at('Palau', { url: 'https://lavoro.example.it/1', formLanguage: 'it' })).toBe('IT');
    expect(at('Koror, Palau', { formLanguage: 'es' })).toBe('PW');
  });

  it('takes a shared name on the government’s own site, never a vanity domain, and a tag', () => {
    all('NR', ['Boe', 'Ewa'], { url: 'https://jobs.gov.nr/1' });
    all('MH', ['Arno', 'Delap'], { url: 'https://jobs.gov.mh/1' });
    all('FM', ['Kolonia', 'Yap'], { url: 'https://jobs.gov.fm/1' });
    all('PW', ['Malakal, Koror'], { url: 'https://www.palaugov.pw/jobs/1' });
    for (const tld of ['fm', 'pw', 'nr'])
      expect(at('Remote', { url: `https://acme.${tld}/1`, home: 'US' }), tld).toBe('US');
    // Radio stations and a German station on `.fm`.
    expect(at('Berlin', { url: 'https://jobs.radio.fm/1' })).toBe('DE');
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('gives no country to a list too long to read that names one of theirs', () => {
    const long = 'Remote work in our many offices, '.repeat(15);
    for (const name of ['Palau', 'Majuro, MH', 'Micronesia', 'Yaren, Nauru'])
      expect(at(`${long}${name}`), name).toBeNull();
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Palau, ', 'Majuro and ', 'Micronesia or ', '(Nauru) ', 'MH 96960 '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(5000));
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...['Are you a citizen of the FSM or ', 'expected salary us$ ', '$ ', 'city state zip '],
      ])
        for (const code of CODES) {
          const label = text.repeat(Math.ceil(30_000 / text.length));
          // The best of three: other work on the computer slows a single one.
          const times = [1, 2, 3].map(() => {
            const start = performance.now();
            fill(label, profileOf(code));
            return performance.now() - start;
          });
          expect(Math.min(...times), `${code} ${text}`).toBeLessThan(within(2000));
        }
    },
    within(60_000),
  );
});

describe('the send buttons', () => {
  it('are never clicked', () => {
    for (const name of [
      ...['Submit application', 'Send application', 'Apply now', 'Submit', 'Submit Form'],
      ...['Submit and continue', 'Send', 'Finish and submit'],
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

  it('Nauru’s', async () => {
    const { filled, yourself } = await planned('NR');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "12 Ring Road",
          "district": "Boe District",
          "email": "maya.okafor@example.com",
          "expected": "19000",
          "forename": "Eidawa",
          "surname": "Harris",
          "telephone": "+674 555 1234",
        },
        "yourself": [
          "Gender",
          "Nationality",
          "Date of Birth",
          "Tax Identification Number",
        ],
      }
    `);
  });
  it('the Marshall Islands’s', async () => {
    const { filled, yourself } = await planned('MH');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "cell": "+692 455 1234",
          "city": "Majuro",
          "email": "maya.okafor@example.com",
          "expected": "21000",
          "fullName": "Jorelik Lanki",
          "street": "8 Lagoon Road",
          "zip": "96960",
        },
        "yourself": [
          "Social Security No.",
          "RMI SSN",
          "Date of Birth",
          "Place of Birth",
          "Citizen of Marshall Islands?",
          "Marital Status",
        ],
      }
    `);
  });
  it('Micronesia’s', async () => {
    const { filled, yourself } = await planned('FM');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "5 Kaselehlie Street",
          "cell": "+691 920 1234",
          "city": "Kolonia",
          "email": "maya.okafor@example.com",
          "expected": "18000",
          "firstName": "Mayleen",
          "lastName": "Ehsa",
          "state": "Pohnpei State",
          "zip": "96941",
        },
        "yourself": [
          "Maiden",
          "Social Security Number",
          "Citizenship",
          "Have you ever had a nervous breakdown?",
        ],
      }
    `);
  });
  it('Palau’s', async () => {
    const { filled, yourself } = await planned('PW');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "city": "Koror",
          "email": "maya.okafor@example.com",
          "firstName": "Tutii",
          "lastName": "Rengiil",
          "mobile": "+680 775 1234",
          "present": "3 Lebuu Street",
          "state": "Koror State",
          "yearly": "24000",
          "zip": "96940",
        },
        "yourself": [
          "Social Security # (ROP)",
          "Date of Birth",
          "Clan",
          "Have you ever been convicted of or pled guilty to a felony?",
        ],
      }
    `);
  });

  describe('a personal word anywhere in a label', () => {
    const PERSONAL = [
      ...['Have you ever had tuberculosis treatment?', 'Have you ever been tested for TB?'],
      ...['Are you receiving diabetes care?', 'Do you need asthma management?'],
      ...['Are you in a diabetes program?', 'Are you attending a diabetes clinic?'],
      ...['List any tuberculosis cases in your household', 'Do you need a diabetes nurse?'],
      ...['Nervous breakdown or tuberculosis in the past five years?', 'Are you a cancer patient?'],
      'Have you ever been denied entry, or been deported from the US?',
      'Have you ever been refused a visa or deported?',
      ...['Has any country ever deported you?', 'Did any country ever expel you?'],
      'Were you ever ordered removed from the United States?',
      'Have you ever been formally removed from the United States?',
      'Were you ever involuntarily expelled from any country?',
      'Have you been legally removed from Palau?',
      ...['Any deportation case pending?', 'Were you among the people deported from Palau?'],
      'Have you ever been removed from the payroll or from Palau?',
      ...[
        ...['the Marshall Islands', 'RMI', 'the Republic of the Marshall Islands', 'FSM', 'Palau'],
        ...['the Federated States of Micronesia', 'Nauru', 'Guam', 'the U.S.A.', 'any country'],
        'Atlantis',
      ].flatMap((country) => [
        `Have you ever been removed from ${country}?`,
        `Have you ever been expelled from ${country}?`,
      ]),
      ...['Clan of your mother or father', 'Iroij of the applicant', 'Church and pastor'],
      ...['Land rights held by applicant', 'Ever used betel nut?', 'Medical clearance on file?'],
      ...['Are you a Baptist minister?', 'Are you a Christian counsellor?'],
      // A work frame that turns on the person, or says no more than the illness.
      'Describe your experience with cancer',
      'Describe your experience with your illness',
      'Describe your experience in living with diabetes',
      'Describe your experience with cancer patients. Have you had cancer?',
      'Describe your experience with cancer patients, and your own cancer',
      'Describe your experience with cases against you and deportation cases',
      'Describe your experience with a tuberculosis treatment program',
      'Describe your experience with a diabetes program',
      'Have you worked in Palau or ever been deported?',
      'Have you worked in health care with tuberculosis?',
      'Have you worked with tuberculosis?',
      // The person's own care, unless the label says work.
      ...['Any experience with diabetes care?', 'Describe your experience with diabetes care'],
      ...['Do you have experience in cancer care?', 'Do you have experience with TB testing?'],
      ...['Describe your experience in tuberculosis screening', 'Experience in cancer research'],
      'Have you worked in cancer care, or needed it?',
      ...['Have you managed depression in projects?', 'Describe your experience in cancer'],
      'Describe your experience in depression groups',
      'Describe your experience with probation and the law',
      'Have you worked in a hospital while being treated for cancer?',
    ];
    const WORK = [
      ...[
        'Describe your work experience in tuberculosis screening',
        'Have you worked in TB control?',
      ],
      ...['Years of experience in cancer care', 'Describe your experience working in cancer care'],
      ...['Describe your experience with land rights cases', 'Have you worked with TB patients?'],
      ...[
        'Have you managed a tuberculosis program?',
        'Have you ever worked with deported migrants?',
      ],
      ...['Have you worked in cancer research?', 'Describe your experience with cancer patients'],
      'Describe your experience working with church organizations',
      'Describe a time you removed a hazard from the site',
    ];
    const answerOn = (label: string, jobCountry: string | null, type = 'textarea') =>
      resolveField(
        { label, type } as FormField,
        {
          items: fullProfile,
          bank: () => null,
          language: 'en',
          now: new Date(2026, 11, 28),
          jobCountry,
        } as never,
      ).kind;

    it(
      'is left to the person, so no model reads the question',
      () => {
        for (const label of PERSONAL) {
          expect(asksOnlyAboutWork(label), label).toBe(false);
          for (const country of CODES)
            expect(answerOn(label, country), `${country} ${label}`).toBe('yourself');
        }
      },
      within(60_000),
    );

    it('stays ordinary where the label starts with work and asks of nothing else', () => {
      for (const label of WORK)
        for (const country of CODES)
          expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBeNull();
    });

    it(
      'changes nothing on another country’s form, or where the country is unknown',
      () => {
        const elsewhere = COUNTRY_PACKS;
        const before = Object.fromEntries(
          Object.entries(elsewhere).filter(
            ([code]) => !(CODES as readonly string[]).includes(code),
          ),
        ) as typeof COUNTRY_PACKS;
        for (const label of [...PERSONAL, ...WORK])
          for (const country of ['US', 'GB', 'IN', null] as const)
            expect(yourselfReason(label, 'en', country), `${country} ${label}`).toBe(
              yourselfReason(label, 'en', country, { packs: before }),
            );
        for (const label of WORK) {
          expect(isNeverDrafted(label), label).toBe(false);
          expect(mayKeep(label, 'Yes'), label).toBe(true);
        }
      },
      within(60_000),
    );

    it(
      'is never drafted on any form when put as a whole question',
      () => {
        const questions = COUNTRY_PACKS.FM!.sensitiveQuestions.filter(({ id }) =>
          ['north-pacific-life', 'north-pacific-origin', 'north-pacific-nationals'].includes(id),
        );
        expect(questions).toHaveLength(3);
        for (const { labels, exact } of questions)
          for (const one of [...(labels.en ?? []), ...(exact?.en ?? [])])
            expect(isNeverDrafted(`${one}?`), one).toBe(true);
        // `north-pacific-words` counts on the four's forms only, so no whole question may stand there.
        const bare = COUNTRY_PACKS.FM!.sensitiveQuestions.find(
          ({ id }) => id === 'north-pacific-words',
        )!;
        for (const one of bare.labels.en!) expect(one).not.toMatch(/^(?:are|do|did|have|were) /i);
      },
      within(120_000),
    );

    it(
      'is found whatever follows it',
      () => {
        const AFTER = [
          ...[
            '? If yes, please explain.',
            '? If yes, give details',
            '? (Yes/No)',
            ' - please specify',
          ],
          ...['? Yes/No', ' (if any)', ', if so when?'],
        ];
        // The illness stems, an unclear one ("Do you have diabetes education experience?") among them.
        for (const stem of [
          ...[
            'Have you ever had',
            'Did you ever have',
            'Have you been treated for',
            'Have you had',
          ],
          ...['Do you have', 'Did you have', 'Have you been diagnosed with'],
        ])
          for (const after of AFTER) {
            const label = `${stem} tuberculosis${after}`;
            for (const country of CODES)
              expect(answerOn(label, country), `${country} ${label}`).toBe('yourself');
            expect(isNeverDrafted(label), label).toBe(true);
            for (const country of ['US', 'GB', null])
              expect(answerOn(label, country), `${country} ${label}`).not.toBe('draft');
          }
        // Every whole-label wording of the four, the shared ones too.
        for (const code of ['NR', 'FM'] as const) {
          const pack = COUNTRY_PACKS[code]!;
          for (const { id, exact } of [...pack.sensitiveQuestions, ...pack.idFields]) {
            const all = exact?.en ?? [];
            for (const one of all.length > 100 ? all.filter((_, i) => i % 20 === 0) : all)
              for (const after of AFTER.slice(0, 4))
                expect(
                  yourselfReason(one + after, 'en', code),
                  `${id}: ${one}${after}`,
                ).not.toBeNull();
          }
          for (const { id, exact } of pack.sensitiveQuestions)
            if (id.startsWith('north-pacific-') || id.endsWith('-citizenship'))
              for (const one of exact?.en ?? [])
                for (const after of AFTER.slice(0, 2))
                  expect(isNeverDrafted(one + after), `${id}: ${one}${after}`).toBe(true);
        }
      },
      within(240_000),
    );

    it(
      'is never hidden by a long text before or after it',
      () => {
        const LONG = 'We value every applicant and read each answer with care. '.repeat(40);
        const PARTS = Array.from({ length: 45 }, (_, i) => `Part ${i + 1}`).join('. ');
        expect(LONG.length).toBeGreaterThan(2_000);
        expect(PARTS.length).toBeLessThan(2_000);
        expect(questionsIn(LONG)).toBeNull();
        expect(questionsIn(PARTS)).toBeNull();
        for (const around of [LONG, `${PARTS}. `])
          for (const question of [
            ...['Do you have tuberculosis?', 'Have you ever had cancer? If yes, give details'],
            ...['Are you a Catholic? (Yes/No)', 'Are you Palauan?', 'Citizenship', 'Passport'],
          ])
            for (const label of [`${around}${question}`, `${question} ${around}`]) {
              for (const country of CODES)
                expect(answerOn(label, country), `${country} ${question}`).toBe('yourself');
              expect(isNeverDrafted(label), question).toBe(true);
              for (const country of ['US', 'GB', null])
                expect(answerOn(label, country), `${country} ${question}`).not.toBe('draft');
            }
        // Right at the bounds every question is still read.
        const forty = `${Array.from({ length: 39 }, (_, i) => `Part ${i + 1}`).join('. ')}. `;
        expect(questionsIn(`${forty}Do you have cancer?`)).toHaveLength(40);
        expect(answerOn(`${forty}Do you have cancer?`, 'PW')).toBe('yourself');
        expect(isNeverDrafted(`${forty}Do you have cancer?`)).toBe(true);
        expect(isNeverDrafted(`${forty}What did you learn?`)).toBe(false);
        // A work question over the length `asksOnlyAboutWork` reads is the person's too.
        expect(
          asksOnlyAboutWork(`Describe your experience with ${'very '.repeat(50)}ill patients`),
        ).toBe(false);
      },
      within(120_000),
    );

    it('is read fast in a long label', () => {
      for (const text of ['Describe your experience in schools. ', 'a, ', 'if yes ', ' - ', '(']) {
        const label = text.repeat(Math.ceil(30_000 / text.length));
        const start = performance.now();
        expect(questionsIn(label)).toBeNull();
        expect(performance.now() - start, text).toBeLessThan(within(1000));
      }
      const near = 'if yes - '.repeat(222);
      const start = performance.now();
      questionsIn(near);
      expect(performance.now() - start).toBeLessThan(within(1000));
    });

    it('is kept from every model on any form where the shared list knows it', () => {
      for (const label of [
        ...['Have you ever been deported?', 'Have you ever been refused a visa or deported?'],
        ...['Do you have diabetes?', 'Were you ever convicted of a felony?'],
      ]) {
        expect(isPrivateTopic(label), label).toBe(true);
        expect(isNeverDrafted(label), label).toBe(true);
        for (const country of CODES) expect(answerOn(label, country), label).toBe('yourself');
      }
    });
  });
});
