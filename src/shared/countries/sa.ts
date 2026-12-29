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
  ...['Saudi', 'Saudi citizen', 'Saudi national', 'Saudi Arabian', 'Saudi Arabian citizen'],
  ...['Saudi Arabian national', 'citizen of Saudi Arabia', 'national of Saudi Arabia'],
  ...['citizen of the Kingdom', 'citizen of KSA', 'non-Saudi', 'non Saudi'],
];

/** What Saudi forms may ask beyond the shared questions. */
const SAUDI_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Posts are kept for Saudis (Saudization, Nitaqat), so many forms ask it first.
  only(
    'saudi-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      ...['Saudi citizenship', 'Saudi nationality', 'Saudi by birth', 'Saudi by naturalization'],
      ...['Saudi or non-Saudi', 'Saudi / Non-Saudi', 'Saudi / Expat', 'Saudi or expat'],
      ...['Saudi / Resident', 'Saudi or resident', 'Saudi mother', 'Mother is Saudi'],
      ...['Mother Saudi', 'Father is Saudi', 'Married to a Saudi', 'Saudi husband', 'Saudi wife'],
      ...['Saudi spouse', 'Son of a Saudi', 'Daughter of a Saudi', 'Children of Saudi women'],
      ...[
        'Counted as Saudi',
        'Treated as Saudi',
        'Your Saudization status',
        'Your Saudisation status',
      ],
      ...[
        'Your Nitaqat category',
        'Saudization status',
        'Saudization category',
        'Count towards Saudization',
      ],
      ...['Member of a displaced tribe', 'Displaced tribes'],
    ],
    {
      exact: [
        ...['Saudi', 'Saudi national', 'Saudi citizen', 'Non-Saudi', 'Non Saudi', 'Saudi?'],
        ...['Saudization', 'Saudisation', 'Nitaqat'],
      ],
      // "Saudi national or permitted to work": which status gives leave to work, so it is asked.
      except: orAnotherStatus(CITIZEN).filter((one) => !/saudi (?:or|\/)$/i.test(one)),
    },
  ),
];

/** The same in Arabic, on Saudi forms only. Not checked by a speaker. */
const SAUDI_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'saudi-citizenship-arabic',
    [
      ...['هل أنت سعودي', 'هل أنتِ سعودية', 'هل أنت سعودية', 'هل أنت مواطن سعودي'],
      ...['هل أنتِ مواطنة سعودية', 'هل المتقدم سعودي', 'الجنسية السعودية', 'سعودي بالتجنس'],
      ...['سعودي أو غير سعودي', 'سعودي أم غير سعودي', 'سعودي / غير سعودي', 'سعودي / مقيم'],
      ...['سعودي أم مقيم', 'ابن مواطنة سعودية', 'ابن مواطنة', 'أبناء السعوديات', 'والدتك سعودية'],
      ...['متزوجة من سعودي', 'متزوج من سعودية', 'القبائل النازحة'],
    ],
    ['سعودي', 'سعودية', 'سعودي الجنسية', 'غير سعودي', 'مواطن سعودي', 'السعودة', 'نطاقات'],
  ),
];

