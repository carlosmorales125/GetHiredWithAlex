import { PARENTS_AND_CASES, yourCards } from './en-lr-sl-gm-mt';
import {
  CARIBBEAN_NUMBERS,
  CARIBBEAN_QUESTIONS,
  CARIBBEAN_SKILLS,
  caribbeanCitizenship,
  caribbeanDocuments,
} from './en-jm-bs-bz-gy';
import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  documentNumbers,
  PASSPORT_AND_LICENCE,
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
  'NIDS card',
  'National identification card',
  "Voter's ID",
];

/**
 * Jamaica. Forms are in English. Patois is no form language of Alex.
 *
 * The law: the Data Protection Act of 2020 names as sensitive data genetic and biometric data, filiation or
 * racial and ethnic origin, politics, beliefs, union membership, health, sex life, and alleged offences and
 * proceedings. The World Bank's review of 2024 found no law against discrimination in recruitment by marital
 * status or age. The Disabilities Act of 2014 wasn't read.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The Taxpayer Registration Number (TRN): nine digits, the first "1" for a person and "0" for an organization
 *   (OECD). No rule for a check digit is published. It is on the driver's licence too.
 * - The National Insurance (NIS) number: no source for its shape.
 * - The number of the new national ID (NIDS): nine digits, by a search summary only.
 *
 * The address: number and street, the town ("Kingston 10") and the parish, one of fourteen; there is no
 * postcode (UPU). "Parish" asks the region Your details keep, except "Parish of birth".
 *
 * Pay: a form of the University of the West Indies has the applicant name the currency, so a label that names
 * none, or only "$", is asked.
 *
 * Read: that university's application form (all campuses, 2024, and an older one of Mona) and the National
 * Housing Trust's form for contributions. No private employer's form was found.
 */
export const JM_PACK: CountryPack = {
  code: 'JM',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS, 'TRN', 'NIS number', 'NIDS number'),
        ...numbersOf(...CARDS, ...CARIBBEAN_NUMBERS),
        ...numbersOf(
          'TRN',
          'T.R.N.',
          'NIS',
          'N.I.S.',
          'NIDS',
          'NIN',
          'NHT',
          'National Insurance',
          'National Housing Trust',
          'Electoral',
          'Food handlers permit',
          'JP',
          'Lynk',
        ),
        ...numbersOf(
          'Birth certificate',
          'Work permit',
          'Residence permit',
          'Permanent residence card',
        ),
        'TRN',
        'Tax Registration Number',
        'Taxpayer Registration Number',
        'National Insurance Scheme number',
        'National Identification Number',
        'Copy of ID',
        'Copy of your ID',
      ],
      [...caribbeanDocuments('Jamaican', ...CARDS, 'TRN', 'NIS', 'NIDS', 'Voter ID', 'TIN', 'NHT')],
    ).map((numbers) => ({
      ...numbers,
      // A British teacher's number, which is no ID.
      except: { en: ['Teacher Reference Number (TRN)', 'Teacher Reference Number', 'DfE TRN'] },
    })),
    // Names that mean nothing else in any country: on every form, and on a resume's lines.
    {
      id: 'caribbean-full-names',
      labels: {
        en: [
          ...['Taxpayer Registration Number', 'National Insurance Scheme number'],
          ...['National Insurance Board number', 'National Insurance Corporation number'],
          ...['Medical Benefits Scheme number', 'Guyana Unique Identification Number'],
          ...['Resident Identification Number', 'CARICOM passport number'],
        ],
      },
    },
    // These name a number wherever they stand, so an answer to one is never kept.
    {
      id: 'jamaican-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        en: ['TRN', 'T.R.N.', 'TRN #', 'NIS #', 'TRN/NIS', 'NIS/TRN', 'TRN and NIS', 'NIN'],
      },
    },
    ...bareNames(
      'jamaican-names',
      [],
      [...CARDS, 'NIS', 'N.I.S.', 'NIDS', 'NHT', 'National Insurance', 'Voter ID', 'ID', 'Lynk'],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PARENTS_AND_CASES,
    CARIBBEAN_QUESTIONS,
    CARIBBEAN_SKILLS,
    caribbeanCitizenship('jamaican-citizenship', 'Jamaica', 'Jamaican'),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // An article of the Gleaner's of 2008 has the date of birth on top of a CV, on paper of 8½ by 11 inches. One of
  // 2023 names neither a birth date nor a photo, so there is no note at the review.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.uwi.edu/jobs/sites/jobs/files/2025-05/Application%20For%20Employment%20%28all%20campuses%29.pdf',
      read: '2026-12-28',
      covers:
        'An application form (July 2024): title, nationality, gender, date and country of birth, passport and national ID numbers, home and mailing address, phones, pay with its currency',
    },
    {
      url: 'https://www.mona.uwi.edu/registry/recruit-pdf/UWIEmploymentApplicationForm.pdf',
      read: '2026-12-28',
      covers: 'An older application form of the Mona campus: sex, marital status, place of birth',
    },
    {
      url: 'https://nht.gov.jm/sites/default/files/documents/Vol_Con_AppForm_001_March2024%20V5.6%20Fillable.pdf',
      read: '2026-12-28',
      covers:
        "The National Housing Trust's form: parish of birth, NIS and TRN, 'Parish/ State/ Province'",
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Jamaica-TIN.pdf',
      read: '2026-12-28',
      covers: 'The TRN: nine digits and what the first one says',
    },
    {
      url: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf',
      read: '2026-12-28',
      covers: 'The Data Protection Act 2020: sensitive personal data',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Jamaica.pdf',
      read: '2026-12-28',
      covers: 'What the law says, and does not, about discrimination in recruitment',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/jamEn.pdf',
      read: '2026-12-28',
      covers: 'The address, the parishes, and that there is no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Parishes_of_Jamaica',
      read: '2026-12-28',
      covers: 'The fourteen parishes, and that Kingston and St. Andrew are governed together',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Area_codes_876_and_658',
      read: '2026-12-28',
      covers: 'Phone numbers',
    },
    {
      url: 'https://web2.go-jamaica.com/jobsmart/view_article_details.php?id=289',
      read: '2026-12-28',
      covers: "The Gleaner's advice of 2008 on CVs: date of birth, paper of 8½ by 11 inches",
    },
    {
      url: 'https://jamaica-gleaner.com/article/news/20230516/growth-jobs-increase-your-chances-getting-hired-good-resume-jn-group-hr',
      read: '2026-12-28',
      covers: 'Advice of 2023 on resumes, which names no date of birth and no photo',
    },
  ],
  verified: false,
};
