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
 * Words about the person that jobs have too. They count anywhere in a label, and only the work named here
 * is let off ("Are you a Christian counsellor?", "Are you from the Highlands office?"): any other wording is
 * left to the person.
 */
const askedButNot = (
  id: string,
  labels: readonly string[],
  words: readonly string[],
  work: readonly string[],
  more: readonly string[] = [],
): Questions[number] => ({
  ...there(id, labels),
  except: { en: [...words.flatMap((one) => work.map((what) => `${one} ${what}`)), ...more] },
});

const BELIEFS = [
  ...['Christian', 'Catholic', 'Methodist', 'Hindu', 'Muslim', 'Sikh', 'Adventist', 'Baptist'],
  ...['Seventh-day Adventist', 'Anglican', 'Lutheran', 'Pentecostal'],
];
/** The peoples of the three, by the names their censuses and forms use. */
const PEOPLES = [
  ...['iTaukei', 'i-Taukei', 'Taukei', 'Indo-Fijian', 'Fijian Indian', 'Indian Fijian', 'Rotuman'],
  ...['indigenous Fijian', 'Fijian of Indian descent', 'Banaban', 'I-Kiribati', 'part-European'],
  ...['mixed race', 'Melanesian', 'Polynesian', 'Micronesian', 'Papuan', 'Bougainvillean'],
  ...['Highlander', 'Malaitan', 'wantok', 'Fijian'],
];
const PEOPLES_WORK = [
  ...['counsellor', 'counselor', 'chaplain', 'minister', 'teacher', 'school', 'charity', 'author'],
  ...['chef', 'cook', 'cuisine', 'language', 'interpreter', 'translator', 'speaker', 'studies'],
  ...['registered', 'licensed', 'qualified', 'based', 'law', 'tax'],
  ...['music', 'history', 'art', 'dance', 'affairs officer', 'affairs specialist'],
];
/** "iTaukei / Indo-Fijian / Rotuman / Other": the choices of a form as its label. */
const LISTED_PEOPLES = ['iTaukei', 'i-Taukei', 'Indo-Fijian', 'Fijian', 'Rotuman', 'Melanesian'];
const PEOPLES_LISTED = LISTED_PEOPLES.flatMap((one) =>
  [...LISTED_PEOPLES, 'Indian', 'Polynesian', 'Micronesian', 'European', 'Chinese', 'Other']
    .filter((other) => other !== one)
    .flatMap((other) => [`${one} / ${other}`, `${one}/${other}`, `${one}, ${other}`]),
);
const COMMUNITIES = [
  ...[
    'communities',
    'community',
    'villages',
    'people',
    'clients',
    'customers',
    'staff',
    'students',
  ],
  ...['families', 'women', 'youth', 'children', 'languages', 'cultures', 'cuisine', 'and'],
];

/** Who the person is in a village or a project: "Are you a chief?", "Are you a landowner?". */
const STANDING = ['chief', 'landowner', 'expatriate', 'landowning clan', 'landowning group'];
const STANDING_WORK = [
  ...[
    'engineer',
    'executive',
    'financial',
    'finance',
    'operating',
    'accountant',
    'officer',
    'cook',
  ],
  ...['technology', 'information', 'of staff', 'mate', 'steward', 'chef', 'nurse', 'inspector'],
  ...['pilot', 'editor', 'geologist', 'surveyor', 'architect', 'economist', 'liaison', 'relations'],
  ...['tax', 'recruitment', 'recruiter', 'payroll', 'mobility', 'manager', 'consultant'],
];

const FROM = [
  ...['are you from', 'you are from', 'i am from', "i'm from", 'are you originally from'],
  ...['is your family from', 'are your parents from', 'do you come from', 'were you born in'],
  ...['do you originate from', 'do you originally come from'],
  ...['does your family come from', 'your family is from', 'your family comes from'],
];
/** What follows a place at work: "Are you from the Highlands office?". */
const PLACES_OF_WORK = [
  ...['office', 'branch', 'team', 'depot', 'site', 'operation', 'operations', 'mine', 'project'],
  ...['regional office', 'provincial office', 'sales team'],
];
const CHIEFS = [
  ...['Name of your chief', 'Name of the chief', 'Name of chief', "Chief's name"],
  ...['Who is your chief', 'Who is the chief', 'Your village chief', 'Your paramount chief'],
  ...[
    'Village chief',
    'Paramount chief',
    'Related to a chief',
    'Related to the chief',
    'Chiefly title',
    'Chiefly family',
    'Chief of your village',
    'Chief of your clan',
  ],
  ...['Chief and village', 'Village and chief', 'Chief/village', 'Village/chief'],
  ...['Chief / village', 'Village / chief', 'Your chief and', 'Your chief or'],
];

