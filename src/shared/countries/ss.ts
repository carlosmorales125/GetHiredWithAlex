import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import { only, orAnotherStatus } from './southern-africa';
import { SUDANS_FORM_QUESTIONS } from './sudans';

const CITIZEN = [
  ...['South Sudanese', 'South Sudanese citizen', 'South Sudanese national'],
  ...['citizen of South Sudan', 'national of South Sudan'],
];

/**
 * South Sudan. Forms are in English; Juba Arabic and the other languages are no form languages of Alex. No
 * employer's form could be read: vacancies ask for a letter, a CV, referees and papers by email or by hand,
 * and the United Nations have forms of their own.
 *
 * The law: the Labour Act of 2017 (s. 6, read) covers job applicants, and forbids discrimination by race,
 * tribe or place of origin, national extraction, color, sex, pregnancy, marital status, family
 * responsibilities, age, religion, political opinion, disability, health and HIV status, and union membership.
 * It forbids employers to collect personal data irrelevant to the job (s. 14). No general data protection law
 * was found.
 *
 * ID numbers (the shapes are for the guard; `ids-ls-sz-ss-sd` lists them). No source read gives the length or
 * a check digit of any of them: the nationality certificate, the national identity card and its personal
 * number, the TIN, passports and driving licences.
 *
 * Phones: +211 and nine digits, with a 0 before them inside the country; mobiles 9, landlines 1.
 *
 * The address: no postcode and no format of its own (UPU); mail goes to boxes. Your details ask the residential
 * area and the state (`FORM_OVERRIDES.SS`: ten states and three administrative areas). The county, payam and
 * boma are asked, and a "State" beside them that doesn't say it is where the person lives, since forms ask the
 * four together of the place a family is from (`fill/lesotho-eswatini-sudans.ts`).
 */
export const SS_PACK: CountryPack = {
  code: 'SS',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    // These name a number, a paper or an account wherever they stand: an answer to one is never kept.
    only('south-sudan-number-names', [
      ...numbersOf('Nationality certificate', 'Nationality ID', 'Nationality card', 'National ID'),
      ...numbersOf('National ID card', 'TIN', 'm-GURUSH', 'Voter', 'NilePay'),
      ...['Certificate of nationality number', 'South Sudanese ID'],
    ]),
    only('south-sudan-names', [], {
      exact: [
        ...['Bank', 'Bank name', 'Name of bank', 'Account name', 'Mobile money', 'Passport'],
        ...['ID', 'TIN', 'Nationality certificate', 'Certificate of nationality'],
        ...['Nationality ID', 'Nationality card', 'NIC', 'Personal number'],
      ],
    }),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    EAST_AFRICAN_FORM_QUESTIONS,
    SUDANS_FORM_QUESTIONS,
    [
      only(
        'south-sudanese-citizenship',
        [...askedOfTraits(CITIZEN), 'South Sudanese citizenship', 'South Sudanese by birth'],
        {
          exact: ['South Sudanese', 'South Sudanese citizen', 'South Sudanese national'],
          except: orAnotherStatus(CITIZEN),
        },
      ),
    ],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says both that employers may expect age and nationality and that a photo and a
  // date of birth are left out unless asked: no note. A4: not among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/ssd220638E.pdf',
      read: '2026-12-27',
      covers: 'The Labour Act, 2017: s. 6, the grounds, for job applicants too; s. 14, privacy',
    },
    {
      url: 'https://comms.southsudanngoforum.org/t/coalition-for-humanity-vacancy-announcements/90333',
      read: '2026-12-27',
      covers:
        "An aid organization's vacancy: a letter, a CV with three referees, the Nationality ID and academic papers, by email or by hand in Juba, Pibor or Malakal",
    },
    {
      url: 'https://www.worldbank.org/en/news/feature/2026/07/22/in-the-worlds-youngest-nation-how-do-you-prove-you-exist',
      read: '2026-12-27',
      covers:
        'The Nationality Certificate and the National Identity Card, and how few people have one',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_South_Sudan',
      read: '2026-12-27',
      covers: 'Phones: nine digits, mobiles from 9',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ssdEn.pdf',
      read: '2026-12-27',
      covers: 'The address (2013): a box and the town, with no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:SS',
      read: '2026-12-27',
      covers: 'The ten states, and the administrative areas of Pibor and Ruweng and disputed Abyei',
    },
    {
      url: 'https://africarrieres.com/south-sudan/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers:
        'CVs, a commercial guide written with AI, which contradicts itself on personal details',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, South Sudan not among them',
    },
  ],
  verified: false,
};
