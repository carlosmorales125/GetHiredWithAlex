import { z } from 'zod';

/**
 * "Your details": the facts job applications ask for, so Alex can fill forms without asking each
 * time. Every field is optional. Government ID numbers, dates of birth, payment details and
 * passwords have no place here and are never kept.
 */

const text = (max = 500) => z.string().trim().max(max).default('');
const longText = text(5_000);
/** A yes or no answer, or not given (null). */
const yesNo = z.enum(['yes', 'no']).nullable().default(null);
/** "2021-03", "2021" or empty. */
const month = z
  .string()
  .trim()
  .regex(/^(?:\d{4}(?:-(?:0[1-9]|1[0-2]))?)?$/)
  .default('');
const number = (max: number) => z.number().min(0).max(max).nullable().default(null);

export const LINK_TYPES = ['linkedin', 'github', 'portfolio', 'website', 'custom'] as const;
export const PHONE_LABELS = ['mobile', 'home', 'work', 'other'] as const;
export type PhoneLabel = (typeof PHONE_LABELS)[number];
export const SALARY_PERIODS = ['year', 'month', 'hour'] as const;
export const ARRANGEMENTS = ['remote', 'hybrid', 'onsite'] as const;
export const EDUCATION_LEVELS = [
  'secondary',
  'vocational',
  'associate',
  'bachelor',
  'master',
  'doctorate',
] as const;

/** EEO answers: "Decline to self-identify" unless the user chose otherwise. Never guessed. */
export const EEO_OPTIONS = {
  gender: ['decline', 'female', 'male', 'nonbinary'],
  ethnicity: [
    'decline',
    'hispanic_latino',
    'white',
    'black',
    'asian',
    'native_hawaiian_pacific',
    'american_indian_alaska',
    'two_or_more',
  ],
  disability: ['decline', 'yes', 'no'],
  veteran: ['decline', 'protected', 'not_protected'],
} as const;
export type EeoQuestion = keyof typeof EEO_OPTIONS;

/** Each kind of item, with what it holds. */
export const personalKinds = {
  // 1. Personal information
  person: z.strictObject({
    firstName: text(200),
    lastName: text(200),
    /**
     * A middle name or patronymic (отчество): "Иванович" in ФИО on Russian forms, "Marie" in
     * "Jane Marie Doe". Optional; never made up from another name.
     */
    middleName: text(200),
    /** How the name is read, where the script doesn't show it (furigana in Japan). */
    firstNameReading: text(200),
    lastNameReading: text(200),
    preferredName: text(200),
    country: text(100),
  }),
  email: z.strictObject({ address: text(320), primary: z.boolean().default(false) }),
  phone: z.strictObject({
    number: text(50),
    label: z.enum(PHONE_LABELS).default('mobile'),
    primary: z.boolean().default(false),
  }),
  address: z.strictObject({
    street: text(300),
    /** The house number, where the country's forms ask for it apart from the street (Brazil). */
    number: text(30),
    /** The building within the house number, where forms ask for it apart (корпус, строение). */
    building: text(30),
    /** The apartment, suite, floor or building: Complemento, 建物名・部屋番号. */
    unit: text(200),
    area: text(200),
    city: text(200),
    region: text(200),
    postalCode: text(30),
    /** An ISO country code; older items hold the country's name as typed. */
    country: text(100),
    /** The address on the person's ID card or residence record, which some countries' forms ask for. */
    registered: z.boolean().default(false),
  }),
  link: z.strictObject({
    type: z.enum(LINK_TYPES).default('website'),
    label: text(100),
    url: text(2_000),
  }),
  // 2. Employment history
  job: z.strictObject({
    company: text(300),
    title: text(300),
    start: month,
    end: month,
    current: z.boolean().default(false),
    city: text(200),
    region: text(200),
    responsibilities: longText,
    accomplishments: longText,
    reasonForLeaving: text(),
    supervisorName: text(200),
    supervisorContact: text(300),
    mayContact: yesNo,
  }),
  employment: z.strictObject({
    currentlyEmployed: yesNo,
    /** Null: worked out from the jobs. */
    yearsOverride: number(80),
    everTerminated: yesNo,
    terminationExplanation: text(2_000),
  }),
  // 3. Education
  school: z.strictObject({
    school: text(300),
    degree: text(200),
    field: text(200),
    graduation: month,
    expected: z.boolean().default(false),
    gpa: text(20),
    coursework: text(2_000),
  }),
  certification: z.strictObject({
    name: text(300),
    issuer: text(300),
    /** A license or certificate number, never a government ID. */
    number: text(100),
    issued: month,
    expires: month,
  }),
  education: z.strictObject({
    highestLevel: z.enum(EDUCATION_LEVELS).nullable().default(null),
  }),
  // 4. Job qualifications
  skill: z.strictObject({
    name: text(200),
    /** Null: worked out from the jobs where possible. */
    years: number(80),
    lastUsed: month,
  }),
  qualifications: z.strictObject({
    managedTeam: yesNo,
    teamSize: number(100_000),
    managementYears: number(80),
    remoteExperience: yesNo,
  }),
  // 5. Work eligibility, one per country
  authorization: z.strictObject({
    country: text(100),
    authorized: yesNo,
    needsSponsorship: yesNo,
    atLeast18: yesNo,
    backgroundCheck: yesNo,
    drugScreening: yesNo,
    nonCompete: yesNo,
    nonCompeteDetails: text(2_000),
  }),
  // 6. Availability and compensation
  availability: z.strictObject({
    salaryAmount: number(100_000_000),
    salaryCurrency: text(3),
    salaryPeriod: z.enum(SALARY_PERIODS).default('year'),
    hourlyRate: number(100_000),
    startDate: month,
    noticePeriod: text(200),
    relocate: yesNo,
    relocateWhere: text(500),
    travelPercent: number(100),
    overtime: yesNo,
    weekends: yesNo,
    arrangements: z.array(z.enum(ARRANGEMENTS)).max(3).default([]),
  }),
  // 7. Common screening answers
  screening: z.strictObject({
    heardAbout: text(300),
    contactMethod: z.enum(['email', 'phone', 'text']).nullable().default(null),
    interviewingElsewhere: yesNo,
  }),
  // 8. Open-ended answers
  answer: z.strictObject({ question: text(1_000), answer: text(10_000) }),
  // 9. Voluntary demographic information (US EEO)
  eeo: z.strictObject({
    gender: z.enum(EEO_OPTIONS.gender).default('decline'),
    ethnicity: z.enum(EEO_OPTIONS.ethnicity).default('decline'),
    disability: z.enum(EEO_OPTIONS.disability).default('decline'),
    veteran: z.enum(EEO_OPTIONS.veteran).default('decline'),
  }),
  // 10. Custom fields
  custom: z.strictObject({ question: text(1_000), answer: text(5_000) }),
};
export type PersonalKind = keyof typeof personalKinds;
export const PERSONAL_KINDS = Object.keys(personalKinds) as PersonalKind[];
export type PersonalData<K extends PersonalKind = PersonalKind> = z.infer<
  (typeof personalKinds)[K]
