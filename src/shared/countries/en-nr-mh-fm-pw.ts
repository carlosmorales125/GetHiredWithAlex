import { numbersOf } from './east-africa';
import { askedInFull, PARENTS_AND_CASES, WAYS_TO_BE_A_CITIZEN, yourCards } from './en-lr-sl-gm-mt';
import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
  TRIBE_AND_TONGUE,
} from './en-ng-gh-ph';
import { ENGLISH_FORM_QUESTIONS, monitoring, there } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];
type IdFields = CountryPack['idFields'];

/**
 * What the forms of Nauru, the Marshall Islands, the Federated States of Micronesia and Palau ask beyond
 * the shared questions (`ENGLISH_FORM_QUESTIONS`), and their ID numbers. The wordings come from the forms
 * named in each pack; plurals, synonyms and the questions put as whole sentences were added by hand. Everything
 * here counts only on forms for a job in one of the four (`onlyOn`) and takes no line out of a resume. US forms use
 * many of the same words, so nothing here may count on them.
 */

/** Parts of the four a family is from. */
const PLACES_OF_A_FAMILY = [
  ...['Atoll', 'Island', 'Islet', 'Municipality', 'Village', 'Hamlet', 'District', 'State'],
  ...['Community', 'Town'],
];
/** Illnesses the forms read ask about, those a clinic of the islands knows best, and other common ones. */
const CONDITIONS = [
  ...['nervous breakdown', 'tuberculosis', 'TB', 'chronic disease', 'chronic diseases', 'leprosy'],
  ...['chronic illness', 'chronic illnesses', 'communicable disease', 'communicable diseases'],
  ...['contagious disease', 'contagious diseases', "Hansen's disease", 'diabetes', 'hepatitis'],
  ...['high blood pressure', 'hypertension', 'physical handicap', 'physical handicaps'],
  ...['mental illness', 'mental health', 'depression', 'anxiety', 'cancer', 'asthma', 'epilepsy'],
  ...['heart disease', 'kidney disease', 'HIV', 'AIDS', 'malaria', 'dengue'],
];
/** Right before an illness, these ask whether the person has or had it, or gets care for it. */
const SUFFERED = [
  ...['Have you ever had', 'Have you had', 'Do you have', 'Did you have', 'Did you ever have'],
  ...['Do you need', 'Do you require', 'Do you currently have', 'Do you receive', 'Do you get'],
  ...['Did you receive', 'Have you received', 'Have you ever received', 'Have you ever needed'],
].flatMap((ask) => ['', ' a', ' any', ' ongoing', ' active'].map((article) => ask + article));
/** Anywhere in a question that names an illness, these ask it of the person. */
const OF_ONES_HEALTH = [
  ...['Do you suffer from', 'you ever suffered from', 'Have you suffered from', 'Do you live with'],
  ...['Are you suffering from', 'Are you living with', 'Are you receiving', 'Are you undergoing'],
  ...['Are you getting', 'Are you being treated', 'Have you undergone', 'you ever undergone'],
  ...['Are you under treatment', 'Are you on treatment', 'Are you in treatment'],
  ...['you ever had treatment', 'Have you had treatment', 'you receive treatment'],
  ...['you received treatment', 'you ever received treatment', 'Do you need treatment'],
  ...['Do you take medication', 'Are you taking medication', 'Are you on medication'],
  ...['Do you have a history of', 'Do you have a personal history of', 'Do you carry'],
  ...[
    'Are you attending',
    'Do you attend',
    'Are you enrolled in',
    'Are you in a',
    'Are you a patient',
  ],
  ...['How are you managing', 'Are you managing your', 'How do you manage your', 'your own'],
  ...['diagnosed with', 'treated for', 'tested for', 'tested positive for', 'screened for'].flatMap(
    (what) =>
      ['you been', 'you ever been', 'were you', 'were you ever'].map((ask) => `${ask} ${what}`),
  ),
];
/**
 * Right after an illness, these ask about work: "a diabetes care certificate", "cancer research". Nothing that may
 * be the person's own care ("a diabetes clinic", "a TB treatment program", "cancer counseling") is let off.
 */
