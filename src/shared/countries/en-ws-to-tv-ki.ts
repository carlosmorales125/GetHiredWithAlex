import { askedInFull, PARENTS_AND_CASES, WAYS_TO_BE_A_CITIZEN, yourCards } from './en-lr-sl-gm-mt';
import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
  TRIBE_AND_TONGUE,
} from './en-ng-gh-ph';
import { askedOfTraits, monitoring, there } from './en-questions';
import { numbersOf } from './east-africa';
import { PACIFIC_WORDS } from './en-ws-to-tv-ki-words';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];
type IdFields = CountryPack['idFields'];

/**
 * What the forms of Samoa, Tonga, Tuvalu and Kiribati ask beyond the shared questions
 * (`ENGLISH_FORM_QUESTIONS`), and their ID numbers. Everything here counts only on forms for a job in one
 * of the four (`onlyOn`) and takes no line out of a resume.
 */

/** Places a family is from. The home island is on public forms in Tuvalu and Kiribati. */
const PLACES_OF_A_FAMILY = [
  ...['Island', 'Village', 'District', 'Atoll', 'Island group', 'Island or village'],
  ...['Village or island', 'Island/village', 'Village/island', 'Village and island'],
  ...['Islands', 'Villages'],
];

export const POLYNESIAN_AND_GILBERTESE_QUESTIONS: Questions = [
  ...BODY_FAMILY_AND_RECORD,
  ...PARENTS_AND_CASES,
  // Every mention of health, a church, a rank or a record, in any wording.
  ...PACIFIC_WORDS,
  // Samoa's government and a Tongan association ask the mother tongue.
  ...TRIBE_AND_TONGUE,
  monitoring(
    'pacific-origin',
    [
      ...PLACES_OF_A_FAMILY.flatMap((place) => [
        `${place} of origin`,
        `${place} of birth`,
        `Home ${place}`,
        `Native ${place}`,
        `Ancestral ${place}`,
        `${place} are you from`,
        `${place} are you originally from`,
        `${place} do you come from`,
        `${place} do you belong to`,
        `${place} were you born`,
        `${place} is your family from`,
        `${place} are your family from`,
        `${place} are your parents from`,
        `${place} do your parents come from`,
        `${place} does your family come from`,
      ]),
      ...["Father's", "Mother's", "Parents'", "Family's"].flatMap((whose) => [
        `${whose} village`,
        `${whose} island`,
      ]),
      'Where are you from',
      'Where do you come from',
      'Where is your family from',
      'Your home town',
      'Your hometown',
      'Where did you grow up',
    ],
    {
      nouns: ['Ethnic groups', 'Ethnicities', 'Ethnic identity', 'Clans', 'Tribes'],
      // "Abam" is the home island in Gilbertese, on an application form there.
      exact: [
        ...['Home town', 'Hometown', 'Home-town', 'Origin', 'Place of origin', 'Abam'],
        ...['Abam (home island)', 'Home island (abam)', 'Ancestral home'],
      ],
    },
  ),
  // Samoa's government asks "positions (including matai titles)" held in the community; Tonga has nobles
  // and their estates. A title tells the family and the village.
  monitoring(
    'pacific-rank',
    [
      ...['matai title', 'chiefly title', 'noble title', 'title of nobility', 'traditional title'],
      ...['matai titles', 'chiefly titles', 'noble titles', 'traditional titles'],
    ]
      .flatMap((title) => [
        `Do you hold a ${title}`,
        `Do you hold any ${title}`,
        `Do you have a ${title}`,
        `Do you have any ${title}`,
        `Have you been given a ${title}`,
        `Been bestowed a ${title}`,
        `Your ${title}`,
        `Including ${title}`,
      ])
      .concat([
        // Not "Do you hold a title" alone: "Do you hold a title agent license?" is about work.
        ...['a title', 'any title', 'any titles', 'a rank'].flatMap((what) =>
          ['your community', 'your village', 'the community'].map(
            (where) => `Do you hold ${what} in ${where}`,
          ),
        ),
        ...['Name of your noble', 'Who is your noble', 'Which noble do you', 'What noble do you'],
        ...[
          'Which noble estate do you',
          'Which estate do you live on',
          'Name of your village chief',
        ],
        ...['Who is your village chief'],
        ...[
          'What is your kāinga',
          'What is your kainga',
          'Name of your kāinga',
          'Name of your kainga',
        ],
      ]),
    {
      traits: [
        ...['a matai', 'matai', 'a high chief', 'a paramount chief', 'a village chief'],
        ...['of noble birth', 'a member of the nobility', 'a title holder'],
      ],
      nouns: [
        ...['Matai title', 'Matai titles', 'Matai name', 'Chiefly title', 'Chiefly titles'],
        ...['Noble title', 'Title of nobility', 'Traditional title', 'Village title'],
        ...['Community status', 'Matai status', 'Noble status', 'Chiefly status'],
      ],
      exact: [
        // On other forms whole questions only ("Are you a chief engineer?"); any mention on these (`PACIFIC_WORDS`).
        ...['chief', 'noble'].flatMap((rank) => [
          `a ${rank}`,
          `Are you a ${rank}`,
          `I am a ${rank}`,
        ]),
        'Are you a chief or noble',
        'Are you related to a noble',
        'Are you related to a chief',
        'Are you a noble or chief',
        ...['Matai', 'Matai (if any)', 'Chief', 'High chief', 'Noble', 'Nobility', 'Estate'],
        ...[
          'Name of noble',
          'Village chief',
          'Name of village chief',
          'Titles',
          'Kāinga',
          'Kainga',
        ],
        ...["Noble's estate", 'Noble’s estate', 'Which estate are you from', 'Royal family'],
        ...['Titles held in the village', 'Positions held in the village'],
      ],
    },
  ),
  // The church a person goes to is their religion.
  monitoring(
    'pacific-church',
    [
      ...['church', 'congregation', 'denomination', 'parish'].flatMap((what) => [
        `${what} do you belong to`,
        `${what} do you attend`,
        `${what} are you a member of`,
        `Your ${what} membership`,
        `Name of your ${what}`,
        `Do you belong to a ${what}`,
        `Do you belong to any ${what}`,
        `Do you attend a ${what}`,
        `Do you attend any ${what}`,
      ]),
      'Do you go to church',
      'Do you attend church',
      'Which church',
      'What church',
      'Which denominations',
      'Which denomination',
      'What denomination',
      'Name of your pastor',
      'Your pastor',
      "Pastor's name",
      'Name of pastor',
      'Name of minister of religion',
      'Name of church minister',
      'Been baptized',
      'Been baptised',
    ],
    {
      traits: [
        'a church member',
        'a member of a church',
        'baptized',
        'baptised',
        'a churchgoer',
        ...['an active church member', 'an active member of a church'],
      ],
      nouns: [
        ...['Church affiliation', 'Church membership', 'Church denomination', 'Home church'],
        ...['Religious denomination', 'Christian denomination', 'Church positions'],
      ],
      exact: [
        ...['Church', 'Denomination', 'Congregation', 'Church/denomination', 'Religion/church'],
        // On other forms whole questions only; any mention on these (`PACIFIC_WORDS`).
        ...['Christian', 'Catholic', 'Methodist', 'LDS', 'Mormon', 'Seventh-day Adventist'].flatMap(
          (faith) => [faith, `Are you ${faith}`, `Are you a ${faith}`, `I am a ${faith}`],
        ),
        ...[
          'Denominations',
          'Church activities',
          'Church involvement',
          'Ward/Church',
          'Church/Ward',
        ],
        ...['Church/religion', 'Name of church', 'Pastor', 'Baptism', 'Church minister'],
      ],
    },
  ),
  // "Do you have a discipline record; any criminal convictions; or any current legal proceedings against
  // you?" (Samoa's government).
  there(
    'court-outcomes',
    [
      'Your police record',
      'Do you have a police record',
      'Do you have any police record',
      'Do you have a discipline record',
      'Do you have a disciplinary record',
      'Legal proceedings against you',
      'Proceedings pending against you',
      'Copy of your police record',
      'Been deported',
      'Were you ever deported',
      'Banished from',
      'Been banished',
    ],
    {
      exact: [
        ...['Police record', 'Police report', 'Police clearance', 'Police clearance certificate'],
        ...['Discipline record', 'Disciplinary record', 'Character certificate', 'Deportation'],
        ...['Good conduct certificate', 'Court proceedings', 'Legal proceedings'],
        ...['Court cases', 'Any court cases', 'Have you been involved in a court case'],
      ],
    },
  ),
  monitoring(
    'body-and-blood',
    [
      'What is your state of health',
      'State of your health',
      'Are you in good health',
      'Copy of medical report',
      'Do you use drugs',
      'Do you use illegal drugs',
      'Do you use any illegal drugs',
      'Do you drink kava',
      'Attach photograph',
      'Attach photo',
      'Passport size photo',
    ],
    {
      traits: ['medically fit', 'in good health'],
      exact: [
        ...['State of health', 'Medical certificate', 'Medical report', 'Medical clearance'],
        ...['Health certificate', 'Medical clearance certificate', 'Medical check-up'],
        ...['Physical examination', 'Medical examination', 'Medical check', 'HIV/AIDS', 'Health'],
      ],
    },
  ),
  // "Family commitments" (a Tongan association's form).
  there('family-details', ['Your family commitments', 'What family commitments'], {
    exact: [
      ...['Family commitments', 'Dependents', 'Dependants', 'Children', 'Number of children'],
      ...['Sons', 'Daughters', 'Sons and daughters', 'De facto partner', 'De facto'],
    ],
  }),
];

