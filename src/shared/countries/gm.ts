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
  'Alien card',
  "Voter's card",
];

const GAMBIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...citizenship(
    'gambian-citizenship',
    [
      ...['Gambian', 'Gambian citizen', 'Gambian national', 'citizen of The Gambia'],
      ...['citizen of Gambia', 'Gambian by birth', 'non-Gambian'],
      ...[
        'ECOWAS citizen',
        'ECOWAS national',
        'citizen of an ECOWAS',
        'national of an ECOWAS',
        'citizen of ECOWAS',
      ],
    ],
    ['Gambian citizenship', 'Proof of citizenship', ...WAYS_TO_BE_A_CITIZEN],
  ),
  ...bareStatuses('west-african-statuses', ['Gambian', 'Non-Gambian', 'ECOWAS citizen']),
];

/**
 * The Gambia. Forms are in English. Mandinka, Fula, Wolof and the other languages of The Gambia are no form
 * languages of Alex.
 *
 * The law: the Labour Act of 2023 (section 177) forbids an employer to discriminate against an employee or
 * a prospective one by race, color, creed, gender, language, religion, politics, nationality, ethnic or
 * social origin, disability, pregnancy or mental status, and section 178 by HIV or another
 * noncommunicable disease, hiring included. The data protection and privacy bill of 2024 names as special:
 * genetic and biometric data, offenses, racial or ethnic origin, politics, union membership, religion,
 * health and gender. A law firm's review calls it an act of 2025; the act's own text wasn't found.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The National Identification Number (NIN): eleven digits, the first six from the birthday (Canada's
 *   immigration board, from the registry's own site).
 * - The tax number and the SSHFC (social security) number: no source for their shape.
 *
 * The address: the number and street and the town, no postcode (UPU). Forms ask the region, the district and
 * the settlement: the region is kept, the others are asked. The digital address some offices print
 * ("F84H+5HM", a plus code) isn't kept: asked.
 *
 * Read: a ministry's training application form. The Public Service Commission's and the regulator's job
 * application forms couldn't be opened, and no private employer's was found.
 */
export const GM_PACK: CountryPack = {
  code: 'GM',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS),
        ...numbersOf(...CARDS),
        ...numbersOf('NIN', 'SSHFC', 'Social Security', 'GRA TIN', 'Voter registration'),
        ...numbersOf('Birth certificate', 'Work permit', 'Residence permit'),
        ...numbersOf('Residential permit', 'Alien ID', 'Alien card'),
        ...numbersOf('Mobile money', 'QMoney', 'Afrimoney', 'Wave'),
        'National Identification Number',
        'Biometric ID card',
        'Mobile money account',
        'Mobile money details',
        'Copy of ID',
        'Copy of your ID',
      ],
      [
        ...askedInFull(
          'Gambian',
          ...CARDS,
          'ID',
          'NIN',
          'SSHFC',
          'Alien ID',
          'Voter ID',
          'TIN',
          'Mobile money',
          'QMoney',
          'Afrimoney',
        ),
        'ID or passport',
        'ID/passport',
        'Passport/ID',
      ],
    ),
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'gambian-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['NIN', 'SSHFC', 'QMoney', 'GRA TIN', 'Alien ID'] },
    },
    ...bareNames(
      'gambian-names',
      [],
      [...CARDS, 'Mobile money', 'Afrimoney', 'Voter ID', 'Voters card', 'ID'],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PLACE_OF_ORIGIN,
    TRIBE_AND_TONGUE,
    PARENTS_AND_CASES,
    WEST_AFRICAN_QUESTIONS,
    GAMBIAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide, written with AI by its own word: no photo unless asked, no age. The state's
  // documents read are on US Letter, a word processor's default; CLDR gives A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://motie.gov.gm/wp-content/uploads/2024/11/Labour-Act-2023.pdf',
      read: '2026-12-27',
      covers: 'The Labour Act 2023: discrimination in hiring too (sections 177, 178)',
    },
    {
      url: 'https://assembly.gm/documents/364/download',
      read: '2026-12-27',
      covers: 'The Data Protection and Privacy Bill 2024: special categories of personal data',
    },
    {
      url: 'https://www.techhiveadvisory.africa/insights/review-of-gambias-personal-data-protection-and-privacy-act-2025',
      read: '2026-12-27',
      covers: "A firm's review of the act of 2025",
    },
    {
      url: 'https://www.ecoi.net/en/document/1114724.html',
      read: '2026-12-27',
      covers: 'The National Identification Number: eleven digits, six from the birthday',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/gmbEn.pdf',
      read: '2026-12-27',
      covers: 'The address: number, street and town, with no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Subdivisions_of_the_Gambia',
      read: '2026-12-27',
      covers: 'The regions, the city of Banjul, the municipality of Kanifing and the districts',
    },
    {
      url: 'https://mogcsw.gov.gm/wp-content/uploads/2025/02/PDF-SWEDD-SMALL-GRANT-TRAINING-APPLICATION-FORM-FOR-NON-GAMBIA-SOCIAL-REGISTRY-APPLICANTS-Copy.pdf',
      read: '2026-12-27',
      covers: "A ministry's application form for a training: region, district, settlement, birth",
    },
    {
      url: 'https://africarrieres.com/gambia/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers: 'CVs, from a commercial guide written with AI: no photo, age or marital status',
    },
  ],
  verified: false,
};
