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
 * Palestine. Forms are in Arabic (right to left) and in English, or with both in one label. Two were read, both
 * universities' job application forms in Arabic.
 *
 * The law: article 2 of the Labour Law (Law 7 of 2000) makes work a right on the basis of equal opportunity, article
 * 16 forbids discrimination in working conditions and article 100 between men and women. No general data protection law
 * was found.
 *
 * ID numbers (the shapes are for the guard; `ids-jo-ps-lb` lists them):
 * - The ID number (رقم الهوية): nine digits, the first 9, 8 or 4 (Norway's Landinfo, May 2026). Whether its last digit
 *   is a check digit isn't confirmed.
 * - The registration number and card of UNRWA, passport, driving licence and tax numbers: no source for their shape.
 *
 * Phones: +970, and +972 too; mobiles 059 and 056 and seven digits, landlines 02, 04, 08 and 09 and seven.
 *
 * The address: the street, the neighborhood, then the town with its postcode after it ("P6100154", UPU 2025). Your
 * details ask one of the sixteen governorates (المحافظة; `FORM_OVERRIDES.PS`). A village, a camp, a district and a P.O.
 * box are asked (`fill/jo-ps-lb.ts`). Pay is offered in shekels, dinars and dollars, so a label must say which.
 */
export const PS_PACK: CountryPack = {
  code: 'PS',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...SAUDI_YEMENI_ID_FIELDS,
    only(
      'palestinian-number-names',
      [
        ...JO_PS_LB_NUMBER_NAMES,
        ...numbersOf('Palestinian ID', 'PalPay', 'Jawwal Pay', 'Permit', 'Magnetic card'),
        ...['Palestinian ID', 'PalPay account', 'Jawwal Pay account', 'Magnetic card'],
      ],
      { exact: [...JO_PS_LB_NUMBERS_ALONE, 'PalPay', 'Jawwal Pay'], except: NUMBERS_AT_WORK },
    ),
    only('palestinian-names', [...PAPERS, 'Social security'], {
      exact: [...ACCOUNT_NAMES, 'Permit'],
      except: [...NUMBERS_AT_WORK, 'social security law', 'social security contributions'],
    }),
    {
      ...onlyThere(
        'palestinian-numbers-arabic',
        [
          ...JO_PS_LB_NUMBERS_IN_ARABIC,
          ...['البطاقة الممغنطة', 'بطاقة ممغنطة', 'رقم التصريح', 'جوال باي', 'بال باي'],
        ],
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
  sensitiveQuestions: withReleasesAtWork(
    acrossTheGulf([
      ...joinLabels(ENGLISH_FORM_QUESTIONS, SAUDI_YEMENI_QUESTIONS, JO_PS_LB_QUESTIONS),
      ...JO_PS_LB_WORDS,
      citizensOf('palestinian-citizenship', 'Palestinian', 'Palestine'),
      ...GULF_QUESTIONS,
      ...SAUDI_YEMENI_ARABIC_QUESTIONS,
      ...JO_PS_LB_ARABIC_QUESTIONS,
      citizensInArabic('palestinian-citizenship-arabic', 'فلسطيني'),
      ...ARABIC_QUESTIONS,
    ]),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide to Palestinian resumes was found, so no note is shown. A4 by CLDR.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.moh.gov.ps/file_api/assets/uploads/files/e3e68-7-2000-.pdf',
      read: '2026-12-29',
      covers:
        'The Labour Law (Law 7 of 2000) in Arabic: equal opportunity (art. 2), discrimination in working conditions (art. 16) and between men and women (art. 100)',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_West-bank-and-gaza.pdf',
      read: '2026-12-29',
      covers: 'The World Bank’s reading: nothing on marital status or age in hiring',
    },
    {
      url: 'https://www.ecoi.net/en/file/local/2144528/Palestina-temanotat-Folkeregistrering-identitetsdokumenter-og-pass-04052026.pdf',
      read: '2026-12-29',
      covers: 'Landinfo on the ID number (nine digits), the card’s fields and passports',
    },
    {
      url: 'https://www.najah.edu/media/cms_page_media/844/manage_forum.doc',
      read: '2026-12-29',
      covers:
        'A university’s job application form in Arabic: الاسم الشخصي, اسم الأب, اسم الجد, اسم العائلة, رقم الهوية, الحالة الاجتماعية',
    },
    {
      url: 'https://www.gu.edu.ps/uploads/files_pdf/6420943415026.pdf',
      read: '2026-12-29',
      covers:
        'Another university’s form: الاسم الرباعي in Arabic and English, رقم الهوية, رقم الجوال, رقم هاتف المنزل, العنوان',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/pseEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2025): the postcode, P and seven digits, after the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Palestine',
      read: '2026-12-29',
      covers: 'Phones: mobiles 059 and 056, landlines 02, 04, 08 and 09, +970 and +972',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Governorates_of_Palestine',
      read: '2026-12-29',
      covers: 'The sixteen governorates, in English',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'The IBAN: PS, twenty-nine characters',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-28',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
