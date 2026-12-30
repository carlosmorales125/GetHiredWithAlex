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
import {
  ANTIGUAN_TO_LUCIAN_CITIES,
  ANTIGUAN_TO_LUCIAN_TOWNS,
} from '../../src/main/jobs/antigua-dominica-kitts-lucia';
import { jobCountryOf } from '../../src/main/jobs/country';
import { draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';
import { within } from '../speed';

const CODES = ['AG', 'DM', 'KN', 'LC'] as const;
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
const pay = (salaryAmount: number) =>
  item('availability', { salaryAmount, salaryPeriod: 'month', salaryCurrency: 'XCD' });
const homes: Record<Code, PersonalItem[]> = {
  AG: [
    item('person', { firstName: 'Asha', middleName: 'Marie', lastName: 'Joseph', country: 'AG' }),
    item('address', {
      street: '14 Factory Road',
      city: "St. John's",
      region: 'Saint John',
      country: 'AG',
    }),
    item('phone', { number: '+1 268 464 1234', primary: true }),
    pay(4200),
  ],
  DM: [
    item('person', { firstName: 'Kellan', middleName: '', lastName: 'Baptiste', country: 'DM' }),
    item('address', {
      street: '9 Bath Road',
      city: 'Roseau',
      region: 'Saint George',
      country: 'DM',
    }),
    item('phone', { number: '+1 767 275 1234', primary: true }),
    pay(3600),
  ],
  KN: [
    item('person', { firstName: 'Tameka', middleName: '', lastName: 'Browne', country: 'KN' }),
    item('address', {
      street: '2 Fern Street',
      city: 'Basseterre',
      region: 'St. Kitts',
      postalCode: 'KN0101',
      country: 'KN',
    }),
    item('phone', { number: '+1 869 662 1234', primary: true }),
    pay(3900),
  ],
  LC: [
    item('person', { firstName: 'Marcus', middleName: '', lastName: 'Charlemagne', country: 'LC' }),
    item('address', {
      street: '7 Bridge Street',
      city: 'Castries',
      region: 'Castries',
      postalCode: 'LC04 101',
      country: 'LC',
    }),
    item('phone', { number: '+1 758 484 1234', primary: true }),
    pay(4500),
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

  it('are named however a form or a posting writes them', () => {
    for (const [code, names] of Object.entries({
      AG: ['Antigua and Barbuda', 'Antigua & Barbuda', 'ANTIGUA AND BARBUDA'],
      DM: ['Dominica', 'Commonwealth of Dominica'],
      KN: ['St. Kitts and Nevis', 'Saint Kitts & Nevis', 'St Kitts-Nevis', 'Saint Kitts'],
      LC: ['St. Lucia', 'Saint Lucia', 'St Lucia', 'SAINT LUCIA'],
      DO: ['Dominican Republic', 'República Dominicana'],
    }))
      for (const name of names) expect(countryCodeOf(name), name).toBe(code);
  });
});

describe('other countries’ forms', () => {
  const COUNTRIES = ['US', 'GB', 'CA', 'SG', 'IN', 'AU', 'RW', 'FR', 'NG', 'MU', 'KE', null];
  const ORDINARY = [
    ...['NIC', 'NIS', 'MBS', 'SSB', 'DSS', 'IRD', 'Medical Benefits', 'National Insurance'],
    ...['Social Security', 'Voter ID', 'Skills certificate', 'Identity card', 'TRN'],
  ];
  const QUESTIONS = [
    ...['Parish of birth', 'Home parish', 'Quarter', 'Parish', 'Common law', 'Police record'],
    ...['CARICOM national', 'Belonger', 'Are you Kalinago?', 'Citizenship by investment'],
    ...['Are you Dominican?', 'Are you Antiguan?', 'Commonwealth citizen', 'Permanent resident'],
    ...['National', 'Citizen', 'Children', 'Dreadlocks', 'Piercings', 'Age last birthday'],
    ...['Spouse', 'Medical certificate', 'Certificate of character', 'Good conduct certificate'],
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
      ...['Are you a CARICOM national?', 'Belonger', 'MBS', 'DSS'],
      ...['Medical Benefits', 'Are you a Commonwealth citizen?', 'Identity card'],
    ])
      expect(mayKeep(label, 'Some words'), label).toBe(true);
    for (const label of [
      ...['NIS No.', 'NIS number', 'NIC number', 'NIC No', 'Medical Benefits number', 'MBS number'],
      ...['Social Security No', 'Taxpayer number', 'Voter ID number', 'Voter registration number'],
      ...['CARICOM passport', 'CARICOM skills certificate number', 'CSME certificate number'],
      ...['Work permit number', 'Birth certificate number', 'Elector registration number', 'IBAN'],
      // Of a people: never kept, as in the other Caribbean countries.
      'Are you Kalinago?',
    ])
      expect(mayKeep(label, 'A1'), label).toBe(false);
  });

  it('never draft a personal question, but still essays about work', () => {
    for (const label of [
      ...['Which parish are you from?', 'Are you a CARICOM national?', 'Are you Saint Lucian?'],
      ...['Are you a citizen of Dominica?', 'Are you a national of Saint Kitts and Nevis?'],
      ...['Do you have a common-law partner?', 'Have you ever been deported?', 'Are you Kalinago?'],
      ...['Do you have any tattoos?', 'Do you have a police record?', 'Are you a Rastafarian?'],
      ...['How did you acquire your citizenship?', 'Are you a belonger?'],
    ])
      expect(isNeverDrafted(label), label).toBe(true);
    for (const label of [
      'Describe your experience working with CARICOM institutions',
      'Tell us about your experience with hurricane recovery',
      'How would you prepare a hotel for a hurricane?',
      'What does community mean to you?',
      'Describe a parish project you have managed',
      'How would you grow our business across the OECS?',
      'Describe your experience working with police records systems',
      'Describe your experience with common law contracts',
      'Tell us about a time you worked across islands',
      'Which quarter was your best in sales, and why?',
      'How do you maintain good conduct in the classroom?',
      'Describe your experience working with deportees',
    ])
      for (const country of ['US', 'GB', ...CODES])
        expect(
          resolveField({ label, type: 'textarea' }, profileOf('AG', country)).kind,
          `${label} ${country}`,
        ).toBe('draft');
  });

  it('read places and pay by their own rules', () => {
    for (const country of ['US', null]) {
      expect(asksUnkeptPart('Quarter', country)).toBe(false);
      expect(fill('Mailing Address', profileOf('AG', country))).toBe('14 Factory Road');
    }
    expect(asksUnkeptPart('Quarter', 'DM')).toBe(true);
    const saved = (salaryCurrency: string, country: string): Profile => ({
      ...profileOf('AG', country),
      items: [item('availability', { salaryAmount: 52000, salaryPeriod: 'year', salaryCurrency })],
    });
    for (const [currency, country] of [
      ['GBP', 'GB'],
      ['AUD', 'AU'],
      ['NZD', 'NZ'],
      ['EUR', 'IE'],
    ] as const) {
      // Fixed: "XCD" was read as no money, and "Caribbean dollars" as Australia's own.
      for (const money of ['XCD', 'EC$', 'Eastern Caribbean dollars', 'East Caribbean dollar'])
        expect(fill(`Expected salary (${money})`, saved(currency, country)), money).toBe('ask');
      expect(fill('Expected salary', saved(currency, country)), country).toBe('52000');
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
        ...["Driver's license number", 'Bank Account Number', 'Name of bank', 'Copy of ID'],
        ...['Work permit number', 'Residence permit number', 'Birth certificate number', 'TIN'],
        ...['Social Security Number', 'Social Security No.', 'Social Security', 'NIS No.'],
        ...['Tax Identification Number', 'Taxpayer number', 'Voter ID', "Voter's ID card"],
        ...['CARICOM passport number', 'Elector identification card', 'Your identity card'],
        ...['Identity card/passport', 'What is your national ID?', 'SSN', 'Credit union account'],
      ],
      'id',
    );
    everyone(['Medical Benefits No.', 'Medical Benefits', 'MBS number', 'MBS'], 'id', ['AG']);
    everyone(['DSS number', 'DSS', 'IRD'], 'id', ['DM']);
    everyone(['SSB number', 'SSB'], 'id', ['KN']);
    everyone(['NIC', 'NIC No.', 'NIC number', 'NIS', 'National Insurance'], 'id', ['LC']);
  });

  it('never drafted or kept, wherever the label stands', () => {
    for (const label of ['Your identity card', 'NIC details', 'Copy of NIC', 'Saint Lucian ID']) {
      expect(mayKeep(label, 'A1'), label).toBe(false);
      expect(draftRefusal(label), label).toBe('forbidden');
    }
  });

  it('where the family is from', () => {
    everyone(
      [
        ...['Parish of birth', 'Village of birth', 'Place of birth', 'Home parish', 'Home village'],
        ...['Parish of origin', 'Village of origin', 'Home Town', 'Hometown', 'Island of origin'],
        ...['Which parish are you from?', 'Which village do you come from?', 'Home island'],
        ...['Where are you from?', 'In which parish were you born?', 'Home district'],
      ],
      'sensitive',
    );
  });

  it('citizenship and status, however the form puts it', () => {
    everyone(
      [
        ...['Nationality', 'Citizenship', 'Dual citizenship', 'Citizenship status', 'Citizen'],
        ...['Are you a CARICOM national?', 'Are you a CARICOM or OECS national?', 'Non-national'],
        ...['CARICOM National', 'Are you an OECS citizen?', 'Are you a national of an OECS state?'],
        ...['Are you a citizen of a CARICOM member state?', 'Are you a skilled CARICOM national?'],
        ...['Are you a Commonwealth citizen?', 'Commonwealth citizen', 'Belonger status'],
        ...['Are you a Belonger?', 'Belonger', 'Citizenship by investment', 'Economic citizenship'],
        ...['How did you acquire your citizenship?', 'Are you an economic citizen?'],
        ...['Are you a permanent resident?', 'Permanent resident', 'Citizen by birth'],
        ...['Are you a returning national?', 'Are you a refugee?'],
      ],
      'sensitive',
    );
    const own: Record<Code, string[]> = {
      AG: [
        ...['Are you Antiguan?', 'Are you Barbudan?', 'Are you Antiguan or Barbudan?', 'Antiguan'],
        ...['Are you a citizen of Antigua and Barbuda?', 'I am an Antiguan citizen'],
        ...['Are you an Antiguan and Barbudan national?', 'Antiguan by birth'],
      ],
      DM: [
        ...['Are you Dominican?', 'Are you a citizen of Dominica?', 'Dominican/Non-Dominican'],
        ...['Are you a citizen of the Commonwealth of Dominica?', 'Are you a Dominican citizen?'],
        ...['Are you Kalinago?', 'Kalinago', 'Are you a member of the Kalinago community?'],
      ],
      KN: [
        ...[
          'Are you a Kittitian?',
          'Are you Nevisian?',
          'Are you a citizen of St. Kitts and Nevis?',
        ],
        ...['Are you a national of Saint Kitts and Nevis?', 'Kittitian/Nevisian'],
        ...['Are you a citizen of St Kitts & Nevis?', 'Are you a Kittitian or Nevisian citizen?'],
      ],
      LC: [
        ...['Are you Saint Lucian?', 'Are you a St. Lucian citizen?', 'Are you a St Lucian?'],
        ...['Are you a citizen of Saint Lucia?', 'Are you a citizen of St. Lucia?', 'St. Lucian'],
      ],
    };
    for (const code of CODES) everyone(own[code], 'sensitive', [code]);
  });

  it('the personal questions of the forms read', () => {
    everyone(
      [
        ...['Title', 'Date of Birth', 'Age', 'Age Last Birthday', 'Age at last Birthday', 'Sex'],
        ...['Marital Status', 'Maiden Name', 'Alias', 'Previous Name', 'Number of Children'],
        ...["Father's Nationality", "Mother's Nationality", "Spouse's nationality at birth"],
        ...["Spouse's place of birth", "Wife's maiden name or Husband's name", 'Next of Kin'],
        ...['Spouse/Common Law Partner', 'Common-law union', 'Are you married?', 'Photograph'],
        ...['Do you have a common-law partner?', 'Name of Spouse', 'Sons', 'Number of Daughters'],
        ...['Height', 'Weight', 'Do you have any tattoos?', 'Tattoos', 'Piercings', 'Eye colour'],
        ...['Physical Examination Certificate', 'Medical certificate', 'HIV status', 'Religion'],
        ...['Are you Rastafarian?', 'Do you wear dreadlocks?', 'Race', 'Do you smoke?'],
        ...['Do you use illegal drugs?', 'Do you have a disability?', 'Are you pregnant?'],
        ...['Political affiliation', 'Sexual orientation', 'Emergency contact name'],
      ],
      'sensitive',
    );
  });

  it('convictions, papers of the police and debts', () => {
    everyone(
      [
        ...['Have you ever been convicted of a criminal offense?', 'Police Record'],
        ...[
          'Do you have a criminal record?',
          'Police record certificate',
          'Have you been arrested?',
        ],
        ...['Certificate of Character', 'Police certificate of character', 'Police certificate'],
        ...['Have you ever been deported?', 'Are there any charges pending against you?'],
        ...['Do you have any outstanding loans?', 'Have you ever been declared bankrupt?'],
      ],
      'sensitive',
    );
  });

  it('but asks what is about work, a licence or leave to work', () => {
    for (const code of CODES)
      for (const label of [
        ...["Do you have a valid driver's license?", 'Job title', 'Post desired', 'Department'],
        ...['Years known', 'Present Occupation', 'Were you affected by Hurricane Maria?'],
        ...['Hurricane relief experience', 'Constituency', 'CXC/CSEC passes', 'Languages spoken'],
        ...['CARICOM trade experience'],
        ...['Civil Service Staff No.', 'Parish'],
        ...['Are you willing to work in Nevis?', 'Are you a team player?', 'Which quarter?'],
        ...['Have you ever been dismissed from employment?', 'Do you require a work permit?'],
        ...['Are you a permanent resident or permit holder?'],
      ])
        expect(yourselfReason(label, 'en', code), `${code} ${label}`).toBeNull();
  });
});

