import {
  bareStatuses,
  PARENTS_AND_CASES,
  askedInFull,
  yourCards,
  WAYS_TO_BE_A_CITIZEN,
  WEST_AFRICAN_QUESTIONS,
} from './en-lr-sl-gm-mt';
import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
  PLACE_OF_ORIGIN,
  TRIBE_AND_TONGUE,
} from './en-ng-gh-ph';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { numbersOf } from './east-africa';
import type { CountryPack } from './schema';

/** Cards by their names. A bare "Identity card" is kept on other countries' forms (`bareNames`). */
const CARDS = [
  'Identity card',
  'ID card',
  'National ID',
  'Biometric ID card',
  'Multipurpose ID card',
  "Voter's card",
];

const SIERRA_LEONEAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...citizenship(
    'sierra-leonean-citizenship',
    [
      ...['Sierra Leonean', 'Sierra Leonean citizen', 'Sierra Leonean national'],
      ...['citizen of Sierra Leone', 'Sierra Leonean by birth', 'non-Sierra Leonean'],
      ...[
        'ECOWAS citizen',
        'ECOWAS national',
        'citizen of an ECOWAS',
        'national of an ECOWAS',
        'citizen of ECOWAS',
      ],
    ],
    ['Sierra Leonean citizenship', ...WAYS_TO_BE_A_CITIZEN],
  ),
  ...bareStatuses('west-african-statuses', [
    'Sierra Leonean',
    'Non-Sierra Leonean',
    'ECOWAS citizen',
  ]),
];

/**
 * Sierra Leone. Forms are in English. Krio, Mende, Temne and the other languages of Sierra Leone are no
 * form languages of Alex.
 *
 * The law: the Employment Act of 2023 calls discrimination a distinction by color, disability, political
 * opinion, national extraction, marriage, pregnancy, race, religion, sexuality, sex, union membership or
 * social origin that impairs equality of opportunity in employment, and makes it an offense to
 * discriminate against a worker by race, religion, gender, HIV, politics, region, marriage, age,
 * disability or ethnicity. Whether that second list protects applicants isn't said. A data protection
 * bill was validated in November 2025; no source says it is law.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The National Identification Number of the civil registry (NCRA): one newspaper says eleven digits, no
 *   official text was found.
 * - The NASSIT (social security) number, the tax number and the voter's card: no source for their shape.
 * "NASSIT" bare is also an employer, but a box with that label asks the number: never kept.
 *
 * The address: the number and street, the part of town, and the town; no postcode (UPU). The district, one
 * of sixteen, is kept as the region. The chiefdom under it tells where a family is from: the person's. The
 * province isn't kept: asked.
 *
 * Pay: a new leone (SLE) is worth 1,000 old ones (SLL), which stopped being legal tender in 2024. "Leones"
 * and "Le" are the new ones.
 *
 * Read: the anti-corruption commission's recruitment survey, which asks the gender and age group, and a CV
 * guide. No Sierra Leonean employer's application form could be read.
 */
export const SL_PACK: CountryPack = {
  code: 'SL',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS),
        ...numbersOf(...CARDS),
        ...numbersOf('NIN', 'NCRA', 'NASSIT', 'NASSIT ID', 'Social Security', 'NRA TIN'),
        ...numbersOf('Voter registration', 'Birth certificate', 'Work permit', 'Residence permit'),
        ...numbersOf('Mobile money', 'MoMo', 'Orange Money', 'Afrimoney'),
        'National Identification Number',
        'Biometric ID card',
        'Multipurpose ID card',
        'Multi-purpose ID card',
        'Mobile money account',
        'Mobile money details',
        'Copy of ID',
        'Copy of your ID',
      ],
      [
        ...askedInFull(
          'Sierra Leonean',
          ...CARDS,
          'ID',
          'NIN',
          'NCRA',
          'NASSIT',
          'Voter ID',
          'TIN',
          'Mobile money',
          'Orange Money',
          'Afrimoney',
        ),
        'ID or passport',
        'ID/passport',
        'Passport/ID',
      ],
    ),
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'sierra-leonean-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['NIN', 'NASSIT', 'Momo', 'NRA TIN'] },
    },
    ...bareNames(
      'sierra-leonean-names',
      [],
      [...CARDS, 'NCRA', 'Mobile money', 'Orange Money', 'Afrimoney', 'Voter ID', 'ID'],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PLACE_OF_ORIGIN,
    TRIBE_AND_TONGUE,
    PARENTS_AND_CASES,
    WEST_AFRICAN_QUESTIONS,
    SIERRA_LEONEAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide calls the date of birth common, but says itself that AI helped write it: no
  // reputable source, so no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/sie223892.pdf',
      read: '2026-12-27',
      covers: 'The Employment Act 2023: what discrimination is, and the offense against workers',
    },
    {
      url: 'https://moice.gov.sl/?p=1915',
      read: '2026-12-27',
      covers: 'The data protection bill of 2025, validated and not yet a law',
    },
    {
      url: 'https://thecalabashnewspaper.com/?p=46831',
      read: '2026-12-27',
      covers: 'The National Identification Number and its card, for citizens and others',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/sleEn.pdf',
      read: '2026-12-27',
      covers: 'The address: number, street and town, with no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Sierra_Leone',
      read: '2026-12-27',
      covers: 'The sixteen districts since 2017, their provinces, and the chiefdoms',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Sierra_Leonean_leone',
      read: '2026-12-27',
      covers: 'The new leone of 2022 and the end of the old one',
    },
    {
      url: 'https://anticorruption.gov.sl/en_GB/survey/print/recruitment-form-5',
      read: '2026-12-27',
      covers: "A public body's recruitment survey: university, gender, age group",
    },
    {
      url: 'https://africarrieres.com/sierra-leone/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers: 'CVs, from a commercial guide written with AI: date of birth and nationality',
    },
  ],
  verified: false,
};
