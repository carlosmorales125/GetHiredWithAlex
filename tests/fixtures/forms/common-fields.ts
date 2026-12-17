import type { LanguageCode } from '@shared/languages';
import { personalKinds, type PersonalItem, type PersonalKind } from '@shared/personal';
import { FIELD_LABELS, YES_NO, type FieldKey } from '../../../src/main/fill/field-labels';
import type { FormField } from '../../../src/main/fill/resolve';

const yesNo = ['Yes', 'No'];
const gender = ['Female', 'Male', 'Non-binary', 'Decline to self-identify'];
const ethnicity = [
  'Hispanic or Latino',
  'White',
  'Black or African American',
  'Asian',
  'Two or more races',
  'Decline to self-identify',
];
const disability = [
  'Yes, I have a disability (or previously had a disability)',
  'No, I do not have a disability',
  "I don't wish to answer",
];
const veteran = [
  'I identify as one or more of the classifications of protected veteran',
  'I am not a protected veteran',
  'I prefer not to answer',
];

/** The fields of a typical application form on Greenhouse, Lever or Workday, in English. */
export const commonFields: (FormField & { key: FieldKey | null })[] = [
  { key: 'firstName', label: 'First Name *', type: 'text' },
  { key: 'lastName', label: 'Last Name *', type: 'text' },
  { key: 'email', label: 'Email *', type: 'email' },
  { key: 'phone', label: 'Phone', type: 'tel' },
  { key: 'street', label: 'Address Line 1', type: 'text' },
  { key: 'city', label: 'City', type: 'text' },
  { key: 'region', label: 'State', type: 'select', options: ['California', 'Georgia', 'Texas'] },
  { key: 'postalCode', label: 'Zip Code', type: 'text' },
  { key: 'country', label: 'Country', type: 'select', options: ['Canada', 'United States'] },
  { key: 'linkedin', label: 'LinkedIn Profile', type: 'url' },
  { key: 'website', label: 'Website', type: 'url' },
  { key: 'currentCompany', label: 'Current Company', type: 'text' },
  { key: 'school', label: 'School', type: 'text' },
  {
    key: 'degree',
    label: 'Degree',
    type: 'select',
    options: ["Associate's", "Bachelor's", "Master's"],
  },
  { key: 'fieldOfStudy', label: 'Discipline', type: 'text' },
  {
    key: 'authorized',
    label: 'Are you legally authorized to work in the United States?',
    type: 'radio',
    options: yesNo,
  },
  {
    key: 'sponsorship',
    label:
      'Will you now or in the future require sponsorship for employment visa status (e.g., H-1B visa status)?',
    type: 'select',
    options: yesNo,
  },
  { key: 'atLeast18', label: 'Are you at least 18 years of age?', type: 'radio', options: yesNo },
  { key: 'yearsExperience', label: 'How many years of experience do you have?', type: 'number' },
  { key: 'relocate', label: 'Are you willing to relocate?', type: 'radio', options: yesNo },
  { key: 'startDate', label: 'Earliest start date', type: 'text' },
  { key: 'salary', label: 'Desired salary', type: 'text' },
  { key: 'heardAbout', label: 'How did you hear about us?', type: 'text' },
  { key: null, label: 'Why do you want to work at Stripe?', type: 'textarea' },
  { key: null, label: 'Tell us about a project you are proud of.', type: 'textarea' },
  { key: 'gender', label: 'Gender', type: 'select', options: gender },
  { key: 'ethnicity', label: 'Race/Ethnicity', type: 'select', options: ethnicity },
  { key: 'disability', label: 'Disability Status', type: 'select', options: disability },
  { key: 'veteran', label: 'Veteran Status', type: 'select', options: veteran },
];

/** The same form with its labels and yes or no in another language. Demographic options stay in English, as on US forms. */
export function fieldsIn(language: LanguageCode) {
  const words = YES_NO[language];
  const options = [words.yes[0]!, words.no[0]!];
  return commonFields.map((field) =>
    field.key === null
      ? field
      : {
          ...field,
          label: FIELD_LABELS[language][field.key]![0]!,
          ...(field.options === yesNo ? { options } : {}),
        },
  );
}

let position = 0;
export function item(kind: PersonalKind, data: Record<string, unknown>): PersonalItem {
  return {
    id: crypto.randomUUID(),
    kind,
    data: personalKinds[kind].parse(data),
    source: 'typed',
    position: position++,
    createdAt: 0,
    updatedAt: 0,
    lastUsedAt: null,
  };
}

/** Someone who filled in everything the form above asks. */
export const fullProfile: PersonalItem[] = [
  item('person', { firstName: 'Maya', lastName: 'Okafor', country: 'United States' }),
  item('email', { address: 'maya.okafor@example.com', primary: true }),
  item('phone', { number: '+1 404 555 0142', primary: true }),
  item('address', {
    street: '18 Magnolia Lane',
    city: 'Roswell',
    region: 'Georgia',
    postalCode: '30075',
    country: 'United States',
  }),
  item('link', { type: 'linkedin', url: 'https://www.linkedin.com/in/mayaokafor' }),
  item('link', { type: 'portfolio', url: 'https://mayaokafor.dev' }),
  item('job', {
    company: 'Lantern Freight Systems',
    title: 'Senior Software Engineer',
    start: '2021-03',
    current: true,
  }),
  item('job', {
    company: 'Bluebonnet Apps',
    title: 'Software Engineer',
    start: '2017-07',
    end: '2021-02',
  }),
  item('school', {
    school: 'Texas State University',
    degree: "Bachelor's",
    field: 'Computer Science',
  }),
  item('skill', { name: 'Python', years: 6 }),
  item('authorization', {
    country: 'United States',
    authorized: 'yes',
    needsSponsorship: 'no',
    atLeast18: 'yes',
  }),
  item('availability', {
    salaryAmount: 150000,
    salaryCurrency: 'USD',
    salaryPeriod: 'year',
    startDate: '2027-02',
    relocate: 'no',
  }),
  item('screening', { heardAbout: 'Company website' }),
  item('answer', {
    question: 'Tell us about a project you are proud of.',
    answer: 'I moved 14 services to Kubernetes with no downtime.',
  }),
  item('eeo', {}),
];
