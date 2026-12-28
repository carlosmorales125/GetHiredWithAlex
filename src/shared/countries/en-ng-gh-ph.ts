import { askedOfTraits, monitoring, there } from './en-questions';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];
type IdFields = CountryPack['idFields'];

/** "Father's occupation", "Fathers occupation" and "Occupation of father", for each pair. */
const ofRelatives = (relatives: readonly string[], details: readonly string[]) =>
  relatives.flatMap((relative) =>
    details.flatMap((detail) => [
      `${relative}'s ${detail}`,
      `${relative}s ${detail}`,
      `${detail} of ${relative}`,
      `${detail} of your ${relative}`,
    ]),
  );

/**
 * What forms in Nigeria, Ghana and the Philippines ask beyond the shared questions
 * (`ENGLISH_FORM_QUESTIONS`): the body and the blood, the family, and what courts and creditors did.
 * They count only on forms for a job in one of the three (`onlyOn`) and take no line out of a resume. A word
 * that essays use too ("genotype analysis") counts as the whole label or asked of the person.
 */
export const BODY_FAMILY_AND_RECORD: Questions = [
  monitoring(
    'body-and-blood',
    [
      'Blood group',
      'Blood type',
      'Rhesus factor',
      'Sickling status',
      'Have you been vaccinated',
      'Are you vaccinated',
      'Are you fully vaccinated',
      'Have you ever tested positive',
      'Do you smoke',
      'Do you drink alcohol',
      'Do you have any tattoo',
      'Do you have any tattoos',
      'Do you have tattoos',
      'Passport photograph',
      'Passport size photograph',
      '2x2 photo',
      '2x2 picture',
      '2 x 2 photo',
      '2 x 2 picture',
      'ID photo',
      'ID picture',
      'Recent photograph',
      'Recent photo',
      'Are you medically fit',
      'Are you physically fit',
      'Are you physically and mentally fit',
      'Colour of eyes',
      'Color of eyes',
      'Colour of hair',
      'Color of hair',
    ],
    {
      traits: ['HIV positive', 'pregnant', 'a smoker', 'physically challenged', 'physically fit'],
      nouns: [
        ...[
          'Genotype',
          'Sickle cell status',
          'Hepatitis status',
          'HIV status',
          'Vaccination status',
        ],
        ...['Height', 'Weight', 'Height and weight', 'Complexion', 'Eye colour', 'Eye color'],
        ...['Physical challenge', 'Physical challenges', 'Physical deformity', 'Physical defect'],
        ...['Hair colour', 'Hair color', 'Distinguishing marks', 'Physical fitness', 'Built'],
      ],
      plain: ['Build', 'Tattoo', 'Tattoos', 'Vaccination'],
      exact: [
        ...['Blood group/genotype', 'Genotype/blood group', 'Height/weight', 'Height & weight'],
        ...['Height (cm)', 'Weight (kg)', 'Height in cm', 'Weight in kg', 'Height in feet'],
        ...['Smoker', 'Medical fitness'],
        ...['Special need', 'Special needs', 'Any special need', 'Any special needs'],
        ...['Do you have any special need', 'Do you have any special needs'],
        ...['Do you have special needs', 'Special needs (if any)', 'Any special need(s)'],
      ],
    },
  ),
  there(
    'family-details',
    [
      ...ofRelatives(
        ['father', 'mother', 'parent', 'spouse', 'husband', 'wife', 'guardian', 'child'],
        [
          ...['occupation', 'profession', 'employer', 'place of work', 'address', 'nationality'],
          ...['religion', 'hometown', 'home town', 'state of origin', 'date of birth', 'age'],
          ...['phone number', 'telephone number', 'contact number', 'mobile number'],
        ],
      ),
      "Your parents' address",
      'Number of siblings',
      'How many siblings',
      'Number of wives',
      'Number of brothers',
      'Number of sisters',
      'How many children',
      'How many wives',
      'How many dependants',
      'How many dependents',
      'Position in the family',
      'Position in family',
      'Birth order',
      'Names and ages of children',
      'Ages of children',
      'Age of children',
      'Are you the breadwinner',
      'Are you an orphan',
      'Are you living with your parents',
      'Do you live with your parents',
      'Living with relatives',
      'Is your father alive',
      'Is your mother alive',
      'Are your parents alive',
      'Family background',
    ],
    {
      exact: [
        ...['Father', 'Mother', 'Parents', 'Parent', 'Spouse', 'Husband', 'Wife', 'Siblings'],
        ...['Brothers and sisters', 'Family details', 'Family members', 'Family information'],
        ...['Family composition', 'Dependant', 'Dependent', 'Next-of-kin', 'NOK', 'Breadwinner'],
      ],
    },
  ),
  there(
    'court-outcomes',
    [
      'Been charged with',
      'Been formally charged',
      'Been criminally charged',
      'Criminally charged',
      'Been charged in court',
      'Been charged to court',
      'Been arraigned',
      'Been arrested',
      'Been detained',
      'Been imprisoned',
      'Been in prison',
      'Been jailed',
      'Served a prison sentence',
      'Found guilty',
      'Been accused of any',
      'Been accused of a',
      'Pending criminal case',
      'Pending criminal cases',
      'Pending criminal charge',
      'Pending criminal charges',
      'Pending case against you',
      'Pending cases against you',
      'Pending charges',
      'Charges pending',
      'Charges against you',
      'Case pending against you',
      'Case in court',
      'Court case against you',
      'Been sued',
      'Under investigation by',
      'Guilty of any',
      'Violation of any law',
      'Dismissed from the public service',
      'Dismissed from public service',
      'Been dishonourably discharged',
      'Been dishonorably discharged',
      'Declared unfit to hold public office',
      'Do you have a criminal case',
      'Do you have any criminal case',
    ],
    { exact: ['Criminal cases', 'Criminal case', 'Pending cases', 'Pending case', 'Arrests'] },
  ),
  there(
    'debts',
    [
      'Undischarged bankrupt',
      'Are you bankrupt',
      'I am bankrupt',
      'Been bankrupt',
      'Declared bankrupt',
      'Adjudged bankrupt',
      'Are you indebted',
      'Are you in debt',
      'Do you have any debts',
      'Do you have any debt',
      'Do you have any outstanding debts',
      'Do you have any outstanding loan',
      'Do you have any outstanding loans',
      'Do you have any existing loan',
      'Do you have any existing loans',
      'Do you owe',
      'Defaulted on a loan',
      'Defaulted on any loan',
      'Student loan repayment',
    ],
    {
      exact: [
        'Bankruptcy',
        'Debts',
        'Loans',
        'Outstanding loans',
        'Existing loans',
        'Student loan',
      ],
    },
  ),
];