/** Statuses told by a citizenship: they are never leave to work, which is asked apart. */
const NATIONALS = [
  ...['permanent resident', 'foreign national', 'non-national', 'non-citizen', 'foreigner'],
  ...['Pacific Islander', 'Pacific Island citizen', 'Pacific Island national', 'Polynesian'],
  ...['Micronesian', 'citizen of a Pacific', 'national of a Pacific', 'citizen of a Forum'],
  ...['national of a Forum', 'citizen of the Pacific', 'Commonwealth citizen'],
  ...['citizen of a Commonwealth', 'national of a Commonwealth', 'returning resident'],
  ...['returning citizen', 'dual citizen', 'dual national', 'refugee', 'asylum seeker'],
];

/** Citizenship of one of the four, or of the region. */
export const pacificCitizenship = (
  id: string,
  people: readonly string[],
  countries: readonly string[],
): Questions => [
  ...citizenship(
    id,
    [
      ...people.flatMap((one) => [one, `${one} citizen`, `${one} national`, `${one} by birth`]),
      ...people.flatMap((one) => [`non-${one}`, `of ${one} descent`, `of ${one} origin`]),
      ...people.flatMap((one) => [`of ${one} heritage`, `of ${one} ancestry`]),
      ...people.flatMap((one) => [`naturalised ${one}`, `naturalized ${one}`]),
      ...countries.flatMap((country) =>
        ['citizen of', 'national of', 'born in'].map((of) => `${of} ${country}`),
      ),
    ],
    [
      ...people.flatMap((one) => [
        `${one} citizenship`,
        // Never the bare words: "Describe a Tongan heritage project" is about work.
        ...['descent', 'heritage', 'ancestry'].flatMap((what) => [
          `Your ${one} ${what}`,
          `Do you have ${one} ${what}`,
          `Do you have any ${one} ${what}`,
          `Are you of ${one} ${what}`,
        ]),
        `Do you hold a ${one} passport`,
        `Do you have a ${one} passport`,
        `Are your parents ${one}`,
        `Is your father ${one}`,
        `Is your mother ${one}`,
        `Are you a ${one} passport holder`,
        `Are you an ${one} passport holder`,
      ]),
      'Proof of citizenship',
      ...WAYS_TO_BE_A_CITIZEN,
    ],
  ),
  {
    ...there(
      'pacific-nationals',
      [
        ...askedOfTraits(NATIONALS),
        ...['How did you acquire', 'How did you obtain', 'Year you acquired'].flatMap((ask) => [
          `${ask} citizenship`,
          `${ask} your citizenship`,
        ]),
      ],
      {
        exact: [
          ...['Citizen', 'Non-citizen', 'National', 'Non-national', 'Citizen/Non-citizen'],
          ...['Permanent resident', 'Foreign national', 'Refugee', 'Alien', 'Local/Expatriate'],
          ...['Pacific Islander', 'Pacific Island citizen', 'Commonwealth citizen'],
          ...['Citizenship by investment', 'Present nationality', 'Nationality (at birth)'],
          ...people.flatMap((one) => [one, `Non-${one}`, `${one}/Non-${one}`]),
          ...people.flatMap((one) => [`${one} national`, `${one} citizen`]),
        ],
      },
    ),
    // "Are you a permanent resident or do you hold a work permit?" is about leave to work: asked.
    except: { en: ['permanent resident or', 'resident or do you', 'national or do you'] },
  },
];

