import { askedInFull, bareStatuses, WAYS_TO_BE_A_CITIZEN } from './en-lr-sl-gm-mt';
import { citizenship } from './en-ng-gh-ph';
import { monitoring, there } from './en-questions';
import { CARIBBEAN_PEOPLES, SEPARATED } from './en-tt-bb-gd-vc';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];

/** Parts of Jamaica, the Bahamas, Belize and Guyana a family is from. */
const PLACES_OF_A_FAMILY = [
  ...['Parish', 'Village', 'Island', 'Family Island', 'Settlement', 'District', 'Region', 'Town'],
  ...['Community', 'Constituency'],
];

/**
 * What forms in Jamaica, the Bahamas, Belize and Guyana ask beyond the questions shared with other
 * English-speaking countries (`en-questions.ts`, `en-ng-gh-ph.ts`). They count only on forms for a job in one
 * of the four (`onlyOn`) and take no line out of a resume.
 *
 * - The parish, village or island of birth: the National Housing Trust's form in Jamaica asks "Parish of
 *   Birth". Where a family is from also tells the ethnic group in Belize and Guyana.
 * - The communities: Guyana's Prevention of Discrimination Act names the ethnic origin and the indigenous
 *   population. No form that asks them by these names was read.
 * - Unions: the forms of Guyana's Judicial Service Commission list "Common Law Union" as a marital status.
 * - Cases: the same forms ask about civil proceedings, judgments and orders of a court, discharged or not.
 */
