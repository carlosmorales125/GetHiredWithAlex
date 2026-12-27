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
const there = (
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
const each = (first: readonly string[], second: readonly string[]) =>
  first.flatMap((one) => second.map((other) => [one, other]));
/**
 * How a form asks what the person is, never what they worked on or whom they helped: "Are you deaf?",
 * "Do you consider yourself to be disabled?", "Do you identify as LGBTQ+?".
 */
const asked = (traits: readonly string[]) =>
  traits.flatMap((trait) =>
    [
      'Are you',
      'Are you a',
      'Are you an',
      'Consider yourself',
      'Consider yourself to be',
      'Consider yourself a',
      'Identify as',
      'Identify as being',
      'Identify as a',
      'Identify yourself as',
      'Describe yourself as',
    ].map((question) => `${question} ${trait}`),
  );

/**
 * English words of the equality monitoring questions and of the questions around them, as forms in the
 * United Kingdom, Ireland, Australia and New Zealand ask them. They count only on forms for a job in
 * a country whose pack holds them. Elsewhere an answer to one is kept and used as before, but no model
 * drafts one (`ENGLISH_QUESTION_IDS` in `fill/yourself.ts`), so a phrase here must ask about the person
 * themselves: "Describe your work with disabled people" stays an ordinary question. A bare noun counts only
 * as the whole label.
 */
const MONITORING: Questions = [
  there(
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
      'Your age group',
      'Your age range',
    ],
    { exact: ['Age group', 'Age range', 'Age band', 'Age bracket', 'Age category'] },
  ),
  there(
    'english-gender',
    [
      'Trans status',
      'Trans history',
      'Gender reassignment',
      'Are you trans',
      'Are you transgender',
      'Do you identify as trans',
      'Do you identify as transgender',
      'Your pronouns',
      'Preferred pronouns',
      'Personal pronouns',
      'What pronouns do you',
      'Which pronouns do you',
      'Intersex',
    ],
    { exact: ['Pronouns', 'Pronoun', 'Trans', 'Transgender', 'Non-binary'] },
  ),
  there(
    'english-ethnicity',
    [
      'Ethnicity',
      'Your ethnic background',
      'What is your ethnic background',
      'Your ethnic origin',
      'Your racial group',
      'From an ethnic minority background',
      'Are you from an ethnic minority',
      'Membership of the Traveller community',
      'Are you a member of the Traveller community',
      'Do you belong to the Traveller community',
      'Are you part of the Traveller community',
      ...asked(['ethnic minority', 'Traveller', 'Irish Traveller', 'person of colour']),
    ],
    {
      exact: [
        'Ethnic background',
        'Ethnic origin',
        'Ethnic heritage',
        'Ethnic minority',
        'Racial group',
        'Racial origin',
        'Traveller community',
        'Member of the Traveller community',
        'Traveller',
        'Ancestry',
        'Cultural background',
        'Cultural identity',
      ],
    },
  ),
  there(
    'english-belief',
    [
      'Your religious beliefs',
      'Your religious belief',
      'Your philosophical beliefs',
      'What is your faith',
      'Your religious affiliation',
    ],
    {
      exact: [
        'Religious belief',
        'Religious beliefs',
        'Religious affiliation',
        'Religious background',
        'Philosophical belief',
        'Philosophical beliefs',
        'Belief',
        'Beliefs',
        'Faith',
        'Church',
        'Denomination',
      ],
    },
  ),
  there(
    'english-orientation',
    [
      'Sexual orientation',
      'Your sexuality',
      'What is your sexuality',
      ...asked(['LGBT', 'LGBTQ', 'LGBTQIA', 'LGBTI', 'LGB', 'gay', 'lesbian', 'bisexual']),
    ],
    { exact: ['Sexuality', 'Sexual identity', 'Orientation', 'LGBT', 'LGBTQ', 'LGBTQIA'] },
  ),
  there(
    'english-partnership',
    [
      'Civil partnership status',
      'In a civil partnership',
      'Marriage and civil partnership',
      'Marriage or civil partnership',
      'Are you married',
      'Your marital or civil',
    ],
    { exact: ['Civil partnership', 'Civil status', 'Relationship status', 'Married', 'Marriage'] },
  ),
  there(
    'english-family',
    [
      'Do you have caring responsibilities',
      'Do you have any caring responsibilities',
      'Do you have caregiving responsibilities',
      'Do you have any caregiving responsibilities',
      'Your caring responsibilities',
      'Are you a carer',
      'Are you a primary carer',
      'Are you the primary carer',
      'Are you a parent',
      'Do you have parental responsibilities',
      'Do you have dependants',
      'Do you have dependents',
      'Do you have any dependants',
      'Do you have any dependents',
      'Number of dependants',
      'Number of dependents',
      'Number of children',
      'Look after or give any help or support',
    ],
    {
      exact: [
        'Caring responsibilities',
        'Caregiving responsibilities',
        "Carer's responsibilities",
        'Carer responsibilities',
        'Parental responsibilities',
        'Family responsibilities',
        'Childcare responsibilities',
        'Family status',
        'Parental status',
        'Carer',
        'Carer status',
        'Maternity',
      ],
    },
  ),
  there(
    'english-disability',
    [
      'Do you have any disabilities',
      'Do you have disabilities',
      'Your disabilities',
      'Guaranteed Interview Scheme',
      ...asked([
        'disabled',
        'neurodivergent',
        'neurodiverse',
        'deaf',
        'D/deaf',
        'blind',
        'autistic',
        'dyslexic',
      ]),
    ],
    {
      exact: [
        'Disabled',
        'Disabilities',
        'Neurodivergent',
        'Neurodiverse',
        'Neurodiversity',
        'Neurodivergence',
        'Impairment',
        'Deaf',
      ],
    },
  ),
  there(
    'english-health',
    [
      'Do you have a health condition',
      'Do you have any health conditions',
      'Do you have a long-term health condition',
      'Do you have a long-term condition',
      'Do you have any long-term health conditions',
      'Do you have a medical condition',
      'Do you have any illness',
      'Do you have any injuries',
      'Your medical history',
      'Your health conditions',
      'Your state of health',
      'Your general health',
      'Are you in good health',
      'Are you currently receiving medical treatment',
      'Are you taking any medication',
    ],
    {
      exact: [
        'Health',
        'Health condition',
        'Health conditions',
        'Long-term health condition',
        'Long-term health conditions',
        'Long-term condition',
        'Medical condition',
        'Medical conditions',
        'Medical history',
        'State of health',
        'Sickness absence',
        'Sickness absences',
        'Sickness record',
        'Sickness',
        'Sick leave',
        'Pre-existing conditions',
        'Pre-existing injuries',
      ],
      words: [
        ['how many', 'sickness'],
        ['how many', 'sick leave'],
        ['how many', 'sick days'],
        ['days', 'sickness absence'],
        ['your', 'sickness absence'],
        ['do you have', 'pre-existing'],
        ['do you suffer', 'condition'],
      ],
    },
  ),
  // Telling what one needs tells the disability. The words are ordinary on US forms ("Can you do the
  // job with or without reasonable accommodation?"), so they count nowhere else at all.
  there('english-adjustments', ['Any reasonable adjustments'], {
    exact: [
      'Reasonable adjustments',
      'Reasonable adjustment',
      'Adjustments',
      'Workplace adjustments',
      'Interview adjustments',
      'Reasonable accommodation',
      'Reasonable accommodations',
      'Accommodations',
      'Access requirements',
      'Access needs',
      'Accessibility requirements',
      'Accessibility needs',
      'Special requirements',
      'Special needs',
    ],
    words: each(
      [
        'you require',
        'you need',
        'you have',
        'you will require',
        'you may require',
        'you may need',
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
      ],
    ),
  }),
  there(
    'english-nationality',
    [
      'Nationalities',
      'Country of citizenship',
      'Country of nationality',
      'Your citizenship',
      'What is your citizenship',
      'Citizenships',
      'Your national identity',
    ],
    { exact: ['Citizenship', 'National identity', 'National origin', 'Country of origin'] },
  ),
  there(
    'english-social-background',
    [
      'Your socio-economic background',
      'Your socioeconomic background',
      'Your social background',
      'Your social class',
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
      exact: [
        'Free school meals',
        'Eligibility for free school meals',
        'Eligible for free school meals',
        'Socio-economic background',
        'Socioeconomic background',
        'Socio-economic group',
        'Socio-economic status',
        'Social background',
        'Social class',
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
  there(
    'english-politics',
    [
      'Are you a member of a trade union',
      'Are you a member of any trade union',
      'Are you a member of a union',
      'Do you belong to a trade union',
      'Your trade union',
      'Your political beliefs',
      'Your political views',
      'Your political opinions',
      'Your political activities',
    ],
    {
      exact: [
        'Trade union',
        'Trade unions',
        'Union',
        'Union member',
        'Political opinion',
        'Political opinions',
        'Political beliefs',
        'Political views',
        'Political activities',
        'Politics',
      ],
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
      'Any other name',
    ],
    { exact: ['Other names', 'Other name', 'Other name(s)', 'Also known as', 'Alias', 'Aliases'] },
  ),
  there('honorific', ['Preferred title'], {
    exact: [
      'Your title',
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
