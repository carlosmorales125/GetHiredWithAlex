import { acrossTheGulf } from './gulf-all';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import {
  ACCOUNT_NAMES,
  GULF_NUMBER_NAMES,
  GULF_NUMBERS_IN_ARABIC,
  IDENTITY_AT_WORK_IN_ARABIC,
  PAPERS,
  NUMBERS_AT_WORK,
  GULF_NUMBERS_ALONE,
  SAUDI_YEMENI_ARABIC_QUESTIONS,
  SAUDI_YEMENI_ID_FIELDS,
  SAUDI_YEMENI_QUESTIONS,
} from './ar-sa-ye';
import { numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { GULF_QUESTIONS } from './gulf';
import type { CountryPack } from './schema';
import { only, orAnotherStatus } from './southern-africa';

const CITIZEN = [
  ...['Yemeni', 'Yemeni citizen', 'Yemeni national', 'citizen of Yemen', 'national of Yemen'],
  ...['non-Yemeni', 'non Yemeni'],
];

/** What Yemeni forms may ask beyond the shared questions. */
const YEMENI_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  only(
    'yemeni-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      ...['Yemeni citizenship', 'Yemeni nationality', 'Yemeni by birth', 'Yemeni / Non-Yemeni'],
      ...['Yemeni or non-Yemeni', 'Yemeni mother', 'Yemeni father'],
    ],
    {
      exact: ['Yemeni', 'Yemeni national', 'Yemeni citizen', 'Non-Yemeni', 'Non Yemeni'],
      except: orAnotherStatus(CITIZEN).filter((one) => !/yemeni (?:or|\/)$/i.test(one)),
    },
  ),
  // A country at war: which side, which group and whether displaced are the person's. No form that asks was read.
  only(
    'yemeni-war',
    [
      ...askedOfTraits([
        ...['displaced', 'internally displaced', 'internally displaced person', 'IDP', 'refugee'],
        ...['returnee', 'northerner', 'southerner', 'Houthi', 'Muhamasheen'],
        ...['member of any armed group', 'member of an armed group', 'member of a militia'],
      ]),
      ...['Affiliated with any armed group', 'Affiliation with any party to the conflict'],
      ...[
        'Affiliated with any party to the conflict',
        'Displacement status',
        'You affected by the war',
      ],
      ...['Belong to a marginalized group', 'Belong to a marginalised group'],
    ],
    {
      exact: ['IDP', 'Displaced', 'Muhamasheen', 'Displaced person', 'Returnee', 'Refugee'],
    },
  ),
];

/** The same in Arabic, on Yemeni forms only. Not checked by a speaker. */
const YEMENI_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'yemeni-citizenship-arabic',
    [
      ...['هل أنت يمني', 'هل أنتِ يمنية', 'هل أنت يمنية', 'هل أنت مواطن يمني', 'الجنسية اليمنية'],
      ...['يمني / غير يمني', 'يمني أو غير يمني', 'يمني أم غير يمني'],
    ],
    ['يمني', 'يمنية', 'يمني الجنسية', 'غير يمني'],
  ),
  onlyThere(
    'yemeni-war-arabic',
    [
      ...['هل أنت نازح', 'هل أنتِ نازحة', 'هل أنت نازحة', 'هل أنت لاجئ', 'هل أنت من النازحين'],
      ...['حالة النزوح', 'محافظة النزوح', 'هل أنت من المهمشين', 'هل تنتمي إلى أي جماعة مسلحة'],
      ...['الانتماء إلى جماعة', 'هل تنتمي إلى جماعة'],
    ],
    ['نازح', 'نازحة', 'لاجئ', 'المهمشين', 'نازح / مقيم', 'نازح / مضيف'],
  ),
];

/**
 * Yemen. Forms are in English and in Arabic (right to left), or with both in one label ("Name / الاسم"):
 * `fill/arabic.ts` reads the Arabic ones whole. The country has been at war since 2014, and much of its hiring is by aid
 * organizations, mostly by email or in Google forms that need an account: no whole form of an employer was read, only
 * a template on a legal site and the first page of one organization's. The labels are ordinary words.
 *
 * The law: article 5 of the Labour Code (Law 5 of 1995) gives equal conditions without distinction by sex, age,
 * race, color, belief or language (its text only in search results; the World Bank and the Norwegian Refugee Council
 * read it on sex). No general data protection law was found.
 *
 * ID numbers (the shapes are for the guard; `ids-sa-ye` lists them):
 * - The national number (الرقم الوطني): eleven digits, with the governorate, the office and the sex in it. The two
 *   authorities each run a register, so a person may have two. No check digit found.
 * - Passport, driving licence, tax and social insurance numbers: no source for their shape.
 *
 * Phones: +967 and nine digits, mobiles from 7; landlines 01 to 07 by governorate.
 *
 * The address: the street, the neighborhood and the town; no postcode, and the post goes to boxes (UPU, 2005). Your
 * details ask one of the twenty-two governorates (المحافظة; `FORM_OVERRIDES.YE`). The district (المديرية), the
 * sub-district (العزلة), the village and a box are asked (`fill/sa-ye.ts`).
 */