>;

/** Kinds there is one of, such as the EEO answers. The rest are lists. */
export const SINGLE_KINDS = [
  'person',
  'address',
  'employment',
  'education',
  'qualifications',
  'availability',
  'screening',
  'eeo',
] as const satisfies readonly PersonalKind[];
export const isSingle = (kind: PersonalKind) => (SINGLE_KINDS as readonly string[]).includes(kind);

/** The 10 pages of Your details, with their kinds in order. */
export const PERSONAL_CATEGORIES = {
  contact: ['person', 'email', 'phone', 'address', 'link'],
  employment: ['job', 'employment'],
  education: ['school', 'certification', 'education'],
  qualifications: ['skill', 'qualifications'],
  eligibility: ['authorization'],
  availability: ['availability'],
  screening: ['screening'],
  answers: ['answer'],
  eeo: ['eeo'],
  custom: ['custom'],
} as const satisfies Record<string, readonly PersonalKind[]>;
export type PersonalCategory = keyof typeof PERSONAL_CATEGORIES;
export const PERSONAL_CATEGORY_NAMES = Object.keys(PERSONAL_CATEGORIES) as PersonalCategory[];

export const personalIdSchema = z.uuid();

/** Where an item came from: typed in, taken from a resume, or saved from an application. */
export const personalSourceSchema = z.union([
  z.literal('typed'),
  z.templateLiteral(['resume:', z.uuid()]),
  z.templateLiteral(['application:', z.uuid()]),
]);

/** Any item, checked against the schema of its kind. */
export const personalInputSchema = z.discriminatedUnion(
  'kind',
  PERSONAL_KINDS.map((kind) =>
    z.strictObject({ kind: z.literal(kind), data: personalKinds[kind] }),
  ) as unknown as [
    z.ZodObject<{ kind: z.ZodLiteral<PersonalKind>; data: z.ZodType<PersonalData> }>,
  ],
);
export type PersonalInput = {
  [K in PersonalKind]: { kind: K; data: PersonalData<K> };
}[PersonalKind];

export const personalItemSchema = z.object({
  id: personalIdSchema,
  kind: z.enum(PERSONAL_KINDS as [PersonalKind, ...PersonalKind[]]),
  data: z.record(z.string(), z.unknown()),
  source: personalSourceSchema,
  position: z.number().int(),
  createdAt: z.number(),
  updatedAt: z.number(),
  lastUsedAt: z.number().nullable(),
});
export type PersonalItem<K extends PersonalKind = PersonalKind> = Omit<
  z.infer<typeof personalItemSchema>,
  'kind' | 'data'
> & { kind: K; data: PersonalData<K> };

/** Why an item wasn't saved. */
export const PERSONAL_PROBLEMS = ['forbidden', 'not_found', 'invalid'] as const;
export const personalResultSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), id: personalIdSchema }),
  z.object({ ok: z.literal(false), problem: z.enum(PERSONAL_PROBLEMS) }),
]);

/** Answers to questions from earlier applications, for the next form that asks again. */
export const answerIdSchema = z.uuid();
export const savedAnswerSchema = z.object({
  id: answerIdSchema,
  question: z.string(),
  answer: z.string(),
  source: z.enum(['user', 'ai_approved']),
  /** Only for applications to this company. Null for any. */
  company: z.string().nullable(),
  timesUsed: z.number().int(),
  updatedAt: z.number(),
});
export type SavedAnswer = z.infer<typeof savedAnswerSchema>;
export const answerInputSchema = z.strictObject({
  id: answerIdSchema.optional(),
  question: z.string().trim().min(1).max(1_000),
  answer: z.string().trim().max(10_000),
  company: z.string().trim().max(300).nullable().default(null),
});

/** A value from Your details that models never see, with the name of its placeholder. */
export const knownValueSchema = z.strictObject({
  key: z.string().regex(/^[a-z]+(?:\.[A-Za-z0-9]+)+$/),
  value: z.string().max(2_000),
});
export type KnownValue = z.infer<typeof knownValueSchema>;
