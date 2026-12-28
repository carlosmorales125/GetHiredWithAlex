import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
  TRIBE_AND_TONGUE,
} from './en-ng-gh-ph';
import { askedOfTraits, monitoring, there } from './en-questions';
import { askedInFull, PARENTS_AND_CASES, WAYS_TO_BE_A_CITIZEN, yourCards } from './en-lr-sl-gm-mt';
import { numbersOf } from './east-africa';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];
type IdFields = CountryPack['idFields'];

/**
 * What the forms of Fiji, Papua New Guinea and the Solomon Islands ask beyond the shared questions
 * (`ENGLISH_FORM_QUESTIONS`), and their ID numbers. Everything here counts only on forms for a job in one of
 * the three (`onlyOn`) and takes no line out of a resume.
 */

/** Parts of the three a family is from, as "Village of origin" (Papua New Guinea's police) names one. */
const PLACES_OF_A_FAMILY = [
  ...[
    'Village',
    'Island',
    'Province',
    'District',
    'Sub district',
    'Sub-district',
    'Ward',
    'Region',
  ],
  ...['Constituency', 'LLG', 'L.L.G.', 'Local level government', 'Division', 'Community', 'Area'],
  ...['Village/Town', 'Village/Community', 'Village/Island', 'Village and province', 'State'],
  ...['Province/District', 'Province, Constituency, & Ward'],
];

/** Parts of the three a question may name: "Are you from Bougainville?". A town may be where one lives. */
const ISLANDS_AND_PROVINCES = [
  ...[
    'the Highlands',
    'the Islands',
    'the outer islands',
    'Bougainville',
    'Morobe',
    'Enga',
    'Hela',
  ],
  ...['Rotuma', 'Lau', 'Kadavu', 'Rabi', 'Malaita', 'Guadalcanal', 'Choiseul', 'Temotu', 'Makira'],
];

const BELIEFS = [
  ...['Christian', 'Catholic', 'Methodist', 'Hindu', 'Muslim', 'Sikh', 'Adventist', 'Baptist'],
  ...['Anglican', 'Lutheran', 'Pentecostal'],
];
/** The peoples of the three, by names no other country's forms use. */
const PEOPLES = [
  ...['iTaukei', 'i-Taukei', 'Taukei', 'Indo-Fijian', 'Fijian Indian', 'Indian Fijian', 'Rotuman'],
  ...['indigenous Fijian', 'Banaban', 'I-Kiribati', 'part-European', 'Melanesian', 'Polynesian'],
  ...['Micronesian', 'Papuan', 'Bougainvillean', 'Highlander', 'Malaitan'],
];
const PEOPLE = ['Fijian', 'Fiji Islander', 'Papua New Guinean', 'Solomon Islander'];
/** Statuses told by a citizenship: they are never leave to work, which is asked apart. */
const STATUSES = [
  ...['permanent resident', 'naturalised citizen', 'naturalized citizen', 'non-citizen'],
  ...['foreign national', 'non-national', 'national', 'refugee', 'asylum seeker', 'dual citizen'],
];
const COMPENSATION = ['worker', 'workers', "worker's", "workers'"].flatMap((whose) => [
  `${whose} compensation`,
  `${whose} comp`,
]);

/**
 * Words about the person's own life. On these countries' forms each counts anywhere in a label, whatever
 * follows it, and only `asksAboutWorkWithOthers` (`fill/fiji-png-solomons.ts`) lets one off, so a wording
 * nobody thought of is left to the person ("Are you a chief engineer?" too). On other countries' forms they
 * are ordinary words.
 */
const OWN_LIFE = there('melanesian-own-life', [
  ...PEOPLES,
  ...BELIEFS,
  ...[
    'mixed race',
    'of Indian descent',
    'wantok',
    'wantoks',
    'clan',
    'tribe',
    'mataqali',
    'yavusa',
  ],
  ...['chief', 'chiefly', 'landowner', 'landowning', 'expatriate'],
  ...['church', 'pastor', 'priest', 'baptism', 'baptised', 'baptized', 'denomination'],
  ...['illness', 'illnesses', 'malaria', 'tuberculosis', 'TB', 'betel nut', 'betelnut', 'buai'],
  ...['kava', 'grog', 'vaccine', 'vaccines', 'vaccinated', 'unvaccinated', 'vaccination'],
  ...['vaccinations', 'COVID booster', 'COVID-19 booster', 'COVID jab', 'COVID-19 jab'],
  ...COMPENSATION,
  ...ISLANDS_AND_PROVINCES.flatMap((place) => [`from ${place}`, `born in ${place}`]),
  // "Do you speak Fijian?" and "National certificate" are ordinary: these count where they are what one is.
  ...askedOfTraits([...PEOPLE, ...PEOPLE.map((one) => `non-${one}`), ...STATUSES]),
]);