describe('the address', () => {
  const parts = (code: Code) =>
    (homes[code].find(({ kind }) => kind === 'address') as never as { data: never }).data;

  it('keeps the parish, the island or the district, and a postcode where there is one', () => {
    expect(addressLayout('AG').regions).toHaveLength(8);
    expect(addressLayout('DM').regions).toHaveLength(10);
    expect(addressLayout('KN').regions).toHaveLength(2);
    expect(addressLayout('LC').regions).toHaveLength(10);
    expect(addressLayout('KN').labels.region).toBe('island');
    expect(addressLayout('LC').labels.region).toBe('district');
    // No word for a parish yet in Your details.
    for (const code of ['AG', 'DM']) {
      expect(addressLayout(code).labels.region).toBe('parish');
      expect(addressLayout(code).rows.flat()).not.toContain('postalCode');
    }
    for (const code of ['KN', 'LC'])
      expect(addressLayout(code).rows.flat()).toContain('postalCode');
    for (const code of ['AG', 'DM', 'LC'])
      expect(addressLayout(code).required).not.toContain('region');
    for (const code of ['KN0101', 'KN 0902'])
      expect(addressLayout('KN').postalPattern?.test(code), code).toBe(true);
    for (const code of ['LC04 101', 'LC04  101', 'LC04101'])
      expect(addressLayout('LC').postalPattern?.test(code), code).toBe(true);
    expect(addressLayout('LC').postalPattern?.test('101')).toBe(false);
  });

  it('is one line in documents, as the country writes it', () => {
    expect(addressLine(parts('AG'))).toBe("14 Factory Road, St. John's");
    expect(addressLine(parts('DM'))).toBe('9 Bath Road, Roseau');
    expect(addressLine(parts('KN'))).toBe('2 Fern Street, Basseterre, St. Kitts, KN0101');
    expect(addressLine(parts('LC'))).toBe('7 Bridge Street, Castries, LC04 101');
  });

  it('fills each part Your details keep', () => {
    const cases: Record<Code, [string, string][]> = {
      AG: [
        ['Home Address', '14 Factory Road'],
        ['Town/Village', "St. John's"],
        ['Parish', 'Saint John'],
        ['Parish of residence', 'Saint John'],
        ['Which parish do you live in?', 'Saint John'],
        ['Country', 'Antigua & Barbuda'],
      ],
      DM: [
        ['Address', '9 Bath Road'],
        ['City/Town', 'Roseau'],
        ['Parish', 'Saint George'],
        ['Country', 'Dominica'],
      ],
      KN: [
        ['Present Address of Candidate', '2 Fern Street'],
        ['Town', 'Basseterre'],
        ['Island', 'St. Kitts'],
        ['Island of residence', 'St. Kitts'],
        ['Which island do you live on?', 'St. Kitts'],
        ['Postal Code', 'KN0101'],
        ['Country', 'St. Kitts & Nevis'],
      ],
      LC: [
        ['Contact Address', '7 Bridge Street'],
        ['Home Address (if different)', '7 Bridge Street'],
        ['District', 'Castries'],
        ['District of residence', 'Castries'],
        ['Postcode', 'LC04 101'],
        ['Country of Residence', 'St. Lucia'],
      ],
    };
    for (const code of CODES)
      for (const [label, value] of cases[code])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(value);
  });

  it('asks what it doesn’t keep, and no model places it', () => {
    const shared = [
      ...['Previous address', 'Province', 'State', 'Region', 'County', 'Preferred town'],
      ...['Village', 'Address line 3', 'Alternative address', 'Work address', 'Community'],
      ...['Constituency', 'Polling District', 'Postal Address', 'Mailing Address', 'P.O. Box'],
      ...['Permanent Address', 'Village/District', 'Town/Parish', 'Nearest landmark', 'Quarter'],
      ...['Parish/District', 'Preferred island', 'Housing area', 'Island of posting'],
    ];
    const own: Record<Code, string[]> = {
      AG: ['District', 'Island'],
      DM: ['District', 'Island'],
      KN: ['Parish', 'District'],
      LC: ['Parish', 'Island', 'Town/District'],
    };
    for (const code of CODES)
      for (const label of [...shared, ...own[code]]) {
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
        expect(mayPlace(label, 'en', code), `${code} ${label}`).toBe(false);
      }
  });

  it('finds the parish, the island or the district in a list, and only a whole name', () => {
    for (const name of ['Saint John', 'St. John', 'St John', 'ST. JOHN', 'Parish of Saint John'])
      expect(pick('Parish', ['St. George', name, 'Barbuda'], profileOf('AG')), name).toBe(name);
    expect(pick('Parish', ['St. Joseph', 'St. Peter'], profileOf('DM'))).toBe('ask');
    expect(pick('Parish', ['St. Joseph', 'St. John Parish'], living('DM', 'Saint John'))).toBe(
      'St. John Parish',
    );
    for (const name of ['Saint Kitts', 'St Kitts', 'St. Christopher', 'St. Kitts Island'])
      expect(pick('Island', [name, 'Nevis'], profileOf('KN')), name).toBe(name);
    expect(pick('Island', ['St. Kitts', 'Nevis'], living('KN', 'Nevis'))).toBe('Nevis');
    for (const name of ['Castries', 'Castries District', 'Quarter of Castries', 'CASTRIES'])
      expect(pick('District', ['Canaries', name], profileOf('LC')), name).toBe(name);
    expect(pick('District', ['Soufriere', 'Vieux-Fort'], living('LC', 'Vieux Fort'))).toBe(
      'Vieux-Fort',
    );
    expect(pick('District', ['Soufriere', 'Dennery'], living('LC', 'Soufrière'))).toBe('Soufriere');
    expect(pick('District', ['Castries North', 'Castries South'], profileOf('LC'))).toBe('ask');
  });

  it('never puts another country’s region there', () => {
    // Barbados has a Saint George too, and Dominica's isn't Antigua's.
    expect(fill('Parish', living('DM', 'Saint George', 'AG'))).toBe('ask');
    expect(fill('Parish', living('AG', 'Saint George', 'DM'))).toBe('ask');
    expect(fill('Island', living('AG', 'Barbuda', 'KN'))).toBe('ask');
    expect(fill('District', living('DM', 'Saint George', 'LC'))).toBe('ask');
  });

  it('finds the country in a list, never a neighbor', () => {
    const list = [
      ...['Antigua and Barbuda', 'Barbados', 'Dominica', 'Dominican Republic', 'Grenada'],
      ...['Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines'],
    ];
    const short = [
      ...['Antigua & Barbuda', 'Dominican Republic', 'Dominica (Commonwealth of)', 'St. Barts'],
      ...['St. Kitts & Nevis', 'St. Lucia', 'St. Martin', 'St. Vincent & the Grenadines'],
    ];
    const wanted: Record<Code, [string, string]> = {
      AG: ['Antigua and Barbuda', 'Antigua & Barbuda'],
      DM: ['Dominica', 'Dominica (Commonwealth of)'],
      KN: ['Saint Kitts and Nevis', 'St. Kitts & Nevis'],
      LC: ['Saint Lucia', 'St. Lucia'],
    };
    for (const code of CODES) {
      for (const country of [code, 'US', 'GB', null]) {
        const on = profileOf(code, country);
        expect(pick('Country', list, on), `${code} ${country}`).toBe(wanted[code][0]);
        expect(pick('Country', short, on), `${code} ${country}`).toBe(wanted[code][1]);
        expect(
          pick('Country', ['Dominican Republic', 'Barbados', 'St. Vincent'], on),
          `${code} ${country}`,
        ).toBe('ask');
      }
    }
  });
});