/** Cards by their names. A bare "Identity card" is kept on other countries' forms (`bareNames`). */
const CARDS = [
  ...['Identity card', 'ID card', 'National ID', 'National ID card', 'National identity card'],
  ...[
    "Voter's card",
    'Voter card',
    'Voter ID card',
    "Voter's ID",
    "Voter's ID card",
    'Electoral card',
  ],
];
/** Papers that carry a number. */
const PAPERS = ['Work permit', 'Residence permit', 'Birth certificate', 'Marriage certificate'];

/**
 * The ID numbers of one of the four: its funds and cards (`funds`), names of the number itself that no
 * form anywhere should get from Alex (`numbers`), and bare names that mean something else on other
 * countries' forms (`bare`).
 */
export const pacificIds = (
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
      ...numbersOf(...CARDS, ...funds, ...PAPERS, 'Provident Fund', 'Visa'),
      ...numbersOf('Taxpayer', 'Voter registration', 'Elector', 'Permanent residence', 'Tax file'),
      ...funds.flatMap((fund) => [`${fund} membership number`, `${fund} member number`]),
      ...funds.flatMap((fund) => [`${fund} membership no`, `${fund} member no`]),
      'Copy of ID',
      'Copy of your ID',
    ],
    [
      ...askedInFull(people, ...CARDS, ...funds, 'ID', 'TIN', 'Voter ID'),
      ...['ID or passport', 'ID/passport', 'Passport/ID', 'IBAN', 'SWIFT code', 'BSB'],
      ...['National ID/passport', 'ID (type and number)', 'Credit union account'],
      ...['Mobile money number', 'Mobile money account', 'Mobile wallet number'],
    ],
  ),
  {
    // These name a number wherever they stand, so an answer to one is never kept.
    id: `${names}-number-names`,
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: { en: [...numbers] },
  },
  ...bareNames(
    `${names}-names`,
    [],
    [...CARDS, 'Voter ID', 'ID', 'Provident Fund', 'Mobile money', 'MyCash', ...bare],
  ),
];
