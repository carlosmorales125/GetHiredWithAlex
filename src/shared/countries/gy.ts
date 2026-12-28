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
  'National identification card',
  'Digital ID',
  'Digital ID card',
  'e-ID card',
  "Voter's ID",
];

/**
 * Guyana. Forms are in English. Its name is no part of French Guiana's (Guyane) or of the Guineas'.
 *
 * The law: the Prevention of Discrimination Act of 1997 forbids discrimination, in recruitment too (section 5), by
 * race, sex, religion, color, ethnic origin, indigenous population, national extraction, social origin,
 * politics, disability, family responsibilities, pregnancy, marital status and age, and forms that ask one
 * applicant what others aren't asked (section 18). The data protection bill of 2023 names as sensitive the
 * ethnic origin, politics, religion, unions, genetic and biometric data, sex life, finances and criminal record;
 * whether the act is in force wasn't found out.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The national ID card, the National Insurance (NIS) number and the tax number (TIN): no source for the
 *   shape of any.
 * - The digital ID of 2026 with its unique number (GUIN, or RIDN for residents): by a search summary only, with
 *   no length.
 *
 * The address: the street, the village or quarter, the town, a seven-digit postcode below it (UPU) and the
 * region, one of ten, which people write by its number ("Region 4"). A village is asked.
 *
 * Pay: a label that names no currency, or only "$", is asked: that some jobs, as in oil, are paid in US dollars is
 * Alex's own knowledge, with no source read.
 *
 * Read: two application forms of the Judicial Service Commission. No private employer's form was found.
 */
export const GY_PACK: CountryPack = {
  code: 'GY',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS, 'NIS number', 'GUIN'),
        ...numbersOf(...CARDS, ...CARIBBEAN_NUMBERS),
        ...numbersOf(
          'NIS',
          'N.I.S.',
          'National Insurance',
          'NIS card',
          'GUIN',
          'GIN',
          'RIDN',
          'GRA TIN',
          'Card access',
          'Document',
          'CJIA pass',
          'MMG',
        ),
        ...numbersOf(
          'Birth certificate',
          'Work permit',
          'Residence permit',
          'Permanent residence card',
        ),
        'Guyana Unique Identification Number',
        'Unique Identification Number',
        'Resident Identification Number',
        'National Insurance Scheme number',
        'Copy of ID',
        'Copy of your ID',
      ],
      [...caribbeanDocuments('Guyanese', ...CARDS, 'NIS', 'GUIN', 'Voter ID', 'TIN')],
    ),
    // These name a number wherever they stand, so an answer to one is never kept.
    {
      id: 'guyanese-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        en: ['GUIN', 'RIDN', 'NIS #', 'TIN #', 'NIS/TIN', 'TIN/NIS', 'NIS and TIN', 'GRA TIN'],
      },
    },
    ...bareNames(
      'guyanese-names',
      [],
      [...CARDS, 'NIS', 'N.I.S.', 'National Insurance', 'Voter ID', 'ID', 'MMG'],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PARENTS_AND_CASES,
    CARIBBEAN_QUESTIONS,
    CARIBBEAN_SKILLS,
    caribbeanCitizenship('guyanese-citizenship', 'Guyana', 'Guyanese'),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source on photos or dates of birth, nor on paper: one of the state's two forms read is on A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://supremecourt.gy/sites/default/files/Application%20Form%20for%20Registrar%20of%20Deeds.pdf',
      read: '2026-12-28',
      covers:
        "An application form of the Judicial Service Commission: nationality, marital status with 'Common Law Union', the family's names, ailments, convictions, cases and judgments",
    },
    {
      url: 'https://mail.supremecourt.gy/sites/default/files/Application%20Form%20for%20Court%20Reporting%20Unit_1.pdf',
      read: '2026-12-28',
      covers: 'Another of its application forms',
    },
    {
      url: 'https://mola.gov.gy//laws/Volume%2018%20Cap.%2091.02%20-%2096.011695529191.pdf',
      read: '2026-12-28',
      covers: 'The Prevention of Discrimination Act (Cap. 99:08): sections 4, 5 and 18',
    },
    {
      url: 'https://mola.gov.gy//bills/DATA%20PROTECTION%20BILL%2020231694715430.pdf',
      read: '2026-12-28',
      covers: 'The data protection bill of 2023: sensitive personal data',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/guyEn.pdf',
      read: '2026-12-28',
      covers: 'The address and the seven-digit postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Regions_of_Guyana',
      read: '2026-12-28',
      covers: 'The ten regions and their numbers',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Guyana',
      read: '2026-12-28',
      covers: 'Phone numbers',
    },
  ],
  verified: false,
};