const WORK_WORDS = [
  ...['certificate', 'certificates', 'certification', 'experience', 'training', 'credentials'],
  ...['qualification', 'qualifications', 'skills', 'license', 'research', 'patients'],
];
const CARE_AS_WORK = [
  ...WORK_WORDS,
  ...[
    ...['treatment', 'management', 'care', 'testing', 'screening', 'support', 'services'],
    ...['first aid', 'medication', 'nursing', 'nurse', 'education', 'educator', 'counseling'],
    ...['counselling', 'counselor', 'counsellor', 'control', 'prevention', 'ward', 'clinic'],
  ].flatMap((care) => WORK_WORDS.map((work) => `${care} ${work}`)),
];

/** People someone worked with: "Have you ever worked with deported migrants?", but not "among the people deported". */
const OTHERS_REMOVED = ['with', 'for', 'represented', 'helped', 'supported', 'assisted'].flatMap(
  (verb) =>
    ['people', 'persons', 'migrants', 'immigrants', 'workers', 'clients', 'families'].flatMap(
      (one) => [
        `${verb} deported ${one}`,
        ...['deported', 'removed from', 'expelled from', 'denied entry', 'refused entry'].flatMap(
          (what) => [
            `${verb} ${one} ${what}`,
            ...['were', 'are', 'have been', 'had been', 'was'].map(
              (been) => `${verb} ${one} who ${been} ${what}`,
            ),
          ],
        ),
        ...['removal', 'deportation'].map((what) => `${verb} ${one} in ${what} proceedings`),
      ],
    ),
);
/** What else someone may be removed from. Any other name is taken for a country, known to Alex or not. */
const REMOVED_AT_WORK = ['the', 'a', 'any', 'your'].flatMap((article) =>
  ['payroll', 'register', 'project', 'team', 'schedule', 'roster'].flatMap((what) =>
    ['removed', 'expelled'].map((how) => `${how} from ${article} ${what}`),
  ),
);
/**
 * An illness, and a removal from a country, put as questions to the person. Nothing here is ordinary on another
 * country's form, so these count on every form and where the job's country is unknown: the person answers, no
 * model reads or drafts one, and no answer is kept. They are questions, so they take no line out of a resume.
 */
const ON_EVERY_FORM: Questions = [
  {
    id: 'own-illness',
    formOnly: true,
    labels: {
      en: [
        ...SUFFERED.flatMap((ask) => CONDITIONS.map((one) => `${ask} ${one}`)),
        ...['Are you a', 'Were you a', 'I am a'].flatMap((ask) =>
          CONDITIONS.flatMap((one) => [`${ask} ${one} patient`, `${ask} ${one} survivor`]),
        ),
        ...['Are you', 'Are you a', 'Are you an', 'I am', 'I am a'].flatMap((ask) =>
          ['diabetic', 'HIV positive', 'asthmatic', 'epileptic'].map((one) => `${ask} ${one}`),
        ),
      ],
    },
    words: { en: OF_ONES_HEALTH.flatMap((ask) => CONDITIONS.map((one) => [ask, one])) },
    except: {
      en: [
        ...CONDITIONS.flatMap((one) => CARE_AS_WORK.map((work) => `${one} ${work}`)),
        ...['diabetic nurse', 'diabetic educator', 'diabetic care certificate'],
      ],
    },
  },
  {
    id: 'removed-from-a-country',
    formOnly: true,
    // A bare "Have you ever been deported?" stays with the convictions (`court-outcomes`), whose saved
    // answers other countries' forms use.
    labels: {
      en: [
        ...['deported you', 'deport you', 'expelled you', 'expel you', 'removed you from'],
        ...['remove you from', 'you ever ordered deported'],
      ],
    },
    words: {
      en: [
        ...[
          // Whatever the country is called.
          ...['been removed from', 'been expelled from', 'or removed from', 'or expelled from'],
          ...['forcibly removed from', 'got removed from', 'being removed from', 'removed or'],
          ...[
            'were you removed',
            'you ever removed from',
            'you expelled from',
            'you ever expelled',
          ],
          // "Removed from the payroll or from Palau", once the payroll is left out.
          'been or from',
          ...[
            'or deported',
            'or been deported',
            'deported or',
            'people deported',
            'who were deported',
          ],
          ...['those deported', 'ordered removed', 'ordered deported', 'ordered to leave the'],
          ...['deportation', 'removal'].flatMap((what) =>
            [
              ...['subject to', 'subject of', 'under', 'given', 'issued', 'served with'],
              'received',
            ].flatMap((how) => [`${how} a ${what} order`, `${how} an order of ${what}`]),
          ),
          ...['in removal proceedings', 'in deportation proceedings', 'subject to deportation'],
          ...['in removal or deportation proceedings', 'denied entry', 'refused entry'],
          ...['denied admission to the United States', 'denied admission to any country'],
          ...['turned away at the border', 'banned from entering'],
        ].map((what) => ['you', what]),
        ['has any country', 'deported'],
        ['has any country', 'denied you'],
        ['has any country', 'refused you'],
      ],
    },
    except: {
      en: [
        ...REMOVED_AT_WORK,
        ...OTHERS_REMOVED,
        ...['trained in removal proceedings', 'experience in removal proceedings'],
        ...['appeared in removal proceedings', 'worked in removal proceedings'],
      ],
    },
  },
];

