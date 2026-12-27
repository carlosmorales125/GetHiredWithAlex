import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, type CountryCode, type CountryPack } from '../../src/shared/countries';
import { ENGLISH_FORM_QUESTIONS } from '../../src/shared/countries/en-questions';
import {
  asksUnkeptInEnglish,
  ENGLISH_FORMS,
  englishKey,
  englishPay,
} from '../../src/main/fill/english';
import { labelKey } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { mayKeep } from '../../src/main/personal/draft';
import { item } from '../fixtures/forms/common-fields';

/** What the forms in English of these countries share, before any of them has words of its own. */
const COUNTRIES = ['GB', 'IE', 'AU', 'NZ'] as const;
/** Countries released before, whose forms are (also) in English, and an unknown one. */
const OTHERS = ['US', 'CA', 'SG', 'IN', null] as const;
const NAMES: Record<string, string> = {
  GB: 'United Kingdom',
  IE: 'Ireland',
  AU: 'Australia',
  NZ: 'New Zealand',
  US: 'United States',
  CA: 'Canada',
  SG: 'Singapore',
  IN: 'India',
};
/** A pack with the shared questions only, whether or not the country has one of its own by now. */
const packs: Readonly<Record<CountryCode, CountryPack>> = {
  ...COUNTRY_PACKS,
  ...Object.fromEntries(
    COUNTRIES.map((country) => [
      country,
      {
        ...COUNTRY_PACKS.SC!,
        country,
        languages: ['en'],
        formLanguages: ['en'],
        idFields: [],
        sensitiveQuestions: ENGLISH_FORM_QUESTIONS,
      } as CountryPack,
    ]),
  ),
};

