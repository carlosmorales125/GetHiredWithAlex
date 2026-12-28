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
  'NIB card',
  'NIB smart card',
  "Voter's card",
];

/**
 * The Bahamas. Forms are in English.
 *
 * The law: the Employment Act of 2001 forbids discrimination against employees and applicants by race, creed,
 * sex, marital status, political opinion, age or HIV/AIDS, as the hotel association's summary has it. The Data
 * Protection Act of 2003 wasn't read.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The National Insurance Board (NIB) number: eight digits that tell the year and quarter of birth and the
 *   sex, by a search summary of the board's site, which couldn't be read. No check digit is known.
 * - The tax number (TIN) of employers and any other: no source for its shape.
 *
 * The address: the street, the town or settlement, and the island, which Your details keep as the region.
 * There are no postcodes and no letters to the door: a P.O. Box ("N-1234") is asked.
 *
 * Pay is in Bahamian or US dollars: a label that names neither, or only "$", is asked. That both are in daily
 * use is Alex's own knowledge, with no source read.
 *
 * Read: the Department of Immigration's work permit form and the job portal of the Department of Labour. No
 * Bahamian employer's application form could be read.
 */
export const BS_PACK: CountryPack = {
  code: 'BS',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS, 'NIB number'),
        ...numbersOf(...CARDS, ...CARIBBEAN_NUMBERS),
        ...numbersOf(
          'NIB',
          'N.I.B.',
          'National Insurance',
          'National Insurance Board',
          'Voters card',
          'Spousal permit',
          'Sand Dollar',
        ),
        ...numbersOf(
          'Birth certificate',
          'Work permit',
          'Residence permit',
          'Permanent residence card',
        ),
        'National Insurance Board number',
        'Copy of ID',
        'Copy of your ID',
      ],
      [...caribbeanDocuments('Bahamian', ...CARDS, 'NIB', 'Voter ID', 'TIN')],
    ),
    // These name a number wherever they stand, so an answer to one is never kept.
    {
      id: 'bahamian-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['NIB #', 'N.I.B. #', 'National Insurance #', 'NIB/Passport number'] },
    },
    ...bareNames(
      'bahamian-names',
      [],
      [...CARDS, 'NIB', 'N.I.B.', 'National Insurance', 'Voter ID', 'ID'],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PARENTS_AND_CASES,
    CARIBBEAN_QUESTIONS,
    CARIBBEAN_SKILLS,
    caribbeanCitizenship('bahamian-citizenship', 'the Bahamas', 'Bahamian'),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source on photos or dates of birth. The state's form read is on legal paper of 8½ inches.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.immigration.gov.bs/wp-content/uploads/2018/09/WORK-PERMIT.pdf',
      read: '2026-12-28',
      covers:
        'The work permit form: maiden name, nationality at birth, marital status, health, the address with its settlement, island and P.O. Box',
    },
    {
      url: 'https://jobseekers.bahamas.gov.bs/',
      read: '2026-12-28',
      covers:
        "The Department of Labour's portal: a NIB card, passport or voter's card, a resume and a police record",
    },
    {
      url: 'https://www.bhahotels.com/wp-content/uploads/2009/06/provisions-of-the-employment-act-2001.pdf',
      read: '2026-12-28',
      covers: 'The Employment Act 2001, in a summary: discrimination against applicants',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/bhsEn.pdf',
      read: '2026-12-28',
      covers: 'The address, its P.O. boxes and islands, and that there are no postcodes',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Area_code_242',
      read: '2026-12-28',
      covers: 'Phone numbers',
    },
  ],
  verified: false,
};