/**
 * Words that are the person's own anywhere in a label of one of the four's forms, however it is put ("Any
 * tuberculosis in the past five years?", "Clan of your mother"). They change nothing on another country's form.
 */
const PERSONAL_WORDS = [
  ...CONDITIONS.filter((one) => one !== 'AIDS'),
  ...['clan', 'iroij', 'iroijlaplap', 'alap', 'dri jerbal', 'land rights', 'traditional title'],
  ...['church', 'pastor', 'place of worship', 'betel nut', 'betelnut', 'medical clearance'],
  ...['drug test', 'radiation exposure', 'nuclear claims', 'nuclear survivor', 'deported'],
  ...['deportation', 'removal proceedings', 'forfeited bail', 'felony', 'felonies'],
  ...['moral turpitude', 'police record', 'police clearance', 'registered voter'],
  'registered to vote',
];
/** What lets one off: work with it, never a word that could be about the person ("managing diabetes"). */
const WORK_WITH_IT = {
  before: [
    ...['experience in', 'experience treating', 'experience working with', 'experience handling'],
    ...['work in', 'worked in', 'working in', 'worked with', 'work with', 'working with'],
    ...['trained in', 'training in', 'taught', 'taught students about', 'teach', 'research on'],
    ...['managed a', 'run a', 'patients who have been treated for', 'students about'],
    ...['worked with patients with', 'work with patients with', 'experience with patients with'],
    ...['worked with people with', 'work with people with', 'experience with people with'],
  ],
  after: [
    ...CARE_AS_WORK,
    ...['cases', 'case', 'program', 'programs', 'campaign', 'awareness', 'cessation'],
    ...['organizations', 'screening program', 'testing program', 'policy', 'law'],
  ],
};

const CHURCHES = [
  ...['Catholic', 'Roman Catholic', 'Protestant', 'Congregational', 'Congregationalist'],
  ...['Seventh-day Adventist', 'Seventh Day Adventist', 'Adventist', 'Mormon', 'Baptist'],
  ...["Jehovah's Witness", 'Latter-day Saint', 'Christian', 'born again Christian', "Baha'i"],
  ...['baptized', 'baptised'],
];