const profile = (country: CountryCode | null, money?: string) => {
  const own = country ?? 'US';
  return [
    item('person', {
      firstName: 'Maya',
      middleName: 'Jo',
      lastName: 'Okafor',
      preferredName: 'May',
    }),
    item('email', { address: 'maya@example.com', primary: true }),
    item('phone', { number: '555 0100', primary: true }),
    item('address', {
      street: '14 Park Row',
      unit: 'Flat 2',
      area: 'Eastside',
      city: 'Milltown',
      region: 'Westshire',
      postalCode: 'P0 1ST',
      country: NAMES[own],
    }),
    item('school', { school: 'Milltown College', degree: 'BSc', field: 'Biology' }),
    item('availability', {
      salaryAmount: 40_000,
      salaryPeriod: 'year',
      salaryCurrency: money ?? ENGLISH_FORMS[own]?.money ?? 'USD',
      hourlyRate: 21,
      noticePeriod: '1 month',
    }),
    item('authorization', {
      country: NAMES[own],
      authorized: 'yes',
      needsSponsorship: 'no',
      atLeast18: 'yes',
    }),
  ];
};
const answer = (
  label: string,
  country: CountryCode | null,
  more: Partial<FormField> & { money?: string } = {},
) => {
  const { money, ...field } = more;
  const result = resolveField(
    { label, type: 'text', ...field },
    { items: profile(country, money), bank: () => null, language: 'en', jobCountry: country },
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const yesNo = { type: 'radio', options: ['Yes', 'No'] } as const;

describe('what forms in English ask about the person', () => {
  it.each(COUNTRIES)('is left to them on forms for a job in %s', (country) => {
    for (const label of [
      'Title',
      'Mr/Mrs/Miss/Ms/Mx',
      'Date of birth',
      'Age group',
      'Which age group are you in?',
      'Gender',
      'What are your pronouns?',
      'Pronouns',
      'Is the gender you identify with the same as your sex registered at birth?',
      'Do you identify as trans?',
      'What is your ethnic group?',
      'Ethnicity',
      'Ethnic origin',
      'Are you a member of the Traveller community?',
      'What is your religion or belief?',
      'Religious belief',
      'What is your sexual orientation?',
      'Do you identify as LGBTQIA+?',
      'Marital status',
      'Marriage and civil partnership',
      'Are you married or in a civil partnership?',
      'Do you consider yourself to have a disability?',
      'Do you consider yourself to be disabled?',
      'Are you neurodivergent?',
      'Do you have any physical or mental health conditions or illnesses lasting 12 months or more?',
      'How many days of sickness absence have you had in the last two years?',
      'Do you require any reasonable adjustments for the interview?',
      'Reasonable adjustments',
      'Do you have any pre-existing injuries?',
      'Nationality',
      'Citizenship',
      'Country of citizenship',
      'Do you have caring responsibilities?',
      'Caring responsibilities',
      'Are you a primary carer for a child?',
      'Number of dependants',
      'Did either of your parents attend university?',
      'What type of school did you attend?',
      'Were you eligible for free school meals?',
      'What was the occupation of your main household earner when you were 14?',
      'Are you a member of a trade union?',
      'Trade union',
      'Political opinion',
      'Do you have any unspent convictions?',
      'Cautions, reprimands or warnings',
      'Maiden name',
      'Previous surname',
      'Any other names',
      'Next of kin',
      'Next of kin telephone number',
      'Emergency contact name',
      'Photograph',
    ])
      expect(yourselfReason(label, 'en', country, { packs }), label).toBe('sensitive');
  });

  it('is an ordinary question when it asks about work or about others', () => {
    for (const label of [
      'Job title',
      'Current job title',
      'Describe your experience supporting disabled people',
      'Describe your experience of trade union negotiations',
      'How would you raise the attainment of pupils on free school meals?',
      'How have you promoted equality and diversity?',
      'Tell us about your faith in our mission',
      'What does good health and safety look like to you?',
      'What adjustments did you make when a project changed?',
      'Name of your last school',
      'What pronoun rules does the style guide set?',
    ])
      expect(yourselfReason(label, 'en', 'GB', { packs }), label).toBeNull();
  });

  it('is read in a very long label within a second', () => {
    for (const part of ['are you a ', 'your parents ', 'do you have ', 'Mr/Mrs/', 'you require ']) {
      const label = part.repeat(30_000 / part.length);
      const start = performance.now();
      yourselfReason(label, 'en', 'GB', { packs });
      expect(performance.now() - start, part).toBeLessThan(1_000);
    }
  });
});

describe('names, contact details and places on forms in English', () => {
  it.each(COUNTRIES)('fills what asks for the person in %s', (country) => {
    for (const [label, value] of [
      ['First name(s)', 'Maya Jo'],
      ['Forenames', 'Maya Jo'],
      ['Given names', 'Maya Jo'],
      ['First name', 'Maya'],
      ['Forename', 'Maya'],
      ['Christian name', 'Maya'],
      ['Middle name(s)', 'Jo'],
      ['Surname', 'Okafor'],
      ['Known as', 'May'],
      ['Preferred name', 'May'],
      ['Name you wish to be known as', 'May'],
      ['Email address', 'maya@example.com'],
      ['Confirm email address', 'maya@example.com'],
      ['Mobile number', '555 0100'],
      ['Telephone (mobile)', '555 0100'],
      ['Home/Mobile telephone', '555 0100'],
      ['Contact number', '555 0100'],
      ['Address line 1', '14 Park Row'],
      ['Street address', '14 Park Row'],
      ['Flat number', 'Flat 2'],
      ['Town/City', 'Milltown'],
      ['Town or city', 'Milltown'],
      ['Postcode', 'P0 1ST'],
      ['Postcode (e.g. AB1 2CD)', 'P0 1ST'],
      ['Country', NAMES[country]!],
      ['Country of residence', NAMES[country]!],
      ['University', 'Milltown College'],
      ['Name of school', 'Milltown College'],
      ['Notice period', '1 month'],
    ] as const)
      expect(answer(label, country), label).toBe(value);
    expect(answer('Suburb', country)).toBe(country === 'AU' ? 'Milltown' : 'Eastside');
    expect(answer('Suburb/Town', country)).toBe(country === 'AU' ? 'Milltown' : 'ask');
  });

  it.each(COUNTRIES)('asks for everything else in %s, and no model places it', (country) => {
    for (const label of [
      'House name',
      'House name or number',
      'Building name or number',
      'Landline',
      'Home telephone',
      'Work telephone',
      'Alternative contact number',
      'Second phone number',
      'Country code',
      'Address line 3',
      'Previous address',
      'Term time address',
      'Address and postcode',
      'Village',
      'District',
      'Preferred town or city',
      'Where in the country would you like to work?',
      'Referee 1 name',
      'Referee 1 email address',
      'Referee phone number',
      'Name of referee',
      'Line manager name',
      'Name of any relative employed by us',
      'Preferred location',
    ]) {
      expect(answer(label, country), label).toBe('ask');
      expect(mayPlace(label, 'en', country), label).toBe(false);
    }
    for (const label of ['Work email', 'Notice period (weeks)', 'Degree classification'])
      expect(answer(label, country), label).toBe('ask');
  });

  it('reads a very long label within a second', () => {
    for (const part of [
      'address ',
      'your home ',
      'do you ',
      'first name ',
      '(e.g. ',
      '£k ',
      'a/',
      'will you require ',
      'the ',
    ]) {
      const label = part.repeat(30_000 / part.length);
      const start = performance.now();
      englishKey(labelKey(label, 'en'), label, 'GB');
      englishKey('salary', label, 'GB');
      asksUnkeptInEnglish(label, 'GB');
      for (const short of [label.slice(0, 400), label.slice(0, 399)]) {
        englishKey('street', short, 'GB');
        englishKey('sponsorship', short, 'GB');
        asksUnkeptInEnglish(short, 'GB');
      }
      expect(performance.now() - start, part).toBeLessThan(1_000);
    }
  });
});

describe('pay on forms in English', () => {
  it.each(COUNTRIES)('fills only the plain figure the person wants in %s', (country) => {
    const { money } = ENGLISH_FORMS[country]!;
    for (const label of [
      'Salary expectations',
      'What is your expected salary?',
      'Expected annual salary',
      `Salary expectations (${money})`,
      `Desired salary per annum (${money})`,
    ])
      expect(answer(label, country), label).toBe('40000');
    expect(answer('Expected hourly rate', country)).toBe('21');
    for (const label of [
      'Current salary',
      'Salary',
      'Basic salary',
      'Final salary',
      'Expected monthly salary',
      'Expected day rate',
      'Hourly rate',
      'Expected weekly pay',
      'Expected salary (£k)',
      'Expected salary, e.g. 35k',
      'Expected salary OTE',
      'Expected salary package',
      'Expected salary (including super)',
      'Expected salary (exc. super)',
      'Expected salary range',
      'Expected salary (USD)',
      'Expected salary in CHF',
      'Expected salary (C$)',
      'Expected salary in GBP or EUR',
    ])
      expect(answer(label, country), label).toBe('ask');
    expect(answer('Salary expectations', country, { money: 'USD' })).toBe('ask');
  });

  it("reads a dollar sign as the country's own dollar, or the US one", () => {
    const pay = {
      salaryAmount: 90_000,
      salaryPeriod: 'year',
      hourlyRate: null,
    } as const;
    const of = (label: string, country: string, salaryCurrency: string) =>
      englishPay(label, { ...pay, salaryCurrency }, country);
    expect(of('Expected salary ($)', 'AU', 'AUD')).toBe(90_000);
    expect(of('Expected salary ($)', 'NZ', 'NZD')).toBe(90_000);
    expect(of('Expected salary (A$)', 'AU', 'AUD')).toBe(90_000);
    expect(of('Expected salary (NZ$)', 'AU', 'AUD')).toBeNull();
    expect(of('Expected salary (US$)', 'AU', 'AUD')).toBeNull();
    expect(of('Expected salary ($)', 'GB', 'GBP')).toBeNull();
    expect(of('Expected salary (£)', 'GB', 'GBP')).toBe(90_000);
    expect(of('Expected salary (€)', 'IE', 'EUR')).toBe(90_000);
    expect(of('Expected salary (€)', 'GB', 'GBP')).toBeNull();
    expect(of('Expected salary', 'US', 'USD')).toBeUndefined();
  });
});

describe('leave to work on forms in English', () => {
  it.each(COUNTRIES)('answers only the plain question about %s', (country) => {
    const place = country === 'GB' ? 'the UK' : NAMES[country]!;
    for (const label of [
      `Do you have the right to work in ${place}?`,
      `Do you have the legal right to live and work in ${place}?`,
      `Are you legally entitled to work in ${place}?`,
      `Are you authorised to work in ${place}?`,
      `Do you currently have the right to work in ${place}?`,
      'Are you 18 or over?',
    ])
      expect(answer(label, country, yesNo), label).toBe('Yes');
    expect(answer('Do you require sponsorship?', country, yesNo)).toBe('No');
    for (const label of [
      `Do you have the unrestricted right to work in ${place}?`,
      `Do you have full working rights in ${place}?`,
      `Do you have the right to work in ${place} without sponsorship?`,
      `Do you need a visa to work in ${place}?`,
      `Do you have the right to work in ${place} until 2028?`,
      'Do you have the right to work in the EU?',
      'Do you have the right to work in the EEA?',
      'Do you have the right to work in the Common Travel Area?',
      'Can you work under the Trans-Tasman Travel Arrangement?',
      'Do you have the right to work in the UK and Ireland?',
      'Do you have the right to work in Canada?',
      'Do you have the right to work in Jersey?',
      'Right to work',
      'Do you hold settled status?',
    ])
      expect(['ask', 'yourself'], label).toContain(answer(label, country, yesNo));
  });

  it('takes no permission saved for another country', () => {
    const items = profile('GB');
    for (const jobCountry of ['IE', 'AU', 'NZ'] as const)
      for (const label of [
        'Do you have the right to work in this country?',
        `Do you have the right to work in ${NAMES[jobCountry]}?`,
        'Do you require sponsorship?',
      ])
        expect(
          resolveField({ label, ...yesNo }, { items, bank: () => null, language: 'en', jobCountry })
            .kind,
          label,
        ).toBe('ask');
  });

  it('reads Northern Ireland as the United Kingdom, and New South Wales as Australia', () => {
    const northern = 'Do you have the right to work in Northern Ireland?';
    expect(answer(northern, 'GB', yesNo)).toBe('Yes');
    expect(answer(northern, 'IE', yesNo)).toBe('ask');
    expect(answer('Are you entitled to work in the Republic of Ireland?', 'IE', yesNo)).toBe('Yes');
    expect(answer('Are you entitled to work in New South Wales?', 'AU', yesNo)).toBe('Yes');
    expect(answer('Are you entitled to work in New South Wales?', 'GB', yesNo)).toBe('ask');
  });
});

describe('forms of the countries Alex knew before', () => {
  it.each(OTHERS)('get the same values as before (%s)', (country) => {
    for (const [label, value] of [
      ['First name', 'Maya'],
      ['Full name', 'Maya Jo Okafor'],
      ['Work email', 'maya@example.com'],
      ['Home phone', '555 0100'],
      ['Work phone', '555 0100'],
      ['Address', '14 Park Row, Flat 2'],
      ['School', 'Milltown College'],
      ['What school did you attend?', 'Milltown College'],
      ['High school name', 'Milltown College'],
      ['Notice period (weeks)', '1 month'],
      ['Expected salary range', '40000'],
      ['Salary', '40000'],
      ['Minimum salary', '40000'],
    ] as const) {
      const got = answer(label, country);
      // The street alone, or with the unit, as the country's form has it.
      expect(label === 'Address' ? value.startsWith(got) : got === value, `${label}: ${got}`).toBe(
        true,
      );
    }
  });

  it('keep the answers to words that are ordinary there', () => {
    for (const label of ['Pronouns', 'Title', 'Reasonable accommodations', 'Union'])
      for (const country of ['US', 'IN'] as const)
        expect(yourselfReason(label, 'en', country, { packs }), label).toBeNull();
    expect(mayKeep('Will you need reasonable accommodations?', 'No')).toBe(true);
    // Adjustments and accommodation at work are drafted there as before.
    expect(
      isSensitiveLabel('How do you give students reasonable accommodations?', packs, 'draft'),
    ).toBe(false);
  });

  // Each of these was filled with the person's own name, school, address or pay on every form.
  it.each([...OTHERS, ...COUNTRIES])('no longer get a wrong value (%s)', (country) => {
    for (const label of [
      'House name',
      'House name or number',
      'Number/name',
      'Former name',
      'Previous name(s)',
      'Previous or maiden name',
      'Previous surname',
      'Former last name',
      'Surname at birth',
      'Super fund name',
      'Did you receive free school meals?',
      'Did either of your parents attend university?',
      'What type of school did you attend?',
      'Previous address',
      'Term-time address',
      'Address line 3',
      'Final salary',
      'Salary sacrifice',
    ])
      expect(['ask', 'yourself'], `${label}: ${answer(label, country)}`).toContain(
        answer(label, country),
      );
    expect(answer('Christian name', country)).toBe('Maya');
  });
});
