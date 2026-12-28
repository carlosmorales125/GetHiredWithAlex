import { bareNames, citizenship, documentNumbers, PASSPORT_AND_LICENCE } from './en-ng-gh-ph';
import { askedOfTraits, monitoring, there } from './en-questions';
import { askedInFull, WAYS_TO_BE_A_CITIZEN, yourCards } from './en-lr-sl-gm-mt';
import { numbersOf } from './east-africa';
import { CARIBBEAN_PEOPLES, SEPARATED } from './en-tt-bb-gd-vc';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];
type IdFields = CountryPack['idFields'];

/**
 * What the forms of Antigua and Barbuda, Dominica, Saint Kitts and Nevis, and Saint Lucia ask beyond
 * the shared questions (`ENGLISH_FORM_QUESTIONS`), and their ID numbers. Everything here counts only on
 * forms for a job in one of the four (`onlyOn`) and takes no line out of a resume.
 */

/** Parts of the four a family is from. */
const PLACES_OF_A_FAMILY = ['Parish', 'District', 'Village', 'Quarter', 'Island', 'Community'];

export const EASTERN_CARIBBEAN_QUESTIONS: Questions = [
  ...CARIBBEAN_PEOPLES,
  ...SEPARATED,
  monitoring(
    'caribbean-origin',
    [
      ...PLACES_OF_A_FAMILY.flatMap((place) => [
        `${place} of origin`,
        `${place} of birth`,
        `Home ${place}`,
        `Native ${place}`,
        `${place} are you from`,
        `${place} do you come from`,
        `${place} were you born`,
        `${place} is your family from`,
      ]),
      'Where are you from',
      'Your home town',
      'Your hometown',
      'Where were you raised',
      'Where did you grow up',
    ],
    { exact: ['Home town', 'Hometown', 'Home-town', 'Origin', 'Place of origin'] },
  ),
  // Saint Lucia's government and Saint Kitts and Nevis's civil service ask the age so.
  there('caribbean-age', ['Age last birthday', 'Age at last birthday', 'Age next birthday']),
  // "Spouse/Common Law Partner" (Saint Lucia's police), "Wife's maiden name or Husband's name" and
  // "Spouse's nationality at birth" (Saint Kitts and Nevis's civil service).
  there(
    'family-details',
    [
      ...['Common law partner', 'Common-law partner', 'Common law spouse', 'Common-law spouse'],
      ...['Common law husband', 'Common law wife', 'Common-law union', 'Common law union'],
      ...['Spouse', 'Husband', 'Wife', 'Father', 'Mother', 'Partner', 'Parent', 'Guardian'].flatMap(
        (who) =>
          [
            ...['name', 'maiden name', 'full name', 'occupation', 'address', 'employer'],
            ...['nationality', 'place of birth', 'date of birth', 'telephone', 'phone number'],
            ...['telephone number', 'contact number', 'country of birth', 'age'],
          ].flatMap((detail) => [`${who}'s ${detail}`, `${detail} of ${who}`]),
      ),
      'Number of sons',
      'Number of daughters',
      'How many children do you have',
      'Ages of children',
      'Children under 18',
      'Do you live with a partner',
      'Are you living with a partner',
    ],
    {
      exact: [
        ...['Common law', 'Common-law', 'Common law relationship', 'Sons', 'Daughters', 'Children'],
        ...['Sons/Daughters', 'Sons and daughters', 'Number of children (sons/daughters)'],
        ...[
          'Spouse/Common Law Partner',
          'Father',
          'Mother',
          'Parents',
          'Spouse',
          'Husband',
          'Wife',
        ],
        ...['Dependents', 'Dependants', 'Family members'],
      ],
    },
  ),
  // Papers the public services ask with an application.
  there(
    'court-outcomes',
    [
      'Your police record',
      'Certificate of good character',
      'Certificate of character',
      'Police certificate of character',
      'Police certificate of good character',
      'Police record certificate',
      'Do you have a police record',
      'Do you have any police record',
      'Do you have a clean police record',
      'Clean police record',
      'Copy of police record',
      'Copy of your police record',
      'Been arrested',
      'Been charged with',
      'Been charged for',
      'Been detained',
      'Been imprisoned',
      'Been in prison',
      'Been deported',
      'Were you ever deported',
      'Were you deported',
      'Are you a deportee',
      'Pending criminal charges',
      'Criminal charges pending',
      'Any pending criminal',
      'Any pending court',
      'Any criminal case',
      'Any court case pending',
      'Charges pending against you',
      'Charges against you',
      'Found guilty',
      'Been sued',
    ],
    {
      exact: [
        ...['Police record', 'Police certificate', 'Police clearance', 'Good conduct certificate'],
        ...['Character certificate', 'Police report', 'Deportation', 'Arrests', 'Pending cases'],
      ],
    },
  ),
  // The body, as the police of Saint Lucia ask it, and the examination the civil services require.
  monitoring(
    'body-and-blood',
    [
      'Physical examination certificate',
      'Medical examination certificate',
      'Certificate of medical fitness',
      'Medical fitness certificate',
      'Do you have any tattoo',
      'Do you have any tattoos',
      'Do you have tattoos',
      'Do you have any piercing',
      'Do you have any piercings',
      'Do you have any body piercings',
      'Do you have piercings',
      'Have you been vaccinated',
      'Are you vaccinated',
      'Are you fully vaccinated',
      'Do you smoke',
      'Do you drink alcohol',
      'Do you use drugs',
      'Do you use illegal drugs',
      'Do you use any illegal drugs',
      'Do you use marijuana',
      'Have you ever used marijuana',
      'Have you ever used illegal drugs',
      'Are you medically fit',
      'Are you physically fit',
      'Passport size photograph',
      'Passport size photo',
      'Recent photograph',
      'Recent photo',
      'Attach photograph',
      'Attach photo',
      'Colour of eyes',
      'Color of eyes',
      'Colour of hair',
      'Color of hair',
      'Blood group',
      'Blood type',
    ],
    {
      traits: ['HIV positive', 'pregnant', 'a smoker', 'medically fit', 'physically fit'],
      nouns: [
        ...[
          'HIV status',
          'HIV/AIDS status',
          'Vaccination status',
          'Height',
          'Weight',
          'Complexion',
        ],
        ...['Eye colour', 'Eye color', 'Hair colour', 'Hair color', 'Distinguishing marks'],
      ],
      plain: ['Build', 'Tattoo', 'Tattoos', 'Piercings', 'Vaccination'],
      exact: [
        ...['Height/weight', 'Height and weight', 'Height (cm)', 'Weight (kg)', 'Height (ft)'],
        ...[
          'Weight (lbs)',
          'Smoker',
          'Medical certificate',
          'Physical examination',
          'Medical fitness',
        ],
        ...['Tattoos/piercings', 'Tattoos and piercings', 'HIV/AIDS'],
      ],
    },
  ),
  // The belief and the hair and dress that go with it.
  monitoring('caribbean-belief', ['Do you wear dreadlocks', 'Do you have dreadlocks'], {
    traits: ['Rastafarian', 'Rastafari', 'Rasta', 'a church member'],
    exact: ['Dreadlocks', 'Church affiliation'],
  }),
  there(
    'debts',
    [
      'Undischarged bankrupt',
      'Are you bankrupt',
      'Been bankrupt',
      'Declared bankrupt',
      'Adjudged bankrupt',
      'Do you have any debts',
      'Do you have any debt',
      'Do you have any outstanding loan',
      'Do you have any outstanding loans',
      'Do you owe',
      'Your credit history',
      'Your credit report',
    ],
    { exact: ['Bankruptcy', 'Debts', 'Loans', 'Outstanding loans', 'Student loan'] },
  ),
];