export const CARIBBEAN_QUESTIONS: Questions = [
  ...CARIBBEAN_PEOPLES,
  ...SEPARATED,
  monitoring(
    'caribbean-origin',
    [
      ...PLACES_OF_A_FAMILY.flatMap((place) => [
        `${place} of birth`,
        `${place} of origin`,
        `Home ${place}`,
        `Native ${place}`,
        `${place} are you from`,
        `${place} you are from`,
        `${place} do you come from`,
        `${place} were you born`,
        `${place} you were born`,
      ]),
      'Where are you from',
      'Where do you come from',
      'Where were you born',
      'Where you were born',
      'Your home town',
      'Your hometown',
    ],
    { exact: ['Home town', 'Hometown', 'Family Island', 'Birth parish'] },
  ),
  monitoring(
    'caribbean-communities',
    [
      'Belong to an indigenous',
      'Member of an indigenous',
      'Member of the indigenous',
      'Indigenous people do you',
      'Indigenous community do you',
      'Amerindian village do you',
      'Amerindian community do you',
      'Your Haitian',
    ],
    {
      traits: [
        ...['Amerindian', 'Mestizo', 'Creole', 'Kriol', 'Mayan', 'Mennonite', 'Maroon'],
        ...['Indo-Guyanese', 'Afro-Guyanese', 'Indo-Jamaican', 'Afro-Jamaican', 'Rastafarian'],
        ...['Rasta', 'indigenous', 'an indigenous person', 'baptized', 'baptised', 'Haitian'],
        ...['of Haitian descent', 'of indigenous descent', 'of Maya descent', 'a Maya person'],
        ...['of East Indian descent', 'of Indian descent', 'of African descent'],
        ...['of mixed descent', 'of mixed race'],
      ],
    },
  ),
  monitoring(
    'caribbean-union',
    [
      'In a common law union',
      'In a common-law union',
      'In a common law relationship',
      'In a common-law relationship',
      ...['spouse', 'partner', 'husband', 'wife', 'union', 'relationship'].flatMap((who) => [
        `Have a common law ${who}`,
        `Have a common-law ${who}`,
        `Your common law ${who}`,
        `Your common-law ${who}`,
        `Name of common law ${who}`,
        `Name of common-law ${who}`,
      ]),
      'Live with a partner',
      'Living with a partner',
    ],
    {
      // Not "single" as a trait: "Are you a single point of contact for clients?" is about work.
      // "Separated" is read by `SEPARATED`.
      traits: ['divorced', 'widowed', 'legally separated'],
      exact: [
        ...['Single', 'Are you single', 'I am single', 'Are you currently single'],
        ...['Common law union', 'Common-law union', 'Common law', 'Common-law'],
        ...['Common law spouse', 'Common-law spouse', 'Common law partner', 'Common-law partner'],
        ...['Single/Married', 'Married/Single', 'Married or single', 'Single or married'],
      ],
    },
  ),
  // Guyana's Judicial Service Commission asks for ailments, and forms for "Medical Conditions/Disabilities".
  there('caribbean-health', ['Suffer from any ailment', 'Suffering from any ailment'], {
    exact: [
      ...['Medical conditions/disabilities', 'Medical conditions / disabilities', 'Ailments'],
      ...['Medical conditions/ disabilities', 'Medical conditions', 'Medical condition'],
      ...['Disabilities/medical conditions', 'Medical conditions or disabilities', 'Any ailments'],
    ],
  }),
  there(
    'family-details',
    [
      'Do you have kids',
      'Do you have any kids',
      'How many kids',
      'Names of your children',
      'Name of children',
      'Do you have children under',
      'Number of children under',
      'Do your children live',
      "Child's father",
      "Child's mother",
      'Your former spouse',
      "Former spouse's name",
      "Mother's maiden name",
    ],
    { exact: ['Kids', 'Former spouse', 'Child', 'Brothers', 'Sisters'] },
  ),
  // Merged with the shared ones by the id. "How would you handle a police report?" stays a question about work.
  there(
    'record-of-offences',
    [
      ...['Police certificate of character', 'Police character certificate'],
      ...['Your police record', 'Your police report', 'Your police certificate'],
      ...['Copy of police record', 'Copy of your police record', 'Copy of a police record'],
      ...['Valid police record', 'Clean police record', 'Current police record'],
      ...['Recent police record', 'Have a police record', 'Provide a police record'],
      ...['Have a clean police', 'Submit a police record', 'Obtain a police record'],
      ...['Cautioned for', 'Convicted of or cautioned', 'Trouble with the law'],
    ],
    {
      exact: [
        ...['Police record', 'Police report', 'Police certificate', 'Police records'],
        ...['Police clearance', 'Certificate of character', 'Character certificate'],
      ],
    },
  ),
  there(
    'court-outcomes',
    [
      'Civil proceedings ever been instituted',
      'Civil proceedings been instituted',
      'Proceedings instituted against you',
      'Proceedings been instituted against you',
      'Judgment ever been entered against you',
      'Judgment been entered against you',
      'Judgement ever been entered against you',
      'Judgement been entered against you',
      'Judgment against you',
      'Judgement against you',
      'Disobeyed any order',
      'Legal proceedings pending',
      'Proceedings pending against you',
      'Been a party to any legal',
      'Been a party to any civil',
      'Do you have any pending court',
      'Any court matter',
      'Any court matters',
      'Matter before the court',
      'Matters before the court',
      'Been deported',
      'Been refused entry',
      'Been before the court',
      'Been before a court',
    ],
    { exact: ['Court matters', 'Court matter', 'Pending court matters', 'Pending court cases'] },
  ),
  there('dismissals', [
    ...[
      ...['discharged from any employment', 'discharged from employment', 'discharged from a job'],
      ...['discharged from any job', 'dismissed', 'fired', 'terminated', 'asked to resign'],
    ].flatMap((how) => [`You ever been ${how}`, `You been ${how}`, `Were you ${how}`]),
    'Been asked to leave a job',
    'Been forced to resign',
  ]),
];

