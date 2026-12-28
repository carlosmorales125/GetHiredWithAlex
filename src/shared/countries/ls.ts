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

const CITIZEN = ['Mosotho', 'Lesotho citizen', 'citizen of Lesotho', 'Lesotho national'];

/** What Lesotho's forms ask beyond the shared questions. */
const BASOTHO_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // A bank asks the chief to confirm the village; the home village and its chief tell where a family is from.
  only(
    'lesotho-origin',
    [
      ...['Home village', 'Home district', 'Village of origin', 'District of origin'],
      ...['Place of origin', 'Name of chief', 'Name of your chief', "Chief's name"],
      ...['Village chief', 'Area chief', 'Principal chief', 'Who is your chief', "Chief's letter"],
      ...['Letter from your chief', 'Letter from the chief'],
      // Sesotho, from the bank's form.
      'Lebitso la morena',
    ],
    { exact: ['Chief', 'Your chief', 'Headman', 'Morena', 'Chief/Headman', 'Chieftainship'] },
  ),
  ANY_DISABILITIES,
  only(
    'lesotho-citizenship',
    [...askedOfTraits(CITIZEN), ...['Lesotho citizenship', 'Citizenship by', 'Dual citizenship']],
    {
      exact: ['Mosotho', 'Basotho', 'Lesotho citizen', 'Citizen', 'Citizen/Non-citizen'],
      except: orAnotherStatus([...CITIZEN, 'Lesotho citizenship']),
    },
  ),
];

/**
 * Lesotho. Forms are in English; Sesotho is no form language of Alex: a label in it is asked.
 *
 * The law: the Labour Act of 2024 (s. 6, by WageIndicator's summary; the act itself refused to be read)
 * forbids discrimination by race, colour, sex, marital status, pregnancy, religion, political opinion,
 * national extraction, social origin, disability, sexual orientation, age and HIV status. The Data Protection
 * Act of 2011 (read in a summary) makes data on origin, beliefs, opinions, unions, gender, health, sex life,
 * offences and children sensitive.
 *
 * ID numbers (the shapes are for the guard; `ids-ls-sz-ss-sd` lists them). No check digit was found:
 * - The national identity number, on the card of the National Identity Cards Act: no source read gives its
 *   length.
 * - The TIN: ten digits ("123456789-0"), eight in older ones (a commercial guide on the revenue service).
 * - Passport, permit and driving licence numbers: no source for their shape.
 *
 * Phones: +266 and eight digits, with no 0 before them; mobiles 5 and 6, landlines 2.
 *
 * The address: the street or a box, and the town with a three-digit code after it (UPU). Your details ask one
 * of the ten districts too (`FORM_OVERRIDES.LS`), which forms may ask and mail leaves out. The village, the
 * chief's area and a postal address are asked (`fill/lesotho-eswatini-sudans.ts`).
 */
export const LS_PACK: CountryPack = {
  code: 'LS',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...SOUTHERN_DOCUMENT_FIELDS,
    ...SOUTHERN_BANK_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'lesotho-number-names',
      [
        ...numbersOf('National identity', 'National identity card', 'TIN'),
        ...numbersOf('M-Pesa', 'EcoCash', 'Birth certificate'),
        ...['RSL TIN', 'LRA TIN', 'Tax identification number', 'Taxpayer identification number'],
        ...['Nomoro ea boitsibiso', 'Nomoro ya boitsebiso'],
      ],
      { exact: ['M-Pesa', 'EcoCash'] },
    ),
    // "RSL number" is also an Australian veterans' league's.
    only('lesotho-names', [...SOUTHERN_BARE_NAMES.labels, ...numbersOf('RSL', 'LRA')], {
      exact: [...SOUTHERN_BARE_NAMES.exact, 'RSL', 'LRA'],
    }),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    SOUTHERN_AFRICAN_QUESTIONS,
    HOME_LANGUAGE,
    BASOTHO_FORM_QUESTIONS,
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
      url: 'https://www.rsl.org.ls/sites/default/files/2024-06/New%20EMPLOYMENT%20APPLICATION%20FORM%20%20RSL%20%282%29.pdf',
      read: '2026-12-27',
      covers:
        "The revenue service's job application form, the only employer's form read: Title, Surname, Full Names, Date of Birth, Nationality, Passport No, Physical Address, Cell, Alt Cell, disabilities, convictions",
    },
    {
      url: 'https://www.fnb.co.ls/downloads/Lesotho/KYC_Form.pdf',
      read: '2026-12-27',
      covers:
        "A bank's form in English and Sesotho: the chief confirms the name, the ID number and the village a person lives in",
    },
    {
      url: 'https://wageindicator.org/en-ls/work-in-lesotho/labour-law/fair-treatment',
      read: '2026-12-27',
      covers: 'The Labour Act, 2024 (s. 6) and the constitution (s. 18): the grounds, in a summary',
    },
    {
      url: 'https://dataprotection.africa/lesotho/',
      read: '2026-12-27',
      covers: 'The Data Protection Act, 2011: what is sensitive data, in a summary',
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/lesotho-tax-id-guide',
      read: '2026-12-27',
      covers:
        'The TIN: nine digits, a hyphen and one digit, eight in older ones (a commercial guide)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/M-Pesa',
      read: '2026-12-27',
      covers: 'M-Pesa runs in Lesotho',
    },
    {
      url: 'https://www.etl.co.ls/ecocash',
      read: '2026-12-27',
      covers: 'EcoCash, the wallet of Econet Telecom Lesotho',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Lesotho',
      read: '2026-12-27',
      covers: 'Phones: eight digits, mobiles from 5 and 6, landlines from 2',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/lsoEn.pdf',
      read: '2026-12-27',
      covers: 'The address (2004): a box, and three digits after the town ("MASERU 100")',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:LS',
      read: '2026-12-27',
      covers: 'The ten districts',
    },
    {
      url: 'https://africarrieres.com/lesotho/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers:
        'CVs, a commercial guide written with AI: no photo, age, marital status or nationality',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Lesotho not among them',
    },
  ],
  verified: false,
};
