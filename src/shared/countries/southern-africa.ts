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

/**
 * What forms in South Africa, Namibia and Botswana ask of a person beyond the shared English questions
 * (`ENGLISH_FORM_QUESTIONS`), in the words of the forms read (each pack lists them). They count only on
 * forms for a job in one of the three (`onlyOn`) and take no line out of a resume. Each asks about the
 * person: "Describe your experience chairing disciplinary hearings" is a question about work.
 */
export const SOUTHERN_AFRICAN_QUESTIONS: Questions = [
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
        ],
      ),
      'Did you resign from your job on or after',
      'Resigned pending',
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
      ...askedOfTraits(['HIV positive', 'HIV-positive', 'living with HIV']),
    ],
    { exact: ['HIV', 'HIV/AIDS'] },
  ),
  // The labour laws of all three countries name marriage; the kind of marriage tells more than it.
  only(
    'kind-of-marriage',
    ['Customary marriage', 'Community of property', 'Matrimonial regime', 'Marital regime'],
    { exact: ['Type of marriage', 'Married name', 'Lobola'] },
  ),
  only('refugee', [
    'Refugee status',
    'Asylum seeker status',
    ...askedOfTraits(['refugee', 'asylum seeker', 'recognised refugee']),
  ]),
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
    'Medical aid',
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
