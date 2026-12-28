import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

/** A question or a name that counts only on the forms of the countries whose packs hold it. */
export const only = (
  id: string,
  labels: readonly string[],
  more: {
    exact?: readonly string[];
    words?: readonly (readonly string[])[];
    except?: readonly string[];
  } = {},
): Questions[number] => ({
  id,
  onlyOn: 'country',
  formOnly: true,
  labels: { en: [...labels] },
  ...(more.exact ? { exact: { en: [...more.exact] } } : {}),
  ...(more.words ? { words: { en: more.words.map((set) => [...set]) } } : {}),
  ...(more.except ? { except: { en: [...more.except] } } : {}),
});

/** Every phrase of one list before every phrase of another. */
export const joined = (first: readonly string[], second: readonly string[]): string[] =>
  first.flatMap((one) => second.map((other) => `${one} ${other}`));

/** "South African citizen or permanent resident": which status gives leave to work, so it is asked. */
export const orAnotherStatus = (statuses: readonly string[]): string[] =>
  statuses.flatMap((status) =>
    [' or', '/', ' /', ' permanent', ' with'].map((next) => `${status}${next}`),
  );

/** What forms call the law or the plan for which they ask a person's group. */
const EQUITY_TOPICS = ['affirmative action', 'employment equity', 'citizen economic empowerment'];
/** The same words in a question about work: "your experience with affirmative action plans". */
const WORK_ON_EQUITY = joined(
  [
    ...['experience', 'expertise', 'knowledge', 'training', 'background'].flatMap((noun) =>
      ['with', 'in', 'of', 'on'].map((next) => `${noun} ${next}`),
    ),
    ...['work on', 'work in', 'work with', 'worked on', 'worked in', 'worked with', 'working on'],
    ...['working in', 'working with', 'responsible for', 'know about', 'understanding of'],
  ],
  EQUITY_TOPICS,
);
/** "Affirmative action: your group", "Please state your employment equity status": the person's own group. */
const EQUITY_GROUP: Questions = [
  only(
    'equity-group',
    [
      ...joined(EQUITY_TOPICS, ['purposes', 'purpose', 'information', 'details', 'declaration']),
      ...joined(EQUITY_TOPICS, ['data', 'monitoring', 'questionnaire', 'profile', 'designation']),
      ...joined(
        ['State', 'Indicate', 'Select', 'Specify', 'Choose', 'Tick', 'Confirm', 'Declare'],
        EQUITY_TOPICS,
      ),
    ],
    {
      words: EQUITY_TOPICS.flatMap((topic) => [
        ...['group', 'grouping', 'status', 'category', 'classification', 'classify'].map((word) => [
          topic,
          word,
        ]),
        ...['identify your', 'identify yourself', 'identify as', 'do you identify'].map((word) => [
          topic,
          word,
        ]),
        ...['self-identify', 'self identify', 'self-identification', 'self identification'].map(
          (word) => [topic, word],
        ),
        ...['your race', 'your gender', 'your sex', 'your disability', 'beneficiary'].map(
          (word) => [topic, word],
        ),
        ...['qualify', 'belong', 'fall', 'benefit', 'covered', 'classified'].map((word) => [
          topic,
          'you',
          word,
        ]),
        [topic, 'are you', 'candidate'],
        [topic, 'are you', 'applicant'],
        [topic, 'are you', 'appointee'],
      ]),
      except: WORK_ON_EQUITY,
    },
  ),
  // "Your affirmative action": the group again, unless what follows is work.
  only('equity-group-of-yours', joined(['Your', 'My'], EQUITY_TOPICS), {
    except: [
      ...WORK_ON_EQUITY,
      ...joined(EQUITY_TOPICS, [
        ...['experience', 'expertise', 'knowledge', 'training', 'work', 'role', 'duties'],
        ...['plan', 'plans', 'report', 'reports', 'reporting', 'policy', 'policies', 'strategy'],
        ...['committee', 'programme', 'programmes', 'program', 'programs', 'compliance', 'targets'],
        ...['officer', 'manager', 'projects', 'project', 'achievements'],
      ]),
    ],
  }),
];

/** Race as forms there have it, in the words of the forms and of the laws. */
const RACE_TRAITS = ['African', 'Black African', 'Black', 'Coloured', 'Indian', 'White', 'Asian'];

