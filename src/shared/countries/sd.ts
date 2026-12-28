import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import { only, orAnotherStatus } from './southern-africa';
import { SUDANS_FORM_QUESTIONS } from './sudans';

const CITIZEN = ['Sudanese', 'Sudanese citizen', 'Sudanese national', 'citizen of Sudan'];

/** What Sudan's forms may ask beyond the shared questions. */
const SUDANESE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Whether the national service was done: a guide to public jobs says applicants must have done it. It tells
  // a person's part in the army, and leaving it to them is Alex's own call.
  only(
    'sudan-national-service',
    [
      ...['National service status', 'Your national service', 'Completed national service'],
      ...['Completed your national service', 'Completed the national service', 'Civic service'],
      ...['National service certificate', 'Exempted from national service'],
      ...['Exemption from national service', 'Performed national service', 'Done national service'],
      ...['Done your national service', 'Compulsory service', 'National service card'],
    ],
    { exact: ['National service', 'National service completed'] },
  ),
  only(
    'sudanese-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      ...['Sudanese citizenship', 'Sudanese by birth', 'Sudanese by naturalization'],
    ],
    {
      exact: ['Sudanese', 'Sudanese citizen', 'Sudanese national'],
      except: orAnotherStatus(CITIZEN),
    },
  ),
];

/** The same in Arabic, on Sudanese forms only. Not checked by a speaker. */
const SUDANESE_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'sudan-national-service-arabic',
    [
      ...['موقف الخدمة الوطنية', 'الموقف من الخدمة الوطنية', 'أداء الخدمة الوطنية'],
      ...['شهادة الخدمة الوطنية', 'أديت الخدمة الوطنية', 'أكملت الخدمة الوطنية'],
      ...['الخدمة الإلزامية', 'الإعفاء من الخدمة الوطنية', 'بطاقة الخدمة الوطنية'],
    ],
    ['الخدمة الوطنية'],
  ),
  onlyThere(
    'sudan-citizenship-arabic',
    ['هل أنت سوداني', 'هل أنتِ سودانية', 'سوداني بالميلاد', 'سوداني بالتجنس'],
    ['سوداني', 'سوداني الجنسية'],
  ),
  onlyThere('sudan-displacement-arabic', ['هل أنت نازح', 'هل أنت لاجئ'], ['نازح', 'لاجئ']),
];

/**
 * Sudan. Forms are in English and in Arabic (right to left), or with both in one label ("Name / الاسم"):
 * `fill/arabic.ts` reads the Arabic ones whole. The country has been at war since 2023, and much of its hiring
 * is by aid organizations. No local employer's form could be read in either language, so the Arabic words are
 * ordinary Modern Standard ones.
 *
 * The law: the constitutional document of 2019 (by WageIndicator's page in Arabic) forbids discrimination by
 * race, color, sex, language, religion, social status, political opinion, disability and regional or ethnic
 * affiliation. The Labour Act of 1997 (read in English) has no article on it. No data protection law was
 * found.
 *
 * ID numbers (the shapes are for the guard; `ids-ls-sz-ss-sd` lists them):
 * - The national number (الرقم الوطني): eleven digits, unique (Landinfo); no structure or check digit found.
 * - Passport, tax and driving licence numbers: no source for their shape.
 *
 * Phones: +249 and nine digits, with a 0 before them inside the country; mobiles 9, landlines 1.
 *
 * The address: the street, and five digits above the town ("11111 / KHARTOUM", UPU). Your details ask the
 * neighborhood (الحي) and one of the eighteen states (الولاية; `FORM_OVERRIDES.SD`). The locality (المحلية), the
 * administrative unit, the block (المربع) and a box are asked (`fill/lesotho-eswatini-sudans.ts`).
 */
export const SD_PACK: CountryPack = {
  code: 'SD',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'sudan-number-names',
      [
        ...numbersOf('National', 'National ID', 'National ID card', 'Civil registry', 'TIN'),
        ...numbersOf('National service', 'Social insurance', 'Pension', 'Bankak'),
        ...['Sudanese ID', 'Sudan ID'],
      ],
      { exact: ['Bankak', 'Bankak account'] },
    ),
    only('sudan-names', [], {
      exact: [
        ...['Bank', 'Bank name', 'Name of bank', 'Account name', 'Mobile money', 'Passport'],
        ...['ID', 'TIN', 'Tax number'],
      ],
    }),
    onlyThere('sudan-numbers-arabic', ['رقم القيد المدني', 'حساب بنكك', 'رقم بنكك'], ['بنكك']),
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: [
    ...joinLabels(
      ENGLISH_FORM_QUESTIONS,
      EAST_AFRICAN_FORM_QUESTIONS,
      SUDANS_FORM_QUESTIONS,
      SUDANESE_FORM_QUESTIONS,
    ),
    ...SUDANESE_ARABIC_QUESTIONS,
    ...ARABIC_QUESTIONS,
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says to leave out the photo and the date of birth unless asked. A4: not among
  // CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://wageindicator.org/ar-sd/work-in-sudan/labour-law/fair-treatment',
      read: '2026-12-27',
      covers:
        'The constitutional document of 2019 (art. 4, 8, 43, 49): the grounds, in a summary in Arabic',
    },
    {
      url: 'https://docs.southsudanngoforum.org/sites/default/files/2016-06/01.A.1.1.%20Labour%20Act%201997-%20Sudan%20-%20OFFICIAL%20VERSION_0.pdf',
      read: '2026-12-27',
      covers: 'The Labour Act, 1997, in English: no article on discrimination',
    },
    {
      url: 'https://www.mohamah.net/law/?p=46583',
      read: '2026-12-27',
      covers:
        'The national civil service act of 2007 in Arabic (a legal site): art. 24, who may be appointed, past sentences, and two percent of the posts for people with disabilities',
    },
    {
      url: 'https://www.ecoi.net/en/file/local/2091073/Report-Sudan-Civil-Registration-ID-documents-and-passports-03032023.pdf',
      read: '2026-12-27',
      covers: 'Landinfo, 2023: the national number of eleven digits, the ID card and the passport',
    },
    {
      url: 'https://sudanembassy.org/national-number/',
      read: '2026-12-27',
      covers: 'The embassy in Washington: the name "National Number" in English',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Sudan',
      read: '2026-12-27',
      covers: 'Phones: nine digits, mobiles from 9, landlines from 1',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/sdnEn.pdf',
      read: '2026-12-27',
      covers: 'The address (2003): five digits on the line above the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:SD',
      read: '2026-12-27',
      covers: 'The eighteen states in English and Arabic',
    },
    {
      url: 'https://africarrieres.com/sudan/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers:
        'CVs, a commercial guide written with AI: no photo, age, date of birth or marital status unless asked',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Sudan not among them',
    },
  ],
  verified: false,
};