/**
 * The same questions put so plainly to the person that they are never drafted on any country's forms
 * (`PERSONAL_THERE` in `fill/yourself.ts`). Nothing here may be part of a question about work, since those forms stay as they were.
 */
const followed = (questions: readonly string[]) =>
  questions.flatMap((one) => [`${one} or`, `${one} and`, `${one} by`]);
const ASKED_OUTRIGHT = [
  ...askedOfTraits([
    ...BELIEFS,
    ...['practising', 'practicing'].flatMap((how) => BELIEFS.map((one) => `${how} ${one}`)),
    ...PEOPLE,
    ...['chief', 'village chief', 'landowner', 'expatriate'],
  ]),
  ...ISLANDS_AND_PROVINCES.flatMap((place) =>
    ['are you from', 'are you originally from', 'do you originate from', 'is your family from'].map(
      (from) => `${from} ${place}`,
    ),
  ),
  ...['Name of your chief', 'Who is your chief', 'Who is your pastor', 'Who is your priest'],
];
const OUTRIGHT: Questions[number] = there(
  'melanesian-asked-outright',
  [
    ...askedOfTraits([...PEOPLES, 'landowner in']),
    ...followed(ASKED_OUTRIGHT),
    ...[
      'iTaukei / Indo-Fijian',
      'iTaukei/Indo-Fijian',
      'iTaukei / Non-iTaukei',
      'Rotuman or Other',
    ],
    ...['Are you from', 'Do you originate from'].flatMap((from) =>
      ISLANDS_AND_PROVINCES.map((place) => `${from} ${place} province`),
    ),
    ...['Who is the chief of your', 'Name of your village chief', 'Are you related to a chief'],
    ...['You hold a chiefly title', 'Mataqali are you', 'Mataqali or yavusa are you'],
    ...BELIEFS.map((one) => `Are you a member of the ${one} church`),
    ...[
      'Active member of your church',
      'Name of pastor',
      'Name of your pastor',
      'Are you baptised',
      'Are you baptized',
      'Your wantoks work here',
    ],
    ...['Clan', 'Tribe', 'Village', 'District', 'Province', 'Island'].flatMap((place) =>
      ['father', 'mother', 'parents'].map((whose) => `${place} of your ${whose}`),
    ),
    ...['Do you chew betel nut', 'Do you chew betelnut', 'Do you drink kava', 'Do you drink grog'],
    ...['Have you had malaria', 'Have you had tuberculosis', 'Charges against you'],
    ...['Are you vaccinated', 'Are you fully vaccinated', 'Have you been vaccinated'],
    ...['Have you been fully vaccinated', 'Vaccinations have you had', 'Vaccine have you had'],
    ...['Have you received a COVID-19 vaccine', 'Have you had a COVID-19 vaccine'],
    ...['Have you had any serious illness', 'Have you had a serious illness'],
    ...['Have you ever had a serious illness', 'You ever been diagnosed with a serious illness'],
    ...[
      'Do you suffer from any illness',
      'List any serious illnesses',
      'You have any medical illnesses',
    ],
    ...COMPENSATION.flatMap((what) => [
      ...[`You ever made a ${what} claim`, `You made a ${what} claim`, `You been paid ${what}`],
      ...[`You ever received ${what}`, `You received ${what}`],
    ]),
  ],
  {
    exact: [
      ...ASKED_OUTRIGHT,
      ...askedOfTraits(STATUSES),
      ...PEOPLES,
      ...BELIEFS,
      'Vaccination details',
    ],
  },
);

