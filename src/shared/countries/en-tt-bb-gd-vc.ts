import {
  askedInFull,
  bareStatuses,
  PARENTS_AND_CASES,
  WAYS_TO_BE_A_CITIZEN,
  yourCards,
} from './en-lr-sl-gm-mt';
import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
} from './en-ng-gh-ph';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS, monitoring, there } from './en-questions';
import { joinLabels } from './es-questions';
import { numbersOf } from './east-africa';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];
type IdFields = CountryPack['idFields'];

/** Parts of the islands a person is from: a home there, not where one lives now. */
const HOME_PLACES = ['Parish', 'Village', 'Island', 'Town', 'Community', 'District', 'Borough'];

/** Peoples and religions that are also the name of a food, a language or a kind of work. */
const PEOPLES = ['Hindu', 'Muslim', 'Christian', 'East Indian', 'Garifuna'];
/**
 * Work those words name: "Are you a Christian counsellor?", "Are you a Garifuna language teacher?". Any other
 * word after them leaves the question to the person.
 */
const WORK_WITH_PEOPLES = [
  ...['counsellor', 'counselor', 'chaplain', 'minister', 'pastor', 'teacher', 'school', 'schools'],
  ...['school teacher', 'youth worker', 'charity', 'publisher', 'bookshop', 'ministry', 'author'],
  ...['therapist', 'education', 'studies', 'music', 'musician', 'art', 'history', 'literature'],
  ...['chef', 'cook', 'cuisine', 'cooking', 'food', 'restaurant', 'dance', 'dancer', 'language'],
  ...['interpreter', 'translator', 'speaker', 'radio', 'broadcaster'],
];

/** Jamaica's, the Bahamas', Belize's and Guyana's questions hold these too. */
export const CARIBBEAN_PEOPLES: Questions = [
  monitoring(
    'caribbean-own-life',
    [
      'CARICOM free movement',
      'CSME free movement',
      'Free movement status',
      'CARICOM skills certificate',
      'CSME skills certificate',
      'Possess a CSME certificate',
      'Have a CSME certificate',
      'Hold a CSME certificate',
      'Any chronic illness',
      'Any chronic illnesses',
      'Have diabetes',
      'Have hypertension',
      'Observe the Sabbath',
      'Keep the Sabbath',
      'Any criminal matters',
      'Criminal matters pending',
      'Known to the police',
      'Who do you live with',
      'Whom do you live with',
      'Do you use ganja',
      'Do you use marijuana',
      'Do you smoke ganja',
      'Do you smoke marijuana',
    ],
    {
      traits: [
        ...['CARICOM skilled national', 'skilled CARICOM national', 'CARICOM national'],
        ...['Seventh-day Adventist', 'Adventist', "Jehovah's Witness"],
      ],
      exact: [
        ...['CARICOM status', 'CSME status', 'CSME certificate', 'Chronic illness'],
        ...['Chronic illnesses', 'Place of worship', 'Name of church', 'Church affiliation'],
        ...["Children's ages", 'Ages of children'],
      ],
    },
  ),
  {
    ...there('caribbean-peoples', [
      ...askedOfTraits([
        ...PEOPLES,
        ...['practicing', 'practising', 'devout'].flatMap((how) =>
          PEOPLES.map((one) => `${how} ${one}`),
        ),
        ...PEOPLES.map((one) => `of the ${one} faith`),
      ]),
      ...PEOPLES.flatMap((one) => [`raised ${one}`, `raised as a ${one}`, `raised a ${one}`]),
    ]),
    except: { en: PEOPLES.flatMap((one) => WORK_WITH_PEOPLES.map((what) => `${one} ${what}`)) },
  },
];