const NORTH_PACIFIC_QUESTIONS: Questions = [
  monitoring(
    'north-pacific-origin',
    [
      ...PLACES_OF_A_FAMILY.flatMap((place) => [
        `${place} are you from`,
        `${place} are you originally from`,
        `${place} do you come from`,
        `${place} were you born`,
        `${place} is your family from`,
        `${place} does your family come from`,
        `${place} do your parents come from`,
      ]),
      ...['atolls', 'islands', 'municipalities', 'villages', 'states'].flatMap((places) => [
        `${places} are you from`,
        `${places} is your family from`,
      ]),
      'Where are you from',
      'Where do you come from',
      'Where is your family from',
      'Your home town',
      'Your hometown',
      'Are you a member of a clan',
      'Which clan do you',
      'What clan do you',
      'Do you belong to a clan',
      'Do you hold a traditional title',
      'Do you have a traditional title',
      'Do you hold a chiefly title',
      'Do you have land rights',
      'Do you hold land rights',
      'Do you own land in',
      'Do you own any land',
      'Name of your iroij',
      'Name of your alap',
      "Your mother's clan",
      "Your father's clan",
      "Your mother's tribe",
      "Your father's tribe",
    ],
    {
      traits: ['iroij', 'iroijlaplap', 'alap', 'landowner', 'traditional leader'],
      nouns: [
        ...PLACES_OF_A_FAMILY.flatMap((place) => [
          ...[`${place} of origin`, `${place} of birth`, `Home ${place}`, `Native ${place}`],
          `Ancestral ${place}`,
        ]),
        ...['Iroij', 'Iroijlaplap', 'Alap', 'Senior dri jerbal', 'Traditional title'],
        ...['Chiefly title', 'Clan affiliation', 'Clan name', 'Clan membership', 'Land rights'],
      ],
      exact: [
        ...[
          'Home town',
          'Hometown',
          'Home-town',
          'Origin',
          'Place of origin',
          'Traditional leader',
        ],
        // Not "Are you a chief engineer?".
        ...['Weto', 'Wato', 'Clan/tribe', 'Social status', 'Are you a chief', 'Chief'],
      ],
    },
  ),
  // The islands' own churches and the pastor who vouches for the person. "Which church …?" is in the
  // shared list.
  {
    ...monitoring(
      'north-pacific-church',
      [
        'Your pastor',
        "Your pastor's",
        'Name of your pastor',
        'Reference from your pastor',
        'Letter from your pastor',
        'Do you attend church',
        'Do you go to church',
        'Are you a member of a church',
        'Are you a member of any church',
        'Are you a member of the church',
        ...['do you', 'are you', 'did you'].flatMap((ask) => [
          `Which church ${ask}`,
          `What church ${ask}`,
        ]),
        'Have you been baptized',
        'Have you been baptised',
        'Do you observe the Sabbath',
        'Do you keep the Sabbath',
      ],
      {
        traits: [...CHURCHES, 'Modekngei', 'church member'],
        nouns: ['Church affiliation', 'Church membership'],
        exact: [
          ...['Place of worship', 'Name of church', 'Pastor', "Pastor's reference", 'Which church'],
          ...['What church', "Pastor's name", 'Name of pastor'],
          ...["Pastor's recommendation", 'Pastoral reference', 'Pastor reference', 'Baptism'],
        ],
      },
    ),
    // "Are you a Christian school teacher?" is a job. "Are you a Baptist minister?" may ask for the faith.
    except: {
      en: CHURCHES.flatMap((one) =>
        [
          ...['school teacher', 'school principal', 'charity worker', 'counselor', 'counsellor'],
          'education',
        ].map((what) => `${one} ${what}`),
      ),
    },
  },
  // The supreme court of the FSM asks for a nervous breakdown and tuberculosis; the public service of the
  // Marshall Islands for a medical clearance. The tests in the Marshall Islands left illness and claims.
  {
    ...monitoring(
      'north-pacific-health',
      [
        'Your drug test',
        'Do you chew betel nut',
        'Do you chew betelnut',
        'Do you chew tobacco',
        'Do you use tobacco',
        'Do you use drugs',
        'Do you use any drugs',
        'Do you use illegal drugs',
        'Do you use any illegal drugs',
        'Do you drink sakau',
        'Were you exposed to radiation',
        'Have you been exposed to radiation',
        'Have you ever been exposed to radiation',
        ...[
          'Were you',
          'Are you',
          'Have you been',
          'Was your family',
          'Has your family been',
        ].flatMap((ask) => [
          `${ask} affected by the nuclear tests`,
          `${ask} affected by nuclear testing`,
        ]),
        'Your award from the Nuclear Claims Tribunal',
        'Did you receive an award from the Nuclear Claims Tribunal',
      ],
      {
        traits: ['handicapped', 'physically handicapped', 'nuclear victim', 'nuclear survivor'],
        nouns: [
          ...['Physical handicap', 'Physical handicaps', 'Handicap', 'Chronic disease'],
          ...['Medical clearance', 'Medical clearance certificate', 'Drug testing clearance'],
          ...['Drug test clearance', 'Nuclear claims award'],
        ],
        exact: [
          ...['Copy of medical clearance', 'Certificate of medical clearance', 'Tuberculosis'],
          ...['TB test', 'TB test result', 'TB clearance', 'Nervous breakdown', 'Chronic diseases'],
          ...['Communicable disease', 'Smoker/betel nut', 'Betel nut use', 'Tobacco use'],
          ...['Height (ft)', 'Weight (lbs)', 'Height/Weight'],
        ],
      },
    ),
  },
  // Joined with the shared family questions by the id.
  there(
    'family-details',
    [
      "Your children's ages",
      "Your children's names",
      'Ages of your children',
      'Family members who will accompany',
      'Dependents who will accompany',
      'Who will accompany you',
      'Who do you live with',
      'Whom do you live with',
      'Your number of dependents',
      'Is your spouse employed',
      'Were you adopted',
      'Are you adopted',
    ],
    {
      exact: [
        ...['Children', "Children's ages", "Children's names", "Children's dates of birth"],
        ...['Household members', 'Accompanying family', 'Accompanying family members'],
        ...['Family members accompanying', 'Family members accompanying you', 'Dependents'],
        ...['Accompanying dependents', 'Dependents accompanying', 'Number of dependents'],
      ],
    },
  ),
  there('maiden-name', ['Names you have been known by', 'Names you are known by'], {
    exact: ['Maiden', 'Other names known by', 'Other names used', 'Other names you have used'],
  }),
  there(
    'court-outcomes',
    [
      ...['Have you', 'Have you ever', 'Did you', 'Did you ever', 'convicted or', 'of or'].flatMap(
        (ask) =>
          [
            ...['forfeited bail', 'forfeited any bail', 'forfeited collateral', 'forfeit bail'],
            ...['pled guilty', 'pleaded guilty', 'plead guilty', 'pled no contest'],
            ...['pleaded no contest', 'pleaded nolo contendere'],
          ].map((outcome) => `${ask} ${outcome}`),
      ),
      ...['Have you been', 'Have you ever been', 'Were you', 'Were you ever'].flatMap((ask) => [
        `${ask} deported`,
        `${ask} refused a visa`,
        `${ask} denied a visa`,
      ]),
      'Are you on probation',
      'Are you on parole',
      'Are you a registered sex offender',
      'Do you have a police record',
      'Do you have any police record',
      'Your police record',
      'Copy of police clearance',
    ],
    {
      exact: [
        ...['Forfeited bail', 'Pled guilty', 'Crime involving moral turpitude'],
        ...['Police record', 'Police report', 'Deportation', 'Deported', 'Felony', 'Felonies'],
        ...['Police clearance certificate', 'Criminal clearance', 'Court clearance'],
      ],
    },
  ),
  {
    ...there('north-pacific-words', PERSONAL_WORDS),
    except: {
      en: [
        ...PERSONAL_WORDS.flatMap((one) => [
          ...WORK_WITH_IT.before.map((work) => `${work} ${one}`),
          ...WORK_WITH_IT.after.map((work) => `${one} ${work}`),
        ]),
        ...OTHERS_REMOVED,
        // A condition of the job, not a result.
        ...['willing to take a drug test', 'agree to take a drug test'],
      ],
    },
  },
  there('north-pacific-voter', ['Are you a registered voter', 'Where are you registered to vote'], {
    exact: ['Registered voter', 'Voting district', 'Voter registration'],
  }),
];