export const MELANESIAN_QUESTIONS: Questions = [
  OWN_LIFE,
  OUTRIGHT,
  // The clan and the mother tongue; the body, the family, the courts and debts; the parents.
  ...TRIBE_AND_TONGUE,
  ...BODY_FAMILY_AND_RECORD,
  ...PARENTS_AND_CASES,
  // The island, province or village a family is from tells the people it belongs to.
  monitoring(
    'melanesian-origin',
    [
      ...PLACES_OF_A_FAMILY.flatMap((place) => [
        `${place} of origin`,
        `${place} of birth`,
        `Home ${place}`,
        `Native ${place}`,
        `${place} are you from`,
        `${place} do you come from`,
        `${place} do you originate from`,
        `${place} were you born`,
        `${place} is your family from`,
      ]),
      'Place of origin',
      'Where are you from',
      ...['Fiji', 'PNG', 'Papua New Guinea', 'the Solomon Islands', 'Solomon Islands'].map(
        (country) => `Where in ${country} are you from`,
      ),
      'Part of the country are you from',
      'Part of the country do you come from',
      'Which island group are you from',
      'Where do you come from',
      'Where were you born',
      'Where is your family from',
      'Where are your parents from',
      'Your home town',
      'Your hometown',
      'Where were you raised',
      'Where did you grow up',
      'Name of your village',
    ],
    {
      nouns: ['Ancestral village'],
      exact: [
        'Chief',
        'Your chief',
        'Home town',
        'Hometown',
        'Home-town',
        'Origin',
        'Nationality/province',
      ],
    },
  ),
  // The peoples of the three, by the names their censuses and forms use.
  monitoring(
    'melanesian-peoples',
    [
      ...[
        'Language spoken at home',
        'Languages spoken at home',
        'Languages do you speak at home',
        'Language do you speak at home',
      ],
      ...['Language you speak at home', 'Languages you speak at home', 'Vola ni Kawa Bula'],
      'Registered in the VKB',
      'Yavusa',
      'Mataqali',
      'Tokatoka',
    ],
    {
      nouns: [
        ...['Wantok', 'Wantoks', 'Clan', 'Sub-clan', 'Subclan', 'Tribe', 'Totem', 'Skin colour'],
        ...['Traditional name', 'Traditional title', 'Chiefly title', 'Landowner status'],
      ],
      exact: [
        ...[
          'Ethnic groups',
          'Ethnic group(s)',
          'VKB',
          'Tikina',
          'Koro',
          'Clan/tribe',
          'Tribe/clan',
          'Tribe and clan',
          'Landowner',
        ],
        ...['iTaukei/Indo-Fijian/Other', 'iTaukei/Non-iTaukei', 'Fijian/Indian/Other'],
        ...['National/Expatriate', 'National/Expat', 'Local/Expatriate', 'Expatriate status'],
      ],
    },
  ),
  // The church: "Religion/Denomination", "Date of baptism" (a university in Papua New Guinea), and the
  // priest a mission or the WWF in Honiara takes a reference from.
  monitoring(
    'melanesian-belief',
    [
      'Date of baptism',
      'Are you baptised',
      'Are you baptized',
      'Been baptised',
      'Been baptized',
      'Church you attend',
      'Church do you attend',
      'Church do you belong to',
      'Do you attend church',
      'Denomination are you',
      ...[
        'Member of any church',
        'Member of a church',
        'Belong to a church',
        'Belong to any church',
      ],
      'Been a church member',
      'Do you go to church',
      'Name of your pastor',
      'Name of your priest',
      'Name of your church',
      'Religious denomination',
      'Christian denomination',
      'Pastor reference',
      "Pastor's reference",
      "Pastor's name",
      "Priest's name",
      'Reference from your pastor',
      'Reference from your priest',
      'Reference from your church',
      'Reference from a church leader',
      "Church leader's name",
    ],
    {
      traits: [...['a church member', 'an active church member', 'a member of a church']],
      nouns: [
        'Denomination',
        'Church denomination',
        'Church membership',
        'Home church',
        'Parish priest',
      ],
      exact: [
        ...['Religion/denomination', 'Religion (denomination)', 'Church', 'Church affiliation'],
        ...['Baptism', 'Baptised', 'Baptized', 'Pastor', 'Name of church', 'Place of worship'],
      ],
    },
  ),
  // What a restaurant's form in Fiji asks of the body and of old injuries, and Papua New Guinea's act on HIV.
  monitoring(
    'melanesian-health',
    [
      'Illness or condition requiring medical attention',
      'Illness or condition',
      'Do you have tuberculosis',
      'Do you have diabetes',
      'Do you chew betel nut',
      'Do you chew betelnut',
      'Do you chew buai',
      'Do you drink kava',
      'Do you drink grog',
      'Last menstrual period',
    ],
    {
      nouns: ['HIV status', 'HIV/AIDS status', 'Vaccination status', 'Medical history'],
      exact: [
        ...[
          'Vaccination',
          'Vaccinated',
          'COVID-19 status',
          'COVID-19 vaccine',
          'COVID-19 vaccination',
          'Serious illness',
          'Serious illnesses',
          "Worker's compensation claim",
          "Workers' compensation claim",
          'Workers compensation claim',
          'Illnesses',
          'Illness',
          'Medical check',
        ],
        ...['Pregnant/Not pregnant', 'Disability/illness', 'Medical clearance', 'Medical report'],
      ],
    },
  ),
  // An electoral office's form: politics, and the police.
  monitoring(
    'melanesian-record',
    [
      'Office bearer of a political party',
      'Office bearer in a political party',
      'Office holder of a political party',
      'Member of a political party',
      'Member of any political party',
      'Which party do you support',
      'Political party do you support',
      'Political party membership',
      'Political party do you belong to',
      'Police charges',
      'Charged by the police',
      'Charged by police',
      'Cases pending against you',
      'Police convictions',
      'Any police record',
      'Do you have a police record',
      'Your police record',
      'Police clearance certificate number',
      'Been deported',
      'Been convicted',
    ],
    {
      exact: [
        ...['Police clearance', 'Police clearance certificate', 'Police report', 'Police record'],
        ...['Convictions', 'Criminal record', 'Political party', 'Political affiliation'],
      ],
    },
  ),
];

