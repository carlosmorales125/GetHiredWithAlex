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
const ILLNESSES = [
  ...['nervous breakdown', 'tuberculosis', 'TB', 'leprosy', "Hansen's disease", 'diabetes'],
  ...['hepatitis', 'high blood pressure', 'hypertension', 'mental illness', 'depression'],
  ...['anxiety', 'cancer', 'asthma', 'epilepsy', 'heart disease', 'kidney disease', 'HIV', 'AIDS'],
  ...['malaria', 'dengue', 'a chronic disease', 'a chronic illness', 'a communicable disease'],
];
const ASKS = [
  ...['Do you', 'Are you', 'Have you', 'Have you ever', 'Have you been', 'Have you ever been'],
];
const CHURCHES = [
  ...['Catholic', 'Roman Catholic', 'Protestant', 'Congregational', 'Congregationalist'],
  ...['Seventh-day Adventist', 'Adventist', 'Mormon', 'Baptist', 'Christian', "Baha'i"],
  ...["Jehovah's Witness", 'Latter-day Saint', 'born again Christian'],
];
/**
 * Words that are the person's own anywhere in a label of one of the four's forms, however it is put ("List any
 * tuberculosis cases in your household"), unless `asksOnlyAboutWork` says the label asks only about their work.
 * Asking the person once too often is fine here; a personal question in a request to a model is not. Single words
 * only: they change nothing on another country's form (`ONLY_THERE` in `fill/yourself.ts`). A whole personal
 * question belongs in `north-pacific-life`, which no form sends to a model.
 */
const PERSONAL_WORDS = [
  // Health.
  ...ILLNESSES.filter((one) => !one.startsWith('a ')),
  ...['disease', 'diseases', 'illness', 'illnesses', 'disorder', 'mental health', 'handicap'],
  ...['handicaps', 'handicapped', 'diabetic', 'asthmatic', 'epileptic', 'medication', 'surgery'],
  ...[
    'medical clearance',
    'drug test',
    'drug testing',
    'drugs',
    'betel nut',
    'betelnut',
    'tobacco',
  ],
  ...['smoker', 'sakau', 'radiation', 'nuclear', 'height (ft)', 'weight (lbs)', 'height/weight'],
  // The faith, and the pastor who vouches for the person.
  ...['church', 'churches', 'pastor', 'pastoral', 'worship', 'sabbath', 'baptism', 'baptized'],
  ...['baptised', 'Modekngei', 'Catholic', 'Protestant', 'Congregational', 'Congregationalist'],
  ...['Adventist', 'Mormon', 'Baptist', "Jehovah's Witness", 'Latter-day Saint', 'Christian'],
  "Baha'i",
  // The clan and its land.
  ...['clan', 'clans', 'lineage', 'iroij', 'iroijlaplap', 'alap', 'dri jerbal', 'land rights'],
  ...['landowner', 'traditional title', 'chiefly title', 'traditional leader', 'village chief'],
  ...['by birth', 'your family', 'family members', 'household', 'children', 'dependents'],
  ...['adopted', 'spouse', 'maiden'],
  // A removal from a country, whatever it is called, a court and the police.
  ...['removed from', 'removed or', 'or removed', 'removed you', 'remove you', 'ordered removed'],
  ...['removal order', 'order of removal', 'removal proceedings', 'expelled', 'expel', 'expulsion'],
  ...['deport', 'deported', 'deportation', 'ordered to leave', 'denied entry', 'refused entry'],
  ...['denied admission', 'refused a visa', 'denied a visa', 'visa refused', 'visa denied'],
  ...['turned away', 'banned from', 'inadmissible', 'bail', 'guilty', 'nolo contendere', 'felony'],
  ...['felonies', 'misdemeanor', 'misdemeanors', 'convicted', 'conviction', 'convictions'],
  ...['arrested', 'probation', 'parole', 'offender', 'criminal', 'moral turpitude'],
  ...['police record', 'police records', 'police report', 'police clearance', 'court clearance'],
  ...['registered voter', 'registered to vote', 'voting district', 'voter registration'],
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
  // No sentence about work holds these, so no form's question with one goes to a model.
  // Whole questions on the person's health, church and vote. No form's question with one goes to a model
  // (`PERSONAL_THERE` in `fill/yourself.ts`), so what could also begin a question about work ("Are you a Christian
  // counsellor?", "Do you have diabetes education experience?") counts only as the whole label.
  there(
    'north-pacific-life',
    [
      ...ILLNESSES.flatMap((illness) =>
        ['suffer from', 'suffered from', 'suffering from', 'diagnosed with', 'tested for'].flatMap(
          (what) => ASKS.map((ask) => `${ask} ${what} ${illness}`),
        ),
      ),
      ...ILLNESSES.flatMap((illness) =>
        [
          'Have you ever had',
          'Did you ever have',
          'you been treated for',
          'you ever been treated for',
        ].flatMap((ask) => ['', ' a', ' any'].map((article) => `${ask}${article} ${illness}`)),
      ),
      ...['Your pastor', 'Do you attend church', 'Do you go to church', 'Are you a church member'],
      ...['Are you a member of a church', 'Are you a member of any church'],
      ...['Are you a member of the church', 'Have you been baptized', 'Have you been baptised'],
      ...['do you', 'are you', 'did you'].flatMap((ask) => [
        `Which church ${ask}`,
        `What church ${ask}`,
      ]),
      ...['Do you observe the Sabbath', 'Do you keep the Sabbath', 'Are you Modekngei'],
      ...['Do you chew betel nut', 'Do you chew betelnut', 'Do you chew tobacco'],
      ...['Do you use tobacco', 'Do you use drugs', 'Do you use any drugs', 'Do you drink sakau'],
      ...['Do you use illegal drugs', 'Do you use any illegal drugs', 'Your drug test'],
      ...['Were you', 'Have you been', 'Have you ever been'].map(
        (ask) => `${ask} exposed to radiation`,
      ),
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
      ...['Are you a nuclear victim', 'Are you a nuclear survivor', 'Are you handicapped'],
      ...['Are you physically handicapped', 'Your medical clearance'],
      ...['Are you a registered voter', 'Where are you registered to vote'],
    ],
    {
      exact: [
        // "Do you have diabetes education experience?" asks about work.
        ...ILLNESSES.flatMap((illness) =>
          ['Have you had', 'Do you have', 'Did you have'].flatMap((ask) =>
            ['', ' a', ' any'].map((article) => `${ask}${article} ${illness}`),
          ),
        ),
        ...CHURCHES.flatMap((church) =>
          ['Are you', 'Are you a', 'Are you an', 'I am a', 'Do you identify as'].map(
            (ask) => `${ask} ${church}`,
          ),
        ),
        ...['Name of church', "Pastor's name", 'Name of pastor', 'Church affiliation'],
        ...['Church membership', "Pastor's reference", 'Baptism', 'Physical handicap'],
        ...['Nervous breakdown', 'Tuberculosis', 'TB test', 'TB clearance', 'Betel nut use'],
        ...['Tobacco use', 'Smoker/betel nut', 'Medical clearance', 'Drug testing clearance'],
        ...['Registered voter', 'Voting district', 'Voter registration'],
      ],
    },
  ),
  there('north-pacific-words', PERSONAL_WORDS),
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
    citizenship(id, statusesOf(people, codes, countries), [
      ...[...people, ...codes].map((one) => `${one} citizenship`),
      'Proof of citizenship',
      ...WAYS_TO_BE_A_CITIZEN,
    ]),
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
