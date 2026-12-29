import { acrossTheGulf } from './gulf-all';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import {
  arabicCitizenQuestions,
  arabicNumberNames,
  BARE_NAMES,
  PAPERS,
  askedOfApplicant,
  citizenQuestions,
  KW_BH_OM_ARABIC_QUESTIONS,
  KW_BH_OM_QUESTIONS,
  numberNames,
  SHARED_FORM_QUESTIONS,
  SHARED_ID_FIELDS,
} from './ar-kw-bh-om';
import { numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { GULF_QUESTIONS } from './gulf';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

/** What Oman's forms may ask beyond the shared questions. */
const OM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  only('omani-residency', [
    ...['Valid resident card', 'Have a resident card', 'Hold a resident card', 'Labour clearance'],
    ...['Labor clearance', 'Bond with your', 'Registered with the Ministry of Labour'],
    ...['Registered as a job seeker', 'Registered as a jobseeker', 'Job seeker card'],
  ]),
  citizenQuestions('omani-citizenship', 'Omani', 'Oman'),
];
const OM_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere('omani-residency-arabic', [
    'باحث عن عمل مسجل',
    'مسجل كباحث عن عمل',
    'بطاقة باحث عن عمل',
  ]),
  arabicCitizenQuestions('omani-citizenship-arabic', 'عماني', 'عمانية', 'عمان'),
];

/**
 * Oman. Forms are in English and in Arabic (right to left), often with both in one label: `fill/arabic.ts` reads the
 * Arabic ones whole. عمان without vowel marks is also Amman, in Jordan: alone it names neither. One Arabic
 * job form was read, whose issuer isn't known; two employers' forms are known only from search summaries.
 *
 * The law: the Labour Law, Royal Decree 53/2023, counts a dismissal as arbitrary when it is for sex, origin, color,
 * language, religion, creed, social status or disability (art. 12), and forbids job ads that sort people by creed or
 * color (art. 32). The data protection law, 6/2022 (art. 5), wants a permit for data on genes, health, race, sex
 * life, political or religious opinions, philosophical beliefs and convictions.
 *
 * ID numbers (the shapes are for the guard; `ids-kw-bh-om` lists them):
 * - The civil number (الرقم المدني) on the ID card and the resident card: no official length found (eight digits in most
 *   samples), and no check digit.
 * - Social insurance (once PASI, now the Social Protection Fund: names known without a source), passport, labor
 *   card and licence numbers: no source for their shape. No tax number is given to people for income.
 * - Accounts: an IBAN of twenty-three characters (a search summary only).
 *
 * Phones: +968 and eight digits; mobiles from 7 and 9, landlines from 2 (the ITU's bulletin).
 *
 * The address: mail goes to boxes, with three digits above the place (UPU). Your details ask the area and one of the
 * eleven governorates (`FORM_OVERRIDES.OM`). The wilayat under the governorate, the way, the block, the building and the
 * box are asked (`fill/kw-bh-om.ts`).
 */
export const OM_PACK: CountryPack = {
  code: 'OM',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...SHARED_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'omani-number-names',
      ...numberNames(
        [
          ...numbersOf(
            'PASI',
            'SPF',
            'Social protection',
            'Social Protection Fund',
            'Labour clearance',
          ),
          ...['Omani ID', 'Oman ID', 'Civil number/Passport', 'Civil No./Passport No.'],
          ...['Resident card number', 'ID/Resident card'],
          ...['Civil card', 'CR number', 'CR No'],
        ],
        ['Civil card renewals', 'Civil card processing'],
      ),
    },
    {
      id: 'omani-number-names-arabic',
      ...arabicNumberNames([
        'رقم بطاقة المقيم',
        'رقم البطاقة الشخصية',
        'رقم صندوق الحماية الاجتماعية',
        'بطاقة المقيم',
        'البطاقة الشخصية',
      ]),
    },
    only('omani-names', [...PAPERS, ...askedOfApplicant(['PASI', 'SPF', 'CR'])], {
      exact: [...BARE_NAMES, 'PASI', 'SPF', 'Social Protection Fund', 'CR'],
    }),
    onlyThere(
      'omani-names-arabic',
      ['اسم البنك', 'اسم المصرف', 'اسم صاحب الحساب'],
      ['البنك', 'المصرف'],
    ),
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: acrossTheGulf(
    joinLabels(
      ENGLISH_FORM_QUESTIONS,
      SHARED_FORM_QUESTIONS,
      GULF_QUESTIONS,
      KW_BH_OM_QUESTIONS,
      OM_QUESTIONS,
      ARABIC_QUESTIONS,
      KW_BH_OM_ARABIC_QUESTIONS,
      OM_ARABIC_QUESTIONS,
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says not to list the photo, marital status or ID numbers by habit, others the contrary: no
  // review note. A4: not among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://decree.om/2023/rd20230053/',
      read: '2026-12-28',
      covers: 'The Labour Law: art. 12, 23, 28 and 32',
    },
    {
      url: 'https://decree.om/2022/rd20220006/',
      read: '2026-12-28',
      covers:
        'The data protection law: the civil number as personal data (art. 1), and the data that need a permit (art. 5)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/omnEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2026): a box, and three digits on the line above the place',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-OB.1296-2024-OAS-PDF-E.pdf',
      read: '2026-12-28',
      covers: 'Phones: eight digits, mobiles from 7 and 9, landlines from 21 to 26',
    },
    {
      url: 'https://docs.google.com/document/d/1g-0_PVupO3sBvNvSNlPLiffXkTayv4f1/export?format=pdf',
      read: '2026-12-28',
      covers:
        'A job form in Arabic of an unknown employer: الاسم الثلاثي والقبيلة, الرقم المدني, تاريخ الميلاد, رقم الفرصة الوظيفية',
    },
    {
      url: 'https://labeeb.ae/oman-cv-format-jobs-example',
      read: '2026-12-28',
      covers:
        'CVs, a commercial guide: no ID numbers, and no photo or marital status only by habit',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-28',
      covers: 'Paper: US Letter only in the countries it lists, Oman not among them',
    },
  ],
  verified: false,
};