const OWN = ['your', 'my', 'the', 'a', 'an', 'any', ''];
const phrase = (...parts: readonly string[]) => parts.filter(Boolean).join(' ');
/** "Are you separated from your last employer?": work, not a marriage. */
const LEFT_A_JOB = OWN.flatMap((own) =>
  ['', 'last', 'previous', 'prior', 'former', 'current', 'present', 'most recent'].flatMap((when) =>
    [
      ...['employer', 'employers', 'employment', 'job', 'company', 'position', 'role', 'work'],
      ...['workplace', 'organization', 'organisation', 'military', 'military service', 'service'],
      ...['army', 'navy', 'armed forces', 'defence force', 'police service'],
    ].map((what) => phrase('separated from', own, when, what)),
  ),
);

/** "I am separated", but not "separated from your last employer". For Jamaica, the Bahamas, Belize and Guyana too. */
export const SEPARATED: Questions = [
  {
    ...there('caribbean-separated', askedOfTraits(['separated', 'legally separated'])),
    except: { en: LEFT_A_JOB },
  },
  // Read whatever else the label names: "separated from your last employer or your spouse".
  there('caribbean-separated-from', ['Separated from your spouse', 'Separated from my spouse'], {
    words: ['are you', 'i am', "i'm", 'were you', 'have you been', 'have you separated'].flatMap(
      (asked) =>
        [
          ...['spouse', 'husband', 'wife', 'partner', 'married', 'divorced', 'widowed', 'single'],
          ...["child's father", "child's mother", "children's father", "children's mother"],
        ].map((other) => [asked, 'separated', other]),
    ),
  }),
];

/** How a form asks whether the person is in a case. */
const PARTY_TO = [
  ...['are you', 'you are', 'i am', 'were you', 'i was', 'have you been', 'have you ever been'],
  ...['are you currently', 'are you now', 'are you presently', 'are you or have you been'],
  ...['you ever been', 'i have been'],
].flatMap((asked) => [`${asked} a party`, `${asked} party`]);
const CASES = [
  ...['litigation', 'lawsuit', 'lawsuits', 'legal proceeding', 'legal proceedings', 'legal action'],
  ...['legal actions', 'legal case', 'legal cases', 'legal matter', 'legal matters', 'court case'],
  ...['court cases', 'court matter', 'court matters', 'court action', 'court proceedings'],
  ...['proceedings', 'claim', 'claims', 'suit', 'suits', 'dispute', 'disputes', 'arbitration'],
];
/** What a person signs for work: "Are you a party to any non-compete agreement?". */
const AGREEMENTS = [
  'party to any',
  'party to a',
  'party to an',
  'party to the',
  'party to',
].flatMap((party) =>
  ['', 'current', 'existing', 'other', 'written', 'signed', 'union'].flatMap((which) =>
    [
      ...['non-compete', 'noncompete', 'non-competition', 'non-disclosure', 'nondisclosure'],
      ...['non-solicitation', 'non-solicit', 'confidentiality', 'restrictive covenant'],
      ...['restrictive covenants', 'nda', 'ndas', 'agreement', 'agreements', 'contract'],
      ...['contracts', 'employment agreement', 'employment contract', 'collective agreement'],
      'collective bargaining agreement',
      ...['exclusivity', 'covenant', 'covenants'],
    ].map((what) => phrase(party, which, what)),
  ),
);

/** "Attach a photograph of your work" is a portfolio, and any other thing isn't the person either. */
const PHOTOS_OF_THINGS = ['photograph', 'photo'].flatMap((picture) => [
  ...['a', 'an', 'the', 'your', 'any', 'one', 'some', 'work'].map((one) => `${picture} of ${one}`),
  ...['gallery', 'essay', 'album', 'portfolio', 'release'].map((what) => `${picture} ${what}`),
]);

/**
 * What forms in Trinidad and Tobago, Barbados, Grenada and Saint Vincent and the Grenadines ask beyond the
 * questions the English-speaking countries share. The wordings come from the public service forms of three of
 * them, a credit union's form in Trinidad, a work placement form in Saint Vincent and a training form in
 * Grenada; plurals and synonyms were added by hand. They count only on forms for a job in one of the four
 * (`onlyOn`) and take no line out of a resume, so each asks about the person themselves: "Describe your work
 * with young offenders" stays an ordinary question.
 */
