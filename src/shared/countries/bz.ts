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
const CARDS = ['Identity card', 'ID card', 'National ID', 'Social security card', "Voter's ID"];

/**
 * Belize. Forms are in English. Spanish is spoken by many too, but no form of a Belizean employer in Spanish was
 * found, so its words aren't listed here; Kriol, Garifuna and the Maya languages are no form languages of Alex.
 *
 * The law: the Data Protection Act of 2021 couldn't be read, only a summary that names health, biometric data
 * and political opinions as sensitive. The World Bank's review of 2024 found no provision against discrimination
 * in recruitment.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The Social Security number: nine digits, as a private site quotes the tax service's form.
 * - The tax number (TIN): six digits, and a seventh that checks them, whose rule isn't published (OECD).
 *
 * The address: the street, the town, city or village, and the district, one of six, which Your details keep as
 * the region; there is no postcode (UPU).
 *
 * Pay is in Belize or US dollars: a label that names neither, or only "$", is asked. That both are in daily use
 * is Alex's own knowledge, with no source read.
 *
 * Read: the Central Bank of Belize's online application form.
 */
export const BZ_PACK: CountryPack = {
  code: 'BZ',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS, 'SSB number', 'social security number'),
        ...numbersOf(...CARDS, ...CARIBBEAN_NUMBERS),
        ...numbersOf(
          'SSB',
          'S.S.B.',
          'Social Security',
          'Social Security Board',
          'SSN',
          'SS',
          'NHI',
          'Voter registration',
          'DigiWallet',
          'E-kyash',
        ),
        ...numbersOf(
          'Birth certificate',
          'Work permit',
          'Residence permit',
          'Permanent residence card',
        ),
        'Social Security Board number',
        'Copy of ID',
        'Copy of your ID',
      ],
      [...caribbeanDocuments('Belizean', ...CARDS, 'SSB', 'Social Security', 'Voter ID', 'TIN')],
    ),
    // These name a number wherever they stand, so an answer to one is never kept.
    {
      id: 'belizean-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['SSB #', 'SS #', 'SSN', 'Social Security #', 'SSB/Passport number'] },
    },
    ...bareNames(
      'belizean-names',
      [],
      [
        ...CARDS,
        'SSB',
        'S.S.B.',
        'Social Security',
        'NHI',
        'Voter ID',
        'ID',
        'DigiWallet',
        'E-kyash',
      ],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PARENTS_AND_CASES,
    CARIBBEAN_QUESTIONS,
    CARIBBEAN_SKILLS,
    caribbeanCitizenship('belizean-citizenship', 'Belize', 'Belizean'),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source on photos or dates of birth. CLDR lists Belize among the countries of US Letter.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.centralbank.org.bz/careers/apply-online',
      read: '2026-12-28',
      covers:
        "The Central Bank's application form: date of birth, gender, 'City / Town / Village', legal status to work, relatives at the bank, pay per year, police record, social security card",
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Belize-TIN.pdf',
      read: '2026-12-28',
      covers: 'The TIN: six digits shown and a check digit',
    },
    {
      url: 'https://www.lookuptax.com/docs/docs/tax-identification-number/belize-tax-id-guide',
      read: '2026-12-28',
      covers: 'The Social Security number, from a private site',
    },
    {
      url: 'https://dig.watch/?p=228794',
      read: '2026-12-28',
      covers: 'The Data Protection Act 2021, in a summary',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Belize.pdf',
      read: '2026-12-28',
      covers: 'What the law says, and does not, about discrimination in recruitment',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/blzEn.pdf',
      read: '2026-12-28',
      covers: 'The address, and that there is no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Belize',
      read: '2026-12-28',
      covers: 'The six districts',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Belize',
      read: '2026-12-28',
      covers: 'Phone numbers',
    },
  ],
  verified: false,
};
