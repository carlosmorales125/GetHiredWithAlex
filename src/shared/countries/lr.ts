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
  'Citizen ID card',
  'Biometric ID card',
  "Voter's card",
];

const LIBERIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...citizenship(
    'liberian-citizenship',
    [
      ...['Liberian', 'Liberian citizen', 'Liberian national', 'citizen of Liberia'],
      ...[
        'Liberian by birth',
        'ECOWAS citizen',
        'ECOWAS national',
        'citizen of an ECOWAS',
        'national of an ECOWAS',
        'citizen of ECOWAS',
        'non-Liberian',
      ],
    ],
    ['Liberian citizenship', ...WAYS_TO_BE_A_CITIZEN],
  ),
  ...bareStatuses('west-african-statuses', [
    'Liberian',
    'Non-Liberian',
    'ECOWAS citizen',
    'Liberian/Non-Liberian',
  ]),
];

/**
 * Liberia. Forms are in English. Kpelle, Bassa and the other languages of Liberia are no form languages of
 * Alex.
 *
 * The law: the Decent Work Act of 2015 (section 2.4) protects people who seek work whatever their race,
 * tribe, indigenous group, language, descent, origin, economic status, immigrant status, sex, gender
 * identity or orientation, marital status, family, pregnancy, age, religion, politics, disability, health
 * with HIV, and irrelevant criminal record. No general data protection law was found.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The National Identification Number of the national registry (NIR): no official length was found.
 * - The tax number (TIN): no page that gives its length could be read.
 * - The NASSCORP (social security) number and the voter's card: no source for their shape.
 * "NASSCORP" bare is also an employer, but a box with that label asks the number: never kept.
 *
 * The address: the street, the town after a four-digit postcode ("4000 Buchanan"), and the phone below (UPU).
 * Forms and CV guides ask the county, one of fifteen, which the post leaves out. The district and the
 * community aren't kept apart: asked. "Permanent address" may be the family's: asked.
 *
 * Pay is in Liberian or US dollars: a label that names neither, or only "$", is asked. That both are in
 * daily use is Alex's own knowledge, with no source read.
 *
 * Read: the anti-corruption commission's declaration form (an official's, not an applicant's), a US agency's
 * application form in Monrovia and a CV guide. No Liberian employer's form was found.
 */
export const LR_PACK: CountryPack = {
  code: 'LR',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS),
        ...numbersOf(...CARDS),
        ...numbersOf('NIN', 'NIR', 'NASSCORP', 'Social Security', 'LRA TIN', 'Voter registration'),
        ...numbersOf('Birth certificate', 'Work permit', 'Residence permit', 'Alien permit'),
        ...numbersOf('Mobile money', 'MoMo', 'Orange Money', 'Lonestar MoMo'),
        'National Identification Number',
        'National Biometric Identification',
        'Biometric ID card',
        'Citizen ID card',
        'Mobile money account',
        'Mobile money details',
        'Copy of ID',
        'Copy of your ID',
      ],
      [
        ...askedInFull(
          'Liberian',
          ...CARDS,
          'ID',
          'NIN',
          'NIR',
          'NASSCORP',
          'Voter ID',
          'TIN',
          'Mobile money',
          'Orange Money',
        ),
        'ID or passport',
        'ID/passport',
        'Passport/ID',
      ],
    ),
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'liberian-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['NIN', 'NASSCORP', 'Momo', 'Lonestar MoMo', 'LRA TIN'] },
    },
    ...bareNames(
      'liberian-names',
      [],
      [...CARDS, 'NIR', 'Mobile money', 'Orange Money', 'Voter ID', 'ID'],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PLACE_OF_ORIGIN,
    TRIBE_AND_TONGUE,
    PARENTS_AND_CASES,
    WEST_AFRICAN_QUESTIONS,
    LIBERIAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide, written with AI by its own word, says to leave out the photo and the age. CLDR
  // doesn't list Liberia among the countries of US Letter, but the state's documents read are on it.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://liblaw.org/wp-content/uploads/2023/02/Decent-Work-Act.pdf',
      read: '2026-12-27',
      covers: 'The Decent Work Act 2015: whom it protects when they seek work (section 2.4)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/lbrEn.pdf',
      read: '2026-12-27',
      covers: 'The address, the postcode before the town, and the fifteen counties',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Counties_of_Liberia',
      read: '2026-12-27',
      covers: 'The counties and their capitals',
    },
    {
      url: 'https://lacc.gov.lr/sites/default/files/documents/Assets%20Declaration%20Application%20Form_0.pdf',
      read: '2026-12-27',
      covers:
        "An official's declaration form: place of birth with its county, marital status, citizenship, NIN",
    },
    {
      url: 'https://files.peacecorps.gov/documents/669_FY24_Executive_and_Communication_Assistant_Application_Form__PSC-24-001.docx',
      read: '2026-12-27',
      covers: "A US agency's application form in Monrovia: leave to work in Liberia, referees",
    },
    {
      url: 'https://africarrieres.com/liberia/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers:
        'CVs, from a commercial guide written with AI: city and county, no photo unless asked, no age',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Liberian_dollar',
      read: '2026-12-27',
      covers: 'The Liberian dollar and its history beside the US dollar',
    },
  ],
  verified: false,
};
