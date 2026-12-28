import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

/**
 * What the packs of Seychelles and Vanuatu share: English words of application forms read there that
 * `FRENCH_AFRICAN_QUESTIONS` doesn't hold. The countries whose forms are all in English have them too,
 * with more (`ENGLISH_FORM_QUESTIONS`, below). They count only on forms for a job in one of the two
 * (`onlyOn`), and never take a line out of a resume (`formOnly`): elsewhere "Title" is a job's title and
 * "Next of kin" is asked. An answer kept from another country's form is still used there
 * (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
 */
export const ISLAND_FORM_QUESTIONS: Questions = [
  {
    // "Surname at Birth" (Seychelles' public service), "Former Name(s) (including maiden name)" (a school
    // there), "Any other name you are known as" (Vanuatu's Public Service Commission).
    id: 'maiden-name',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Maiden name',
        'Surname at birth',
        'Name at birth',
        'Birth name',
        'Married name',
        'Former name',
        'Former names',
        'Former name(s)',
        'Previous name',
        'Previous names',
        'Previous surname',
        'Other name you are known as',
        'Other names you are known as',
      ],
      fr: ['Nom de naissance', 'Nom de jeune fille', "Nom d'épouse"],
    },
  },
  {
    id: 'person-to-contact',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Next of kin', 'Relationship to applicant'], fr: ['Personne à contacter'] },
  },
  {
    // "Title" beside the name ("Mr/Mrs/Ms"): the gender, and for a woman the marriage.
    id: 'honorific',
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: {
      en: ['Title', 'Mr/Mrs/Ms', 'Mr/Mrs/Miss', 'Mr/Mrs/Miss/Ms', 'Dr/Mr/Mrs/Ms', 'Male/Female'],
      fr: ['Titre', 'M./Mme/Mlle'],
    },
  },
  {
    id: 'residency-status',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Citizenship status', 'Residency status'], fr: ['Statut de résident'] },
  },
  {
    // A hotel's form in Vanuatu asks all of them.
    id: 'family-and-health',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Do you have children',
        'Do you have any children',
        'Do you have any health problems',
        'Do you have any medical condition',
        'Do you have any medical conditions',
      ],
      fr: ['Avez-vous des problèmes de santé'],
    },
  },
  {
    // Elsewhere also whom someone works with.
    id: 'children-and-health',
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: {
      en: ['Children', 'Dependants', 'Dependents', 'Health problems'],
      fr: ['Problèmes de santé'],
    },
  },
  {
    // The Public Service Commission's form in Vanuatu, and the hotel's ("trouble with the police").
    id: 'record-of-offences',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Convicted',
        'Criminal offence',
        'Criminal conviction',
        'Criminal convictions',
        'Legal proceedings against you',
        'Trouble with the police',
        'Police clearance',
        'Certificate of character',
      ],
      fr: ['Condamnation pénale', 'Condamnations pénales', 'Déjà été condamné'],
    },
  },
];

/**
 * Words that already count on every country's forms, by other packs: listed so that each English
 * pack holds them itself (`date-of-birth` also turns on "When were you born?", `asksBirth`). A new word
 * never goes here, since it would count on US forms too.
 */
const EVERYWHERE: Questions = [
  { id: 'date-of-birth', labels: { en: ['Date of Birth', 'Birth Date'] }, exact: { en: ['DOB'] } },
  { id: 'birthplace', labels: { en: ['Place of Birth', 'Country of Birth'] } },
  { id: 'age', labels: {}, exact: { en: ['Age'] } },
  { id: 'gender', labels: { en: ['Gender', 'Sex'] } },
  { id: 'ethnicity', labels: { en: ['Race', 'Ethnic Group'] } },
  { id: 'religion', labels: { en: ['Religion'] } },
  { id: 'marital-status', labels: { en: ['Marital Status', 'Pregnancy', 'Pregnant'] } },
  {
    id: 'disability',
    labels: { en: ['Disability', 'Mental Health Condition', 'Mental Health Conditions'] },
  },
  { id: 'nationality', labels: { en: ['Nationality'] } },
  { id: 'emergency-contact', labels: { en: ['Emergency Contact'] } },
  {
    id: 'photo',
    labels: { en: ['Passport Photo', 'Passport-sized Photograph'] },
    exact: { en: ['Photo', 'Photograph'] },
  },
];