/** People told by a citizenship. Which of them may work without a permit is asked apart. */
const NATIONALS = [
  ...['COFA citizen', 'citizen of a COFA', 'citizen of a Compact', 'COFA national', 'FAS citizen'],
  ...['citizen of a Freely Associated State', 'citizen of the Freely Associated States'],
  ...['US citizen', 'U.S. citizen', 'United States citizen', 'American citizen', 'US national'],
  ...['U.S. national', 'citizen of the United States', 'citizen of the US', 'citizen of the U.S.'],
  ...['non-citizen', 'noncitizen', 'foreign national', 'non-national', 'foreigner', 'alien'],
  ...['permanent resident', 'habitual resident', 'refugee', 'asylum seeker', 'COFA migrant'],
  ...['Pacific Islander', 'naturalized citizen', 'naturalised citizen', 'citizen'],
];
const NATIONALS_ALONE = [
  ...[
    'Citizen',
    'Non-citizen',
    'Noncitizen',
    'Citizen/Non-citizen',
    'Alien',
    'Foreigner',
    'National',
  ],
  ...[
    'Non-national',
    'Foreign national',
    'COFA citizen',
    'FAS citizen',
    'US citizen',
    'U.S. citizen',
  ],
  ...['Permanent resident', 'Habitual resident', 'Refugee', 'Local/Expatriate', 'Expatriate'],
  ...['COFA status', 'Pacific Islander', 'If no, nationality', 'Local', 'Naturalized citizen'],
];

/**
 * How a form names a citizenship: by the people ("Palauan"), or by letters or a country's name that count only with
 * the word beside them ("RMI citizen").
 */
const statusesOf = (
  people: readonly string[],
  codes: readonly string[],
  countries: readonly string[],
): string[] => [
  ...people.flatMap((one) => [one, `${one} by birth`, `non-${one}`]),
  ...[...people, ...codes].flatMap((one) => [`${one} citizen`, `${one} national`]),
  ...countries.flatMap((country) =>
    ['citizen of', 'national of', 'born in', 'resident citizen of'].map((of) => `${of} ${country}`),
  ),
];