const CARIBBEAN_QUESTIONS: Questions = [
  monitoring(
    'caribbean-origin',
    [
      ...HOME_PLACES.flatMap((place) => [
        `${place} of origin`,
        `${place} of birth`,
        `Birth ${place}`,
        `Home ${place}`,
        `Native ${place}`,
        `${place} are you from`,
        `${place} do you come from`,
        `${place} were you born`,
      ]),
      'Where are you from',
      'Country of origin',
      'City of birth',
    ],
    { exact: ['Origin', 'National origin'] },
  ),
  monitoring('caribbean-ethnicity', [], {
    traits: [
      ...['Afro-Trinidadian', 'Afro-Caribbean', 'African-Caribbean', 'Afro-Trinbagonian'],
      ...['Indo-Trinidadian', 'Indo-Caribbean', 'Dougla'],
      ...['Kalinago', 'Black Carib', 'Rastafarian', 'Rastafari'],
      ...['of African descent', 'of East Indian descent', 'of mixed descent'],
    ],
    exact: ['African descent', 'East Indian descent', 'Mixed descent', 'Creed', ...PEOPLES],
  }),
  ...CARIBBEAN_PEOPLES,
  {
    ...monitoring(
      'caribbean-household',
      [
        ...["Spouse's", "Husband's", "Wife's", "Partner's"].flatMap((whose) => [
          `${whose} place of birth`,
          `${whose} maiden name`,
          `${whose} full name`,
          `${whose} full maiden name`,
          `${whose} name`,
        ]),
        // Never "Are you a single point of contact?".
        ...['are you', 'i am', "i'm", 'consider yourself', 'identify as'].map(
          (one) => `${one} single`,
        ),
        ...['parent', 'mother', 'father'].flatMap((one) => askedOfTraits([`single ${one}`])),
        'Living in a common-law',
        'Living common-law',
        'In a common-law',
        'In a visiting relationship',
        'Date of marriage',
        'How many sons',
        'How many daughters',
        'Number of sons',
        'Number of daughters',
        'Ages of sons',
        'Ages of daughters',
        'Name and age of dependents',
        'Name and age of dependants',
        'Names and ages of dependents',
        'Names and ages of dependants',
        'Name and age of children',
        'Persons in your household',
        'People in your household',
        'Head of the household',
        'Your household income',
        'Receiving public assistance',
        'Receive public assistance',
        'Recipient of public assistance',
      ],
      {
        // "Separated" has entries of its own below.
        traits: ['Divorced', 'Widowed', 'Legally separated'],
        exact: [
          ...[
            'Single',
            'Separated',
            'Sons',
            'Daughters',
            'Sons and daughters',
            'Common-law',
            'Common law',
            'Widow',
          ],
          ...['Common-law union', 'Common law union', 'Common-law spouse', 'Common-law partner'],
          ...['Widower', 'Widow(er)', 'Single/Married', 'Married/Single', 'Household size'],
          ...['Household income', 'Public assistance', 'Single/Married/Widow(er)/Divorced'],
        ],
      },
    ),
    except: { en: ['single-handedly', 'single handedly', 'single-handed'] },
  },
  ...SEPARATED,
  monitoring('caribbean-health', [
    'Serious health condition',
    'Serious medical condition',
    'Disabilities which might limit',
    'Disability which might limit',
    'Disabilities that might limit',
    'Have you any disability',
    'Have you any disabilities',
    'Been tested for HIV',
    'HIV test result',
    'Willing to take a pregnancy test',
    'Willing to undergo a medical examination',
    'Willing to undergo a drug test',
  ]),
  there('english-age', ['Age last birthday', 'Age at last birthday', 'Age next birthday']),
  // Merged with the shared ones by the id.
  there(
    'record-of-offences',
    [
      ...['Certificate of good character', 'Police certificate of character', 'Police record'],
      ...['Police certificate of good character', 'Character certificate', 'Driving convictions'],
      ...['Driving conviction', 'Your criminal record', 'Have a criminal record'],
      ...['Demerit points on your', 'Do you have demerit points', 'Do you have any demerit points'],
    ],
    { exact: ['Police certificate', 'Demerit points', 'Criminal record', 'Criminal records'] },
  ),
  there(
    'court-outcomes',
    [
      ...['Summonses pending', 'Summons pending', 'Pending summons', 'Pending summonses'],
      ...['Judgement against you', 'Judgements against you', 'Judgement(s) against you'],
      ...['Judgment against you', 'Judgments against you', 'Judgment(s) against you'],
      'Been a party to any litigation',
      ...['Been party to any litigation', 'Party to any litigation', 'Party to litigation'],
      ...['Charged or convicted', 'Warrants outstanding against you', 'Bound over to keep'],
    ],
    { exact: ['Outstanding warrants'] },
  ),
  // "Are you a party to any pending dispute with an employer?", but not "… to any non-compete agreement?".
  {
    ...there(
      'caribbean-party-to',
      PARTY_TO.map((one) => `${one} to`),
    ),
    except: { en: AGREEMENTS },
  },
  // Read whatever else the label names: "a party to any agreement or lawsuit".
  there('caribbean-court-cases', ['Party to any pending'], {
    words: [
      ...PARTY_TO.map((asked) => [asked]),
      ...['are there', 'is there', 'pending', 'have any'].map((one) => [one, 'against you']),
    ].flatMap((asked) => CASES.map((what) => [...asked, what])),
  }),
  {
    ...there(
      'caribbean-in-court',
      [
        'are you involved in',
        'are you currently involved in',
        'you been involved in',
        'you ever been involved in',
      ].flatMap((asked) =>
        ['any', 'a', 'any pending', 'any current', 'any ongoing', ''].flatMap((which) =>
          [
            ...['litigation', 'lawsuit', 'lawsuits', 'legal proceedings', 'legal action'],
            ...['court case', 'court cases', 'court proceedings'],
          ].map((what) => phrase(asked, which, what)),
        ),
      ),
    ),
    except: { en: ['litigation support'] },
  },
  // The shared entry for the photo knows "Passport photo".
  {
    ...there(
      'caribbean-photo',
      ['attach', 'affix', 'upload', 'provide'].flatMap((one) =>
        ['a', 'your', 'one', 'a recent', 'recent', 'a passport-size', 'a passport-sized'].flatMap(
          (which) => ['photograph', 'photo'].map((what) => phrase(one, which, what)),
        ),
      ),
      {
        exact: [
          ...['Affix photograph', 'Attach photograph', 'Affix photo', 'Attach photo'],
          ...['Passport picture', 'Passport-size picture'],
        ],
      },
    ),
    except: { en: PHOTOS_OF_THINGS },
  },
  // Read before the words above are taken out.
  there(
    'caribbean-photo-of-you',
    ['photograph', 'photo', 'picture'].flatMap((what) =>
      ['yourself', 'you', 'your face', 'the applicant'].map((whom) => `${what} of ${whom}`),
    ),
  ),
];

