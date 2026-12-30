import {
  citizensInArabic,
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
import { LY_MR_SO_ARABIC_QUESTIONS, LY_MR_SO_QUESTIONS, somaliCitizens } from './ar-ly-mr-so';
import {
  ACCOUNT_NAMES,
  IDENTITY_AT_WORK_IN_ARABIC,
  NUMBERS_AT_WORK,
  PAPERS,
  SAUDI_YEMENI_ARABIC_QUESTIONS,
  SAUDI_YEMENI_QUESTIONS,
} from './ar-sa-ye';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { GULF_QUESTIONS } from './gulf';
import { acrossTheGulf } from './gulf-all';
import { withNorthAfricanHome } from './north-african-home';
import type { CountryPack } from './schema';
import { only } from './southern-africa';
import { SUDANS_FORM_QUESTIONS } from './sudans';

/**
 * Somalia. Forms are mostly in English, many of aid organizations; some may be in Arabic, which `fill/arabic.ts` reads
 * whole. Somali is no form language of Alex: its labels are asked and its buttons never clicked. Read: one aid
 * organization's short online form (full name, email, phone, education); no local employer's was found.
 *
 * ISO 3166 has one code (SO) and eighteen regions, Hargeisa's among them. Alex uses the code as published and takes no
 * side on Somaliland: a job in Hargeisa counts as Somalia only where the posting itself names Somalia
 * (`jobs/ly-mr-so.ts`), and leave to work, the region's administration and the money there are asked.
 *
 * The law: the Data Protection Act (Law 005 of 2023, art. 2) names biometric data, race, clan or ethnic origin,
 * religion, health, marital status, sexual life and political opinions as sensitive. The Labour Code (Law 36 of 2024) is
 * a scan in Somali that couldn't be read. A ministry's staff manual forbids choosing by sex, clan, religion, ethnicity or
 * disability.
 *
 * ID numbers (read by their labels only: no guard in `harness/guards` knows their shapes yet):
 * - The national identification number (NIN, Tirsi Aqoonsi; NIRA, Law 009 of 2023): eleven digits, by search summaries of
 *   an EU agency's report; no structure or check digit found.
 * - Passport, tax and driving licence numbers: no source for their shape. Mobile money goes by the phone.
 *
 * Phones: +252; mobiles nine digits from 6, 71, 77 or 90, with a 0 before them at home.
 *
 * The address: a box, then the town, two letters for the region and five digits ("KISMAYU, JH 09010", UPU). Your details
 * ask the district or neighborhood and one of the regions (`FORM_OVERRIDES.SO`). A district of Mogadishu (degmo), a
 * federal member state and a village are asked (`fill/ly-mr-so.ts`). Pay is offered in US dollars and shillings.
 */
export const SO_PACK: CountryPack = {
  code: 'SO',
  languages: ['ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    only(
      'somali-number-names',
      [
        ...JO_PS_LB_NUMBER_NAMES,
        ...numbersOf('NIRA', 'NIRA ID', 'NIN', 'National ID', 'Somali ID', 'eAqoonsi', 'Aqoonsi'),
        ...numbersOf('EVC Plus', 'EVC', 'Zaad', 'Sahal', 'eDahab', 'Premier Wallet', 'Merchant'),
        ...['Somali ID', 'Somaliland ID', 'Puntland ID', 'Tirsi Aqoonsi', 'Tirsiga Aqoonsiga'],
        ...['Lambarka Aqoonsiga', 'Aqoonsiga Qaranka', 'Lambarka Baasaboorka', 'Lambarka Akoonka'],
      ],
      { exact: [...JO_PS_LB_NUMBERS_ALONE], except: NUMBERS_AT_WORK },
    ),
    // EVC Plus, Zaad, Sahal and eDahab are mobile money services known from general knowledge only.
    only('somali-names', [...PAPERS, 'Social security'], {
      exact: [
        ...[...ACCOUNT_NAMES, 'NIN', 'NIRA', 'TIN', 'EVC Plus', 'EVC', 'Zaad', 'Sahal', 'eDahab'],
        ...['Premier Wallet', 'Aqoonsi', 'eAqoonsi', 'Baasaboor', 'Mobile money', 'Passport', 'ID'],
      ],
      except: NUMBERS_AT_WORK,
    }),
    {
      ...onlyThere(
        'somali-numbers-arabic',
        [...JO_PS_LB_NUMBERS_IN_ARABIC, 'رقم بطاقة التعريف', 'رقم التعريف الوطني'],
        [
          ...JO_PS_LB_NUMBERS_ALONE_IN_ARABIC,
          ...['البطاقة', 'الهوية', 'البنك', 'الهوية الشخصية', 'هوية', 'المحفظة'],
        ],
      ),
      except: { ar: [...IDENTITY_AT_WORK_IN_ARABIC, ...JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC] },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: withNorthAfricanHome(
    withReleasesAtWork(
      acrossTheGulf([
        ...joinLabels(
          ENGLISH_FORM_QUESTIONS,
          EAST_AFRICAN_FORM_QUESTIONS,
          SUDANS_FORM_QUESTIONS,
          SAUDI_YEMENI_QUESTIONS,
          JO_PS_LB_QUESTIONS,
        ),
        ...LY_MR_SO_QUESTIONS,
        ...JO_PS_LB_WORDS,
        somaliCitizens(),
        ...GULF_QUESTIONS,
        ...SAUDI_YEMENI_ARABIC_QUESTIONS,
        ...JO_PS_LB_ARABIC_QUESTIONS,
        ...LY_MR_SO_ARABIC_QUESTIONS,
        citizensInArabic('somali-citizenship-arabic', 'صومالي'),
        ...ARABIC_QUESTIONS,
      ]),
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide to Somali resumes was found that could be checked, so no note is shown. A4: not among CLDR's Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://dataprotection.africa/wp-content/uploads/Somalia_DPA.pdf',
      read: '2026-12-29',
      covers:
        'The Data Protection Act (Law 005 of 2023) in English: art. 2, sensitive data, the clan among it',
    },
    {
      url: 'https://mop.gov.so/wp-content/uploads/2026/06/Final_HR-Policy-and-Procedures-Manual_MoPIED.pdf',
      read: '2026-12-29',
      covers:
        'A ministry’s staff manual: no choice by gender, clan, religion, ethnicity or disability',
    },
    {
      url: 'https://www.euaa.europa.eu/somalia-displacement-mogadishu/41-application-process-and-identity-verification',
      read: '2026-12-29',
      covers: 'The national identification number of eleven digits (from a search summary only)',
    },
    {
      url: 'https://nira.gov.so/',
      read: '2026-12-29',
      covers: 'The identification authority (NIRA), Law 009 of 2023 and the eAqoonsi app',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:SO',
      read: '2026-12-29',
      covers: 'The eighteen regions, with their Arabic names',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/somEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2004): the town, two letters and five digits',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Somalia',
      read: '2026-12-29',
      covers: 'Phones: +252 and the operators’ first digits',
    },
    {
      url: 'https://www.trade.gov/country-commercial-guides/somalia-trade-financing',
      read: '2026-12-29',
      covers: 'US dollars and mobile money are in wide use (from a search summary only)',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'The IBAN: SO, twenty-three characters',
    },
  ],
  verified: false,
};
