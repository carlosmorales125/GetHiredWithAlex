import {
  citizensInArabic,
  citizensOf,
  JO_PS_LB_ARABIC_QUESTIONS,
  JO_PS_LB_NUMBER_NAMES,
  JO_PS_LB_NUMBERS_ALONE,
  JO_PS_LB_NUMBERS_ALONE_IN_ARABIC,
  JO_PS_LB_NUMBERS_IN_ARABIC,
  JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC,
  JO_PS_LB_QUESTIONS,
  JO_PS_LB_WORDS,
  withReleasesAtWork,
} from './ar-jo-ps-lb';
import { LY_MR_SO_ARABIC_QUESTIONS, LY_MR_SO_QUESTIONS } from './ar-ly-mr-so';
import {
  ACCOUNT_NAMES,
  IDENTITY_AT_WORK_IN_ARABIC,
  NUMBERS_AT_WORK,
  PAPERS,
  SAUDI_YEMENI_ARABIC_QUESTIONS,
  SAUDI_YEMENI_ID_FIELDS,
  SAUDI_YEMENI_QUESTIONS,
} from './ar-sa-ye';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { GULF_QUESTIONS } from './gulf';
import { acrossTheGulf } from './gulf-all';
import { withNorthAfricanHome } from './north-african-home';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

/**
 * Libya. Forms are in Arabic (right to left) and in English, or with both in one label. Two were read: the Libyan
 * Academy's staff form in Arabic, whose "الاسم واللقب" shows that اللقب is the family name there, and an EU mission's
 * application form in English with the name in Arabic beside it. No oil company's or other private employer's was found.
 *
 * The law: article 3 of the Labour Relations Law (Law 12 of 2010, read in English) has candidates chosen without
 * distinction by union membership, social origin or any other ground of discrimination, article 24 gives women and men
 * equal terms, and its part on public employees names sex, age, nationality, religion, color and race. No general data
 * protection law was found.
 *
 * ID numbers (read by their labels only: no guard in `harness/guards` knows their shapes yet):
 * - The national number (الرقم الوطني, Law 8 of 2014): twelve digits, the first 1 for a man and 2 for a woman, then the
 *   year of birth and a serial. The last one checks the others; the law doesn't give its rule.
 * - The family booklet (كتيب العائلة), passport, tax and social security numbers: no source for their shape.
 *
 * Phones: +218, mobiles nine digits from 91 to 95, written 091 at home; Tripoli's landlines from 21.
 *
 * The address: the street, then the town, with no postcode (UPU: "Av. Al Ghazaly 12 / TRIPOLI"). Your details ask one of
 * the twenty-two districts (شعبية; `FORM_OVERRIDES.LY`). The municipality (البلدية), its branch, a quarter of a village
 * and a P.O. box are asked (`fill/ly-mr-so.ts`).
 */
export const LY_PACK: CountryPack = {
  code: 'LY',
  languages: ['ar'],
  formLanguages: ['ar', 'en'],
  idFields: [
    ...SAUDI_YEMENI_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'libyan-number-names',
      [
        ...JO_PS_LB_NUMBER_NAMES,
        ...numbersOf('Libyan ID', 'Libyan national', 'Family book', 'Family booklet'),
        ...numbersOf('Family paper', 'Social Security Fund', 'Civil status'),
        ...['Libyan ID', 'Family book number'],
      ],
      { exact: [...JO_PS_LB_NUMBERS_ALONE], except: NUMBERS_AT_WORK },
    ),
    // MobiCash, Sadad and Edfali are payment services known from general knowledge only.
    only('libyan-names', [...PAPERS, 'Social security'], {
      exact: [...ACCOUNT_NAMES, 'MobiCash', 'Sadad', 'Edfali'],
      except: [
        ...NUMBERS_AT_WORK,
        ...['social security law', 'social security filings', 'social security contributions'],
      ],
    }),
    {
      ...onlyThere(
        'libyan-numbers-arabic',
        [
          ...JO_PS_LB_NUMBERS_IN_ARABIC,
          ...['رقم كتيب العائلة', 'رقم الكتيب', 'رقم القيد', 'رقم قيد العائلة', 'رقم ورقة العائلة'],
          ...[
            'الرقم المضمون',
            'الرقم الضماني',
            'رقمك الضماني',
            'موبي كاش',
            'رقم البطاقة التعريفية',
          ],
        ],
        [
          ...JO_PS_LB_NUMBERS_ALONE_IN_ARABIC,
          ...['البطاقة', 'الهوية', 'المصرف', 'اسم المصرف', 'الهوية الشخصية', 'هوية', 'المحفظة'],
          ...['البطاقة الشخصية', 'الضمان', 'ادفع لي', 'سداد'],
        ],
      ),
      except: { ar: [...IDENTITY_AT_WORK_IN_ARABIC, ...JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC] },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: withNorthAfricanHome(
    withReleasesAtWork(
      acrossTheGulf([
        ...joinLabels(ENGLISH_FORM_QUESTIONS, SAUDI_YEMENI_QUESTIONS, JO_PS_LB_QUESTIONS),
        ...LY_MR_SO_QUESTIONS,
        ...JO_PS_LB_WORDS,
        citizensOf('libyan-citizenship', 'Libyan', 'Libya'),
        ...GULF_QUESTIONS,
        ...SAUDI_YEMENI_ARABIC_QUESTIONS,
        ...JO_PS_LB_ARABIC_QUESTIONS,
        ...LY_MR_SO_ARABIC_QUESTIONS,
        citizensInArabic('libyan-citizenship-arabic', 'ليبي', [
          ...['من أم ليبية', 'أم ليبية', 'والدتك ليبية', 'أب ليبي', 'ليبي بالتجنس'],
        ]),
        ...ARABIC_QUESTIONS,
      ]),
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide to Libyan resumes was found that could be checked, so no note is shown. A4: not among CLDR's Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://security-legislation.ly/latest-laws/law-no-8-of-2014-on-the-national-id-number/',
      read: '2026-12-29',
      covers:
        'Law 8 of 2014: the national number of twelve digits, what each part says, and a last digit that checks it, with no rule given',
    },
    {
      url: 'https://watchlist.org/wp-content/uploads/12-law-no-12-english.pdf',
      read: '2026-12-29',
      covers:
        'Law 12 of 2010 on labor relations in English: art. 3 and 24, and discrimination in public employment. Its change of 2016 wasn’t read',
    },
    {
      url: 'https://www.dlapiperdataprotection.com/index.html?c=LY&t=law',
      read: '2026-12-29',
      covers: 'No general data protection law (from a search summary only)',
    },
    {
      url: 'https://www.eeas.europa.eu/sites/default/files/2026/documents/EUBAM-Libya-CfA-application-form_2026_0.doc',
      read: '2026-12-29',
      covers:
        'An EU mission’s form for local staff: First Name, Last Name, الاسم, اسم الجد, date and place of birth, gender, marital status, nationality at birth',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Libya',
      read: '2026-12-29',
      covers: 'The twenty-two districts',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:LY',
      read: '2026-12-29',
      covers: 'Their names in English and Arabic',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/lbyEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2012): the street and number, then the town, no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Libya',
      read: '2026-12-29',
      covers: 'Phones: +218, mobiles 91 to 95',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'The IBAN: LY, twenty-five characters',
    },
  ],
  verified: false,
};
