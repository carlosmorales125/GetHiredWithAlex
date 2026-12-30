import { onlyThere } from './arabic';
import { iraqiSyrianIds, iraqiSyrianQuestions } from './ar-iq-sy';
import { numbersOf } from './east-africa';
import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { only, orAnotherStatus } from './southern-africa';

const CITIZEN = [
  ...['Syrian', 'Syrian citizen', 'Syrian national', 'citizen of Syria', 'national of Syria'],
  ...['non-Syrian', 'non Syrian', 'Palestinian Syrian', 'Syrian Palestinian'],
];

/** What Syrian forms may ask beyond `ar-iq-sy.ts`. */
const SYRIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  only(
    'syrian-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      ...askedOfTraits(['Palestinian', 'Palestinian refugee', 'maktoum', 'ajnabi']),
      ...['Syrian citizenship', 'Syrian nationality', 'Syrian by birth', 'Syrian / Non-Syrian'],
      ...['Syrian or non-Syrian', 'Syrian/Non-Syrian', 'Syrian or Palestinian', 'Syrian mother'],
      ...['Syrian / Palestinian', 'Syrian or foreigner', 'Syrian father', 'Syrian or equivalent'],
      ...['Kimlik', 'Residence status in Turkey', 'Residence status in Lebanon'],
    ],
    {
      exact: ['Syrian', 'Syrian national', 'Syrian citizen', 'Non-Syrian', 'Non Syrian'],
      except: orAnotherStatus(CITIZEN).filter((one) => !/syrian (?:or|\/)$|syrian\/$/i.test(one)),
    },
  ),
];
const SYRIAN_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'syrian-citizenship-arabic',
    [
      ...['هل أنت سوري', 'هل أنتِ سورية', 'هل أنت سورية', 'هل أنت مواطن سوري', 'الجنسية السورية'],
      ...['سوري / غير سوري', 'سوري أو غير سوري', 'سوري أم غير سوري', 'سوري أم فلسطيني'],
      ...['سوري / فلسطيني', 'سوري أو فلسطيني', 'فلسطيني سوري', 'ومن في حكمه', 'ومن في حكمهم'],
      ...['هل أنت فلسطيني', 'هل أنتِ فلسطينية', 'هل أنت مكتوم القيد', 'مكتوم القيد', 'مكتومي القيد'],
      ...['أجانب الحسكة', 'وضع الإقامة في تركيا', 'وضع الإقامة في لبنان', 'عربي سوري أم'],
    ],
    ['سوري', 'سوري الجنسية', 'غير سوري', 'عربي سوري', 'فلسطيني'],
  ),
];

/**
 * Syria. Forms are in Arabic (right to left), in English, or with both in one label ("Full Name / الاسم الكامل"):
 * `fill/arabic.ts` reads the Arabic ones whole. Two forms of organizations were read, one in both languages and one in
 * Arabic, no company's and none of the state's. الكنية is the family name here. Kurdish, Syriac and Armenian are no form
 * languages: their labels are asked, and their buttons never clicked.
 *
 * The law, which may change: the Labour Law, Law 17 of 2010, forbids treating people differently by race, color, sex,
 * marital status, belief, political opinion, union membership, nationality, origin, dress or style, in hiring too (art. 2);
 * the Constitutional Declaration of March 2025 names race, religion, sex and descent (art. 10) and private life (art. 13).
 * A law on electronic personal data (Law 12 of 2024) and what became of it, and the drafts of a new labor law, are only
 * from search results.
 *
 * ID numbers (the shapes are for the guard; `ids-iq-sy` lists them):
 * - The national number (الرقم الوطني): eleven digits, the first two the governorate. No check digit found.
 * - The place and number of civil registration (القيد, الخانة) tell where a family is from; no longer used since 2021,
 *   but still on papers and forms.
 * - The passport (N and digits, with a twelve-digit issue number), the personal number of Palestinians registered in
 *   Syria, the military booklet, tax, social insurance and driving licence numbers.
 * - Accounts: Syria has no IBAN. Sham Cash, Syriatel Cash and MTN Cash.
 *
 * Phones: +963 and nine digits, mobiles from 9; landlines with an area code (11 in Damascus).
 *
 * The address: the street, the neighborhood (حي) and the town; no postcode (UPU, 2004). Your details ask one of the
 * fourteen governorates (المحافظة): the city of Damascus and Rif Dimashq are two. The district (منطقة), the subdistrict
 * (ناحية) and the village are asked (`fill/iq-sy.ts`).
 */
export const SY_PACK: CountryPack = {
  code: 'SY',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: iraqiSyrianIds('syrian', {
    names: [
      ...['Syrian ID', 'Sham Cash account', 'ShamCash account', 'Syriatel Cash account'],
      ...['MTN Cash account', 'Khana number', 'GAPAR registration'],
      ...numbersOf('Syrian ID', 'Khana', 'Qaid', 'Kimlik', 'GAPAR'),
      ...numbersOf('Sham Cash', 'ShamCash', 'Syriatel Cash', 'MTN Cash'),
    ],
    alone: ['Hawiya'],
    bare: [...['Sham Cash', 'ShamCash', 'Syriatel Cash', 'MTN Cash']],
    arabic: [
      ...['البطاقة الذكية', 'شام كاش', 'سيرياتيل كاش', 'ام تي ان كاش', 'إم تي إن كاش'],
      ...['رقم الكملك', 'رقم الكيملك', 'الرقم التأميني', 'رقم المؤقتة', 'رقم دفتر العسكرية'],
    ],
    arabicAlone: ['الذكية'],
  }),
  sensitiveQuestions: iraqiSyrianQuestions(SYRIAN_FORM_QUESTIONS, SYRIAN_ARABIC_QUESTIONS, [
    'الكنية',
    'اللقب العائلي',
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable guide to Syrian resumes was found, so no note is shown. A4 by CLDR.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.wipo.int/wipolex/ar/text/446166',
      read: '2026-12-29',
      covers: 'The Labour Law, Law 17 of 2010, in Arabic: equal treatment, in hiring too (art. 2)',
    },
    {
      url: 'https://www.nrc.no/globalassets/pdf/guidelines/guide-to-employment-rights/syria-employment-rights-guide---english.pdf',
      read: '2026-12-29',
      covers:
        'The Norwegian Refugee Council’s guide (July 2023): the grounds, and what employees tell their employer (art. 2, 67, 95)',
    },
    {
      url: 'https://constitutionnet.org/sites/default/files/2025-03/2025.03.13%20-%20Constitutional%20declaration%20(English).pdf',
      read: '2026-12-29',
      covers:
        'The Constitutional Declaration of 13 March 2025, in an automated translation: equality (art. 10) and private life (art. 13)',
    },
    {
      url: 'https://www.ecoi.net/en/file/local/2079374/Syria-temanotat-Identitetsdokumenter-og-pass-09092022-Oppdatert-versjon.pdf',
      read: '2026-12-29',
      covers:
        'Landinfo, September 2022: the national number, the place and number of registration, the passport and the military booklet',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'Syria is not in the IBAN register',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Syria',
      read: '2026-12-29',
      covers: 'Phones: mobiles from 9, landline area codes, +963',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/syrEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2004): the street and the town, no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Governorates_of_Syria',
      read: '2026-12-29',
      covers: 'The fourteen governorates, in English and Arabic',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-29',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