/**
 * Saudi Arabia. Forms are in English and in Arabic (right to left), or with both in one label ("Name / الاسم"):
 * `fill/arabic.ts` reads the Arabic ones whole. Read: a university hospital's form in English, a form for seasonal
 * work in Jeddah, and three templates in Arabic; no online form of a bank, an airline, a ministry or an oil company
 * opened, so most labels are ordinary words.
 *
 * The law: article 3 of the Labor Law makes citizens equal in the right to work, without discrimination by gender,
 * disability, age or any other form, in hiring and in advertising a post too. Rules of 2025 on job ads and interviews
 * add marital status, and forbid questions on personal freedoms (both read in law firms' and publishers' notes, the
 * ministry's site didn't answer). The personal data protection law has been fully in force since 14 September 2024;
 * what it calls sensitive (origin, belief, criminal record, health and more) was read only in search results.
 *
 * ID numbers (the shapes are for the guard; `ids-sa-ye` lists them):
 * - The national ID (رقم الهوية الوطنية, السجل المدني) and the residence permit (iqama, رقم الإقامة): ten digits, the first
 *   1 for a citizen and 2 for a resident; the tenth is a check digit whose rule the Interior Ministry gives on request
 *   (the central bank's rulebook). That it is Luhn's comes from libraries only: unverified.
 * - The border number (رقم الحدود): ten digits, by one commercial page. Visa numbers and the social insurance
 *   subscriber's number (GOSI): no reliable source for their shape.
 * - The tax number: ten digits (OECD), and a person mostly uses the ID or residence number.
 *
 * Phones: +966 and nine digits, mobiles from 5 (05 inside the country), landlines 011 to 017.
 *
 * The address: the national address, a building number before the street, an optional unit, an additional number and
 * the district, the postcode and the town (UPU, 2025). Your details keep the building number and the unit apart, the
 * district (الحي) and one of the thirteen regions (المنطقة; `FORM_OVERRIDES.SA`). The additional number, the short
 * address ("RAGI2929") and a post box are asked (`fill/sa-ye.ts`).
 */