describe('names, phones and pay', () => {
  it('fills the names as these forms ask them', () => {
    const on = profileOf('AG');
    for (const [label, value] of [
      ['Surname', 'Joseph'],
      ['Surname (Block letters)', 'Joseph'],
      ['Christian Name(s)', 'Asha Marie'],
      ['Forename(s)', 'Asha Marie'],
      ['First Name', 'Asha'],
      ['Middle Name', 'Marie'],
      ['Name in full', 'Asha Marie Joseph'],
      ['Full Name', 'Asha Marie Joseph'],
      ['Name (Last, First, Middle)', 'Joseph Asha Marie'],
    ] as const)
      expect(fill(label, on), label).toBe(value);
    for (const code of CODES) {
      const beside: Profile = {
        ...profileOf(code),
        page: { streetNumber: false, unit: false, lastName: true },
      };
      expect(fill('Name', beside), code).toBe(
        { AG: 'Asha', DM: 'Kellan', KN: 'Tameka', LC: 'Marcus' }[code],
      );
      expect(fill('Full Name', beside), code).toBe('ask');
    }
    for (const label of ['Name of referee', 'Name of Supervisor', "Partner's name", 'Referee'])
      expect(['ask', 'yourself'], label).toContain(fill(label, on));
  });

  it('fills the first phone, but no second, home, work or WhatsApp number', () => {
    for (const code of CODES) {
      const phone = fill('Mobile', profileOf(code));
      expect(phone).toMatch(/^\+1 (?:268|767|869|758) /);
      for (const label of [
        ...['Telephone (Mobile)', 'Cellular', 'Cell #', 'Cell Phone', 'Cell No.', 'Tel'],
        ...['Telephone Number', 'Contact number'],
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe(phone);
      for (const label of [
        ...['Telephone (Home)', 'Telephone (Work)', 'WhatsApp number', 'Digicel number'],
        ...['Flow number', 'Alternative Number', 'Referee telephone', 'Telephone 2', 'Landline'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(fill(label, profileOf(code)));
    }
  });

  it('fills the pay wanted in EC dollars and the saved period only', () => {
    for (const code of CODES) {
      const amount = { AG: '4200', DM: '3600', KN: '3900', LC: '4500' }[code];
      const on = profileOf(code);
      for (const label of [
        ...[
          'Expected monthly salary',
          'Expected monthly salary (EC$)',
          'Desired monthly salary (XCD)',
        ],
        ...['Expected salary per month (E.C. dollars)', 'Expected monthly salary (EC $)'],
        ...['Expected monthly salary in Eastern Caribbean dollars', 'Expected monthly salary $EC'],
      ])
        expect(fill(label, on), `${code} ${label}`).toBe(amount);
      for (const label of [
        ...['Expected salary', 'Salary Expectations', 'Expected annual salary (EC$)', 'Salary'],
        ...['Expected fortnightly salary (EC$)', 'Expected weekly wage (EC$)', 'Present salary'],
        ...['Expected monthly salary ($)', 'Expected monthly salary in $', 'Last monthly salary'],
        ...['Expected monthly salary (US$)', 'Expected monthly salary (USD)'],
        ...['Expected monthly salary (dollars)', 'Expected monthly salary (BBD)'],
        ...['Expected monthly salary (TT$)', 'Expected monthly salary (EC$ or US$)'],
        ...['Expected gross monthly salary (EC$)', 'Expected net monthly salary (EC$)'],
        ...["Expected monthly salary (EC$'000)", 'Expected monthly salary package (EC$)'],
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
    }
  });

  it('never takes US dollars for a bare dollar', () => {
    for (const code of CODES) {
      const on: Profile = {
        ...profileOf(code),
        items: [
          item('availability', {
            salaryAmount: 2000,
            salaryPeriod: 'month',
            salaryCurrency: 'USD',
          }),
        ],
      };
      for (const label of [
        ...[
          'Expected monthly salary ($)',
          'Expected monthly salary in $',
          'Expected monthly pay $',
        ],
        ...['Expected monthly salary', 'Expected monthly salary in dollars'],
      ])
        expect(fill(label, on), `${code} ${label}`).toBe('ask');
      for (const label of ['Expected monthly salary (US$)', 'Expected monthly salary (USD)'])
        expect(fill(label, on), `${code} ${label}`).toBe('2000');
    }
  });

  it('counts total years of experience, never years with one thing', () => {
    for (const code of CODES)
      for (const label of ['Years of experience in Castries', 'Years of experience with Opera PMS'])
        expect(fill(label, profileOf(code)), label).toBe('ask');
  });
});

describe('leave to work', () => {
  const NAMES: Record<Code, string[]> = {
    AG: ['Antigua and Barbuda', 'Antigua', 'Antigua & Barbuda'],
    DM: ['Dominica', 'the Commonwealth of Dominica'],
    KN: ['Saint Kitts and Nevis', 'St. Kitts and Nevis', 'St Kitts & Nevis'],
    LC: ['Saint Lucia', 'St. Lucia', 'St Lucia'],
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
        for (const saved of [...CODES, 'DO', 'GB', 'US', 'BB'])
          expect(
            fill(yesNo(label), profileOf(code, code, [permit(saved)])),
            `${label}, permit ${saved}`,
          ).toBe(saved === code ? 'Yes' : 'ask');
  });

  it('never answers about a community, several countries or a condition', () => {
    for (const code of CODES)
      for (const label of [
        ...['Do you have the right to work in the OECS?', 'Can you work in the CSME?'],
        ...['Are you eligible to work in CARICOM countries?', 'Do you need a work permit?'],
        ...['Are you authorized to work in the Caribbean?', 'Work permit'],
        ...['Are you authorized to work in the Commonwealth?', 'Do you hold a CSME certificate?'],
        ...['Are you eligible to work in Saint Lucia or Dominica?', 'CARICOM skills certificate'],
        ...['Are you authorized to work here as a CARICOM national?', 'CSME certificate'],
        ...['Do you have the right to work without a permit under the CSME?'],
        ...['Are you authorized to work in the Dominican Republic?'],
        ...['Are you a permanent resident or do you hold a work permit?'],
      ])
        expect(['ask', 'yourself'], `${code} ${label}`).toContain(
          fill(yesNo(label), profileOf(code, code, [permit(code)])),
        );
  });

  it('is unchanged for a permit saved elsewhere', () => {
    expect(
      fill(
        yesNo('Are you authorized to work in the United States?'),
        profileOf('AG', 'US', [permit('US')]),
      ),
    ).toBe('Yes');
    expect(
      fill(yesNo('Are you authorized to work in Dominica?'), profileOf('DM', 'US', [permit('DO')])),
    ).toBe('ask');
  });
});

describe('the country of a job', () => {
  const all = (code: string | null, places: string[], options = {}) => {
    for (const place of places) expect(at(place, options), place).toBe(code);
  };

  it('is Antigua and Barbuda', () => {
    all('AG', [
      ...['Antigua and Barbuda', 'Antigua & Barbuda', 'Antigua', 'Barbuda', "St. John's, Antigua"],
      ...["St. John's, Antigua and Barbuda", "St John's, AG", 'English Harbour, Antigua'],
      ...['Codrington, Barbuda', 'Remote - Antigua', "St. Paul's, Antigua", 'Falmouth, Antigua'],
      ...["St. John's, Antigua, W.I.", 'Antigua (Hybrid)'],
    ]);
  });
  it('is Dominica', () => {
    all('DM', [
      ...['Dominica', 'Commonwealth of Dominica', 'Roseau, Dominica', 'Roseau, DM'],
      ...['Portsmouth, Dominica', 'Portsmouth, DM', 'Marigot, Dominica', 'Soufriere, Dominica'],
      ...['Saint George, Dominica', 'St. George, DM', 'Remote (Dominica)'],
    ]);
  });
  it('is Saint Kitts and Nevis', () => {
    all('KN', [
      ...['Saint Kitts and Nevis', 'St. Kitts & Nevis', 'St Kitts', 'Nevis', 'Basseterre'],
      ...['Basseterre, St. Kitts', 'Charlestown, Nevis', 'Charlestown, KN', 'Newcastle, Nevis'],
      ...['Basseterre, Saint Kitts and Nevis', 'Nevis, St. Kitts and Nevis', 'Frigate Bay'],
    ]);
  });
  it('is Saint Lucia', () => {
    all('LC', [
      ...['Saint Lucia', 'St. Lucia', 'St Lucia', 'Castries', 'Castries, LC', 'Gros Islet'],
      ...['Rodney Bay, Saint Lucia', 'Vieux Fort, LC', 'Soufriere, St Lucia', 'Marigot Bay, LC'],
      ...['OECS Commission, Castries', 'Saint Lucia (Hybrid)'],
    ]);
  });

  it('is found from every town, beside the country’s name and its code', () => {
    const names = {
      AG: 'Antigua and Barbuda',
      DM: 'Dominica',
      KN: 'St. Kitts and Nevis',
      LC: 'Saint Lucia',
    };
    for (const code of CODES)
      for (const town of [...ANTIGUAN_TO_LUCIAN_CITIES[code], ...ANTIGUAN_TO_LUCIAN_TOWNS[code]]) {
        expect(at(`${town}, ${names[code]}`), `${town}, ${names[code]}`).toBe(code);
        expect(at(`${town}, ${code}`), `${town}, ${code}`).toBe(code);
      }
    for (const { names: written } of addressLayout('LC').regions)
      expect(at(`${written[0]}, Saint Lucia`), written[0]).toBe('LC');
    expect(at('Praslin, Saint Lucia')).toBe('LC');
    expect(at('Praslin, Seychelles')).toBe('SC');
  });

  it('is what it was, or right now, for another country beside the name', () => {
    all('US', [
      ...['Roseau, MN', 'Roseau, Minnesota', 'Portsmouth, NH', 'Portsmouth, VA', 'Nevis, MN'],
      ...['Charlestown, MA', 'Port St. Lucie, FL', 'St. Lucie County, Florida', 'Antigua, FL'],
    ]);
    all('CA', [
      "St. John's, NL",
      "St. John's, Newfoundland and Labrador, Canada",
      'Saint John, NB',
    ]);
    all('GB', ['Portsmouth, UK', 'Falmouth, Cornwall', 'Antigua Street, Edinburgh']);
    all('GB', ['St Lucia Street, London', 'Ben Nevis, Scotland']);
    all('AU', ['St Lucia, QLD', 'St Lucia, Brisbane', 'Brisbane (St Lucia)', 'St Lucia QLD 4067']);
    all('ZA', ['St Lucia, KwaZulu-Natal', 'St Lucia, South Africa']);
    all('GT', ['Antigua Guatemala', 'Antigua, Guatemala', 'La Antigua, Guatemala']);
    all('DO', [
      'Dominican Republic',
      'Santo Domingo, Dominican Republic',
      'Santo Domingo, Dominica',
    ]);
    all('CH', ['Aarau, AG', 'Baden, AG', 'Baden (AG)']);
    all('FR', ['Castries, France', 'Castries, Hérault']);
    expect(at('Lecco, LC')).toBe('IT');
    expect(at('Santa Lucía, Uruguay')).toBe('UY');
    expect(at('Basse-Terre, Guadeloupe')).toBe('GP');
    expect(at('Vieux-Fort, Guadeloupe')).toBe('GP');
    expect(at('Marigot, Saint Martin')).toBe('MF');
    expect(at('Falmouth, Jamaica')).toBe('JM');
    expect(at('Saint George, UT')).toBe('US');
  });

  it('is none for several countries, a namesake or a name others share', () => {
    all(null, [
      ...['Saint Lucia and Barbados', 'Antigua, Barbados, Jamaica', 'Castries or Bridgetown'],
      ...['Antigua / St. Kitts', 'Saint Lucia, Dominica', 'Roseau or London', 'Castries, Roseau'],
      ...["Basseterre and St. John's", 'Antigua and Dominica', 'Dominica and Dominican Republic'],
      ...[
        'Trinidad and Tobago or Saint Lucia',
        'Grenada, Saint Lucia, Dominica',
        'OECS',
        'CARICOM',
      ],
      ...["St. John's", 'Roseau', 'Portsmouth', 'Marigot', 'Soufrière', 'Charlestown', 'Caribbean'],
      ...['Bayer AG', 'Konstanz, KN', 'Springfield, KN', 'AG', 'DM', 'KN', 'LC', 'Remote - DM'],
      ...['Fort William, Ben Nevis', 'Port Saint Lucie', 'Antigua, Fuerteventura'],
    ]);
    // "Antigua" alone in a Spanish posting may be Guatemala's.
    expect(at('Antigua', { formLanguage: 'es' })).toBeNull();
  });

  it('takes a shared name on the country’s own site, never a vanity domain, and a tag', () => {
    all('AG', ["St. John's", 'Codrington'], { url: 'https://jobs.gov.ag/1' });
    all('DM', ['Roseau', 'Marigot', 'Soufriere'], { url: 'https://jobs.gov.dm/1' });
    all('KN', ['Charlestown'], { url: 'https://jobs.example.kn/1' });
    all('LC', ['Vieux Fort', 'Soufriere'], { url: 'https://jobs.gov.lc/1' });
    expect(at('Antigua', { url: 'https://jobs.example.com.gt/1' })).toBe('GT');
    for (const tld of ['ag', 'dm', 'lc'])
      expect(at('Remote', { url: `https://acme.${tld}/1`, home: 'US' }), tld).toBe('US');
    for (const code of CODES)
      expect(at('Remote', { formLanguage: `en-${code}`, home: 'US' })).toBe(code);
  });

  it('reads long locations fast', () => {
    const start = performance.now();
    for (const text of [
      'Antigua, ',
      'St. Kitts and ',
      'Castries or ',
      '(Dominica) ',
      "St. John's ",
    ])
      at(text.repeat(Math.ceil(30_000 / text.length)));
    expect(performance.now() - start).toBeLessThan(within(5000));
  });
});

describe('long labels', () => {
  it(
    'are read fast',
    () => {
      for (const text of [
        ...['Are you a citizen of St. Kitts or ', 'expected salary ec$ ', '$ ', 'parish '],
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

  it('Antigua and Barbuda’s', async () => {
    const { filled, yourself } = await planned('AG');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "cell": "+1 268 464 1234",
          "email": "maya.okafor@example.com",
          "expected": "4200",
          "firstName": "Asha",
          "homeAddress": "14 Factory Road",
          "lastName": "Joseph",
          "parish": "Parish of St. John",
          "town": "St. John's",
        },
        "yourself": [
          "Date of Birth",
          "Nationality",
          "Are you a CARICOM national?",
          "Social Security Number",
          "Medical Benefits Number",
        ],
      }
    `);
  });
  it('Dominica’s', async () => {
    const { filled, yourself } = await planned('DM');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "9 Bath Road",
          "email": "maya.okafor@example.com",
          "expected": "3600",
          "firstNames": "Kellan",
          "parish": "Saint George",
          "surname": "Baptiste",
          "telephone": "+1 767 275 1234",
          "town": "Roseau",
        },
        "yourself": [
          "Age",
          "Are you a citizen of Dominica?",
          "Social Security No.",
        ],
      }
    `);
  });
  it('Saint Kitts and Nevis’s', async () => {
    const { filled, yourself } = await planned('KN');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "address": "2 Fern Street",
          "christianNames": "Tameka",
          "email": "maya.okafor@example.com",
          "expected": "3900",
          "island": "Saint Kitts",
          "mobile": "+1 869 662 1234",
          "postcode": "KN0101",
          "surname": "Browne",
          "town": "Basseterre",
        },
        "yourself": [
          "Sex",
          "Age at last Birthday",
          "Social Security Number",
          "Marital Status",
          "Spouse's nationality at birth",
          "Number of Children",
        ],
      }
    `);
  });
  it('Saint Lucia’s', async () => {
    const { filled, yourself } = await planned('LC');
    expect({ filled, yourself }).toMatchInlineSnapshot(`
      {
        "filled": {
          "contactAddress": "7 Bridge Street",
          "district": "Castries District",
          "email": "maya.okafor@example.com",
          "expected": "4500",
          "forenames": "Marcus",
          "mobile": "+1 758 484 1234",
          "postcode": "LC04 101",
          "surname": "Charlemagne",
          "town": "Castries",
        },
        "yourself": [
          "Maiden Name",
          "Date of Birth",
          "Nationality",
          "NIS No.",
          "Police Record",
        ],
      }
    `);
  });
});