/** The citizenship of one of the four, and the statuses of the Caribbean Community beside it. */
export const caribbeanCitizenship = (
  id: string,
  country: string,
  people: string,
  ways: readonly string[] = [],
): Questions => [
  ...citizenship(
    id,
    [
      ...[people, `${people} citizen`, `${people} national`, `citizen of ${country}`],
      ...[`national of ${country}`, `${people} by birth`, `${people} by descent`],
      ...[`${people} by registration`, `${people} by marriage`, `non-${people}`],
      ...['CARICOM citizen', 'CARICOM national', 'CSME national', 'OECS citizen', 'OECS national'],
      ...['citizen of a CARICOM', 'national of a CARICOM', 'citizen of CARICOM'],
      ...['national of CARICOM', 'national of another CARICOM', 'citizen of another CARICOM'],
      ...['citizen of the Caribbean Community', 'Commonwealth citizen', 'economic citizen'],
      ...['Commonwealth national', 'citizen of a Commonwealth', 'citizen of the Commonwealth'],
      'Belonger',
    ],
    [
      `${people} citizenship`,
      `Hold a ${people} passport`,
      `Have a ${people} passport`,
      'CARICOM citizenship',
      'Hold a CARICOM passport',
      'Have a CARICOM passport',
      'Citizenship by investment',
      'Citizenship by descent',
      'Citizen by investment',
      'Citizen by descent',
      'Citizen by marriage',
      'Citizenship by marriage',
      'Belonger status',
      'Belongership',
      ...ways,
      ...WAYS_TO_BE_A_CITIZEN,
    ],
  ),
  ...bareStatuses('caribbean-statuses', [
    ...[people, `Non-${people}`, `${people}/Non-${people}`, `${people} citizen`],
    ...['CARICOM citizen', 'CARICOM national', 'CARICOM', 'Non-CARICOM', 'Belonger'],
    ...['Commonwealth citizen', 'Economic citizen', 'CARICOM/Non-CARICOM'],
    `${people}/CARICOM/Other`,
  ]),
];

/** Certificates of the Caribbean Community, exams and mobile accounts, each by its number. */
export const CARIBBEAN_NUMBERS = [
  ...['CARICOM skills certificate', 'CARICOM skilled national certificate', 'CSME certificate'],
  ...['Skills certificate', 'Certificate of recognition'],
  ...['CXC candidate', 'CSEC candidate', 'CAPE candidate', 'CXC registration', 'CSEC registration'],
];

/**
 * Longer ways a form asks for the national documents of the four: "Your TRN", "Jamaican driver's licence",
 * "TRN/Passport number".
 */
export const caribbeanDocuments = (people: string, ...names: readonly string[]): string[] => [
  ...askedInFull(people, ...names, 'ID'),
  ...[`${people} passport`, `${people} driver's licence`, `${people} driver's license`],
  ...[`${people} driving licence`, `Valid ${people} driver's licence`],
  ...['ID or passport', 'ID/passport', 'Passport/ID', 'Copy of passport', 'Copy of your passport'],
];

/** "Do you hold a CSME certificate?": the leave to work of a national of another member state. */
export const CARIBBEAN_SKILLS: Questions = [
  monitoring(
    'caribbean-skills-certificate',
    [
      'CARICOM skilled national',
      'CARICOM skills certificate',
      'Certificate of recognition of CARICOM',
      'Caribbean Community skills qualification',
      'CARICOM skills qualification',
      'Have a CSME',
      'Hold a CSME',
      'Your CSME',
      'Eligible under the CSME',
      'Qualify under the CSME',
      'Work under the CSME',
      'Right of free movement',
      'Your free movement',
    ],
    {
      traits: ['CSME'],
      exact: ['CSME certificate', 'CSME', 'CSME status', 'CSME skills certificate'],
    },
  ),
  // The Central Bank of Belize's form lists "Belizean citizen", "Permanent Resident", "Work Permit".
  there('caribbean-permit-status', ['Legal status to work', 'Your legal status in'], {
    exact: [
      ...['Permanent resident', 'Work permit holder', 'Permanent residence'],
      ...['Legal status', 'Immigration status', 'Residence status'],
    ],
  }),
  // "Decorations, Honours or Other Titles", on the forms of Guyana's Judicial Service Commission.
  there('honorific', [], { exact: ['Decorations', 'Honours', 'Decorations/Honours/Titles'] }),
];