/** Statuses told by a citizenship: they are never leave to work, which is asked apart. */
const NATIONALS = [
  ...['CARICOM or OECS', 'OECS or CARICOM', 'CARICOM/OECS', 'OECS/CARICOM'],
  ...['CARICOM national', 'CARICOM citizen', 'citizen of CARICOM', 'national of CARICOM'],
  ...['national of a CARICOM', 'citizen of a CARICOM', 'CARICOM community national'],
  ...['CSME national', 'national of a CSME', 'skilled CARICOM national', 'skilled national'],
  ...['OECS national', 'OECS citizen', 'citizen of an OECS', 'national of an OECS'],
  ...['citizen of the OECS', 'national of the OECS', 'citizen of OECS', 'national of OECS'],
  ...['Commonwealth citizen', 'Commonwealth national', 'citizen of a Commonwealth'],
  ...['belonger', 'non-belonger', 'economic citizen', 'returning national', 'returning resident'],
  ...['foreign national', 'non-national', 'non-citizen', 'permanent resident'],
];
const NATIONALS_ALONE = [
  ...['CARICOM national', 'CARICOM citizen', 'Non-CARICOM national', 'CARICOM/Non-CARICOM'],
  ...['OECS national', 'OECS citizen', 'Non-OECS', 'CSME national', 'Commonwealth citizen'],
  ...['Belonger', 'Non-belonger', 'Belonger status', 'National', 'Non-national', 'Local/Non-local'],
  ...['National/Non-national', 'Citizen/Non-citizen', 'Permanent resident', 'Skilled national'],
  ...['Foreign national', 'Citizen', 'Non-citizen', 'Alien', 'Refugee', 'Deportee'],
];