/** What an essay says of illness and vaccines at work, on every country's forms. */
const ILLNESS = [
  ...['serious illness', 'serious illnesses', 'any illness', 'any illnesses', 'illness or injury'],
  ...['medical illness', 'medical illnesses', 'illnesses have you', 'illness have you'],
  ...['illness or injuries', 'illnesses or injuries'],
];
const ILLNESS_WORK = [
  ...['outbreak', 'outbreaks', 'prevention', 'management', 'insurance', 'cover', 'claims'],
  ...['policy', 'policies', 'care', 'research', 'reporting', 'investigation', 'investigations'],
  ...['notification', 'conversations', 'program', 'programs', 'programme', 'rate', 'rates'],
  ...['among', 'in patients', 'in children'],
];
const PATIENTS = [
  ...['patients', 'people', 'clients', 'residents', 'children', 'families', 'those', 'staff'],
  ...['employees', 'workers', 'customers'],
].flatMap((who) =>
  ['serious illness', 'serious illnesses', 'a serious illness', 'any illness'].map(
    (what) => `${who} with ${what}`,
  ),
);
const COVID = ['COVID-19', 'COVID 19', 'COVID', 'coronavirus'];
const VACCINES = COVID.flatMap((one) =>
  ['vaccine', 'vaccines', 'vaccination', 'vaccinations', 'booster', 'jab'].map(
    (what) => `${one} ${what}`,
  ),
);
const VACCINE_WORK = [
  ...['rate', 'rates', 'campaign', 'campaigns', 'program', 'programs', 'programme', 'programmes'],
  ...['rollout', 'roll-out', 'clinic', 'clinics', 'drive', 'drives', 'site', 'sites', 'team'],
  ...['trial', 'trials', 'research', 'development', 'production', 'logistics', 'supply'],
  ...['distribution', 'delivery', 'coverage', 'hesitancy', 'uptake', 'outreach', 'policy'],
  ...['centre', 'center', 'project', 'projects'],
];
/** An injury at work the person was paid for, and not a claim the person handles as a job. */
const COMPENSATION = ["workers' compensation", "worker's compensation", 'workers compensation'];
const HANDLED = [
  ...['handle', 'handled', 'handling', 'process', 'processed', 'processing', 'manage', 'managed'],
  ...['managing', 'administer', 'administered', 'administering', 'investigate', 'investigated'],
  ...['with', 'reduce', 'reduced'],
].flatMap((did) => ['', 'a ', 'any ', 'the '].map((article) => `${did} ${article}`));
const COMPENSATION_WORK = [
  ...['insurance', 'law', 'policy', 'policies', 'experience', 'specialist', 'adjuster', 'cases'],
  ...['administration', 'claims experience', 'claims officer', 'claims manager', 'legislation'],
];

/**
 * These are asked only of the person, so an answer to one is never kept and no model drafts one, on any
 * country's forms (`ORDINARY_ELSEWHERE` in `fill/yourself.ts` doesn't name them).
 */
