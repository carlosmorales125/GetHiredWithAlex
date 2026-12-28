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

/**
 * What a person is, in words that jobs have too: "Are you a Christian counsellor?", "Are you a landowner liaison
 * officer?" ask about work, so these count only where the question ends with them.
 */
const askedWhole = (traits: readonly string[]) => [...traits, ...askedOfTraits(traits)];
const BELIEFS = [
  ...['Christian', 'Catholic', 'Methodist', 'Hindu', 'Muslim', 'Sikh', 'Adventist', 'Baptist'],
  ...['Seventh-day Adventist', 'Anglican', 'Lutheran', 'Pentecostal'],
];
const COVID = ['COVID-19', 'COVID 19', 'COVID'];
const PEOPLES = [
  ...['Melanesian', 'Polynesian', 'Micronesian', 'Papuan', 'Bougainvillean', 'Highlander'],
  ...['Malaitan', 'expatriate', 'landowner', 'chief', 'village chief', 'landowner group'],
  ...['landowner family', 'landowning clan', 'landowning group'],
];

export const MELANESIAN_QUESTIONS: Questions = [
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
      'Name of village chief',
      'Village chief',
      'Paramount chief',
    ],
    {
      nouns: ['Ancestral village'],
      exact: [
        // "Are you from the Highlands office?" is about work.
        ...ISLANDS_AND_PROVINCES.flatMap((place) => [
          `Are you from ${place}`,
          `I am from ${place}`,
        ]),
        'Chief',
        'Your chief',
        'Who is your chief',
        'Name of chief',
        'Name of your chief',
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
      traits: [
        ...['iTaukei', 'i-Taukei', 'Taukei', 'Indo-Fijian', 'Fijian Indian', 'Indian Fijian'],
        ...['indigenous Fijian', 'Fijian of Indian descent', 'Rotuman', 'Banaban', 'I-Kiribati'],
        ...['part-European', 'mixed race', 'a wantok'],
      ],
      nouns: [
        ...['Wantok', 'Wantoks', 'Clan', 'Sub-clan', 'Subclan', 'Tribe', 'Totem', 'Skin colour'],
        ...['Traditional name', 'Traditional title', 'Chiefly title', 'Landowner status'],
      ],
      exact: [
        ...[
          ...askedWhole(PEOPLES),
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
        ...askedWhole(BELIEFS),
        ...['Religion/denomination', 'Religion (denomination)', 'Church', 'Church affiliation'],
        ...['Baptism', 'Baptised', 'Baptized', 'Pastor', 'Name of church', 'Place of worship'],
      ],
    },
  ),
  // What a restaurant's form in Fiji asks of the body and of old injuries, and Papua New Guinea's act on HIV.
  monitoring(
    'melanesian-health',
    [
      ...['Had any serious illness', 'Had any serious illnesses', 'Had a serious illness'],
      ...['Had serious illnesses', 'Suffered a serious illness', 'Suffered from a serious illness'],
      ...['Have a serious illness', 'Have any serious illness', 'Suffer from any serious illness'],
      ...['Suffered from any serious illness', 'Details of any serious illness'],
      ...['Illness or condition requiring medical attention', 'Any illness or condition'],
      ...['You have any illness', 'You had any illness', 'You suffer from any illness'],
      ...COVID.flatMap((one) => [
        ...[`Received a ${one} vaccine`, `Received the ${one} vaccine`, `Had the ${one} vaccine`],
        ...[`Received any ${one} vaccine`, `Had a ${one} vaccine`, `Vaccinated for ${one}`],
        ...[`Your ${one} vaccination`, `${one} vaccination status`, `${one} vaccination card`],
        ...[`Vaccinated against ${one}`, `${one} vaccination certificate`],
      ]),
      ...['You fully vaccinated', 'I am fully vaccinated'],
      ...['made', 'lodged', 'filed', 'submitted', 'had', 'received'].flatMap((did) =>
        ["workers'", "worker's", 'workers', 'worker'].flatMap((whose) => [
          `Ever ${did} a ${whose} compensation claim`,
          `Ever ${did} any ${whose} compensation claim`,
          `You ${did} a ${whose} compensation claim`,
          `Ever ${did} ${whose} compensation`,
        ]),
      ),
      ...["workers'", "worker's", 'workers'].map((whose) => `Ever claimed ${whose} compensation`),
      'Do you have tuberculosis',
      'Had tuberculosis',
      'Had malaria',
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

/** Statuses told by a citizenship: they are never leave to work, which is asked apart. */
const STATUSES = [
  ...['permanent resident', 'naturalised citizen', 'naturalized citizen', 'non-citizen'],
  ...['foreign national', 'non-national', 'national', 'refugee', 'asylum seeker', 'dual citizen'],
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
  {
    ...there(
      'melanesian-statuses',
      [
        // "Are you a Fijian or a permanent resident?"; "Are you a Fijian cuisine chef?" is about work.
        ...askedOfTraits([...people, ...STATUSES].map((one) => `${one} or`)),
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
          ...askedWhole([...people, ...people.map((one) => `non-${one}`), ...STATUSES]),
        ],
      },
    ),
    // "Are you a permanent resident or do you hold a work permit?" is about leave to work: asked.
    except: { en: ['permanent resident or', 'resident or do you', 'national or do you'] },
  },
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
