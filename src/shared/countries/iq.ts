import { onlyThere } from './arabic';
import { iraqiSyrianIds, iraqiSyrianQuestions } from './ar-iq-sy';
import { numbersOf } from './east-africa';
import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { only, orAnotherStatus } from './southern-africa';

const CITIZEN = [
  ...['Iraqi', 'Iraqi citizen', 'Iraqi national', 'citizen of Iraq', 'national of Iraq'],
  ...['non-Iraqi', 'non Iraqi'],
];

/** What Iraqi forms may ask beyond `ar-iq-sy.ts`. */
const IRAQI_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  only(
    'iraqi-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      ...['Iraqi citizenship', 'Iraqi nationality', 'Iraqi by birth', 'Iraqi / Non-Iraqi'],
      ...['Iraqi or non-Iraqi', 'Iraqi/Non-Iraqi', 'Iraqi or foreigner', 'Iraqi mother'],
      ...['Iraqi father', 'Resident of the Kurdistan Region', 'Residents of the Kurdistan Region'],
    ],
    {
      exact: ['Iraqi', 'Iraqi national', 'Iraqi citizen', 'Non-Iraqi', 'Non Iraqi'],
      except: orAnotherStatus(CITIZEN).filter((one) => !/iraqi (?:or|\/)$|iraqi\/$/i.test(one)),
    },
  ),
];
const IRAQI_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'iraqi-citizenship-arabic',
    [
      ...['هل أنت عراقي', 'هل أنتِ عراقية', 'هل أنت عراقية', 'هل أنت مواطن عراقي'],
      ...['الجنسية العراقية', 'عراقي / غير عراقي', 'عراقي أو غير عراقي', 'عراقي أم غير عراقي'],
      ...['عراقي أم أجنبي', 'عراقي / أجنبي', 'عراقي أو أجنبي', 'من أبوين عراقيين'],
      ...['من سكنة إقليم كردستان', 'من سكان إقليم كردستان'],
    ],
    ['عراقي', 'عراقية', 'عراقي الجنسية', 'غير عراقي'],
  ),
];

/**
 * Iraq, the Kurdistan Region included. Forms are in English and in Arabic (right to left), or with both in one label:
 * `fill/arabic.ts` reads the Arabic ones whole. Kurdish (Sorani and Kurmanji), Syriac and Turkmen are no form languages:
 * their labels are asked, and their buttons never clicked. One form was read, the European Union mission's for its
 * local staff (2024, in English); the public service's own couldn't be opened, so the other labels are ordinary words.
 *
 * The law: the Labour Law, Law 37 of 2015, forbids discrimination, direct and indirect, by race, color, sex, religion,
 * religious community, opinion, political belief, origin, nationality, age, health, economic or social condition and
 * trade union, in recruitment too (art. 1(25) and (26), 8). It doesn't cover public servants, whose forms asked religion,
 * ethnicity and sect in 2022 (Kirkuk Now). The Kurdistan Region is said to keep the Labour Code of 1987, and no data
 * protection law was found; both only from search results.
 *
 * ID numbers (the shapes are for the guard; `ids-iq-sy` lists them):
 * - The National Card's number: twelve digits; the card's own number, nine letters and digits; the family number,
 *   eighteen. No rule for a check digit was found.
 * - The older civil status ID and nationality certificate, no longer valid since March 2024; the housing card
 *   (بطاقة السكن), the ration card, passport, tax, social security and driving licence numbers: no source for their shape.
 * - Accounts: IBAN (IQ and twenty-one more characters), ZainCash, FastPay, AsiaHawala, the Qi Card.
 *
 * Phones: +964 and ten digits from 7; landlines with an area code (1 in Baghdad).
 *
 * The address: the street, the neighborhood (حي), the town, one of the nineteen governorates (المحافظة), and a postcode
 * of five digits that few use, below the town (UPU, 2005). The district (قضاء), the subdistrict (ناحية) and the numbers of
 * the block, alley and house (محلة, زقاق, دار) are asked (`fill/iq-sy.ts`).
 */
