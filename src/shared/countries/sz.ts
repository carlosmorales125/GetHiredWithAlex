import { numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import {
  HOME_LANGUAGE,
  only,
  orAnotherStatus,
  SOUTHERN_AFRICAN_QUESTIONS,
  SOUTHERN_BANK_FIELDS,
  SOUTHERN_BARE_NAMES,
  SOUTHERN_DOCUMENT_FIELDS,
} from './southern-africa';
import { ANY_DISABILITIES } from './sudans';

const CITIZEN = [
  ...['Swazi', 'liSwati', 'emaSwati', 'Swazi citizen', 'Swazi national', 'Eswatini citizen'],
  ...['Eswatini national', 'citizen of Eswatini', 'citizen of Swaziland', 'citizen of the Kingdom'],
];

/** What Eswatini's forms may ask beyond the shared questions. */
const SWAZI_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // The chief, the chiefdom (umphakatsi) and the inkhundla tell the community a family belongs to.
  only(
    'eswatini-origin',
    [
      ...['Home chiefdom', 'Home area', 'Home region', 'Home inkhundla', 'Home village'],
      ...['Region of origin', 'Area of origin', 'Place of origin', 'Chiefdom of origin'],
      ...['Village of origin', 'District of origin', 'Name of chief', 'Name of your chief'],
      ...["Chief's name", 'Who is your chief', 'Name of chiefdom', 'Name of your chiefdom'],
      ...['What is your chiefdom', 'Which chiefdom', 'What is your inkhundla', 'Which inkhundla'],
      ...['Name of umphakatsi', 'Name of inkhundla', 'Name of indvuna', "Chief's letter"],
      ...['Letter from your chief', 'Letter from the chief', 'Royal kraal'],
    ],
    {
      exact: [
        ...['Chief', 'Chiefdom', 'Umphakatsi', 'Inkhundla', 'Tinkhundla', 'Indvuna', 'Headman'],
        ...['Your chief', 'Your chiefdom', 'Your inkhundla', 'Your umphakatsi'],
        ...['Chief/Indvuna', 'Inkhundla/Chiefdom', 'Chiefdom/Inkhundla'],
      ],
    },
  ),
  ANY_DISABILITIES,
  only(
    'eswatini-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      ...['Eswatini citizenship', 'Swazi citizenship', 'Citizenship by', 'Dual citizenship'],
      'Citizen by khonta',
    ],
    {
      exact: ['Swazi', 'liSwati', 'Swazi citizen', 'Eswatini citizen', 'Citizen', 'Non-Swazi'],
      except: orAnotherStatus([...CITIZEN, 'Eswatini citizenship', 'Swazi citizenship']),
    },
  ),
];

/**
 * Eswatini, Swaziland until 2018, a name some forms and sites still have. Forms are in English; siSwati is no
 * form language of Alex: a label in it is asked. No employer's form could be read.
 *
 * The law: the Employment Act of 1980 (s. 29) forbids discrimination by race, colour, religion, marital
 * status, sex, national origin and more, read only in a search summary and a commercial guide, since the act
 * refused to be read. The Data Protection Act of 2022 makes data on origin, children, offences, health,
 * beliefs and biometrics sensitive (search summaries only).
 *
 * ID numbers (the shapes are for the guard; `ids-ls-sz-ss-sd` lists them):
 * - The PIN, the personal identity number: thirteen digits with the birth date (one commercial guide).
 * - The TIN: nine digits from 1, with no check digit published (a commercial guide on the revenue service).
 * - The graded tax and provident fund (ENPF) numbers, passports, permits and licences: no source for a shape.
 *
 * Phones: +268 and eight digits, with no 0 before them; mobiles 7, landlines 2 and some 3.
 *
 * The address: the street or a box, the town, and under it a letter and three digits ("MBABANE / H100", UPU).
 * Your details ask one of the four regions too (`FORM_OVERRIDES.SZ`). The inkhundla, the chiefdom and a postal
 * address are asked, or left to the person (`fill/lesotho-eswatini-sudans.ts`).
 */
export const SZ_PACK: CountryPack = {
  code: 'SZ',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...SOUTHERN_DOCUMENT_FIELDS,
    ...SOUTHERN_BANK_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'eswatini-number-names',
      [
        ...numbersOf('PIN', 'National identity', 'Personal identity', 'Personal identification'),
        ...numbersOf('Graded tax', 'ENPF', 'SNPF', 'Provident fund', 'TIN'),
        ...numbersOf('MoMo', 'Mobile money', 'Birth certificate'),
        ...['ERS TIN', 'SRA TIN', 'Tax identification number', 'Taxpayer identification number'],
        ...['Personal identity number', 'Swazi ID', 'Eswatini ID', 'Swaziland ID'],
      ],
      { exact: ['MoMo', 'Graded tax certificate'] },
    ),
    // "SRA number" is also an English lawyer's.
    only('eswatini-names', [...SOUTHERN_BARE_NAMES.labels, ...numbersOf('ERS', 'SRA')], {
      exact: [
        ...SOUTHERN_BARE_NAMES.exact,
        ...['PIN', 'ENPF', 'SNPF', 'Graded tax', 'ERS', 'SRA', 'Mobile money'],
      ],
    }),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    SOUTHERN_AFRICAN_QUESTIONS,
    HOME_LANGUAGE,
    SWAZI_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says to leave out the photo, the age and the marital status. A4: not among CLDR's
  // US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://africarrieres.com/eswatini/en/guide/droit-du-travail/droits-des-travailleurs',
      read: '2026-12-27',
      covers:
        'The grounds on which the Employment Act and the constitution forbid discrimination, a commercial guide written with AI',
    },
    {
      url: 'https://taxdo.com/resources/faq/post/verify-eswatini-tin-ers-vat.md',
      read: '2026-12-27',
      covers: 'The PIN: thirteen digits with the birth date; the TIN (a commercial guide)',
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/eswatini-tax-id-guide',
      read: '2026-12-27',
      covers:
        "The TIN: nine digits from 1, by the revenue service's own check page; no check digit published",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Eswatini',
      read: '2026-12-27',
      covers: 'Phones: eight digits, mobiles from 7, landlines from 2',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/swzEn.pdf',
      read: '2026-12-27',
      covers: 'The address (2018): a letter and three digits under the town ("H100")',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:SZ',
      read: '2026-12-27',
      covers: 'The four regions',
    },
    {
      url: 'https://africarrieres.com/eswatini/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers: 'CVs, a commercial guide written with AI: no photo, age or marital status',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Eswatini not among them',
    },
  ],
  verified: false,
};
