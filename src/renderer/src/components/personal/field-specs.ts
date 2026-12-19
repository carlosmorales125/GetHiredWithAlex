import {
  ARRANGEMENTS,
  EDUCATION_LEVELS,
  EEO_OPTIONS,
  LINK_TYPES,
  PHONE_LABELS,
  SALARY_PERIODS,
  type PersonalData,
  type PersonalKind,
} from '@shared/personal';

/** How a field is edited. Its label is `field.<kind>.<key>` in the `personal` texts. */
export type FieldSpec =
  | { key: string; type: 'text' | 'long' | 'email' | 'tel' | 'url' | 'month' | 'yesno' | 'check' }
  | { key: string; type: 'number'; max: number }
  /** One of the options, whose texts are `option.<options>.<value>`. */
  | { key: string; type: 'choice' | 'many'; options: string; values: readonly string[] };

/** The name's readings, shown when the home country asks for them or one already holds a value. */
export const NAME_READINGS: readonly string[] = ['firstNameReading', 'lastNameReading'];

const choice = (key: string, values: readonly string[], options = key): FieldSpec => ({
  key,
  type: 'choice',
  options,
  values,
});

export const FIELD_SPECS: Record<PersonalKind, FieldSpec[]> = {
  person: [
    { key: 'firstName', type: 'text' },
    // Optional, for everyone: a middle name, or a patronymic (отчество) in ФИО.
    { key: 'middleName', type: 'text' },
    { key: 'lastName', type: 'text' },
    // Shown only where names are read aloud from their own letters (`NAME_READINGS`).
    { key: 'firstNameReading', type: 'text' },
    { key: 'lastNameReading', type: 'text' },
    { key: 'preferredName', type: 'text' },
    { key: 'country', type: 'text' },
  ],
  email: [
    { key: 'address', type: 'email' },
    { key: 'primary', type: 'check' },
  ],
  phone: [
    { key: 'number', type: 'tel' },
    choice('label', PHONE_LABELS, 'phoneLabel'),
    { key: 'primary', type: 'check' },
  ],
  // The address editor takes its fields and their order from the address's country.
  address: [
    { key: 'street', type: 'text' },
    { key: 'number', type: 'text' },
    { key: 'building', type: 'text' },
    { key: 'unit', type: 'text' },
    { key: 'area', type: 'text' },
    { key: 'city', type: 'text' },
    { key: 'region', type: 'text' },
    { key: 'postalCode', type: 'text' },
    { key: 'country', type: 'text' },
    { key: 'registered', type: 'check' },
  ],
  link: [
    choice('type', LINK_TYPES, 'linkType'),
    { key: 'label', type: 'text' },
    { key: 'url', type: 'url' },
  ],
  job: [
    { key: 'company', type: 'text' },
    { key: 'title', type: 'text' },
    { key: 'start', type: 'month' },
    { key: 'end', type: 'month' },
    { key: 'current', type: 'check' },
    { key: 'city', type: 'text' },
    { key: 'region', type: 'text' },
    { key: 'responsibilities', type: 'long' },
    { key: 'accomplishments', type: 'long' },
    { key: 'reasonForLeaving', type: 'text' },
    { key: 'supervisorName', type: 'text' },
    { key: 'supervisorContact', type: 'text' },
    { key: 'mayContact', type: 'yesno' },
  ],
  employment: [
    { key: 'currentlyEmployed', type: 'yesno' },
    { key: 'yearsOverride', type: 'number', max: 80 },
    { key: 'everTerminated', type: 'yesno' },
    { key: 'terminationExplanation', type: 'long' },
  ],
  school: [
    { key: 'school', type: 'text' },
    { key: 'degree', type: 'text' },
    { key: 'field', type: 'text' },
    { key: 'graduation', type: 'month' },
    { key: 'expected', type: 'check' },
    { key: 'gpa', type: 'text' },
    { key: 'coursework', type: 'long' },
  ],
  certification: [
    { key: 'name', type: 'text' },
    { key: 'issuer', type: 'text' },
    { key: 'number', type: 'text' },
    { key: 'issued', type: 'month' },
    { key: 'expires', type: 'month' },
  ],
  education: [choice('highestLevel', EDUCATION_LEVELS)],
  skill: [
    { key: 'name', type: 'text' },
    { key: 'years', type: 'number', max: 80 },
    { key: 'lastUsed', type: 'month' },
  ],
  qualifications: [
    { key: 'managedTeam', type: 'yesno' },
    { key: 'teamSize', type: 'number', max: 100_000 },
    { key: 'managementYears', type: 'number', max: 80 },
    { key: 'remoteExperience', type: 'yesno' },
  ],
  authorization: [
    { key: 'country', type: 'text' },
    { key: 'authorized', type: 'yesno' },
    { key: 'needsSponsorship', type: 'yesno' },
    { key: 'atLeast18', type: 'yesno' },
    { key: 'backgroundCheck', type: 'yesno' },
    { key: 'drugScreening', type: 'yesno' },
    { key: 'nonCompete', type: 'yesno' },
    { key: 'nonCompeteDetails', type: 'long' },
  ],
  availability: [
    { key: 'salaryAmount', type: 'number', max: 100_000_000 },
    { key: 'salaryCurrency', type: 'text' },
    choice('salaryPeriod', SALARY_PERIODS),
    { key: 'hourlyRate', type: 'number', max: 100_000 },
    { key: 'startDate', type: 'month' },
    { key: 'noticePeriod', type: 'text' },
    { key: 'relocate', type: 'yesno' },
    { key: 'relocateWhere', type: 'text' },
    { key: 'travelPercent', type: 'number', max: 100 },
    { key: 'overtime', type: 'yesno' },
    { key: 'weekends', type: 'yesno' },
    { key: 'arrangements', type: 'many', options: 'arrangement', values: ARRANGEMENTS },
  ],
  screening: [
    { key: 'heardAbout', type: 'text' },
    choice('contactMethod', ['email', 'phone', 'text']),
    { key: 'interviewingElsewhere', type: 'yesno' },
  ],
  answer: [
    { key: 'question', type: 'text' },
    { key: 'answer', type: 'long' },
  ],
  eeo: [
    choice('gender', EEO_OPTIONS.gender),
    choice('ethnicity', EEO_OPTIONS.ethnicity),
    choice('disability', EEO_OPTIONS.disability),
    choice('veteran', EEO_OPTIONS.veteran),
  ],
  custom: [
    { key: 'question', type: 'text' },
    { key: 'answer', type: 'long' },
  ],
};

/** Choices that may be left empty, as opposed to those with a default such as "decline". */
export const OPTIONAL_CHOICES = new Set(['highestLevel', 'contactMethod']);

/** What names an item in its heading, such as the company of a job. */
export function itemName(kind: PersonalKind, data: PersonalData): string {
  const value = data as Record<string, unknown>;
  const parts: Partial<Record<PersonalKind, string[]>> = {
    email: ['address'],
    phone: ['number'],
    link: ['label', 'url'],
    job: ['company', 'title'],
    school: ['school', 'degree'],
    certification: ['name'],
    skill: ['name'],
    authorization: ['country'],
    answer: ['question'],
    custom: ['question'],
  };
  for (const key of parts[kind] ?? []) {
    const text = value[key];
    if (typeof text === 'string' && text.trim()) return text.trim();
  }
  return '';
}