const OWN_LIFE: Questions = [
  there('melanesian-asked-of-you', [
    ...BELIEFS.map((one) => `member of the ${one} church`),
    ...['Member of your church', 'Member of any church', 'Member of a church', 'Are you baptised'],
    ...['Are you baptized', 'Been baptised', 'Been baptized', 'Your baptism', 'Date of baptism'],
    ...['Church do you attend', 'Church you attend', 'Do you attend church', 'Do you go to church'],
    ...['Church do you belong to', 'Belong to a church', 'Belong to any church'],
    ...['Name of pastor', 'Name of priest', 'Name of your pastor', 'Name of your priest'],
    ...['Clan', 'Tribe', 'Village', 'District', 'Province', 'Island'].flatMap((place) =>
      ['father', 'mother', 'parents', 'family'].map((whose) => `${place} of your ${whose}`),
    ),
    ...['Your mataqali', 'Mataqali are you', 'Mataqali do you', 'Belong to a mataqali'],
    ...['Mataqali or yavusa', 'Mataqali/yavusa', 'Your yavusa', 'Registered in the VKB'],
    ...['Your wantoks', 'Your wantok', 'Do you have wantoks', 'Do you have any wantoks'],
    ...['You chew betel nut', 'You chew betelnut', 'You chew buai', 'You drink kava'],
    ...['You drink grog', 'Had malaria', 'Had tuberculosis', 'You have malaria'],
    ...['You have tuberculosis', 'Charges against you', 'Cases pending against you'],
  ]),
  askedButNot(
    'melanesian-people-and-faith',
    [
      ...askedOfTraits([
        ...PEOPLES,
        ...BELIEFS,
        ...['practising', 'practicing', 'devout'].flatMap((how) =>
          BELIEFS.map((one) => `${how} ${one}`),
        ),
      ]),
      ...['Who is your pastor', 'Who is your priest', 'Your pastor or priest'],
    ],
    [...PEOPLES, ...BELIEFS],
    PEOPLES_WORK,
  ),
  askedButNot(
    'melanesian-peoples-listed',
    PEOPLES_LISTED,
    [...LISTED_PEOPLES, 'Indian', 'Polynesian', 'Micronesian', 'European', 'Chinese'],
    COMMUNITIES,
  ),
  askedButNot('melanesian-standing', askedOfTraits(STANDING), STANDING, STANDING_WORK),
  askedButNot('melanesian-chief', CHIEFS, ['chief'], STANDING_WORK),
  askedButNot(
    'melanesian-home',
    FROM.flatMap((asked) => ISLANDS_AND_PROVINCES.map((place) => `${asked} ${place}`)),
    ISLANDS_AND_PROVINCES,
    PLACES_OF_WORK,
  ),
  askedButNot('melanesian-illness', ILLNESS, ILLNESS, ILLNESS_WORK, PATIENTS),
  askedButNot(
    'melanesian-vaccines',
    [
      ...VACCINES,
      ...['Fully vaccinated', 'Been vaccinated', 'Are you vaccinated', 'I am vaccinated'],
      ...['Vaccination details', 'Vaccination record', 'Vaccination history', 'Vaccination status'],
      ...['Vaccinations have you', 'Vaccines have you', 'Vaccinations do you', 'Vaccines do you'],
      ...['Vaccinated against', 'Your vaccination', 'Your vaccinations', 'Your vaccine'],
    ],
    VACCINES,
    VACCINE_WORK,
    COVID.flatMap((one) =>
      ['work on the', 'worked on the', 'working on the'].map((on) => `${on} ${one} vaccine`),
    ),
  ),
  askedButNot(
    'melanesian-injury-claims',
    [...COMPENSATION, "Worker's comp", "Workers' comp"],
    COMPENSATION,
    COMPENSATION_WORK,
    HANDLED.flatMap((did) => COMPENSATION.map((one) => `${did}${one}`)),
  ),
];

export const MELANESIAN_QUESTIONS: Questions = [
  ...OWN_LIFE,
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
          ...[...PEOPLES, ...STANDING],
          'Wantoks working here',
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
        ...BELIEFS,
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

/** Work a citizen's or a resident's name stands in: "Are you a national accounts manager?", "Are you PNG registered?". */
const STATUS_WORK = [
  ...['account', 'accounts', 'sales', 'manager', 'director', 'coordinator', 'trainer', 'champion'],
  ...['registered', 'licensed', 'certified', 'qualified', 'based', 'law', 'tax', 'cuisine', 'chef'],
  ...['cook', 'language', 'team', 'office', 'engineer', 'contractor', 'history', 'market'],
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
        ...askedOfTraits([...people, ...people.map((one) => `non-${one}`), ...STATUSES]),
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
    // "Are you a permanent resident or do you hold a work permit?" is about leave to work: asked.
    except: {
      en: [
        ...[
          'permanent resident or do',
          'permanent resident or permit',
          'resident or do you',
          'national or do you',
        ],
        ...[...people, ...STATUSES].flatMap((one) => STATUS_WORK.map((what) => `${one} ${what}`)),
      ],
    },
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