export const IQ_PACK: CountryPack = {
  code: 'IQ',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: iraqiSyrianIds('iraqi', {
    names: [
      ...['Unified national card', 'Unified card', 'Iraqi national card', 'Iraqi ID', 'Jinsiya'],
      ...['Zain Cash account', 'ZainCash account', 'FastPay account', 'AsiaHawala account'],
      ...['Qi Card number', 'Qi card account', 'Housing card number', 'PDS card'],
      ...numbersOf('Unified card', 'Iraqi ID', 'Civil status ID', 'PDS', 'Family'),
      ...numbersOf('FastPay', 'ZainCash', 'Zain Cash', 'AsiaHawala', 'Qi Card'),
    ],
    alone: ['Hawiya', 'Jinsiya', 'Unified card', 'National card'],
    bare: [
      ...['ZainCash', 'Zain Cash', 'FastPay', 'AsiaHawala', 'Asia Hawala', 'Qi Card', 'QiCard'],
      ...['Housing card', 'Civil ID'],
    ],
    arabic: [
      ...['البطاقة الوطنية', 'البطاقة الموحدة', 'رقم الموحدة', 'هوية الأحوال'],
      ...['شهادة الجنسية', 'بطاقة السكن', 'البطاقة التموينية', 'بطاقة تموينية', 'الرقم العائلي'],
      ...['رقم التموينية', 'زين كاش', 'فاست باي', 'آسيا حوالة', 'كي كارد', 'الكي كارد'],
      ...['ماستر كارد الرواتب', 'رقم الماستر كارد', 'رقم المستمسكات', 'المستمسكات الثبوتية'],
      ...['المستمسكات الرسمية', 'رقم الضمان'],
    ],
    arabicAlone: ['المستمسكات', 'الموحدة', 'التموينية', 'الجنسية العراقية'],
  }),
  sensitiveQuestions: iraqiSyrianQuestions(IRAQI_FORM_QUESTIONS, IRAQI_ARABIC_QUESTIONS, [
    'اللقب العائلي',
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable guide to Iraqi resumes was found, so no note is shown. A4 by CLDR.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://alnoor.edu.iq/wp-content/uploads/2024/10/labor-law-2015.pdf',
      read: '2026-12-29',
      covers:
        'The Labour Law, Law 37 of 2015, in English: discrimination, in recruitment too (art. 1(25) and (26), 8), and who it doesn’t cover (art. 3)',
    },
    {
      url: 'https://www.ecoi.net/en/file/local/2138219/Irak-temanotat-Sivilregister-ID-dokumenter-og-pass-02032026.pdf',
      read: '2026-12-29',
      covers:
        'Landinfo, March 2026: the National Card and its three numbers, the older papers, the housing card and the ration card, and the passport',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Iraq_National_Card',
      read: '2026-12-29',
      covers:
        'The National Card’s number: twelve digits; the card’s own: two letters and seven digits',
    },
    {
      url: 'https://kirkuknow.com/en/news/68797',
      read: '2026-12-29',
      covers: 'A state form for jobs in 2022 that asked religion, ethnicity and sect',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-29',
      covers: 'The IBAN: IQ, twenty-three characters',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Iraq',
      read: '2026-12-29',
      covers: 'Phones: mobiles from 75, 76, 77, 78 and 79, landline area codes, +964',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/irqEn.pdf',
      read: '2026-12-29',
      covers: 'The address (2005): the five-digit postcode below the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Governorates_of_Iraq',
      read: '2026-12-29',
      covers: 'The nineteen governorates, Halabja among them since April 2025',
    },
    {
      url: 'https://www.unicode.org/cldr/charts/42/supplemental/territory_information.html',
      read: '2026-12-29',
      covers: 'Paper: A4',
    },
  ],
  verified: false,
};