/** Citizenship of one of the three. "Fijian" is a citizen of any descent, and the people too. */
export const melanesianCitizenship = (
  id: string,
  people: readonly string[],
  ...countries: readonly string[]
): Questions => [
  ...citizenship(
    id,
    [
      ...people.flatMap((one) => [`${one} citizen`, `${one} national`, `${one} by birth`]),
      ...countries.flatMap((country) => [
        ...['citizen of', 'national of', 'born in'].map((of) => `${of} ${country}`),
        `${country} citizen`,
        `${country} national`,
      ]),
    ],
    [...people.map((one) => `${one} citizenship`), 'Proof of citizenship', ...WAYS_TO_BE_A_CITIZEN],
  ),
  there(
    'melanesian-statuses',
    [
      'Hold permanent residency',
      'Hold permanent residence',
      'Permanent residency status',
      'Permanent residence status',
      'Have permanent residency',
      'Have you renounced',
    ],
    {
      exact: [
        ...['Citizen', 'Non-citizen', 'Citizen/Non-citizen', 'National', 'Non-national', 'Alien'],
        ...['Refugee', 'Permanent resident', 'Permanent residency', 'Citizen/Permanent resident'],
        ...['Citizen/Other', 'National/Non-national', 'Local/Foreigner', 'Status'],
        ...[...people, ...countries].flatMap((one) => [
          ...[`${one} citizen`, `${one} national`, `Non-${one}`, `${one}/Other`],
          ...[`${one} citizen/Expatriate`, `${one}/Expatriate`, `${one} citizen/Non-citizen`],
          ...[`${one} citizen/Other`, `${one} citizen/Permanent resident`],
        ]),
        ...[...people, ...STATUSES],
      ],
    },
  ),
];

/** Cards by their names. A bare "Identity card" is kept on other countries' forms (`bareNames`). */
const CARDS = [
  ...['Identity card', 'ID card', 'National ID', 'National ID card', "Voter's card", 'Voter card'],
  ...['Voter ID card', 'Voter ID', "Voter's ID", 'Voter registration card'],
];
/** Papers that carry a number. */
const PAPERS = [
  ...['Work permit', 'Residence permit', 'Birth certificate', 'Birth registration', 'Visa'],
  ...['Entry permit', 'Police clearance', 'Superannuation', 'Super fund', 'Super fund membership'],
  ...['Driving permit', 'Driver permit', "Driver's permit", 'Payroll', 'Joint card'],
  ...['Superannuation membership', 'Provident fund', 'Permanent residence'],
];

/**
 * The ID numbers of one of the three: its funds and offices (`funds`), names of the number itself
 * (`numbers`), and bare names that mean something else on other countries' forms (`bare`).
 */
export const melanesianIds = (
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
      ...numbersOf(...CARDS, ...funds, ...PAPERS),
      ...numbersOf(...funds.flatMap((fund) => [`${fund} membership`, `${fund} member`])),
      ...numbersOf(
        'Taxpayer',
        'Tax file',
        'Tax account',
        'Voter registration',
        'Voter registration ID',
      ),
      ...numbersOf('Mobile money', 'Mobile wallet'),
      'Copy of ID',
      'Copy of your ID',
    ],
    [
      ...askedInFull(people, ...CARDS, ...funds, 'ID', 'TIN'),
      ...['ID or passport', 'ID/passport', 'Passport/ID', 'BSB', 'BSB number', 'SWIFT code'],
      ...['National ID/passport', 'ID (type and number)', 'Photo ID', 'Photo ID number'],
      ...funds.flatMap((fund) => [
        `${fund}/TIN`,
        `TIN/${fund}`,
        `${fund} & TIN`,
        `${fund} and TIN`,
      ]),
    ],
  ),
  {
    // These name a number wherever they stand, so an answer to one is never kept.
    id: `${names}-number-names`,
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: { en: ['Voter registration ID', 'Birth registration number', ...numbers] },
  },
  ...bareNames(
    `${names}-names`,
    [],
    [...CARDS, 'ID', 'Mobile money', 'Superannuation', 'Super fund', 'Provident fund', ...bare],
  ),
];
