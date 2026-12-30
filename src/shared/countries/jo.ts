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
import type { CountryPack } from './schema';
import { only } from './southern-africa';

/**
 * Jordan. Forms are in English and in Arabic (right to left), or with both in one label. Two were read: a university's
 * guide to its job portal (nationality, the national number, the "Civil Record ID" and the date of birth) and the
 * labels of embassies' forms, the last only in search results.
 *
 * The law: the Personal Data Protection Law (Law 24 of 2023) names origin, political and religious views, health, the
 * financial situation and the criminal record as sensitive data (read in a law firm's summary). Article 69 of the
 * Labour Law forbids discrimination by sex; the World Bank found no rule on marital status or age in hiring.
 *
 * ID numbers (the shapes are for the guard; `ids-jo-ps-lb` lists them):
 * - The national number (الرقم الوطني): no official source gives its length or a check digit. The identity card has a
 *   number of its own (رقم الهوية), and the civil register a third (رقم القيد المدني).
 * - The tax number (الرقم الضريبي), social security, passport and driving licence: no source for their shape.
 *
 * Phones: +962, mobiles nine digits from 77, 78 or 79, written 07 at home; landlines from 2, 3, 5 or 6.
 *
 * The address: the street, the neighborhood, then the town with its five-digit postcode after it ("AMMAN 11937", UPU).
 * Your details ask one of the twelve governorates (المحافظة; `FORM_OVERRIDES.JO`). The district (اللواء, القضاء), a
 * building, a floor and a P.O. box are asked (`fill/jo-ps-lb.ts`).
 */
/** The country's full name isn't a person's family: "authorized to work in the Hashemite Kingdom of Jordan". */
const namingTheKingdom = (questions: CountryPack['sensitiveQuestions']) =>
  questions.map((entry) =>
    entry.id === 'saudi-yemeni-traits'
      ? {
          ...entry,
          except: { ...entry.except, en: ['Hashemite Kingdom', ...(entry.except?.en ?? [])] },
        }
      : entry,
  );

export const JO_PACK: CountryPack = {
  code: 'JO',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...SAUDI_YEMENI_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'jordanian-number-names',
      [
        ...JO_PS_LB_NUMBER_NAMES,
        ...numbersOf('Jordanian ID', 'SSC', 'Zain Cash', 'Orange Money', 'Dinarak', 'UWallet'),
        ...[
          'Jordanian ID',
          'CliQ alias',
          'CliQ name',
          'CliQ ID',
          'CliQ account',
          'Zain Cash account',
          'Alias for CliQ',
        ],
      ],
      { exact: [...JO_PS_LB_NUMBERS_ALONE, 'CliQ', 'Zain Cash'], except: NUMBERS_AT_WORK },
    ),
    only('jordanian-names', [...PAPERS, 'Social security'], {
      exact: [...ACCOUNT_NAMES, 'SSC', 'Orange Money'],
      except: [
        ...NUMBERS_AT_WORK,
        ...['social security regulations', 'social security law', 'social security reporting'],
        ...['social security filings', 'social security contributions'],
      ],
    }),
    {
      ...onlyThere(
        'jordanian-numbers-arabic',
        [...JO_PS_LB_NUMBERS_IN_ARABIC, 'كليك', 'اسم مستعار كليك', 'زين كاش', 'الرقم الشخصي'],
        [
          ...JO_PS_LB_NUMBERS_ALONE_IN_ARABIC,
          'البطاقة',
          'الهوية',
          'البنك',
          'الهوية الشخصية',
          'هوية',
          'المحفظة',
        ],
      ),
      except: { ar: [...IDENTITY_AT_WORK_IN_ARABIC, ...JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC] },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: namingTheKingdom(
    withReleasesAtWork(
      acrossTheGulf([
        ...joinLabels(ENGLISH_FORM_QUESTIONS, SAUDI_YEMENI_QUESTIONS, JO_PS_LB_QUESTIONS),
        ...JO_PS_LB_WORDS,
        citizensOf('jordanian-citizenship', 'Jordanian', 'Jordan'),
        ...GULF_QUESTIONS,
        ...SAUDI_YEMENI_ARABIC_QUESTIONS,
        ...JO_PS_LB_ARABIC_QUESTIONS,
        citizensInArabic('jordanian-citizenship-arabic', 'أردني'),
        ...ARABIC_QUESTIONS,
      ]),
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide to Jordanian resumes was found that could be checked, so no note is shown. A4 by CLDR.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.clydeco.com/en/insights/2023/10/jordan-issues-first-personal-data-protection-law',
      read: '2026-12-29',
      covers:
        'A law firm’s summary of the Personal Data Protection Law (Law 24 of 2023): what is sensitive data',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Jordan.pdf',
      read: '2026-12-29',
      covers:
        'The World Bank’s reading of the Labour Law (art. 69): discrimination by gender is forbidden; nothing on marital status or age in hiring',
    },
    {
      url: 'https://www.nrc.no/globalassets/pdf/guidelines/guide-to-employment-rights/jordan-employment-rights-guide.pdf',
      read: '2026-12-29',
      covers: 'The Norwegian Refugee Council’s guide to the Labour Law, read in part',
    },
    {
      url: 'https://www.gju.edu.jo/sites/default/files/job_vacancies_apps_flow_guests.pdf',
      read: '2026-12-29',
      covers:
        'A university’s guide to its job portal: nationality, National ID, Civil Record ID, date of birth, passport; “Apply now”',
    },
    {
      url: 'https://taxdo.com/resources/global-tax-id-validation-guide/jordan.md',
      read: '2026-12-29',
      covers: 'The tax number and the national number: no official length or check rule',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/jorEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2004): the postcode of five digits after the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Jordan',
      read: '2026-12-29',
      covers: 'Phones: mobiles 77, 78 and 79, landlines 2, 3, 5 and 6, +962',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Governorates_of_Jordan',
      read: '2026-12-29',
      covers: 'The twelve governorates, in English',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'The IBAN: JO, thirty characters',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