export const YE_PACK: CountryPack = {
  code: 'YE',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...SAUDI_YEMENI_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'yemeni-number-names',
      [
        ...GULF_NUMBER_NAMES,
        ...numbersOf('Yemeni ID', 'Personal ID', 'Civil registry', 'Social insurance'),
        ...['Personal ID', 'Kuraimi'],
        ...['Yemeni ID', 'Kuraimi account', 'Al Kuraimi account', 'Mobile wallet number'],
      ],
      {
        exact: [
          ...GULF_NUMBERS_ALONE,
          'Personal ID',
          'Kuraimi',
          'Jawali',
          'Floosak',
          'Mobile wallet',
        ],
        except: NUMBERS_AT_WORK,
      },
    ),
    only('yemeni-names', PAPERS, { exact: ACCOUNT_NAMES, except: NUMBERS_AT_WORK }),
    {
      ...onlyThere(
        'yemeni-numbers-arabic',
        [
          ...GULF_NUMBERS_IN_ARABIC,
          ...['رقم البطاقة', 'نوع البطاقة', 'رقم الهوية الشخصية', 'رقم التأمين', 'صورة البطاقة'],
          ...['تاريخ الإصدار', 'جهة الإصدار', 'مكان الإصدار', 'رقم هويتك', 'رقم بطاقتك'],
          ...['رقم جواز سفرك', 'رقم جوازك', 'رقم حسابك', 'حساب الكريمي', 'رقم حساب الكريمي'],
          ...['اسم البنك', 'رقم الإقامة', 'رقم التأشيرة', 'رقم المحفظة', 'صورة جواز السفر'],
        ],
        ['البطاقة الشخصية', 'البطاقة', 'الهوية', 'الكريمي', 'البنك', 'الهوية الشخصية'],
      ),
      except: { ar: IDENTITY_AT_WORK_IN_ARABIC },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: acrossTheGulf([
    ...joinLabels(ENGLISH_FORM_QUESTIONS, SAUDI_YEMENI_QUESTIONS, YEMENI_FORM_QUESTIONS),
    ...GULF_QUESTIONS,
    ...SAUDI_YEMENI_ARABIC_QUESTIONS,
    ...YEMENI_ARABIC_QUESTIONS,
    ...ARABIC_QUESTIONS,
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide to Yemeni CVs was found, so no note is shown. A4 by CLDR.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://wbl.worldbank.org/content/dam/documents/wbl/2020/sep/Yemen.pdf',
      read: '2026-12-28',
      covers:
        'The World Bank’s reading of the Labour Code (2020): discrimination by gender in employment is forbidden (art. 5 and 42)',
    },
    {
      url: 'https://nrc.no/globalassets/pdf/guidelines/guide-to-employment-rights/yemen-employment-rights-guide---english.pdf',
      read: '2026-12-28',
      covers:
        'The Norwegian Refugee Council’s guide: the constitution (art. 41) on equal citizens, and the Labour Code',
    },
    {
      url: 'https://globalprotectioncluster.org/sites/default/files/2025-11/ensuring_inclusive_access_harmonizing_civil_documentation_practices_in_yemen.pdf',
      read: '2026-12-28',
      covers: 'The national number: eleven digits, with the governorate, the office and the sex',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-28',
      covers: 'The IBAN: YE, thirty characters',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Yemen',
      read: '2026-12-28',
      covers: 'Phones: mobiles 70, 71, 73, 77 and 78, landlines 01 to 07, +967',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/yemEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2005): a box and the town, no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Governorates_of_Yemen',
      read: '2026-12-28',
      covers: 'The governorates and the capital’s own area, in English and Arabic',
    },
    {
      url: 'https://www.mohamah.net/law/?p=153024',
      read: '2026-12-28',
      covers:
        'A template of a job application in Arabic on a legal site: الاسم, اللقب, الجنسية, النوع, رقم البطاقة, جهة الإصدار',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
