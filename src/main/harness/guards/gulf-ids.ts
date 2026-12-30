import { asciiDigits } from '../../fill/field-labels';
import { FIRST, NO_DATE, NO_MONEY, NOT_COUNTED } from './african-maltese-ids';
import {
  any,
  ASIDE,
  CODE,
  END,
  GAP,
  label,
  MIXED,
  NAMED_SAID,
  NUMBER_WORD,
} from './english-id-parts';
import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of Saudi Arabia, Yemen, the United Arab Emirates, Qatar, Kuwait, Bahrain and Oman (sources in
 * their packs), read as in `english-ids.ts`, in English and Arabic. The check digits are disputed or not published, so
 * none is asked for: a number counts right after its name, and with no name only by a form nothing else has (the
 * Emirates ID's 784, a Kuwaiti number alone on its line). Many names mean other things too: "CPR" is first
 * aid, "UID" a user's id, "EID" a festival, "CR" a change request, and the funds and ministries are employers.
 */

/** From a name to its number, also over a cell's edge or the same name in the other language. */
export const TO = `(?:${GAP}|[ \\t]?\\|[ \\t]?|${NAMED_SAID}?[ ]?\\/ ?[\\p{L} .]{2,40}: ?)`;
/** A run of exactly so many digits, together or in groups, and no amount or count after it. */
export const digits = (least: number, most = least) =>
  `(?! ?(?:\\+|00))\\d(?:[ -]?\\d){${least - 1},${most - 1}}${END}${NOT_COUNTED}${NO_MONEY}`;
const YEAR = '(?:19|20)\\d\\d';
/** The century (2 for 19xx, 3 for 20xx) and the birth year of a person of working age. */
const BORN = '(?:2[4-9]\\d|3(?:0\\d|1[0-4]))';
/** Kuwait's: the century, the birth date and five more. */
/** The same alone on a line, born from 1955: earlier years are also Congo's, Kenya's and Sudan's phone codes. */
const KUWAITI_ALONE =
  '(?:2(?:5[5-9]|[6-9]\\d)|3(?:0\\d|1[0-4]))(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])\\d{5}';
/** Bahrain's: the birth year and month and five more; other nine digits after "CPR" are a first-aid card's. */
const BAHRAINI = `\\d{2}[ -]?(?:0[1-9]|1[0-2])(?!0{5})(?:[ -]?\\d){5}${END}${NOT_COUNTED}${NO_MONEY}`;
/** Saudi Arabia's ten digits after a name in Arabic, never a phone (from 0) or a service's number (from 9). */
const SAUDI = `[1-7](?:[ -]?\\d){9}${END}`;
/** The Gulf's own money after a sum, and what is counted, in Arabic. */
export const NO_GULF_MONEY =
  '(?! ?(?:(?:SAR|AED|QAR|KWD|BHD|OMR|YER|IQD|SYP|JOD|ILS|LBP)(?!\\p{L})|عميل|ريال|درهم|دينار|ليرة|شيكل|دولار))';
const SEPARATED = '[ \\t]?(?:رقم )?[:：|]?[ \\t]?';
const KUWAITI = `${BORN}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])\\d{5}`;
/** Yemen's: the governorate (1 to 22) and nine more, together or in groups; no London or toll-free phone. */
const YEMENI = `(?!0[ -]?2[ -]?0[ -]?[378]|1[ -]?8[ -]?(?:00|33|44|55|66|77|88))(?:0[ -]?[1-9]|1[ -]?\\d|2[ -]?[0-2])(?:[ -]?\\d){9}${END}`;
const EMIRATI = `784[ ./-]?${YEAR}[ ./-]?\\d{7}[ ./-]?\\d`;
/** The name of a card with or without its number word; a bare name needs its number right after it. */
export const said = (name: string, number: string) => `${any(name)}${TO}${number}`;
export const numbered = (name: string, number: string) => `${any(name)}${NAMED_SAID}${number}`;

const NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // Saudi Arabia: ten digits for all, the first telling a citizen, a resident or a visitor.
      said(
        '(?:saudi,? id|resident id|(?:iq|eq)amah?(?:(?: |\\/)(?:residence )?id)?|muqeem(?: id)?|hawiya|absher id|civil record)',
        digits(10),
      ),
      numbered('border', digits(10)),
      numbered('(?:gosi(?: subscription)?|pifss|pasi|social protection fund)', digits(6, 12)),
      numbered('sio', digits(7, 9)),
      `${any('gosi')} ?: ?${digits(9, 12)}`,
      `SPF${NAMED_SAID}${digits(6, 12)}`,
      // Yemen.
      said('(?:yemeni id(?: card)?|personal id)', digits(8, 11)),
      said('national number', YEMENI),
      numbered('national', YEMENI),
      // The Emirates.
      said('(?:emirates id|e\\.?i\\.?d|uae id)', digits(15)),
      `(?<!(?:Linux|Unix|LINUX|UNIX|linux|unix) )(?:UID|U\\.I\\.D\\.?|${any('uid')}(?= ?${any('no')}))${TO}${digits(8, 15)}`,
      // Numbers from 9200 are a company's phone.
      said('unified (?:national )?(?:number|id|no\\.?)', `(?! ?92[ -]?00)${digits(7, 15)}`),
      // A visa's or residence's file: the emirate's number, the year and the file. A certificate has other groups.
      said(
        '(?:(?:(?:residence|entry|work) permit|residence|visa|uae)(?: file)?|file)',
        `(?:101|201|301|401|501|601|701)\\/${YEAR}\\/\\d{6,9}(?![\\d/])`,
      ),
      numbered('(?:(?:residence |entry |visit )?visa(?: file)?|entry permit)', CODE),
      numbered('labou?r (?:card|clearance)', CODE),
      `${any('labou?r card')} ?: ?${CODE}`,
      said('(?:mohre |mol )?person code', digits(6, 14)),
      numbered('(?:family book|khulasat al ?-?qaid|kholasat al ?-?qaid)', CODE),
      // Qatar.
      said('(?:qid|qatari? id)', digits(11)),
      said('(?:rp(?: id)?|resident permit)', digits(11)),
      numbered('(?:health|hamad) card', `(?:${CODE}|${MIXED})`),
      said('hamad health card', `HC\\d{6,10}${END}`),
      numbered('tax card', CODE),
      // Kuwait.
      said('(?:(?:kuwaiti )?civil[ -]id|kuwaiti? id|paci(?: card)?)', digits(12)),
      said('(?:cid|civil)', KUWAITI),
      said('civil id', digits(8, 9)),
      numbered('(?:article \\d\\d )?residency', CODE),
      said('moi reference', digits(6, 12)),
      numbered('pam file', CODE),
      // Bahrain. A training card's number is longer, and "CPR" with a year is a certificate.
      `(?:CPR(?:[ /]ID)?|C\\.P\\.R\\.?)${TO}${BAHRAINI}`,
      said('bahraini? id', digits(9)),
      numbered('(?:personal|population|smart card|cpr card)', BAHRAINI),
      `${any('lmra')}(?: ${any('permit')})?${NAMED_SAID}${CODE}`,
      // Oman. Eight digits are also a phone, which a colon alone after "Civil" isn't.
      said('civil number', digits(8, 9)),
      numbered('civil', `(?!\\d\\d-)${digits(8, 9)}`),
      said('omani? id', digits(8, 9)),
      `${any('vat')}${NAMED_SAID}OM\\d{10}${END}`,
      // Wallets, and an account at a bank named before it.
      `${any('(?:benefit ?pay|stc ?pay|urpay|jawali|floosak|mobile wallet)')}${ASIDE}(?: (?:${any('account|wallet')}))?(?:${NAMED_SAID}| ?:? ?)\\+?${digits(8, 14)}`,
      `${any('(?:(?:al[ -]?)?(?:kuraimi|rajhi)|qnb|nbk|emirates nbd|bank muscat)(?: bank)?')} ${any('account')}${GAP}${NO_DATE}(?!\\d{2}0{6})\\d(?:[ -]?\\d){5,17}${END}${NOT_COUNTED}${NO_MONEY}${NO_GULF_MONEY}`,
      `${any('(?:al[ -]?)?rajhi(?: bank)?')} ?: ?${digits(12, 18)}${NO_GULF_MONEY}`,
      // Arabic. "رقم" may stand before or after, with a colon or none.
      `(?:رقم )?(?:ال)?سجل (?:ال)?مدن[يى]${SEPARATED}[12](?:[ -]?\\d){9}${END}`,
      `(?:رقم )?(?:ال)?[إاأ]قام(?:[ةه]|تي)${SEPARATED}${SAUDI}`,
      `(?:رقم )?(?:ال)?هوي(?:[ةه]|تي)(?: (?:ال)?وطني[ةه])?${SEPARATED}(?:${SAUDI}|${EMIRATI})`,
      `(?:ال)?(?:رقم|بطاق[ةه]) (?:ال)?وطني[ةه]?${SEPARATED}${YEMENI}`,
      `(?:ال)?رقم (?:ال)?مدن[يى] ?:? ?(?:${digits(12)}|${digits(8, 9)})`,
      `(?:ال)?بطاق[ةه] (?:ال)?(?:مدني[ةه]|شخصي[ةه]|مقيم)${SEPARATED}${digits(8, 12)}`,
      `(?:ال)?رقم موحد ?:? ?(?!92[ -]?00)${digits(7, 15)}`,
      `(?:بطاق[ةه] العمل|رقم [إا]ذن العمل) ?:? ?${CODE}`,
      `(?:ال)?جواز(?: (?:ال)?سفر)?${SEPARATED}[A-Z]{0,2}\\d{7,9}${END}`,
      `(?:حساب (?:بنكي|الراجحي)|(?:مصرف|بنك) الراجحي حساب)${SEPARATED}${NO_DATE}${digits(8, 18)}${NO_GULF_MONEY}`,
      `محفظ[ةه] \\p{L}+ ?:? ?${digits(9, 12)}`,
      `الكريمي ?: ?${digits(8, 14)}${NO_GULF_MONEY}`,
      `(?:(?:رقم )?ال[إا]قام[ةه]|هوي[ةه] مقيم|رقم الحدود|رقم الت[أا]شير[ةه])(?: رقم)? ?:? ?${digits(9, 15)}`,
      `رقم الجواز ?:? ?${CODE}`,
      `رقم المشترك(?: في الت[أا]مينات)? ?:? ?${digits(6, 12)}`,
      `رقم الت[أا]مين(?:ات)?(?: الاجتماعي[ةه]?)? ?:? ?${digits(6, 12)}`,
      `الرقم الموحد ?:? ?(?!92[ -]?00)${digits(7, 15)}`,
      `(?:(?:رقم )?(?:ال)?هوي[ةه](?: ال[إا]ماراتي[ةه]| ال[إا]مارات)?) ?:? ?(?:${EMIRATI}|${digits(10, 11)}|${digits(15)})`,
      `رقم (?:بطاق[ةه] العمل|تصريح العمل|البلد[ةه]) ?:? ?${CODE}`,
      `رقم القيد ?:? ?${digits(6, 12)}`,
      `(?:رقم الملف) ?:? ?(?:\\d{3}\\/${YEAR}\\/)\\d{6,9}`,
      `الرقم الشخصي ?:? ?(?:${digits(11)}|${digits(9)})`,
      `رقم (?:ال)?بطاق[ةه](?: (?:ال)?(?:القطري[ةه]|قطري[ةه]|شخصي[ةه]|صحي[ةه]|مدني[ةه]|سكاني[ةه]|ذكي[ةه]))? ?:? ?${digits(8, 12)}`,
      `(?:ال)?بطاق[ةه] (?:المدني[ةه]|القطري[ةه]|السكاني[ةه]|الذكي[ةه])(?: رقم)? ?:? ?${digits(9, 12)}`,
      `(?:رقم )?بطاق[ةه] المقيم(?: رقم)? ?:? ?${digits(8, 11)}`,
      `الرقم (?:المدني|السكاني) ?:? ?(?:${digits(12)}|${digits(8, 9)})`,
      `حساب الكريمي(?: رقم)? ?:? ?${digits(6, 14)}${NO_GULF_MONEY}`,
    ].join('|') +
    ')',
  'u',
);