/**
 * Where a Nigerian's or a Ghanaian's family comes from. The federal character of appointments in Nigeria
 * and the hometown in Ghana tell the ethnic group: the constitution forbids discrimination by both.
 */
export const PLACE_OF_ORIGIN: Questions = [
  monitoring(
    'place-of-origin',
    [
      ...[
        ...['State', 'LGA', 'L G A', 'Local Government', 'Local Govt', 'Local Government Area'],
        ...['LG', 'LGA/State', 'State/LGA', 'State and LGA', 'State & LGA', 'Town', 'Village'],
        ...['Town/Village', 'Region', 'District', 'Community', 'Ward', 'Zone', 'Constituency'],
        ...['State and Local Government Area', 'State/Local Government', 'Home town', 'Hometown'],
        ...['Area'],
      ].map((place) => `${place} of origin`),
      'State origin',
      'Which state are you from',
      'What state are you from',
      'Which region are you from',
      'What region are you from',
      'Which town are you from',
      'Which tribe are you from',
      'Where are you from originally',
      'Where do you come from',
      'Where do you hail from',
      'Your home town',
      'Your hometown',
      'Indigeneship',
      'Indigene certificate',
      'Certificate of indigene',
      'Certificate of state of origin',
      'Certificate of indigeneship',
      'Letter of identification from',
      'Local government identification letter',
      'Are you an indigene',
      'I am an indigene',
      'Indigene of',
      'Native of',
      'Federal character',
      'Traditional area',
    ],
    {
      nouns: [
        ...['Senatorial district', 'Senatorial zone', 'Geopolitical zone', 'Geo-political zone'],
        ...['Geopolitical region', 'Geo-political region', 'Place of origin', 'Ancestral home'],
        ...['Home region', 'Home district', 'Home state', 'Native place'],
      ],
      exact: [
        ...['Home town', 'Hometown', 'Home-town', 'Village', 'Home village', 'Native village'],
        ...[
          'Indigene',
          'Certificate of origin',
          'Origin',
          'Hometown and region',
          'Hometown/region',
        ],
        ...['Home town/region', 'Home town and region', 'Hometown/district', 'Hometown & region'],
      ],
    },
  ),
];