/**
 * Citizenship of one of the four, of the Caribbean Community or of the Commonwealth, which decides who needs a
 * work permit there. What gives leave to work ("Do you have a CARICOM skills certificate?") is asked.
 */
const caribbeanCitizenship = (
  id: string,
  country: string,
  people: readonly string[],
): Questions => [
  ...citizenship(
    id,
    [
      ...people.flatMap((one) => [one, `${one} citizen`, `${one} national`, `non-${one}`]),
      ...[`citizen of ${country}`, `national of ${country}`, 'citizen by descent'],
      ...['CARICOM national', 'CARICOM citizen', 'non-CARICOM national', 'OECS citizen'],
      ...['OECS national', 'Commonwealth citizen', 'Commonwealth national', 'Belonger'],
      ...['national of a CARICOM', 'citizen of a CARICOM', 'national of an OECS'],
      ...['citizen of an OECS', 'citizen of a Commonwealth', 'returning national'],
      ...['economic citizen', 'permanent resident of a CARICOM', 'foreign national'],
      ...['legal permanent resident', 'permanent resident', 'refugee', 'asylum seeker'],
    ],
    [
      ...people.map((one) => `${one} citizenship`),
      ...['Belonger status', 'Economic citizenship', 'Citizen by investment'],
      ...['Citizen by descent', 'Citizen by marriage', 'Hold a CARICOM passport'],
      ...['Changing your present nationality', 'Change your nationality'],
      ...['Legal permanent resident status', 'Permanent resident status', 'Immigration status'],
      ...WAYS_TO_BE_A_CITIZEN,
    ],
  ),
  ...bareStatuses('caribbean-statuses', [
    ...people,
    ...people.map((one) => `Non-${one}`),
    ...['CARICOM national', 'CARICOM', 'CARICOM/OECS', 'Non-CARICOM', 'OECS national', 'OECS'],
    ...['Commonwealth citizen', 'Foreign national', 'Belonger', 'Resident status'],
    ...['Citizenship and/or resident status', 'Citizenship/resident status'],
  ]),
];

