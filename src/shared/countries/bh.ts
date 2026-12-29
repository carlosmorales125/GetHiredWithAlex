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

/** What Bahrain's forms may ask beyond the shared questions. */
const BH_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // The card shows who lives there, and the permits what a person may work as.
  only('bahraini-residency', [
    ...[
      'Valid CPR',
      'Have a CPR',
      'Have CPR',
      'Hold a CPR',
      'CPR expiry',
      'CPR holder',
      'CPR valid',
    ],
    ...['Residence in Bahrain status', 'LMRA status', 'LMRA visa', 'LMRA work permit'],
    ...['Registered worker', 'Labour registration programme', 'Labor registration program'],
  ]),
  citizenQuestions('bahraini-citizenship', 'Bahraini', 'Bahrain'),
];
const BH_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere('bahraini-residency-arabic', [
    ...['العامل المسجل', 'برنامج العمالة المسجلة', 'هل لديك بطاقة سكانية', 'صلاحية البطاقة'],
  ]),
  arabicCitizenQuestions('bahraini-citizenship-arabic', 'بحريني', 'بحرينية', 'البحرين'),
];

/**
 * Bahrain. Forms are in English and in Arabic (right to left), often with both in one label, as the labor
 * authority's ("Personal No. / الرقم الشخصي", "Block / مجمع"): `fill/arabic.ts` reads the Arabic ones whole. One
 * employer's job form was read, a British school's, and forms of the state for other things.
 *
 * The law: the Labour Law, 36 of 2012 (art. 39), forbids paying people differently, and Decree-Law 59 of 2018
 * (art. 2 bis) discriminating between workers, for sex, origin, language, religion or creed; neither names
 * applicants. The data protection law, 30 of 2018, counts race, ethnic origin, political or
 * philosophical opinions, beliefs, union membership, the criminal record, health and sex life as sensitive.
 *
 * ID numbers (the shapes are for the guard; `ids-kw-bh-om` lists them):
 * - The personal number (الرقم الشخصي, "CPR"): nine digits, the first four mostly the year and month of birth, the
 *   last a check digit whose rule isn't published. People get no
 *   tax number (the OECD's sheet).
 * - Social insurance (SIO, once GOSI: names known without a source), residence, passport and licence numbers: no
 *   source for their shape.
 * - Accounts: an IBAN of twenty-two characters (a search summary only).
 *
 * Phones: +973 and eight digits; mobiles from 3 and 6, landlines from 17 (a search summary, and forms).
 *
 * The address: "house, road", then the town and the block, which is the postcode (UPU: "AL-MANAMAH 317"). Your
 * details ask the area and one of the four governorates (`FORM_OVERRIDES.BH`). "Block" fills from the
 * postcode; the flat, building and road apart are asked (`fill/kw-bh-om.ts`).
 */
export const BH_PACK: CountryPack = {
  code: 'BH',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...SHARED_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'bahraini-number-names',
      ...numberNames([
        ...numbersOf(
          'CPR',
          'C.P.R',
          'CPR card',
          'Personal',
          'SIO',
          'GOSI',
          'LMRA',
          'LMRA permit',
          'CR',
        ),
        ...['Bahraini ID', 'Bahrain ID', 'CPR/Passport', 'CPR / Passport', 'CPR or passport'],
        ...['Central Population Registration', 'Commercial registration number'],
        ...['CPR copy', 'Copy of CPR'],
      ]),
    },
    {
      id: 'bahraini-number-names-arabic',
      ...arabicNumberNames([
        'الرقم الشخصي',
        'الرقم السكاني',
        'البطاقة السكانية',
        'رقم السجل التجاري',
        'البطاقة الذكية',
        'السجل التجاري',
      ]),
    },
    only(
      'bahraini-names',
      [
        ...PAPERS,
        ...askedOfApplicant(['SIO', 'GOSI', 'LMRA', 'CR']),
        'CPR',
        'C.P.R.',
        'Smart card',
        'Smartcard',
        'BenefitPay',
      ],
      {
        exact: [...BARE_NAMES, 'SIO', 'GOSI', 'LMRA', 'CR', 'Benefit'],
        // First aid, and a kind of card.
        except: [
          ...[
            'CPR training',
            'CPR certified',
            'CPR certification',
            'CPR certificate',
            'CPR trained',
          ],
          ...['CPR instructor', 'CPR skills', 'CPR/AED', 'First aid and CPR', 'First aid/CPR'],
          ...['Smart card systems', 'Smart card technology'],
        ],
      },
    ),
    onlyThere(
      'bahraini-names-arabic',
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
      BH_QUESTIONS,
      ARABIC_QUESTIONS,
      KW_BH_OM_ARABIC_QUESTIONS,
      BH_ARABIC_QUESTIONS,
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Commercial guides known only from search summaries often ask for a photo: no reputable source, so no review
  // note. A4: not among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.lloc.gov.bh/FullEn/K3612.docx',
      read: '2026-12-28',
      covers:
        'The Labour Law, 36 of 2012: art. 29 and 39, sex, ethnic origin, language, religion or belief',
    },
    {
      url: 'https://www.lloc.gov.bh/FullEn/L5918.docx',
      read: '2026-12-28',
      covers: 'Decree-Law 59 of 2018, art. 2 bis: no discrimination between workers',
    },
    {
      url: 'https://www.lloc.gov.bh/FullEn/K3018.docx',
      read: '2026-12-28',
      covers: 'The data protection law, 30 of 2018: sensitive data (art. 1, 5)',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Bahrain-TIN.pdf',
      read: '2026-12-28',
      covers: 'No tax numbers are given to individuals',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/bhrEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2024): house, road, and the block after the town as the postcode',
    },
    {
      url: 'https://docs.google.com/document/d/1_zCJj3krtj2UqLv8KEuk3e0kexa2xoKA/export?format=pdf',
      read: '2026-12-28',
      covers:
        "The British School of Bahrain's employment application, the only employer's form read: Title, Previous name, Passport Number, Marital Status, Nationality, dependents, Current and Expected Gross Salary, Next of kin, convictions",
    },
    {
      url: 'https://mtt.gov.bh/sites/default/files/caa-laa/apam/cmc_form.pdf',
      read: '2026-12-28',
      covers:
        'A crew certificate form: CPR number, nationality, and flat, building, road and block apart',
    },
    {
      url: 'https://www.moj.gov.bh/images/pdf/personal_bankruptcy_trustees.pdf',
      read: '2026-12-28',
      covers: 'A form in Arabic: الرقم الشخصي, الجنسية, مبنى, طريق, مجمع, المدينة/القرية',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-28',
      covers: 'Paper: US Letter only in the countries it lists, Bahrain not among them',
    },
  ],
  verified: false,
};