/**
 * What forms in South Africa, Namibia and Botswana ask of a person beyond the shared English questions
 * (`ENGLISH_FORM_QUESTIONS`), in the words of the forms read (each pack lists them). They count only on
 * forms for a job in one of the three (`onlyOn`) and take no line out of a resume. Each asks about the
 * person: "Describe your experience chairing disciplinary hearings" is a question about work.
 */
export const SOUTHERN_AFRICAN_QUESTIONS: Questions = [
  ...EQUITY_GROUP,
  // The labour laws of all three name race; the words are the forms' own.
  only(
    'race-group',
    [
      'Race group',
      'Racial group',
      'Population group',
      'Population groups',
      'Ethnic group',
      'Your race',
      'My race',
      ...askedOfTraits(RACE_TRAITS),
      ...askedOfTraits(RACE_TRAITS.map((trait) => `of ${trait} descent`)),
    ],
    { exact: RACE_TRAITS },
  ),
  // A box to tick by its own word, and the questions with those words.
  only(
    'sex-and-status',
    [
      ...askedOfTraits([
        'woman',
        'man',
        'female',
        'male',
        'differently abled',
        'differently-abled',
      ]),
      ...askedOfTraits(['smoker']),
    ],
    {
      exact: [
        ...['Male', 'Female', 'Woman', 'Man', 'Single', 'Married', 'Divorced', 'Widowed'],
        ...['Are you single', 'Are you divorced', 'Are you widowed', 'Church affiliation'],
        ...['General health', 'Allergies', 'Any allergies', 'Do you have any allergies'],
        ...['Any medical conditions', 'Any medical condition', 'Any illnesses', 'Any illness'],
        ...['Recent photo', 'Recent photograph', 'Attach a recent photo'],
        ...['Attach a recent photograph', 'Attach photograph', 'Attach photo'],
      ],
    },
  ),
  // Dismissals and disciplinary cases: the Z83, municipalities and Namibia's Form 156043 ask them. No law
  // read forbids the question; leaving it to the person is Alex's own call.
  only(
    'dismissals',
    [
      ...joined(
        ['Have you ever been', 'Have you been', 'Were you', 'Were you ever', 'I have been'],
        [
          'dismissed',
          'discharged',
          'suspended',
          'accused of misconduct',
          'accused of an alleged misconduct',
          'found guilty',
          'disciplined',
          'fired',
        ],
      ),
      'I was dismissed',
      'I was fired',
      'Your employment ever been terminated',
      'Your employment been terminated',
      'Left a job under disciplinary',
      'Left employment under disciplinary',
      'Did you resign from your job on or after',
      'Resigned pending',
      'Did you resign pending',
      'Resigned while',
      'Disciplinary proceedings against you',
      'Disciplinary action against you',
      'Disciplinary hearing against you',
      'Have you resigned from a recent job pending',
      'Have you ever resigned pending',
      'Disciplinary case against you',
      'Disciplinary cases against you',
      'Misconduct against you',
      'Pending disciplinary case',
      'Pending disciplinary cases',
      'Pending misconduct',
      'Reason for dismissal',
      'Type of misconduct',
    ],
    {
      exact: [
        'Dismissal',
        'Dismissals',
        'Dismissed',
        'Misconduct',
        'Dismissed for misconduct',
        'Disciplinary record',
        'Disciplinary history',
        'Award/sanction',
      ],
      words: [
        ['you', 'been', 'dismissed'],
        ['your', 'disciplinary record'],
        ['you', 'subject', 'disciplinary'],
      ],
    },
  ),
  only(
    'pending-cases',
    [
      ...joined(
        ['Pending', 'Any pending'],
        ['criminal case', 'criminal cases', 'criminal charge', 'criminal charges', 'court case'],
      ),
      'Criminal case against you',
      'Criminal cases against you',
      'Criminal or any other case',
      'Criminal case pending',
      'Criminal cases pending',
      ...askedOfTraits([
        'under investigation',
        'under criminal investigation',
        'being investigated',
        'under police investigation',
      ]),
      'Are you currently under investigation',
      'Are you currently being investigated',
      'Criminal charges pending',
      'Charges against you',
      'Charges pending',
      'Pending charges',
      'Have you ever been arrested',
      'Have you ever been charged',
      'Have you been charged',
      'I have been charged',
      'I have been arrested',
      'Admission of guilt',
      'Protection order against you',
      'National Register for Sex Offenders',
      'Sexual offences register',
      'Certificate of conduct',
      'Certificate of good conduct',
      'Police clearance certificate',
    ],
    { exact: ['Pending cases', 'Arrests', 'Criminal case', 'Criminal cases', 'Police clearance'] },
  ),
  only(
    'medical-discharge',
    [
      'Ground of ill-health',
      'Grounds of ill-health',
      'Boarded on medical grounds',
      'Boarded for medical reasons',
      'Medically boarded',
      'Declared medically unfit',
      'Medical boarding',
      'Retired on medical grounds',
      'Discharged on medical grounds',
      'Your body mass',
      'Have you undergone surgery',
      'Have you undergone any surgery',
      'Have you ever had an operation',
      'Have you had any operations',
      'Chronic illness',
      'Chronic illnesses',
      'Chronic condition',
      'Chronic medication',
      'Have you been vaccinated',
      'Are you vaccinated',
      'Are you fully vaccinated',
      'Vaccination status',
      'Physical defects',
      'Physical defect',
    ],
    {
      exact: [
        'Body mass',
        'Surgery',
        'Operations',
        'Vaccination',
        'Vaccinated',
        'Medical fitness',
        'Ill-health',
      ],
    },
  ),
  only(
    'hiv',
    [
      ...['HIV status', 'HIV/AIDS status', 'Your HIV', 'Been tested for HIV', 'Taken an HIV test'],
      ...['You have HIV', 'You have AIDS', 'I have HIV', 'Positive for HIV', 'AIDS status'],
      ...askedOfTraits(['HIV positive', 'HIV-positive', 'living with HIV']),
    ],
    { exact: ['HIV', 'HIV/AIDS', 'AIDS'] },
  ),
  // The labour laws of all three countries name marriage; the kind of marriage tells more than it.
  only(
    'kind-of-marriage',
    ['Customary marriage', 'Community of property', 'Matrimonial regime', 'Marital regime'],
    { exact: ['Type of marriage', 'Married name', 'Lobola'] },
  ),
  only(
    'dependent-children',
    ['Dependent children', 'Dependant children', 'Children dependent on you'],
    { exact: ['Ages of children', 'Ages of your children', 'Children', 'How many children'] },
  ),
  only('refugee', [
    'Refugee status',
    'Asylum seeker status',
    ...askedOfTraits(['refugee', 'asylum seeker', 'recognised refugee']),
  ]),
  // One of the grounds of Botswana's Employment Act, and ethnic origin in the other two.
  only(
    'tribe-and-clan',
    ['Your tribe', 'Your clan', 'Which tribe', 'What tribe', 'Tribal affiliation', 'Clan name'],
    { exact: ['Tribe', 'Tribes', 'Clan', 'Tribal group', 'Clan/Tribe', 'Tribe/Clan'] },
  ),
  // Credit checks are common for jobs with money. Whether to agree to one is asked as any question.
  only(
    'credit-record',
    [
      'Adverse credit',
      'Bad credit',
      'Clear credit record',
      'Clean credit record',
      'Your credit record',
      'Your credit history',
      'Your credit score',
      'Judgments against you',
      'Judgements against you',
      'Judgment against you',
      'Judgments against your name',
      'Judgements against your name',
      'Under debt counselling',
      'Default judgment',
      'Default judgments',
      'Credit judgment',
      'Credit judgments',
      'Clear ITC',
      'Administration order',
      'Under sequestration',
      'Been sequestrated',
      'Declared insolvent',
      'Been insolvent',
      'Declared bankrupt',
      ...askedOfTraits([
        'insolvent',
        'unrehabilitated insolvent',
        'undischarged insolvent',
        'bankrupt',
        'blacklisted',
        'under debt review',
        'under administration',
      ]),
    ],
    {
      exact: [
        'Credit record',
        'Credit history',
        'Credit score',
        'ITC',
        'Blacklisted',
        'Debt review',
        'Insolvency',
        'Insolvencies',
        'Insolvent',
        'Bankruptcy',
        'Bankrupt',
        'ITC clear',
      ],
    },
  ),
  // The Information Regulator's and municipalities' forms.
  only('political-office', [
    'Hold any political office',
    'Hold political office',
    'Hold a political office',
    'Held any political office',
    'Office bearer of a political party',
    'Office-bearer of a political party',
    'Office bearer in a political party',
    'Political office bearer',
    'Member of any political party',
  ]),
];

