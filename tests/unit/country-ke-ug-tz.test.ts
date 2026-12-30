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
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['KE', 'UG', 'TZ'] as const;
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
  KE: [
    item('person', { firstName: 'Wanjiru', middleName: 'Grace', lastName: 'Kamau', country: 'KE' }),
    item('address', {
      street: '14 Ngong Road',
      city: 'Nairobi',
      region: 'Nairobi',
      postalCode: '00100',
      country: 'KE',
    }),
    item('phone', { number: '+254 712 345678', primary: true }),
    item('availability', { salaryAmount: 150000, salaryPeriod: 'month', salaryCurrency: 'KES' }),
  ],
  UG: [
    item('person', { firstName: 'Apio', middleName: '', lastName: 'Okello', country: 'UG' }),
    item('address', {
      street: '22 Siad Barre Avenue',
      city: 'Kampala',
      region: 'Kampala',
      postalCode: '10000',
      country: 'UG',
    }),
    item('phone', { number: '+256 772 123456', primary: true }),
    item('availability', { salaryAmount: 3000000, salaryPeriod: 'month', salaryCurrency: 'UGX' }),
  ],
  TZ: [
    item('person', { firstName: 'Neema', middleName: 'John', lastName: 'Mushi', country: 'TZ' }),
    item('address', {
      street: '22 Samora Avenue',
      city: 'Dar es Salaam',
      region: 'Dar es Salaam',
      postalCode: '11101',
      country: 'TZ',
    }),
    item('phone', { number: '+255 712 345678', primary: true }),
    item('availability', { salaryAmount: 2000000, salaryPeriod: 'month', salaryCurrency: 'TZS' }),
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
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'RW', 'FR', 'SC', null] as const;
  const ORDINARY = [
    ...['NSSF', 'SHA', 'SHIF', 'NIDA', 'KRA', 'Mobile money', 'M-Pesa', 'Index number'],
    ...['Check number', 'Computer number', 'Voter ID', 'Till number'],
  ];
  const QUESTIONS = [
    ...['Tribe', 'Clan', 'Home county', 'District of origin', 'Are you Kenyan?', 'Community'],
    ...['Kabila', 'Dini', 'HELB clearance', 'HIV status', 'Loans', 'Blood group'],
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

  it('keep an answer to an ordinary word or a personal question, never one to a number', () => {
    // "Tribe", "District of origin" and "HIV status" were never kept, by other countries' packs.
    for (const label of [
      ...['Home county', 'County of origin', 'Are you Kenyan?', 'Community', 'HELB clearance'],
      ...['Kabila', 'Loans', 'NSSF', 'NIDA', 'KRA'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['KRA PIN', 'KRA PIN number', 'NSSF number', 'NHIF No', 'SHA number', 'NIDA number'],
      ...['NIN number', 'TIN number', 'ID number', 'Voter number', 'M-Pesa number'],
      ...['Mobile money number', 'Driving permit number', 'Personal/Employment No'],
      ...['Form IV Index Number', 'Birth certificate number', 'Certificate of good conduct No'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['What is your tribe?', 'Which county is your home county?', 'Are you a Ugandan citizen?'],
      ...['What is your HIV status?', 'Do you have HELB clearance?', 'Are you a PWD?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience with NSSF and NIDA registration',
      'Describe your experience working with people living with HIV',
      'Describe your experience working with marginalised communities',
      'Tell us about your community work',
      'What does community mean to you?',
    ])
      for (const country of ['US', 'GB', 'KE'])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('KE', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(asksUnkeptPart('Ward', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('KE', country))).toBe('14 Ngong Road');
      expect(fill('Permanent Address', profileOf('KE', country))).toBe('14 Ngong Road');
    }
    expect(asksUnkeptPart('Ward', 'KE')).toBe(true);
    // Pounds were filled where shillings were asked.
    const pounds = item('availability', {
      salaryAmount: 52000,
      salaryPeriod: 'year',
      salaryCurrency: 'GBP',
    });
    const on: Profile = { ...profileOf('KE', 'GB'), items: [pounds] };
    expect(fill('Expected salary (Kshs)', on)).toBe('ask');
    expect(fill('Expected salary (£)', on)).toBe('52000');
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
        ...['ID No', 'ID Number', 'ID/Passport No', 'National ID', 'National ID Number'],
        ...['Passport number', 'Passport No.', 'Passport', 'Driving licence number'],
        ...['Driving Permit No', 'Bank Account Number', 'Name of bank', 'M-Pesa number'],
        ...['Mobile money number', 'NSSF No.', 'NSSF', 'Personal/Employment No', 'Index No.'],
        ...['Foreigner certificate number', 'Copy of ID', 'Phone number registered on M-Pesa'],
        ...['National Identification No', 'National Identity Card Number'],
      ],
      'id',
    );
    everyone(
      [
        ...['KRA PIN', 'KRA PIN No.', 'KRA No', 'PIN NO', 'PIN.NO', 'PIN', 'SHA number', 'SHA'],
        ...['SHIF/NHIF No', 'Maisha Namba', 'UPI', 'NHIF number'],
        ...['Huduma number', 'iTax PIN', 'Tax PIN'],
      ],
      'id',
      ['KE'],
    );
    everyone(
      [
        'NIN',
        'National Identification Number (NIN)',
        'TIN',
        'TIN No',
        'URA TIN',
        'Personal Voter Number',
      ],
      'id',
      ['UG'],
    );
    everyone(
      [
        ...['NIDA', 'NIDA Number', 'Namba ya NIDA', 'NIN', 'TIN Number', 'PSSSF number'],
        ...['Zanzibar ID', 'ZanID', 'Voter ID', 'Form IV Index Number', 'Kitambulisho'],
      ],
      'id',
      ['TZ'],
    );
  });

  it('where the family is from, however the form puts it', () => {
    everyone(
      [
        ...['Home County', 'Home Sub-County', 'Home Ward', 'Home District', 'Home Village'],
        ...['County of origin', 'District of Origin', 'Region of origin', 'Place of domicile'],
        ...['Tribe', 'Tribe/Clan', 'What is your tribe?', 'Which tribe do you belong to?'],
        ...['Clan', 'Ethnic community', 'Ethnicity', 'What is your ethnicity?', 'Mother tongue'],
        ...[
          'Which county do you come from?',
          'Which district are you from?',
          'Where are you from?',
        ],
        ...['Are you from a marginalised community?', 'Are you a member of a minority?'],
        ...['Do you belong to a marginalized group?', 'Minority group', 'First language'],
        ...['Village of birth', 'Place of birth', 'Ancestral home', 'Sub-tribe'],
      ],
      'sensitive',
    );
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Title', 'Title (Prof/Dr/Mr/Mrs/Miss/Ms/Rev)', 'Salutation', 'Date of Birth', 'Age'],
        ...['Sex', 'Marital Status', 'Religion', 'Denomination', 'Nationality', 'Citizenship'],
        ...['Nature of citizenship', 'Are you a Kenyan citizen?', 'Are you Ugandan?'],
        ...['I am a Tanzanian citizen', 'Are you an EAC citizen?', 'Are you a refugee?'],
        ...['Do you suffer from any physical impairment?', 'Are you living with a disability?'],
        ...[
          'Details of disability',
          'Are you a person with albinism?',
          'Are you registered with NCPWD?',
        ],
        ...[
          'Are you an EAC national?',
          'Ugandan citizen?',
          'Are you a citizen of an EAC member state?',
        ],
        ...['NCPWD registration number', 'PLWD', 'Do you have any chronic illness?'],
        ...['HIV status', 'Are you living with HIV?', 'What is your HIV status?', 'Pregnant'],
        ...["Father's name", 'Name of Father', "Father/Guardian's name", "Wife/Husband's name"],
        ...['Names and ages of children', 'Number of dependants', 'Next of Kin'],
        ...['Next of Kin Mobile', 'Alternative contact person', 'Contact person telephone'],
        ...['Other Names', 'Trade union', 'Political party'],
      ],
      'sensitive',
    );
  });

  it('convictions, clearances and debts', () => {
    everyone(
      [
        'Have you ever been convicted of any criminal offence or a subject of probation order?',
        'Have you been involved in criminal charges?',
        'Have you ever been charged in court?',
        'Do you have any pending court cases?',
        'Any pending court case?',
        'Do you have a valid certificate of good conduct?',
        ...['Certificate of good conduct', 'Police clearance', 'HELB clearance certificate'],
        ...['Do you have an outstanding HELB loan?', 'CRB clearance', 'Are you listed with CRB?'],
        ...['EACC clearance', 'Tax compliance certificate', 'Do you have a HESLB loan?'],
        ...['Do you have any debts?', 'Have you ever been declared bankrupt?'],
      ],
      'sensitive',
    );
  });

  it('a few questions in Swahili', () => {
    everyone(
      ['Kabila', 'Dini', 'Jinsia', 'Umri', 'Hali ya ndoa', 'Tarehe ya kuzaliwa'],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have a valid driving licence?', 'Job title', 'Languages spoken'],
        ...['Have you ever been dismissed or removed from employment?', 'Registration body'],
        ...['Kenyan citizen or valid work permit?', 'Are you a Kenyan citizen or resident?'],
        ...['Describe your experience working with people living with HIV', 'Village', 'Ward'],
        ...[
          'How many pending court cases do you handle?',
          'Your work with marginalised communities',
        ],
        ...['Which tribal languages have you taught?', 'Community projects you led'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the county in Kenya, the district in Uganda and the region in Tanzania', () => {
    expect(addressLayout('KE').labels.region).toBe('county');
    expect(addressLayout('KE').regions).toHaveLength(47);
    expect(addressLayout('UG').labels.region).toBe('district');
    expect(addressLayout('UG').regions).toHaveLength(0);
    expect(addressLayout('TZ').labels.region).toBe('region');
    expect(addressLayout('TZ').regions).toHaveLength(31);
    for (const code of CODES) {
      expect(addressLayout(code).rows.flat(), code).toEqual(
        expect.arrayContaining(['street', 'city', 'region', 'postalCode']),
      );
      expect(addressLayout(code).required, code).not.toContain('postalCode');
    }
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('KE'))).toBe('14 Ngong Road, Nairobi, 00100');
    expect(addressLine(parts('UG'))).toBe('22 Siad Barre Avenue, 10000 Kampala');
    expect(addressLine(parts('TZ'))).toBe('22 Samora Avenue, 11101 Dar es Salaam');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      KE: [
        ['Physical Address', '14 Ngong Road'],
        ['Residential Address', '14 Ngong Road'],
        ['Town/City', 'Nairobi'],
        ['County', 'Nairobi'],
        ['County of Residence', 'Nairobi'],
        ['Which county do you live in?', 'Nairobi'],
        ['Postal Code', '00100'],
        ['Country of residence', 'Kenya'],
      ],
      UG: [
        ['Present Address', '22 Siad Barre Avenue'],
        ['Town', 'Kampala'],
        ['District', 'Kampala'],
        ['District of residence', 'Kampala'],
        ['Country', 'Uganda'],
      ],
      TZ: [
        ['Home Address', '22 Samora Avenue'],
        ['City', 'Dar es Salaam'],
        ['Region', 'Dar es Salaam'],
        ['Region of Residence', 'Dar es Salaam'],
        ['Postcode', '11101'],
        ['Country', 'Tanzania'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Sub-County', 'Sub County', 'Subcounty', 'Ward', 'Constituency', 'Division', 'Village'],
      ...['Village/LCI', 'Parish', 'Zone', 'Plot No', 'Estate', 'Council', 'Location'],
      ...['Postal Address', 'P.O. Box', 'P. O. Box', 'P.O Box No', 'Permanent Address'],
      ...['Contact Address', 'Previous address', 'Province', 'Town/Sub-county', 'Mtaa', 'Shehia'],
      ...['Town / County', 'City/Region', 'Region/City'],
      ...['Preferred county', 'In which district would you like to work?', 'Nearest town'],
    ];
    const own: Record<Code, string[]> = {
      KE: ['Region', 'District'],
      UG: ['Region', 'County', 'Town/City/District'],
      TZ: ['District', 'County', 'Region/District', 'Mkoa', 'Wilaya'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds a county in a list however it is written, and only a whole name', () => {
    const on = profileOf('KE');
    for (const name of [
      ...['Nairobi', 'Nairobi City', 'Nairobi County', 'NAIROBI CITY COUNTY', '047 - Nairobi'],
      ...['47. Nairobi City', 'Nairobi (047)'],
    ])
      expect(pick('County', ['Mombasa', name, 'Kisii'], on), name).toBe(name);
    expect(pick('County', ['Mombasa', 'Kisii'], on)).toBe('ask');
    for (const [saved, listed] of [
      ["Murang'a", 'Muranga'],
      ['Muranga', 'Murang’a'],
      ['Taita-Taveta', 'Taita/Taveta'],
      ['Trans Nzoia', 'Trans-Nzoia County'],
      ['Elgeyo-Marakwet', 'Elgeyo Marakwet'],
      ['Tharaka-Nithi', 'THARAKA NITHI'],
      ['Homa Bay', 'Homabay'],
    ])
      expect(pick('County', ['Kwale', listed!, 'Lamu'], living('KE', saved!)), saved).toBe(listed);
  });

  it('finds a district or a region the same way', () => {
    expect(pick('District', ['Gulu', 'Kampala District'], profileOf('UG'))).toBe(
      'Kampala District',
    );
    // A division of the city, and a city beside the district of its name.
    expect(pick('District', ['Kampala Central', 'Gulu'], profileOf('UG'))).toBe('ask');
    expect(pick('District', ['Mbale City', 'Gulu'], living('UG', 'Mbale'))).toBe('ask');
    expect(pick('Region', ['Coast', 'Mara'], living('TZ', 'Pwani'))).toBe('Coast');
    expect(pick('Region', ['Mjini Magharibi', 'Mara'], living('TZ', 'Urban West'))).toBe(
      'Mjini Magharibi',
    );
    expect(pick('Region', ['Pemba North', 'Pemba South'], living('TZ', 'Kusini Pemba'))).toBe(
      'Pemba South',
    );
    expect(pick('Region', ['Manyara', 'Tanga'], living('TZ', 'Mara'))).toBe('ask');
    expect(regionOption('GB', 'Kent', ['Kent'])).toBeUndefined();
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('KE');
    expect(fill('Surname', on)).toBe('Kamau');
    expect(fill('First Name', on)).toBe('Wanjiru');
    expect(fill('Middle Name', on)).toBe('Grace');
    for (const label of ['Full names', 'Your full names', 'Name'])
      expect(fill(label, on), label).toBe('Wanjiru Grace Kamau');
    // Beside a surname, only the given ones.
    expect(fill('Names', on)).toBe('ask');
    for (const label of ['Name of referee', 'Name of guarantor', 'Supervisor’s name'])
      expect(fill(label, on), label).toBe('ask');
  });

  it('fills the first phone, but no second, work or WhatsApp number', () => {
    const phone = { KE: '+254 712 345678', UG: '+256 772 123456', TZ: '+255 712 345678' };
    for (const code of CODES) {
      for (const label of ['Mobile No.', 'Telephone Contact', 'Telephone', 'Cell phone'])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone[code]);
      for (const label of [
        ...['Alternative Number', 'Alternative mobile number', 'Office telephone'],
        ...['Mobile number (WhatsApp)', 'Referee telephone'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
    }
  });

  it('fills the pay wanted only by the month, in the country’s money and as a plain figure', () => {
    const amount = { KE: '150000', UG: '3000000', TZ: '2000000' };
    const money: Record<Code, string[]> = {
      KE: ['KES', 'Ksh', 'Kshs.', 'K.Sh', 'Kenya shillings'],
      UG: ['UGX', 'Ushs', 'USh', 'Uganda Shillings'],
      TZ: ['TZS', 'Tshs', 'TSh', 'Tanzanian shillings'],
    };
    for (const code of CODES) {
      for (const label of [
        'Expected monthly salary',
        'Salary expectations per month',
        'Expected monthly salary in shillings',
        ...money[code].map((name) => `Expected monthly salary (${name})`),
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(amount[code]);
      for (const label of [
        ...['Expected Salary', 'Expected annual salary', 'Salary expectation (gross)'],
        ...['Expected gross monthly salary', 'Expected net salary per month', 'Current Salary'],
        ...['Expected monthly CTC', 'Expected monthly basic pay', 'Expected monthly package'],
        ...["Expected monthly salary ('000)", 'Expected monthly salary (USD)', 'Daily rate'],
        ...['Gross Salary (monthly) Ksh', 'Present monthly salary', 'Expected weekly pay'],
        ...CODES.filter((other) => other !== code).map(
          (other) => `Expected monthly salary (${money[other][1]})`,
        ),
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
      expect(fill(`Expected salary (${money[code][0]})`, profileOf(code)), code).toBe('ask');
    }
  });
});

describe('leave to work', () => {
  const NAMES = { KE: 'Kenya', UG: 'Uganda', TZ: 'Tanzania' };
  it('answers only from a permit for that very country', () => {
    for (const code of CODES)
      for (const label of [
        `Are you legally authorized to work in ${NAMES[code]}?`,
        `Do you have the right to work in ${NAMES[code]}?`,
        'Are you authorized to work in the country where this job is located?',
      ])
        for (const saved of ['KE', 'UG', 'TZ', 'RW', 'GB', 'US'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
  });

  it('never answers about the Community, several countries, Zanzibar or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in the EAC?', 'Are you eligible to work in SADC?'],
        ...['Are you authorized to work in East Africa?', 'Are you eligible to work in COMESA?'],
        ...[
          'Are you eligible to work in the East African Community?',
          'Do you have a work permit?',
        ],
        ...[
          'Are you eligible to work in Kenya or Uganda?',
          'Are you eligible to work in Zanzibar?',
        ],
        'Are you entitled to work in Kenya, Uganda and Tanzania?',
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

  it('is Kenya', () => {
    all('KE', [
      ...['Kenya', 'Nairobi', 'Nairobi, Kenya', 'Nairobi, KE', 'Nairobi County', 'Mombasa'],
      ...['Westlands, Nairobi', 'Karen, Nairobi', 'Nairobi (Hybrid)', 'Remote - Kenya'],
      ...['Kakamega, Western, Kenya', 'Sagana, Central, Kenya', 'Homa Bay', 'Busia, Kenya'],
      ...['Meru, Kenya', 'Nairobi or remote', 'Mombasa Road, Nairobi', 'Kisumu / Eldoret'],
      'Nairobi City County, Kenya',
    ]);
  });

  it('is Uganda', () => {
    all('UG', [
      ...['Uganda', 'Kampala', 'Kampala, UG', 'Entebbe', 'Jinja', 'Jinja or Mubende, Uganda'],
      ...['Busia, Uganda', 'Lira, Uganda', 'Masaka, Uganda', 'Fort Portal', 'Eastern Uganda'],
      ...['Port Bell, Kampala', 'Kibuye, Kampala', 'Kampala District'],
    ]);
  });

  it('is Tanzania', () => {
    all('TZ', [
      ...['Tanzania', 'Dar es Salaam', 'Dar-es-Salaam', 'Dar es Salaam, TZ', 'Dodoma', 'Arusha'],
      ...['Zanzibar', 'Zanzibar City, Tanzania', 'Moshi, Kilimanjaro', 'Oyster Bay, Dar es Salaam'],
      ...['Tanga, Tanzania', 'Mara, Tanzania', 'Pemba, Tanzania', 'Mwanza'],
    ]);
  });

  it('is what it was for a state or another country beside the name', () => {
    all('US', ['Nairobi, TX', 'Kenya, TX', 'Arusha, NY']);
    expect(at('Kenya Road, London')).toBe('GB');
    expect(at('Embu, Brazil')).toBe('BR');
    expect(at('Tanga, Indonesia')).toBe('ID');
    expect(at('Pemba, Mozambique')).toBe('MZ');
    expect(at('Mwanza, Malawi')).toBe('MW');
    expect(at('Masaka, Kigali')).toBe('RW');
    expect(at('Kampala Road, Kigali')).toBe('RW');
    expect(at('Tokyo, Yasukuni Jinja')).toBe('JP');
  });

  it('is none for several countries, a part of the world or a name others share', () => {
    all(null, [
      ...['Nairobi or Kampala', 'Nairobi, Kampala', 'Kenya/Uganda', 'Kenya, Uganda, Tanzania'],
      ...['Nairobi and Kigali', 'Kigali, Nairobi', 'Nairobi / London', 'Nairobi, London'],
      ...['Nairobi, Kenya and Kigali, Rwanda', 'Addis Ababa or Nairobi', 'Lagos, Nairobi'],
      ...['New York, NY or Nairobi, Kenya', 'Remote (Kenya, Nigeria, South Africa)'],
      ...['Johannesburg or Nairobi', 'Kenya, Uganda, Rwanda and Malawi', 'East Africa', 'EAC'],
      ...['Busia', 'Meru', 'Embu', 'Tanga', 'Lira', 'Masaka', 'Mara', 'Pemba', 'Pwani', 'Lindi'],
      ...['Coast', 'Central', 'Westlands'],
    ]);
  });

  it('takes a shared name on the country’s own site, and a remote job by site or tag', () => {
    all('KE', ['Busia', 'Meru', 'Embu', 'Westlands'], { url: 'https://jobs.example.co.ke/1' });
    all('UG', ['Busia', 'Lira', 'Masaka'], { url: 'https://jobs.example.co.ug/1' });
    all('TZ', ['Meru', 'Tanga', 'Mara', 'Pwani'], { url: 'https://jobs.example.co.tz/1' });
    expect(at('Remote', { url: 'https://acme.co.ke/1', home: 'US' })).toBe('KE');
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of ['Nairobi, ', 'Kampala or ', 'and ', 'dar es ', '(Kenya) ', 'home '])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(3000));
  });
});

describe('long labels', () => {
  it('are read fast', { timeout: within(60_000) }, () => {
    const start = performance.now();
    for (const text of ['Are you a Kenyan citizen or ', 'home county ', 'p.o. box ', 'postal '])
      for (const code of CODES) fill(text.repeat(Math.ceil(30_000 / text.length)), profileOf(code));
    // Twelve labels, on a computer that may be busy.
    expect(performance.now() - start).toBeLessThan(within(15_000));
  });
});

describe('the send buttons', () => {
  it('are never clicked, and those in Swahili are unknown', () => {
    for (const name of [
      ...['Submit application', 'Send application', 'Apply now', 'Submit', 'Submit Form'],
      ...['Tuma', 'Tuma maombi', 'Wasilisha', 'Endelea', 'Hifadhi'],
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

  // The pay is saved by the month here, and the forms ask it by the year: asked.
  it('Kenya’s', async () => {
    const { filled, yourself } = await planned('KE');
    expect(filled).toEqual({
      surname: 'Kamau',
      firstName: 'Wanjiru',
      email,
      mobile: '+254 712 345678',
      address: '14 Ngong Road',
      town: 'Nairobi',
      postcode: '00100',
      county: '047 Nairobi City',
    });
    expect(yourself).toEqual([
      'Title',
      'Date of Birth',
      'ID/Passport No',
      'PIN NO',
      'Ethnicity',
      'Home County',
      'Home Ward',
      'Do you suffer from any physical impairment?',
      'Have you ever been convicted of any criminal offence or a subject of probation order?',
      'Alternative contact person',
    ]);
  });

  it('Uganda’s', async () => {
    const { filled, yourself } = await planned('UG');
    expect(filled).toEqual({
      surname: 'Okello',
      firstName: 'Apio',
      email,
      phone: '+256 772 123456',
      address: '22 Siad Barre Avenue',
      town: 'Kampala',
      district: 'KAMPALA',
    });
    expect(yourself).toEqual([
      'Sex',
      'Date of Birth',
      'Marital Status',
      'Religion',
      'National Identification No (NIN)',
      'Personal Voter Number',
      'Home District',
      "Father/Guardian's name",
    ]);
  });

  it('Tanzania’s', async () => {
    const { filled, yourself } = await planned('TZ');
    expect(filled).toEqual({
      firstName: 'Neema',
      surname: 'Mushi',
      email,
      mobile: '+255 712 345678',
      address: '22 Samora Avenue',
      city: 'Dar es Salaam',
      region: 'Dar es Salaam',
    });
    expect(yourself).toEqual([
      'Date of Birth',
      'NIDA Number',
      'Form IV Index Number',
      'Kabila',
      'Marital Status',
      'Next of Kin Mobile',
    ]);
  });
});

describe('what the joining of the groups changed', () => {
  it('never drafts or keeps a personal question put as a sentence, and still drafts one about work', () => {
    for (const label of [
      ...[
        'What ethnic community are you from?',
        'Which community do you belong to?',
        'Are you on ARVs?',
      ],
      ...['Have you been subjected to disciplinary action?', 'Are you listed on CRB?'],
      ...['Are you a Muslim or Christian?', 'What is your NYSC status?', 'Who did you vote for?'],
      'Are you related within the third degree to the appointing authority?',
      ...['Have you ever faced disciplinary action?', 'Do you take ARVs?', 'Are you a Buddhist?'],
      ...[
        'Are you Igbo, Hausa or Yoruba?',
        "What is your father's job?",
        'Do you have any HELB arrears?',
      ],
      'Do you have relatives working here?',
    ]) {
      expect(isNeverDrafted(label), label).toBe(true);
      expect(mayKeep(label, 'Yes'), label).toBe(false);
    }
    for (const label of [
      'Which community projects are you most proud of?',
      'Describe a time you handled a disciplinary case in your team',
      'What does your ideal team do?',
      'Who did you support in your last role?',
      'Are you disciplined and self-motivated?',
      'Which community are you most active in?',
      'Are you a Christian counsellor?',
      'Are you on HIV research projects now?',
      'Is your degree related to this field?',
      'Which technologies are you on top of?',
    ])
      expect(isNeverDrafted(label), label).toBe(false);
  });

  it('reads no work permission of another country into a city, and no South African town into Surrey', () => {
    for (const place of ['Kempton Park, Surrey', 'Kempton Park Racecourse'])
      expect(at(place), place).toBe(null);
    expect(at('Kempton Park, Gauteng')).toBe('ZA');
    expect(at('Kwale, Nigeria')).toBe('NG');
    expect(at('Agbor, Delta')).toBe('NG');
  });

  it('never keeps an answer to a label that names a number, on any form', () => {
    for (const label of [
      'SSC number',
      'SSNIT',
      'PhilHealth',
      'Pag-IBIG',
      'GCash',
      'M-Pesa',
      'ZanID',
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it('drafts a bare "Community" or "Relationship" box as before on other countries’ forms', () => {
    for (const label of ['Community', 'Relationship', 'Contact person']) {
      expect(isNeverDrafted(label), label).toBe(false);
      for (const country of ['US', 'GB', 'IN', null])
        expect(yourselfReason(label, 'en', country), `${label} ${country}`).toBeNull();
      expect(yourselfReason(label, 'en', 'KE'), label).toBe('sensitive');
    }
  });

  it('asks a "County" that stands beside a constituency or ward, unless it says where the person lives', () => {
    const { items } = profileOf('KE');
    const plan = (labels: string[]) =>
      planPage({
        page: {
          url: 'https://jobs.example.co.ke/apply',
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
          jobCountry: 'KE',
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
    const filled = (labels: string[]) => {
      const result = plan(labels);
      return (
        result.next === 'act' &&
        result.plan.some(({ action }) => (action as { ref: string }).ref === 'e0')
      );
    };
    expect(filled(['County'])).toBe(true);
    for (const part of ['Constituency', 'Ward', 'Sub-county'])
      expect(filled(['County', part]), part).toBe(false);
    expect(filled(['County of residence', 'Ward'])).toBe(true);
  });
});