export const SA_PACK: CountryPack = {
  code: 'SA',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...SAUDI_YEMENI_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'saudi-number-names',
      [
        ...GULF_NUMBER_NAMES,
        ...['Iqama ID', 'GOSI', 'Absher', 'Muqeem', 'Civil record', 'Civil registry'],
        ...numbersOf('Iqama', 'Iqama ID', 'Saudi ID', 'Saudi National ID', 'GOSI', 'Absher'),
        ...numbersOf(
          'Civil record',
          'Civil registry',
          'Civil ID',
          'Muqeem',
          'Sponsor',
          'Unified',
          'Unified national',
        ),
        ...['Saudi ID', 'Saudi National ID', 'Iqama ID', 'Iqama copy', 'Copy of iqama'],
        ...['Copy of your iqama', 'Upload iqama', 'Upload your iqama', 'Attach iqama'],
        ...['National ID / Iqama', 'ID / Iqama', 'Iqama / ID', 'Iqama / National ID'],
        ...['Iqama or ID', 'ID or Iqama', 'National ID or Iqama', 'Iqama or national ID'],
        ...['Iqama / Passport', 'Passport / Iqama', 'Absher account', 'Absher username'],
        ...['Absher password', 'STC Pay account', 'STC Pay number', 'urpay account'],
      ],
      {
        exact: [
          ...[...GULF_NUMBERS_ALONE, 'Absher', 'STC Pay', 'urpay', 'Muqeem'],
          ...['GOSI', 'GOSI registration', 'Civil record', 'Civil registry'],
        ],
        except: NUMBERS_AT_WORK,
      },
    ),
    only('saudi-names', PAPERS, {
      exact: ACCOUNT_NAMES,
      except: NUMBERS_AT_WORK,
    }),
    {
      ...onlyThere(
        'saudi-numbers-arabic',
        [
          ...GULF_NUMBERS_IN_ARABIC,
          ...['رقم الإقامة', 'رقم إقامة', 'رقم الحدود', 'رقم السجل المدني', 'رقم سجل مدني'],
          ...['رقم التأشيرة', 'رقم التأمينات', 'رقم المشترك', 'الرقم الموحد', 'رقم الهوية الوطنية'],
          ...['رقم الهوية / الإقامة', 'رقم الهوية أو الإقامة', 'الهوية / الإقامة', 'هوية مقيم'],
          ...[
            'الهوية أو الإقامة',
            'صورة الهوية',
            'صورة الإقامة',
            'صورة من الهوية',
            'صورة جواز السفر',
          ],
          ...['رقم هويتك', 'رقم إقامتك', 'رقم جوازك', 'رقم جواز سفرك', 'رقم حسابك', 'حساب أبشر'],
          ...[
            'اسم المستخدم في أبشر',
            'رقم كرت العائلة',
            'رقم سجل الأسرة',
            'رقم الايبان',
            'رخصة الإقامة رقم',
          ],
          ...['رقم رخصة العمل', 'اسم البنك'],
        ],
        ['السجل المدني', 'أبشر', 'البنك', 'الهوية', 'التأمينات الاجتماعية'],
      ),
      except: { ar: IDENTITY_AT_WORK_IN_ARABIC },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: acrossTheGulf([
    ...joinLabels(ENGLISH_FORM_QUESTIONS, SAUDI_YEMENI_QUESTIONS, SAUDI_FORM_QUESTIONS),
    ...GULF_QUESTIONS,
    ...SAUDI_YEMENI_ARABIC_QUESTIONS,
    ...SAUDI_ARABIC_QUESTIONS,
    ...ARABIC_QUESTIONS,
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // One commercial guide: a photo is still usual on CVs sent directly or through an agency, and the date of birth a
  // choice. Others disagree on both, so no note is shown (`common` needs a reputable source). A4 by CLDR.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://hrdf.org.sa/media/eacale2o/labor-low-en.pdf',
      read: '2026-12-28',
      covers:
        'The Labor Law in English (a public fund’s copy): art. 3, citizens equal in the right to work without discrimination by gender, disability, age or any other form, in hiring and in advertising a post too',
    },
    {
      url: 'https://www.legal500.com/intelligence/saudi-arabia/employment-and-hr/new-regulations-for-private-sector-job-advertising-and-interviews',
      read: '2026-12-28',
      covers:
        'The ministry’s rules of 2025 on job ads and interviews: no discrimination by gender, disability, age or marital status',
    },
    {
      url: 'https://www.lexisnexis.com/blogs/ae-legal/b/insights/posts/saudi-arabia-new-labour-regulations-banning-personal-freedom-questions-in-job-interviews',
      read: '2026-12-28',
      covers: 'The same rules: no questions about personal freedoms or a past employer’s secrets',
    },
    {
      url: 'https://cms.law/en/are/legal-updates/one-year-anniversary-saudi-personal-data-protection-law',
      read: '2026-12-28',
      covers: 'The personal data protection law: fully in force since 14 September 2024',
    },
    {
      url: 'https://rulebook.sama.gov.sa/en/node/2420',
      read: '2026-12-28',
      covers:
        'The central bank’s rulebook: ID numbers of ten digits, the first by the kind of person (1 citizens, 2 residents), the tenth a check digit whose rule isn’t given',
    },
    {
      url: 'https://ksaexpats.com/check-your-border-number-online/',
      read: '2026-12-28',
      covers: 'The border number: ten digits, by a commercial page',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/saudi-arabia-tin.pdf',
      read: '2026-12-28',
      covers: 'The tax number (2018): ten digits; persons normally use the ID or residence number',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-28',
      covers: 'The IBAN: SA and twenty-two digits, twenty-four characters',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Saudi_Arabia',
      read: '2026-12-28',
      covers: 'Phones: mobiles 05 and eight digits, landlines 011 to 017, +966',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/sauEn.pdf',
      read: '2026-12-28',
      covers:
        'The national address (2025): the building number and street, the unit, the additional number and district, the postcode above the town, and the short address',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_Saudi_Arabia',
      read: '2026-12-28',
      covers: 'The thirteen regions in English and Arabic',
    },
    {
      url: 'https://medicine.ksu.edu.sa/sites/medicine.ksu.edu.sa/files/imce_images/pgme_forms.pdf',
      read: '2026-12-28',
      covers:
        'A university hospital’s form in English: Saudi ID No. / Iqama No, the names in English and Arabic, religion, the guardian, the sponsor',
    },
    {
      url: 'https://sabbar.com/blog/word-and-pdf-employment-form',
      read: '2026-12-28',
      covers: 'A recruiter’s template in Arabic: الاسم الكامل, الجنسية, الراتب المتوقع (شهريًا)',
    },
    {
      url: 'https://saudilifeguide.com/saudi-cv-format/',
      read: '2026-12-28',
      covers:
        'CVs, a commercial guide: a photo is still usual on CVs sent directly, the date of birth a choice, nationality and iqama status usual',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