/** The first language at home: a language skill on other countries' forms, never drafted. */
export const HOME_LANGUAGE: Questions = [
  only(
    'southern-home-language',
    [
      'Your home language',
      'Your home languages',
      'Your mother tongue',
      'Your first language',
      'Language spoken at home',
      'Languages spoken at home',
      'Language do you speak at home',
      'Languages do you speak at home',
    ],
    {
      exact: [
        'Home language',
        'Home languages',
        'Home language(s)',
        'Home language/s',
        'Mother tongue',
        'First language',
        'Vernacular',
      ],
    },
  ),
];

/** Bank details, whose numbers Alex is built never to keep, by their full names. */
export const SOUTHERN_BANK_FIELDS: CountryPack['idFields'] = [
  only('southern-bank-account', [
    'Bank account number',
    'Bank account details',
    'Bank account no',
    'Bank details',
    'Banking details',
    'Account number',
    'Mobile money number',
    'Mobile wallet number',
  ]),
];

/** Papers a form asks to be uploaded or numbered, by names that are ordinary words elsewhere. */
export const SOUTHERN_BARE_NAMES = {
  labels: [
    'Copy of ID',
    'Copy of your ID',
    'Copies of ID',
    'ID copy',
    'Copy of identity document',
    'Copy of your identity document',
    'Copy of passport',
    'Copy of your passport',
    'Copy of driver’s licence',
    'Copy of your driver’s licence',
    'Copy of work permit',
  ],
  exact: [
    'ID',
    'Identity',
    'Identity document',
    'ID document',
    'Identity card',
    'ID card',
    'National ID',
    'ID/Passport',
    'ID or passport',
    'Passport',
    'Tax number',
    'TIN',
    'Bank',
    'Bank name',
    'Name of bank',
    'Branch',
    'Branch name',
    'Branch code',
    'Account name',
    'Account type',
    'Type of account',
    'Account holder',
    'Name of account holder',
    'Account No',
    'Bank account',
    'Permit number',
    'Driver’s licence',
    'Drivers licence',
    'Driver’s license',
    'Driving licence',
    'Banking institution',
    'Medical aid',
    'Medical aid name',
    'Name of medical aid',
    'Name of your medical aid',
    'Passport expiry date',
    'Permit expiry date',
    'Medical aid fund',
    'Medical scheme',
    'Pension fund',
    'Provident fund',
  ],
} as const;