/** The tribe and the mother tongue, which tell the ethnic group. Languages one speaks are a skill. */
export const TRIBE_AND_TONGUE: Questions = [
  monitoring(
    'tribe-and-tongue',
    [
      'Tribe/ethnic group',
      'Tribe or ethnic group',
      'Ethnic group/tribe',
      'Tribe and language',
      'What tribe',
      'Which tribe',
      'Your tribe',
      'Tribal mark',
      'Tribal marks',
      'Your native language',
      'Your native tongue',
      'Your native dialect',
      'Ethnolinguistic group',
    ],
    {
      nouns: [
        'Tribe',
        'Clan',
        'Mother tongue',
        'Mother language',
        'Native language',
        'Native tongue',
      ],
      exact: [
        'Native dialect',
        'Tribal affiliation',
        'Tribal group',
        'Tribe/clan',
        'Ethnicity/tribe',
      ],
    },
  ),
];

/** How the bare question on a citizenship is asked, without the leave to work beside it. */
export const citizenship = (
  id: string,
  people: readonly string[],
  labels: readonly string[],
): Questions => {
  const statuses = people.filter((one) => /citizen|citizenship/iu.test(one));
  return [
    {
      ...there(id, [...askedOfTraits(people), ...labels]),
      except: {
        en: statuses.flatMap((status) =>
          [' or', '/', ' /', ' resident', ' permanent'].map((next) => `${status}${next}`),
        ),
      },
    },
  ];
};

/** Passports and driving licences by their full names, which no form anywhere should get from Alex. */
export const PASSPORT_AND_LICENCE: IdFields = [
  {
    id: 'passport',
    labels: {
      en: [
        'Passport number',
        'Passport No',
        'International passport number',
        'International passport No',
      ],
    },
  },
  {
    id: 'driver-licence',
    labels: {
      en: ['Driver', 'Drivers', "Driver's", 'Driving'].flatMap((whose) =>
        ['licence', 'license'].flatMap((licence) =>
          ['number', 'No'].map((number) => `${whose} ${licence} ${number}`),
        ),
      ),
    },
  },
];

/**
 * Documents and accounts named by their number, only on these countries' forms. They are no ordinary
 * words anywhere, so an answer to one is never kept (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
 */
export const documentNumbers = (labels: readonly string[], exact: readonly string[]): IdFields => [
  {
    id: 'document-numbers',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'ID card number',
        'ID card No',
        'National ID number',
        'National ID No',
        'National ID card',
        'National Identity Card',
        'National Identification',
        'Government-issued ID',
        'Government issued ID',
        'Government issued identification',
        'Government-issued identification',
        "Voter's ID number",
        "Voter's ID No",
        'Voter ID number',
        'Voter ID No',
        'Voters ID number',
        'Voters ID No',
        "Voter's card number",
        'Voters card number',
        'Voter card number',
        'Tax Identification Number',
        'Taxpayer Identification Number',
        'TIN number',
        'TIN No',
        'Tax ID number',
        'Tax ID No',
        'Type and number of ID',
        'ID type and number',
        'Bank account number',
        'Bank account No',
        'Bank account details',
        'Bank details',
        'Account number',
        ...labels,
      ],
    },
    exact: {
      en: [
        'ID number',
        'ID No',
        'Identification number',
        'Identification No',
        'Identity number',
        'National ID',
        'ID card',
        'Valid ID',
        'Identification',
        'Account No',
        'Bank account',
        'Tax number',
        ...exact,
      ],
    },
  },
];

/** Bare names there that are something else on other countries' forms, such as "PVC", a pipe. */
export const bareNames = (
  id: string,
  labels: readonly string[],
  exact: readonly string[],
): IdFields => [
  {
    id,
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Means of identification', 'Form of identification', 'Type of ID', ...labels] },
    exact: {
      en: [
        ...['TIN', 'Passport', 'International passport', 'Account name', 'Bank', 'Bank name'],
        ...['Name of bank', 'Bank branch', 'ID type'],
        ...["Driver's licence", "Driver's license", 'Drivers licence', 'Drivers license'],
        ...exact,
      ],
    },
  },
];