/** Citizenship of one of the four, of the communities they belong to, or bought. */
export const caribbeanCitizenship = (
  id: string,
  people: readonly string[],
  ...countries: readonly string[]
): Questions => [
  ...citizenship(
    id,
    [
      ...people.flatMap((one) => [one, `${one} citizen`, `${one} national`, `${one} by birth`]),
      ...people.map((one) => `non-${one}`),
      ...countries.flatMap((country) =>
        ['citizen of', 'national of', 'born in'].map((of) => `${of} ${country}`),
      ),
    ],
    [...people.map((one) => `${one} citizenship`), 'Proof of citizenship', ...WAYS_TO_BE_A_CITIZEN],
  ),
  {
    ...there(
      'caribbean-nationals',
      [
        ...askedOfTraits([...NATIONALS, 'refugee', 'asylum seeker']),
        ...[
          ...[
            'How did you acquire',
            'How did you obtain',
            'How was your',
            'Do you hold',
            'Do you have',
          ],
          ...['Year you acquired', 'Date you acquired'],
        ].flatMap((ask) =>
          ['citizenship', 'your citizenship', 'economic citizenship', 'belonger status'].map(
            (what) => `${ask} ${what}`,
          ),
        ),
        'Do you hold a second citizenship',
        'Citizenship by investment holder',
      ],
      {
        exact: [
          ...NATIONALS_ALONE,
          ...people.flatMap((one) => [one, `Non-${one}`, `${one}/Non-${one}`, `${one} national`]),
          ...people.flatMap((one) => [`${one} citizen`, `${one}/CARICOM/Other`]),
          ...['Citizenship by investment', 'Economic citizenship', 'How citizenship was acquired'],
          ...['How was citizenship acquired', 'CARICOM status', 'OECS status', 'Status in country'],
        ],
      },
    ),
    // "Are you a permanent resident or do you hold a work permit?" is about leave to work: asked.
    except: { en: ['permanent resident or', 'resident or do you', 'national or do you'] },
  },
];

/** Cards by their names. A bare "Identity card" is kept on other countries' forms (`bareNames`). */
const CARDS = [
  ...[
    'Identity card',
    'ID card',
    'National ID',
    'National ID card',
    "Voter's card",
    'Voter ID card',
  ],
  ...["Voter's ID", "Voter's ID card", 'Elector identification card', 'Multi-purpose ID card'],
];
/** Papers that carry a number. */
const PAPERS = ['Work permit', 'Residence permit', 'Birth certificate'];

/**
 * The ID numbers of one of the four: what each fund's number is called there (`funds`), names of the
 * number itself (`numbers`), and bare names that mean something else on other countries' forms (`bare`).
 */
export const caribbeanIds = (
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
      ...numbersOf(...CARDS, ...funds, ...PAPERS, 'Social Security', 'NIS'),
      ...numbersOf(
        'CSME certificate',
        'CARICOM skills certificate',
        'CSME skills certificate',
        'CARICOM passport',
        'Visa',
      ),
      ...numbersOf(
        'Taxpayer',
        'Tax account',
        'Permanent residence',
        'Elector',
        'Voter registration',
      ),
      'Copy of ID',
      'Copy of your ID',
      'Social Security card',
    ],
    [
      ...askedInFull(people, ...CARDS, ...funds, 'ID', 'TIN', 'Voter ID'),
      ...['ID or passport', 'ID/passport', 'Passport/ID', 'SSN', 'IBAN', 'SWIFT code'],
      ...['National ID/passport', 'ID (type and number)', 'Credit union account'],
    ],
  ),
  {
    // These name a number wherever they stand, so an answer to one is never kept.
    id: `${names}-number-names`,
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: { en: ['CARICOM passport', 'Elector registration number', ...numbers] },
  },
  ...bareNames(
    `${names}-names`,
    [],
    [...CARDS, 'Social Security', 'Voter ID', 'ID', 'Skills certificate', ...bare],
  ),
];