/** Documents every one of the three countries' forms may ask the number of. */
export const SOUTHERN_DOCUMENT_FIELDS: CountryPack['idFields'] = [
  { id: 'passport', labels: { en: ['Passport number', 'Passport No'] } },
  {
    id: 'driving-licence',
    labels: {
      en: joined(
        ['Driving', 'Driver', 'Drivers', "Driver's", "Drivers'"],
        ['licence number', 'licence No', 'license number', 'license No'],
      ),
    },
  },
  // The identity number by its shorter names. "ID number" alone counts on every form already.
  only(
    'southern-identity',
    [
      'Your ID number',
      'Your ID no',
      'ID number of applicant',
      "Applicant's ID number",
      'Applicant ID number',
      'Enter ID number',
      'Smart ID number',
      'ID book number',
      'ID card number',
    ],
    {
      exact: [
        ...['ID No', 'ID Nr', 'I.D. No', 'I.D. Nr', 'I.D. number', 'Identity No', 'Identity Nr'],
        ...['National ID No', 'National ID number', 'Nat. ID', 'Nat. ID No', 'SA ID', 'RSA ID'],
        ...['SA Identity No', 'South African ID', 'Namibian ID', 'Namibian Identity No'],
        ...['Botswana ID', 'Tax No', 'Tax Nr', 'Tax Ref No', 'Tax reference', 'Income Tax No'],
        ...['SARS No', 'SARS number', 'SARS reference', 'UIF Ref', 'UIF reference', 'SSC No'],
        ...['GIPF number', 'GIPF No', 'PSEMAS number', 'PSEMAS No', 'PERSAL number', 'PERSAL No'],
        ...['PrDP number', 'PDP number', 'Permit No', 'BPOMAS number', 'BPOPF number'],
      ],
    },
  ),
  only('southern-permits', [
    'Work permit number',
    'Work permit no',
    'Visa number',
    'Work visa number',
    'Residence permit number',
    'Residence permit no',
    'Permanent residence permit',
    'Permanent residence certificate number',
    'Employment permit number',
    'Refugee permit number',
    'Refugee ID number',
    'Asylum seeker permit',
  ]),
  only('medical-aid-and-pension', [
    'Medical aid number',
    'Medical aid membership number',
    'Medical aid member number',
    'Medical scheme number',
    'Pension fund number',
    'Pension number',
    'Provident fund number',
  ]),
];