/** A question only on the forms of the countries whose packs hold it. */
export const there = (
  id: string,
  labels: readonly string[],
  more: { exact?: readonly string[]; words?: readonly (readonly string[])[] } = {},
): Questions[number] => ({
  id,
  onlyOn: 'country',
  formOnly: true,
  labels: { en: [...labels] },
  ...(more.exact ? { exact: { en: [...more.exact] } } : {}),
  ...(more.words ? { words: { en: more.words.map((set) => [...set]) } } : {}),
});

/** Each word with each of the others: a label that holds both counts. */
export const each = (first: readonly string[], second: readonly string[]) =>
  first.flatMap((one) => second.map((other) => [one, other]));
/**
 * How a form asks what the person is, never what they worked on or whom they helped: "Are you deaf?",
 * "I am a carer", "Do you consider yourself to be disabled?", "Do you identify as LGBTQ+?".
 */
const BEING = [
  'are you',
  'you are',
  'i am',
  "i'm",
  'yourself',
  'yourself to be',
  'yourself as',
  'yourself as being',
  'myself',
  'myself to be',
  'myself as',
  'identify as',
  'identify as being',
].flatMap((frame) => ['', ' a', ' an', ' from a', ' from an'].map((article) => frame + article));
export const askedOfTraits = (traits: readonly string[]): string[] =>
  traits.flatMap((trait) => BEING.map((frame) => `${frame} ${trait}`));

/** How a form asks for something the person has: "What is your ancestry?", "Do you have an impairment?". */
const HAVING = [
  ...['your', 'my', 'you have', 'you have a', 'you have an', 'you have any', 'you hold any'],
  ...['i have', 'i have a', 'i have an'],
];
/** For words that essays use too ("Tell us about your faith in our mission", "your health and safety"). */
const HAVING_PLAINLY = [
  ...['is your', 'are your', 'is my', 'are my', 'state your', 'indicate your', 'select your'],
  ...['you have a', 'you have any', 'you hold any', 'i have a', 'follow a'],
];
const askedOfNouns = (nouns: readonly string[], frames: readonly string[]) =>
  nouns.flatMap((noun) => frames.map((frame) => `${frame} ${noun}`));

/**
 * A question of the monitoring: phrases; what the person is (`traits`) and has (`nouns`; `plain` for words
 * essays use too), which count as the whole label and wherever the form asks them of the person; and
 * whole labels only (`exact`).
 */
export const monitoring = (
  id: string,
  labels: readonly string[],
  more: {
    traits?: readonly string[];
    nouns?: readonly string[];
    plain?: readonly string[];
    exact?: readonly string[];
    words?: readonly (readonly string[])[];
  } = {},
): Questions[number] => {
  const { traits = [], nouns = [], plain = [], exact = [], words } = more;
  return there(
    id,
    [
      ...labels,
      ...askedOfTraits(traits),
      ...askedOfNouns(nouns, HAVING),
      ...askedOfNouns(plain, HAVING_PLAINLY),
    ],
    { exact: [...traits, ...nouns, ...plain, ...exact], ...(words ? { words } : {}) },
  );
};

/**
 * English words of the equality monitoring questions and of the questions around them, as forms in the
 * United Kingdom, Ireland, Australia and New Zealand ask them. They count only on forms for a job in
 * a country whose pack holds them. Elsewhere an answer to one is kept and used as before, but no model
 * drafts one (`ENGLISH_QUESTION_IDS` in `fill/yourself.ts`), so a phrase here must ask about the person
 * themselves: "Describe your work with disabled people" stays an ordinary question. A bare noun counts only
 * as the whole label.
 */