/**
 * All the questions one of the four's forms may ask: the shared ones, those above, and its citizenship by the
 * people's names and the country's ("Are you a RMI Citizen?", "Citizen of Marshall Islands?").
 */
export const northPacificQuestions = (
  id: string,
  people: readonly string[],
  codes: readonly string[],
  ...countries: readonly string[]
): Questions =>
  joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    TRIBE_AND_TONGUE,
    PARENTS_AND_CASES,
    NORTH_PACIFIC_QUESTIONS,
    ON_EVERY_FORM,
    citizenship(id, statusesOf(people, codes, countries), [
      ...[...people, ...codes].map((one) => `${one} citizenship`),
      'Proof of citizenship',
      ...WAYS_TO_BE_A_CITIZEN,
    ]),
    // "Are you Marshallese speaking?" asks for a language.
    [
      {
        ...there(id, []),
        except: {
          en: people.flatMap((one) =>
            ['speaking', 'speaker', 'language', 'translator', 'interpreter'].map(
              (what) => `${one} ${what}`,
            ),
          ),
        },
      },
    ],
    citizenship('north-pacific-nationals', NATIONALS, [
      'How did you acquire your citizenship',
      'How did you acquire citizenship',
      'How did you obtain your citizenship',
      'Do you hold dual citizenship',
      'Do you hold US citizenship',
      'Do you have US citizenship',
    ]),
    [
      {
        ...there('north-pacific-nationals', [], {
          exact: [
            ...NATIONALS_ALONE,
            ...people.flatMap((one) => [
              one,
              `Non-${one}`,
              `${one}/Non-${one}`,
              `${one} or non-${one}`,
            ]),
            ...[...people, ...codes].flatMap((one) => [
              ...[`${one} citizen`, `${one} national`, `Non-${one} citizen`],
            ]),
            ...countries.flatMap((one) => [`Citizen of ${one}`, `National of ${one}`]),
          ],
        }),
      },
    ],
  );

/** Cards by their names. A bare "Identity card" is kept on other countries' forms (`bareNames`). */
const CARDS = [
  ...['Identity card', 'ID card', 'National ID', 'National ID card', 'Government ID', 'Photo ID'],
  ...['Government photo ID', 'Voter ID card', 'Social Security card'],
];
const PAPERS = [
  ...['Work permit', 'Entry permit', 'Residence permit', 'Birth certificate', 'Visa', 'I-94'],
  ...['Labor permit', 'Alien registration', 'Green card', 'Permanent resident card'],
];

/**
 * The ID numbers of one of the four: what each fund's number is called there (`funds`), names of the number
 * itself (`numbers`), and bare names that mean something else on other countries' forms (`bare`).
 */
export const northPacificIds = (
  names: string,
  people: string,
  {
    funds,
    numbers,
    bare,
  }: { funds: readonly string[]; numbers: readonly string[]; bare: readonly string[] },
): IdFields => [
  ...PASSPORT_AND_LICENCE,
  ...documentNumbers(
    [
      ...yourCards(...CARDS),
      ...numbersOf(...CARDS, ...funds, ...PAPERS, 'Social Security', 'Soc Sec', 'SS'),
      ...numbersOf('Taxpayer', 'Tax account', 'Voter registration', 'Bank routing', 'Routing'),
      'Copy of ID',
      'Copy of your ID',
      'Copy of Social Security card',
      'Copy of your Social Security card',
      'Copy of passport',
      'Copy of your passport',
    ],
    [
      ...funds.map((fund) => `${fund} card`),
      ...askedInFull(people, ...CARDS, ...funds, 'ID', 'TIN', 'Voter ID', 'SSN'),
      ...['ID or passport', 'ID/passport', 'Passport/ID', 'SSN', 'IBAN', 'SWIFT code', 'I-94'],
      ...[
        'National ID/passport',
        'ID (type and number)',
        'Credit union account',
        'Checking account',
      ],
      ...['Savings account', 'Direct deposit account'],
    ],
  ),
  {
    // These name a number wherever they stand, so an answer to one is never kept.
    id: `${names}-number-names`,
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: { en: ['Social Security card', ...numbers] },
  },
  ...bareNames(
    `${names}-names`,
    [],
    [
      ...['Identity card', 'ID card', 'National ID', 'National ID card', 'Social Security', 'ID'],
      ...[
        'Voter ID',
        'Government ID',
        'Photo ID',
        'Government photo ID',
        'Government issued ID card',
      ],
      ...bare,
    ],
  ),
];