/** The sensitive questions of one of the four packs. */
export const caribbeanQuestions = (id: string, country: string, people: readonly string[]) =>
  joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PARENTS_AND_CASES,
    CARIBBEAN_QUESTIONS,
    caribbeanCitizenship(id, country, people),
  );

const CARDS = [
  ...['ID card', 'I.D. card', 'Identity card', 'Identification card', 'National ID'],
  ...['National ID card', 'National identification card', 'National identity card'],
];
/** Papers whose number every one of the four has. */
const NUMBERED = [
  ...['NIS', 'N.I.S.', 'National Insurance', 'National Insurance Scheme', 'NIB', 'Work permit'],
  ...['Birth certificate', 'Residence permit', 'CSME certificate', 'Skills certificate'],
  ...['CARICOM skills certificate', 'CARICOM certificate', 'Certificate of recognition'],
  ...['CSME skills certificate', 'Social security', 'Credit card', 'Debit card'],
];

/**
 * The ID numbers of one of the four packs. A label that names a number or an account ("NIS number") is
 * never kept on any form; the bare names (`bare`: "NIS", "BIR", "TIN") count only on the country's own,
 * since elsewhere NIS is a computer service and a county's initials.
 */
export const caribbeanIds = (
  id: string,
  people: readonly string[],
  {
    cards = [],
    numbered = [],
    exact = [],
    bare = [],
  }: Partial<Record<'cards' | 'numbered' | 'exact' | 'bare', readonly string[]>>,
): IdFields => {
  const all = [...CARDS, ...cards];
  const names = [...all, 'NIS', 'TIN', ...bare];
  return [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...all),
        ...numbersOf(...all, ...NUMBERED, ...numbered, 'I.D.', 'CARICOM passport'),
        ...['Copy of ID', 'Copy of your ID', 'Copies of ID'],
      ],
      [
        ...people.flatMap((one) => askedInFull(one, ...names, 'ID', 'I.D.')),
        ...['ID or passport', 'ID/passport', 'Passport/ID'],
        ...exact,
      ],
    ),
    {
      id: `${id}-number-names`,
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['I.D. No', 'ID/Passport No', 'ID/NIS number'] },
    },
    ...bareNames(
      `${id}-names`,
      [],
      [
        ...all,
        ...['ID', 'I.D.', 'NIS', 'N.I.S.', 'NIB', 'National Insurance', 'Social security'],
        ...['Two forms of ID', 'Two forms of identification', 'Valid identification'],
        ...['CARICOM passport', 'Work permit no', 'Birth certificate', ...bare],
      ],
    ),
  ];
};