const MONITORING: Questions = [
  monitoring(
    'english-age',
    [
      'What is your age',
      'How old are you',
      'Which age group are you',
      'Which age group do you',
      'What age group are you',
      'What age group do you',
      'Which age range are you',
      'Which age range do you',
      'Which age band',
      'What is your age group',
      'I am aged',
      'Which age category',
    ],
    { nouns: ['Age group', 'Age range', 'Age band', 'Age bracket', 'Age category'] },
  ),
  monitoring(
    'english-gender',
    [
      'Trans status',
      'Trans history',
      'Gender reassignment',
      'Preferred pronouns',
      'Personal pronouns',
      'What pronouns do you',
      'Which pronouns do you',
      'What pronouns should',
      'Which pronouns should',
      'Intersex',
    ],
    { traits: ['Trans', 'Transgender', 'Non-binary'], nouns: ['Pronouns', 'Pronoun'] },
  ),
  monitoring(
    'english-ethnicity',
    [
      'Ethnicity',
      'From an ethnic minority',
      'Member of an ethnic minority',
      'Member of an ethnic group',
      'Belong to an ethnic',
      'Ethnic group do you',
      'Ethnic groups do you',
      'Ethnic group you belong',
      'Ethnic groups you belong',
    ],
    {
      traits: ['Ethnic minority', 'Person of colour'],
      nouns: [
        'Ethnic background',
        'Ethnic origin',
        'Ethnic heritage',
        'Racial group',
        'Racial origin',
        'Ancestry',
        'Cultural background',
        'Cultural identity',
      ],
    },
  ),
  {
    // Any mention of the communities, unless the label speaks only of work with them or of others
    // (`COMMUNITIES_OF_OTHERS` in `fill/yourself.ts`). Where the job's country is unknown too.
    ...monitoring(
      'english-communities',
      [
        'Traveller community',
        'Traveller communities',
        'Travelling community',
        'Travelling communities',
        'Roma community',
        'Roma communities',
        'Gypsy community',
        'Irish Traveller',
        'Irish Travellers',
      ],
      {
        traits: ['Traveller', 'Roma', 'Gypsy'],
        words: [
          ...each(['gypsy', 'gypsies'], ['traveller', 'travellers', 'roma']),
          ...each(['roma'], ['traveller', 'travellers']),
        ],
      },
    ),
    onlyOn: 'country-or-unknown',
  },
  monitoring(
    'english-belief',
    [
      'What church do you',
      'Which church do you',
      'Hold any religious',
      'Religious or philosophical belief',
      'Religious or philosophical beliefs',
    ],
    {
      nouns: [
        'Religious belief',
        'Religious beliefs',
        'Religious affiliation',
        'Religious background',
        'Philosophical belief',
        'Philosophical beliefs',
        'Denomination',
      ],
      plain: ['Belief', 'Beliefs', 'Faith', 'Church'],
    },
  ),
  monitoring(
    'english-orientation',
    [
      'Sexual orientation',
      'Member of the LGBT',
      'Member of the LGBTQ',
      'Member of the LGBTQIA',
      'Member of the LGBTI',
    ],
    {
      traits: [
        ...['LGBT', 'LGBTQ', 'LGBTQIA', 'LGBTI', 'LGB', 'gay', 'lesbian', 'bisexual'],
        ...['straight', 'heterosexual', 'queer'],
      ],
      nouns: ['Sexuality', 'Sexual identity'],
      plain: ['Orientation'],
    },
  ),
  monitoring(
    'english-partnership',
    [
      'Civil partnership status',
      'In a civil partnership',
      'Marriage and civil partnership',
      'Marriage or civil partnership',
      'Are you in a relationship',
      'Your marital or civil',
    ],
    {
      traits: ['Married'],
      nouns: ['Civil partnership', 'Civil status', 'Relationship status'],
      exact: ['Marriage'],
    },
  ),
  monitoring(
    'english-family',
    [
      'Do you have any caregiving responsibilities',
      'Do you care for a dependant',
      'Do you care for a dependent',
      'Do you care for any dependants',
      'Do you have dependants',
      'Do you have dependents',
      'Do you have any dependants',
      'Do you have any dependents',
      'Number of dependants',
      'Number of dependents',
      'Number of children',
      'Look after or give any help or support',
      'Are you on maternity leave',
      'Are you on parental leave',
    ],
    {
      traits: ['Carer', 'Unpaid carer', 'Primary carer', 'Parent', 'Single parent', 'Lone parent'],
      nouns: [
        'Caring responsibilities',
        'Caregiving responsibilities',
        "Carer's responsibilities",
        'Carer responsibilities',
        'Parental responsibilities',
        'Family responsibilities',
        'Childcare responsibilities',
        'Family status',
        'Parental status',
        'Carer status',
      ],
      exact: ['Maternity'],
    },
  ),
  monitoring(
    'english-disability',
    [
      'Guaranteed Interview Scheme',
      'Physical or mental impairment',
      'Physical impairment',
      'Sensory impairment',
      ...['do you have', 'i have', 'diagnosed with'].flatMap((ask) =>
        ['dyslexia', 'dyspraxia', 'dyscalculia', 'ADHD', 'ADD', 'autism', 'epilepsy'].map(
          (condition) => `${ask} ${condition}`,
        ),
      ),
    ],
    {
      traits: [
        'Disabled',
        'Registered disabled',
        'Neurodivergent',
        'Neurodiverse',
        'Deaf',
        'D/deaf',
        'blind',
        'hard of hearing',
        'autistic',
        'dyslexic',
      ],
      nouns: ['Disabilities', 'Impairment', 'Neurodiversity', 'Neurodivergence'],
    },
  ),
  monitoring(
    'english-health',
    [
      'Your general health',
      'Your state of health',
      'Are you in good health',
      'Are you currently receiving medical treatment',
      'Are you taking any medication',
      'Physical or mental health condition',
      'Physical or mental health conditions',
      'Long-standing illness',
      'How is your health',
      // Never the bare words: "your experience managing sickness absence" is about work.
      'Your sickness absence',
      'Your sickness absences',
    ],
    {
      nouns: [
        'Health condition',
        'Health conditions',
        'Long-term health condition',
        'Long-term health conditions',
        'Long-term condition',
        'Long-term conditions',
        'Medical condition',
        'Medical conditions',
        'Medical history',
        'Sickness record',
        'Illness',
        'Illnesses',
        'Injuries',
        'Pre-existing conditions',
        'Pre-existing injuries',
      ],
      exact: [
        'Health',
        'State of health',
        'Sickness absence',
        'Sickness absences',
        'Sickness',
        'Sick leave',
      ],
      words: [
        ['how many', 'sickness'],
        ['how many', 'sick leave'],
        ['how many', 'sick days'],
        ['days', 'sickness absence'],
        ['do you have', 'pre-existing'],
        ['do you suffer', 'condition'],
        ['do you suffer', 'illness'],
      ],
    },
  ),
  // Telling what one needs tells the disability. The words are ordinary on US forms ("Can you do the
  // job with or without reasonable accommodation?"), so they count nowhere else at all.
  monitoring('english-adjustments', ['Any reasonable adjustments'], {
    nouns: [
      'Reasonable adjustments',
      'Reasonable adjustment',
      'Workplace adjustments',
      'Interview adjustments',
      'Reasonable accommodation',
      'Reasonable accommodations',
      'Access requirements',
      'Access needs',
      'Accessibility requirements',
      'Accessibility needs',
      'Special requirements',
      'Special needs',
    ],
    plain: ['Adjustments', 'Accommodations'],
    words: each(
      [
        'you require',
        'you need',
        'you have',
        'you will require',
        'you may require',
        'you may need',
        'i need',
        'i require',
      ],
      [
        'adjustments',
        'adjustment',
        'reasonable accommodation',
        'reasonable accommodations',
        'access requirements',
        'access needs',
        'accessibility requirements',
        'accessibility needs',
        'special requirements',
        'accommodations',
      ],
    ),
  }),
  monitoring(
    'english-nationality',
    [
      'Nationalities',
      'Country of citizenship',
      'Country of nationality',
      'Citizenships',
      'I am a citizen of',
    ],
    { nouns: ['Citizenship', 'National identity', 'National origin', 'Country of origin'] },
  ),
  monitoring(
    'english-social-background',
    [
      'Main household earner',
      'Highest household earner',
      'Highest income earner',
      'Main income earner',
      'What type of school did you',
      'Which type of school did you',
      'What kind of school did you',
      'Type of school attended',
      'Type of school you attended',
      'Your parents occupation',
      "Your parents' occupation",
      "Your parent's occupation",
    ],
    {
      traits: ['Working class', 'Middle class'],
      nouns: [
        'Socio-economic background',
        'Socioeconomic background',
        'Socio-economic group',
        'Socio-economic status',
        'Social background',
        'Social class',
      ],
      exact: [
        'Free school meals',
        'Eligibility for free school meals',
        'Eligible for free school meals',
        'Social mobility',
        'Parental occupation',
        'Parental education',
        'Type of school',
      ],
      words: [
        ...each(
          ['your parents', 'your parent', "your parents'", "your parent's", 'parents or guardians'],
          ['degree', 'qualification', 'qualifications', 'occupation', 'occupations'],
        ),
        ...each(
          [
            'you eligible',
            'i was eligible',
            'i received',
            'you entitled',
            'you receive',
            'you claim',
            'you in receipt',
            'household',
          ],
          ['free school meals'],
        ),
        ['your parents', 'attend', 'university'],
        ['your parents', 'attended', 'university'],
        ['your parents', 'go to university'],
      ],
    },
  ),
  monitoring(
    'english-politics',
    [
      'Member of a trade union',
      'Member of any trade union',
      'Member of a union',
      'Member of a political party',
      'Member of any political party',
      'Membership of a trade union',
      'Membership of any trade union',
      'Do you belong to a trade union',
      'Do you belong to a union',
      'Do you belong to any trade union',
      'Do you belong to a political party',
    ],
    {
      traits: ['Union member', 'Trade union member'],
      nouns: [
        'Trade union',
        'Trade union membership',
        'Union membership',
        'Political opinion',
        'Political opinions',
        'Political beliefs',
        'Political views',
        'Political activities',
        'Political affiliation',
      ],
      exact: ['Trade unions', 'Union', 'Politics', 'Political party'],
    },
  ),
];