/** By their form alone: the Emirates ID anywhere, a Kuwaiti number alone on its line or in its cell. */
const BY_FORM = new RegExp(
  `(?<![\\p{L}\\p{N}+.,-])${EMIRATI}(?![\\d-])|${FIRST}${KUWAITI_ALONE}(?= ?(?:$|[|•·]))`,
  'u',
);

/** Whether a line names an ID number or account of the seven countries with its number, or holds one by its form. */
export const namesGulfId = (written: string): boolean => {
  const line = asciiDigits(written);
  return NAMED.test(line) || BY_FORM.test(line);
};

/** Names a number may stand further below, or in a table's column. */
export const GULF_ID_NAMES: readonly IdNaming[] = [
  label(
    `(?:saudi id|resident (?:id|card)|iqama|muqeem|border ${NUMBER_WORD})(?: (?:id|${NUMBER_WORD}))*`,
    /^[1-7]\d{9}$/,
  ),
  label(`(?:emirates id|uae id|eid)(?: ${NUMBER_WORD})?`, /^784\d{12}$/),
  label(`(?:qid|qatari? id)(?: ${NUMBER_WORD})?`, /^[23]\d{10}$/),
  label(`civil (?:id|number)(?: ${NUMBER_WORD})?`, /^(?:[23]\d{11}|\d{8,9})$/),
  label(`cpr(?: ${NUMBER_WORD})?`, /^\d\d(?:0[1-9]|1[0-2])\d{5}$/),
  label(`resident card ${NUMBER_WORD}`, /^\d{8,11}$/),
  label(`رقم (?:ال)?جواز(?: السفر)?`, /^\d{7,9}$/, /^[A-Z]{1,2}\d{6,9}$/),
  // Yemen's, but no London phone (020 and eight digits).
  label(`national number`, /^(?!020[378]|18(?:00|33|44|55|66|77|88))(?:0[1-9]|1\d|2[0-2])\d{9}$/),
  label(`unified ${NUMBER_WORD}|uid ${NUMBER_WORD}`, /^(?!9200)\d{9,15}$/),
  {
    name: '(?:رقم )?(?:ال[إا]قام[ةه]|السجل المدني|الهوي[ةه] ال[إا]ماراتي[ةه]|(?:ال)?بطاق[ةه] (?:المدني[ةه]|القطري[ةه]|السكاني[ةه]))|الرقم (?:المدني|الشخصي|السكاني|الموحد)',
    flags: 'gu',
    // No service's number (9200) and no phone of ten digits from 0.
    digits: /^(?!9200|0[1-9]\d{8}$)\d{8,15}$/,
    beside: /(?!)/,
    common: 'heading',
  },
];
