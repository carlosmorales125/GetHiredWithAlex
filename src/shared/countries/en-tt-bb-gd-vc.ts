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
import { ENGLISH_FORM_QUESTIONS, monitoring, there } from './en-questions';
import { joinLabels } from './es-questions';
import { numbersOf } from './east-africa';
import type { CountryPack } from './schema';

type Questions = CountryPack['sensitiveQuestions'];
type IdFields = CountryPack['idFields'];

/** Parts of the islands a person is from: a home there, not where one lives now. */
const HOME_PLACES = ['Parish', 'Village', 'Island', 'Town', 'Community', 'District', 'Borough'];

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
    // Whole labels only: "Are you a Christian counsellor?" is about work.
    exact: [
      ...['African descent', 'East Indian descent', 'Mixed descent', 'Creed'],
      ...['Hindu', 'Muslim', 'Christian', 'East Indian', 'Garifuna'].flatMap((one) => [
        one,
        ...['', 'a ', 'a practicing ', 'a practising '].map((how) => `Are you ${how}${one}`),
      ]),
    ],
  }),
  monitoring(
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
      'Are you single',
      'I am single',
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
      // Never "Are you separated from your last employer?".
      traits: ['Divorced', 'Widowed', 'Legally separated'],
      exact: [
        ...[
          'Single',
          'Separated',
          'Are you separated?',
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
      // Never "a party to any non-compete agreement".
      ...['litigation', 'lawsuit', 'legal proceedings', 'legal action', 'court case'].flatMap(
        (what) => [`Are you a party to any ${what}`, `Are you party to any ${what}`],
      ),
      'Been a party to any litigation',
      ...['Been party to any litigation', 'Party to any litigation', 'Party to litigation'],
      ...['Charged or convicted', 'Warrants outstanding against you', 'Bound over to keep'],
    ],
    { exact: ['Outstanding warrants'] },
  ),
  // The shared entry for the photo knows "Passport photo".
  there('caribbean-photo', ['Photograph of yourself'], {
    exact: [
      ...['Affix photograph', 'Attach a photograph', 'Attach photograph'],
      'Passport picture',
      'Passport-size picture',
    ],
  }),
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