/** More words for questions the islands' forms ask too. */
const MORE_OF_THE_ISLANDS: Questions = [
  there(
    'maiden-name',
    [
      'Former surname',
      'Former surnames',
      'Previous surnames',
      'Previous last name',
      'Former last name',
      'Previous first name',
      'Previous name(s)',
      'Previous surname(s)',
      'Former surname(s)',
      'Previous or maiden name',
      'Last name at birth',
      'Family name at birth',
      'Previously known as',
      'Any other names',
      'Have you ever changed your name',
      'Have you changed your name',
      'Any other name',
    ],
    { exact: ['Other names', 'Other name', 'Other name(s)', 'Also known as', 'Alias', 'Aliases'] },
  ),
  there('honorific', ['Preferred title'], {
    exact: [
      'Your title',
      'What is your title',
      'Title/Salutation',
      'Name title',
      'Name prefix',
      'Prefix',
      'Mr/Mrs/Miss/Ms/Mx',
      'Mr/Mrs/Ms/Mx',
      'Mr/Mrs/Miss/Ms/Dr',
      'Mr/Mrs/Miss/Ms/Other',
      'Title Mr/Mrs/Miss/Ms',
      'Title Mr/Mrs/Ms',
      'Title Mr/Mrs/Miss/Ms/Mx',
      'Title Mr/Mrs/Miss/Ms/Other',
    ],
  }),
  there(
    'record-of-offences',
    [
      'Unspent',
      'Spent conviction',
      'Spent convictions',
      'Conditional caution',
      'Conditional cautions',
      'Police caution',
      'Do you have any cautions',
      'Been cautioned',
      'Received a caution',
      'Have you any cautions',
      'Criminal record',
      'Criminal history',
      'Criminal charges',
      'Criminal offences',
      'Rehabilitation of Offenders Act',
    ],
    {
      exact: ['Convictions', 'Cautions', 'Criminal convictions', 'Offences'],
      words: [
        ['cautions', 'convictions'],
        ['cautions', 'reprimands'],
        ['caution', 'conviction'],
      ],
    },
  ),
  there('person-to-contact', ["Next of kin's"]),
];

/**
 * What an application form in English may ask and Alex leaves to the person, for the packs of the
 * countries whose forms are in English (`fill/english.ts` holds the fields it fills there). A country's
 * own words go in its pack: `joinLabels(ENGLISH_FORM_QUESTIONS, […])`, with an id of their own.
 */
export const ENGLISH_FORM_QUESTIONS: Questions = joinLabels(
  EVERYWHERE,
  // Their English words only.
  ISLAND_FORM_QUESTIONS.map(({ labels, exact, ...one }) => ({
    ...one,
    labels: { en: labels.en ?? [] },
    ...(exact?.en ? { exact: { en: exact.en } } : {}),
  })),
  MORE_OF_THE_ISLANDS,
  MONITORING,
);

/** The ids of `MONITORING`: ordinary words on other countries' forms (`fill/yourself.ts`). */
export const ENGLISH_QUESTION_IDS: readonly string[] = MONITORING.map(({ id }) => id);
