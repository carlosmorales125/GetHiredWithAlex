import { asciiDigits } from '../../fill/field-labels';

/** People put these apart on one line: "Austin | jane@example.com | +1 512 555 0177". */
// The first way starts only where the spaces do, so a long run of them is read once.
export const SEPARATOR = /(?<!\s)\s*[|•·‧●▪◦\t]\s*|[|•·‧●▪◦\t]\s*/;
/** Lengths are limited so a file full of nonsense can't keep these busy for minutes. */
export const EMAIL = /[\p{L}\p{Nd}._%+-]{1,64}@[\p{L}\p{Nd}-]{1,63}(?:\.[\p{L}\p{Nd}-]{1,63})+/gu;

const toAsciiDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => {
    // Every set of digits in Unicode starts at a multiple of ten or sixteen.
    let zero = digit.codePointAt(0)!;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && digit.codePointAt(0)! - zero < 9)
      zero--;
    return String(digit.codePointAt(0)! - zero);
  });

/** Only years, with days and months next to them: "03.2015 - 11.2019", "2019-12-01". */
function isDates(digits: string): boolean {
  // Nobody writes a date like that, and some phone numbers look like two years.
  if (/[+()]/.test(digits)) return false;
  const parts = digits.split(/\D+/).filter(Boolean);
  const years = parts.filter((part) => /^(?:19|20)\d{2}$/.test(part)).length;
  const others = parts.filter((part) => /^\d{1,2}$/.test(part) && Number(part) <= 31).length;
  return years > 0 && years + others === parts.length && others <= years * 2;
}

/** More digits than a phone number has are still hidden: it may be two numbers, or an ID. */
export function isPhone(text: string): boolean {
  const ascii = toAsciiDigits(text);
  return ascii.replace(/\D/g, '').length >= 8 && !isDates(ascii);
}

/** Card numbers pass the Luhn check. */
export function luhn(digits: string): boolean {
  let sum = 0;
  for (let at = 0; at < digits.length; at++) {
    let digit = Number(digits[digits.length - 1 - at]);
    if (at % 2 === 1) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2;
    sum += digit;
  }
  return sum % 10 === 0;
}

/**
 * An answer as the value checks read it: one width, no invisible characters, digits 0 to 9,
 * plain spaces and dashes.
 */
export function plainValue(answer: string): string {
  return asciiDigits(answer.normalize('NFKC'))
    .replace(/\p{Default_Ignorable_Code_Point}/gu, '')
    .replace(/[\p{Zs}\t]/gu, ' ')
    .replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, '-');
}

export const digitsOf = (text: string) => text.replace(/\D/g, '');

/**
 * Phone numbers, as digits only, by country: with the country code first, then in the country's
 * own form (with its trunk 0 where it has one). Only lengths an ID number can share matter.
 */
export const PHONE_SHAPES = {
  in: [/^91[6-9]\d{9}$/, /^0?[6-9]\d{9}$/],
  jp: [/^81[1-9]\d{8,9}$/, /^0[1-9]\d{8,9}$/],
  br: [/^55[1-9]{2}9?\d{8}$/, /^0?[1-9]{2}9?\d{8}$/],
  eg: [/^201[0125]\d{8}$/, /^01[0125]\d{8}$/],
  id: [/^628[1-9]\d{7,10}$/, /^08[1-9]\d{7,10}$/],
  vn: [/^84[35789]\d{8}$/, /^0[35789]\d{8}$/],
  pk: [/^923\d{9}$/, /^03\d{9}$/],
  // With 880 a Bangladeshi mobile has 13 digits and starts with 8, as an Azad Kashmir CNIC does.
  bd: [/^8801[3-9]\d{8}$/, /^01[3-9]\d{8}$/],
  cn: [/^861[3-9]\d{9}$/, /^1[3-9]\d{9}$/],
  // Russia: +7 and ten digits, or 8 and ten digits, the area code starting 3, 4, 8 or 9
  // (mobiles 9). Eleven digits, as a СНИЛС has.
  ru: [/^7[3489]\d{9}$/, /^8[3489]\d{9}$/],
  us: [/^1[2-9]\d{9}$/],
} satisfies Record<string, [RegExp, ...RegExp[]]>;
/**
 * Austria's, Switzerland's, Liechtenstein's, Belgium's and Luxembourg's mobiles, apart from every
 * other country's, like
 * Germany's (`DE_SHAPES`): they let a number off only in a phone field for a job (or a person) in
 * their own country, and never when the question names an ID too (`COUNTRY_PHONES`), and after "+"
 * in their international form (`AFTER_PLUS`). Their landlines aren't read: a number Alex reads as
 * an ID stays one there.
 * - Austria: +43 or the trunk 0, a mobile code (650, 660, 664, 665, 667, 670, 676, 677, 680, 681,
 *   688, 690, 699) and six to ten more digits, since subscriber numbers have no standard length.
 * - Switzerland: +41 or 0, then 75 to 79 and seven digits.
 * - Liechtenstein: +423, then 7 and six digits (seven digits in all, no trunk prefix).
 * - Belgium: +32 or 0, then 4, 5 to 9 and eight more digits (04xx xx xx xx).
 * - Luxembourg: +352, then 621, 651, 661, 671 or 691 and six digits (no trunk prefix).
 * Sources in `at.ts`, `ch.ts`, `li.ts`, `be.ts` and `lu.ts`.
 */
export const NEIGHBOUR_SHAPES = {
  at: [
    /^43(?:650|66[0457]|67[067]|68[018]|69[09])\d{6,10}$/,
    /^0(?:650|66[0457]|67[067]|68[018]|69[09])\d{6,10}$/,
  ],
  ch: [/^417[5-9]\d{7}$/, /^07[5-9]\d{7}$/],
  li: [/^4237\d{6}$/, /^7\d{6}$/],
  be: [/^324[5-9]\d{7}$/, /^04[5-9]\d{7}$/],
  lu: [/^3526[25679]1\d{6}$/, /^6[25679]1\d{6}$/],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * Portugal's phones, apart from every other country's, like Germany's: they let a number off only
 * in a phone field for a job (or a person) in Portugal (`COUNTRY_PHONES`), and after "+" in their
 * international form (`AFTER_PLUS`). Nine digits and no trunk prefix: mobiles 91, 92, 93 and 96,
 * landlines 2 (Lisbon 21); +351 before them. A landline has a NIF's nine digits, and about one in
 * eleven passes its check (sources in `pt.ts`).
 */
export const PT_SHAPES = {
  // At home also dialled with 00351, the international prefix.
  pt: [/^351(?:9[1236]\d{7}|2\d{8})$/, /^(?:00351)?(?:9[1236]\d{7}|2\d{8})$/],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * The phones of the other countries where Portuguese is official (Angola, Mozambique, Cape Verde,
 * Guinea-Bissau, São Tomé and Príncipe, Timor-Leste and Equatorial Guinea), apart from every other
 * country's, like Portugal's: they let a number off only in a phone field for a job (or a person)
 * in their own country (`COUNTRY_PHONES`), and after "+" in their international form
 * (`AFTER_PLUS`). No trunk prefix; at home also dialled with 00 and the country code.
 * - Angola: +244, then 9 and eight digits.
 * - Mozambique: +258, then 82 to 87 and seven digits.
 * - Cape Verde: +238, then 5 or 9 and six digits.
 * - Guinea-Bissau: +245, then 95 or 96 and seven digits.
 * - São Tomé and Príncipe: +239, then 9 and six digits.
 * - Timor-Leste: +670, then 72 to 78 and six digits (mobiles).
 * - Equatorial Guinea: +240, then 222, 551 or 555 (mobiles) or 333 or 335 (landlines) and six
 *   digits. A landline there may pass Portugal's NIF check, so written whole without "+" or "00"
 *   it stays a NIF (`countryCodeNotPhone`).
 * Other landlines aren't read: a number Alex reads as an ID stays one there (sources in `ao.ts`,
 * `mz.ts`, `cv.ts`, `gw.ts`, `st.ts`, `tl.ts` and `gq.ts`).
 */
export const LUSOPHONE_SHAPES = {
  ao: [/^2449\d{8}$/, /^(?:00244)?9\d{8}$/],
  mz: [/^2588[2-7]\d{7}$/, /^(?:00258)?8[2-7]\d{7}$/],
  cv: [/^238[59]\d{6}$/, /^(?:00238)?[59]\d{6}$/],
  gw: [/^2459[56]\d{7}$/, /^(?:00245)?9[56]\d{7}$/],
  st: [/^2399\d{6}$/, /^(?:00239)?9\d{6}$/],
  tl: [/^6707[2-8]\d{6}$/, /^(?:00670)?7[2-8]\d{6}$/],
  gq: [/^240(?:222|55[15]|33[35])\d{6}$/, /^(?:00240)?(?:222|55[15]|33[35])\d{6}$/],
} satisfies Record<string, [RegExp, RegExp]>;
/**
 * Argentina's and Chile's phones, apart from every other country's, like Portugal's: they let a
 * number off only in a phone field for a job (or a person) in their own country
 * (`COUNTRY_PHONES`), and after "+" in their international form (`AFTER_PLUS`).
 * - Argentina: +54, for a mobile 9, then the ten national digits, the area code first (11, or
 *   three or four digits from 2 or 3). At home with or without the trunk 0, a mobile with 15 after
 *   the area code ("011 15 1234-5678"); also dialled with 0054.
 * - Chile: +56 and nine digits, 2 to 9 first (mobiles 9), no trunk prefix; also with 0056.
 * - Uruguay: +598 and eight digits: mobiles 9 (at home 09), landlines 2 or 4; also with 00598.
 * Sources in `ar.ts`, `cl.ts` and `uy.ts`.
 */
export const SOUTHERN_CONE_SHAPES = {
  ar: [
    /^549?(?:11|[23]\d)\d{8}$/,
    /^(?:00549?|0)?(?:11|[23]\d)\d{8}$/,
    /^0?(?=\d{12}$)(?:11|[23]\d{1,3})15\d{6,8}$/,
  ],
  cl: [/^56[2-9]\d{8}$/, /^(?:0056)?[2-9]\d{8}$/],
  // Its mobile's 0 is often kept after the code ("+598 099 123 456").
  uy: [/^598(?:0?9|[24])\d{7}$/, /^(?:00598)?(?:0?9|[24])\d{7}$/],
} satisfies Record<string, [RegExp, ...RegExp[]]>;
/**
 * Spain's and Mexico's phones, apart from every other country's, like Portugal's: they let a number
 * off only in a phone field for a job (or a person) in their own country (`COUNTRY_PHONES`), and
 * after "+" in their international form (`AFTER_PLUS`). Sources in `es.ts` and `mx.ts`.
 * - Spain: +34 and nine digits, no trunk prefix: mobiles 6 and 7, landlines 8 and 9.
 * - Mexico: +52 and ten digits, the first 2 to 9, with the 1 once written before a mobile's
 *   ("+52 1 55 …"); at home also after the old 01, 044 and 045.
 */
export const ES_MX_SHAPES = {
  es: [/^34[6-9]\d{8}$/, /^(?:0034)?[6-9]\d{8}$/],
  mx: [/^521?[2-9]\d{9}$/, /^(?:0052|01|04[45])?[2-9]\d{9}$/],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * Colombia's and Peru's phones, apart from every other country's, like Portugal's: they let a
 * number off only in a phone field for a job (or a person) in their own country
 * (`COUNTRY_PHONES`), and after "+" in their international form (`AFTER_PLUS`). No trunk prefix;
 * at home also written with 00 and the country code.
 * - Colombia: +57 and ten digits: mobiles 3, landlines 60, the region's digit (1, 2, 4 to 8) and
 *   seven more (since September 2021). A cédula of ten digits starts with 1.
 * - Peru: +51, then 9 and eight digits (mobiles). Landlines aren't read.
 * - Bolivia: +591 and eight digits, from 6 or 7 (mobiles) or 2 to 4 (landlines), no trunk prefix.
 * - Ecuador: +593, then 9 and eight digits (mobiles) or the region's digit (2 to 7) and seven
 *   (landlines); at home after a 0.
 * - Paraguay: +595, then 9 and eight digits (mobiles) or an area code and six or seven (landlines);
 *   at home after a 0.
 * - Venezuela: +58 and ten digits, from 41 or 42 (mobiles) or 2 (landlines); at home after a 0.
 * Sources in `co.ts`, `pe.ts`, `bo.ts`, `ec.ts`, `py.ts` and `ve.ts`.
 */
export const ANDEAN_SHAPES = {
  co: [/^57(?:3\d{9}|60[124-8]\d{7})$/, /^(?:0057)?(?:3\d{9}|60[124-8]\d{7})$/],
  pe: [/^519\d{8}$/, /^(?:0051)?9\d{8}$/],
  bo: [/^591[2-467]\d{7}$/, /^(?:00591)?[2-467]\d{7}$/],
  ec: [/^5930?(?:9\d{8}|[2-7]\d{7})$/, /^(?:00593)?0?(?:9\d{8}|[2-7]\d{7})$/],
  // Without its 0 a landline has a C.I.'s length.
  py: [
    /^595(?:9[6-9]\d{7}|[2-8]\d{6,8})$/,
    /^(?:(?:00595|0)?9[6-9]\d{7}|(?:00595|0)[2-8]\d{6,8})$/,
  ],
  ve: [
    /^58(?:4(?:1[24-6]|2[246])|2\d{2})\d{7}$/,
    /^(?:0058|0)?(?:4(?:1[24-6]|2[246])|2\d{2})\d{7}$/,
  ],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * Guatemala's and Costa Rica's phones, as Colombia's and Peru's: eight digits and no trunk prefix.
 * - Guatemala: +502, then 2 to 7 and seven digits.
 * - Costa Rica: +506, then 2 (landlines), 4 (internet phones) or 5 to 8 (mobiles) and seven digits.
 * - El Salvador: +503, then 2 (landlines), 6 or 7 (mobiles) and seven digits.
 * - Honduras: +504, then 2 (landlines), 3 or 7 to 9 (mobiles) and seven digits.
 * - Nicaragua: +505, then 2 (landlines), 5, 7 or 8 (mobiles) and seven digits.
 * - Panama: +507, then 6 and seven digits (mobiles) or seven digits (landlines).
 * Sources in `gt.ts`, `cr.ts`, `sv.ts`, `hn.ts`, `ni.ts` and `pa.ts`.
 */
export const CENTRAL_AMERICAN_SHAPES = {
  gt: [/^502[2-7]\d{7}$/, /^(?:00502)?[2-7]\d{7}$/],
  cr: [/^506[24-8]\d{7}$/, /^(?:00506)?[24-8]\d{7}$/],
  sv: [/^503[267]\d{7}$/, /^(?:00503)?[267]\d{7}$/],
  ni: [/^505[2578]\d{7}$/, /^(?:00505)?[2578]\d{7}$/],
  // Landlines have seven digits.
  pa: [/^507(?:6\d{7}|[2-9]\d{6})$/, /^(?:00507)?(?:6\d{7}|[2-9]\d{6})$/],
  hn: [/^504[23789]\d{7}$/, /^(?:00504)?[23789]\d{7}$/],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * The phones of France, Monaco, Ivory Coast, Senegal, Haiti and Canada, as Colombia's and Peru's:
 * they let a number off only in a phone field for a job (or a person) in their own country, and after
 * "+" in their international form.
 * - France: +33 or the trunk 0, then 1 to 5 or 9 (landlines), 6 or 7 (mobiles) and eight digits. The
 *   0 is often kept after the code ("+33 (0)6 12 34 56 78"). The overseas departments' own codes
 *   (+262, +590, +594, +596) aren't read.
 * - Monaco: +377 and eight digits: landlines 9, mobiles 6. Mobiles of nine digits from 6, and
 *   numbers from 4 and 8, are unverified. Many who work there have a French number.
 * - Ivory Coast: +225 and ten digits since 2021: mobiles 01, 05, 07, landlines 21, 25, 27. The 0
 *   stays after the code.
 * - Senegal: +221 and nine digits: mobiles 70, 72 and 75 to 78, landlines 30, 32, 33, 36.
 * - Haiti: +509 and eight digits: landlines 2, mobiles 3 and 40 to 43, internet phones 96 to 99.
 * - Canada: the North American plan, +1 and ten digits, as the US.
 * Sources: Wikipedia's "Telephone numbers in …" pages, read 2026-12-26, and the packs.
 */
export const FRENCH_SHAPES = {
  fr: [/^330?[1-79]\d{8}$/, /^(?:00330?|0)[1-79]\d{8}$/],
  mc: [/^377(?:[489]\d{7}|6\d{7,8})$/, /^(?:(?:00377)?(?:[489]\d{7}|6\d{7,8})|0[1-79]\d{8})$/],
  ci: [/^225(?:0[157]|2[157])\d{8}$/, /^(?:00225)?(?:0[157]|2[157])\d{8}$/],
  sn: [/^221(?:7[025-8]|3[0236])\d{7}$/, /^(?:00221)?(?:7[025-8]|3[0236])\d{7}$/],
  ht: [/^509(?:[23]\d|4[0-3]|9[6-9])\d{6}$/, /^(?:00509)?(?:[23]\d|4[0-3]|9[6-9])\d{6}$/],
  // Cameroon's nine digits (mobiles 6, landlines 2), and Gabon's eight after +241, where the 0 is
  // often kept; at home nine with it, or the eight of before 2024.
  cm: [/^237(?:6[25-9]|2[234])\d{7}$/, /^(?:(?:00)?237)?(?:6[25-9]|2[234])\d{7}$/],
  ga: [/^2410?(?:1|6[0256]|7[4-7])\d{6,7}$/, /^(?:(?:00)?2410?|0)(?:1\d|6[0256]|7[4-7])\d{6}$/],
  ml: [/^223(?:[2-7]\d|8[239]|9\d)\d{6}$/, /^(?:(?:00)?223)?(?:[2-7]\d|8[239]|9\d)\d{6}$/],
  bf: [/^226(?:0[1-7]|2[045]|[5-7]\d)\d{6}$/, /^(?:(?:00)?226)?(?:0[1-7]|2[045]|[5-7]\d)\d{6}$/],
  cd: [/^243[1-9]\d{8}$/, /^(?:(?:00)?243|0)[1-9]\d{8}$/],
  // The 0 stays after +242.
  cg: [/^242(?:0[1-9]|22)\d{7}$/, /^(?:(?:00)?242)?(?:0[14-6]|22)\d{7}$/],
  // Benin's ten digits since the end of 2024, 01 and the eight of before, whose 0 stays after +229.
  bj: [/^229(?:01\d{8}|[2-9]\d{7})$/, /^(?:(?:00)?229)?(?:01\d{8}|[2-9]\d{7})$/],
  tg: [/^228(?:2[2-7]|[79]\d)\d{6}$/, /^(?:(?:00)?228)?(?:2[2-7]|[79]\d)\d{6}$/],
  // Niger's mobiles from 7 and 8 are in private guides only.
  ne: [/^227(?:2[01]|[789]\d)\d{6}$/, /^(?:(?:00)?227)?(?:2[01]|[789]\d)\d{6}$/],
  td: [/^235(?:22|[6-9]\d)\d{6}$/, /^(?:(?:00)?235)?(?:22|[6-9]\d)\d{6}$/],
  gn: [/^224[236]\d{8}$/, /^(?:(?:00)?224)?[236]\d{8}$/],
  cf: [/^236(?:2[12]|7\d)\d{6}$/, /^(?:(?:00)?236)?(?:2[12]|7\d)\d{6}$/],
  // Madagascar's nine digits after +261 or a 0: mobiles 3, landlines 20.
  mg: [/^261(?:3\d|20)\d{7}$/, /^(?:(?:00)?261|0)(?:3\d|20)\d{7}$/],
  // Seychelles' seven digits: mobiles 2, landlines 4 and 6.
  sc: [/^248[246]\d{6}$/, /^(?:(?:00)?248)?[246]\d{6}$/],
  // Vanuatu's mobiles have seven digits, its landlines five.
  vu: [
    /^678(?:[5789]\d{6}|(?:[23]\d|48|88)\d{3})$/,
    /^(?:(?:00)?678)?(?:[5789]\d{6}|(?:[23]\d|48|88)\d{3})$/,
  ],
  bi: [/^257(?:22|31|6[1-9]|7[1-9])\d{6}$/, /^(?:(?:00)?257)?(?:22|31|6[1-9]|7[1-9])\d{6}$/],
  // Rwanda's nine digits, at home after a 0: mobiles 72, 73, 78 and 79 (unverified), landlines 25.
  rw: [/^250(?:7[2389]|25)\d{7}$/, /^(?:(?:00)?250|0)?(?:7[2389]|25)\d{7}$/],
  // Djibouti's mobiles from 78 are in private guides only.
  dj: [/^253(?:2[17]|7[78])\d{6}$/, /^(?:(?:00)?253)?(?:2[17]|7[78])\d{6}$/],
  km: [/^269(?:[34]\d|7[4-7])\d{5}$/, /^(?:(?:00)?269)?(?:[34]\d|7[4-7])\d{5}$/],
  ca: [/^1[2-9]\d{9}$/, /^(?:001|1)?[2-9]\d{9}$/],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * The phones of the United Kingdom, Ireland, Australia and New Zealand, international form first. The
 * trunk 0 is often left in after the code ("+44 (0)7911 123456").
 * - United Kingdom: +44, landlines 1 and 2, companies 3 and 800 or 808, mobiles 7: nine or ten digits.
 *   Jersey, Guernsey and the Isle of Man share it.
 * - Ireland: +353, mobiles 83, 85, 86, 87 and 89 and seven digits, landlines of seven to nine.
 * - Australia: +61, mobiles 4, landlines 2, 3, 7 and 8, nine digits; 13, 1300 and 1800 at home.
 * - New Zealand: +64, mobiles 2 and seven to nine digits, landlines 3, 4, 6, 7 and 9 and seven.
 * - South Africa +27, Namibia +264 (mobiles 8, landlines 6), Botswana +267 (no trunk 0), Nigeria +234, Ghana
 *   +233, the Philippines +63, Kenya +254, Uganda +256 and Tanzania +255.
 * Sources: Wikipedia's "Telephone numbers in …" pages, read 2026-12-27, and the packs.
 */
export const ENGLISH_SHAPES = {
  gb: [
    /^440?(?:[1-3]\d{8,9}|7\d{9}|80[08]\d{6,7})$/,
    /^(?:(?:00)?440?|0)(?:[1-3]\d{8,9}|7\d{9}|80[08]\d{6,7})$/,
  ],
  ie: [
    /^3530?(?:8[35-79]\d{7}|[1-79]\d{6,8})$/,
    /^(?:(?:00)?3530?|0)(?:8[35-79]\d{7}|[1-79]\d{6,8})$/,
  ],
  au: [/^610?[23478]\d{8}$/, /^(?:(?:(?:00)?610?|0)[23478]\d{8}|1[38]00\d{6}|13\d{4})$/],
  nz: [
    /^640?(?:2\d{7,9}|[34679]\d{7})$/,
    /^(?:(?:(?:00)?640?|0)(?:2\d{7,9}|[34679]\d{7})|0[58]0[08]\d{5,7})$/,
  ],
  za: [/^270?[1-8]\d{8}$/, /^(?:(?:00)?270?|0)[1-8]\d{8}$/],
  na: [/^2640?(?:8\d{8}|6[1-7]\d{6,7})$/, /^(?:(?:00)?2640?|0)(?:8\d{8}|6[1-7]\d{6,7})$/],
  bw: [/^267(?:7\d{7}|[2-6]\d{6})$/, /^(?:(?:00)?267)?(?:7\d{7}|[2-6]\d{6})$/],
  ng: [
    /^2340?(?:[7-9]\d{9}|20\d{8}|[1-9]\d{6,7})$/,
    /^(?:(?:00)?2340?|0)(?:[7-9]\d{9}|20\d{8}|[1-9]\d{6,7})$/,
  ],
  gh: [/^2330?[235]\d{8}$/, /^(?:(?:00)?2330?|0)[235]\d{8}$/],
  ph: [/^630?(?:9\d{9}|2\d{7,8}|[3-8]\d{8})$/, /^(?:(?:00)?630?|0)(?:9\d{9}|2\d{7,8}|[3-8]\d{8})$/],
  ke: [/^2540?(?:[17]\d{8}|[2-6]\d{7,8})$/, /^(?:(?:00)?2540?|0)(?:[17]\d{8}|[2-6]\d{7,8})$/],
  ug: [/^2560?[2-47]\d{8}$/, /^(?:(?:00)?2560?|0)[2-47]\d{8}$/],
  tz: [/^2550?[267]\d{8}$/, /^(?:(?:00)?2550?|0)[267]\d{8}$/],
  zm: [/^2600?(?:[79]\d{8}|21\d{7})$/, /^(?:(?:00)?2600?|0)(?:[79]\d{8}|21\d{7})$/],
  zw: [/^2630?(?:7\d{8}|[2-6]\d{6,8})$/, /^(?:(?:00)?2630?|0)(?:7\d{8}|[2-6]\d{6,8})$/],
  mw: [/^2650?(?:[89]\d{8}|21\d{7}|1\d{6})$/, /^(?:(?:00)?2650?|0)(?:[89]\d{8}|21\d{7}|1\d{6})$/],
  mu: [/^230(?:5\d{7}|[2-6]\d{6})$/, /^(?:(?:00)?230)?(?:5\d{7}|[2-6]\d{6})$/],
  ls: [/^266(?:[256]\d{7})$/, /^(?:(?:00)?266)?(?:[256]\d{7})$/],
  sz: [/^268(?:[237]\d{7})$/, /^(?:(?:00)?268)?(?:[237]\d{7})$/],
  ss: [/^2110?(?:[19]\d{8})$/, /^(?:(?:00)?2110?|0)(?:[19]\d{8})$/],
  sd: [/^2490?(?:[19]\d{8})$/, /^(?:(?:00)?2490?|0)(?:[19]\d{8})$/],
  lr: [
    /^2310?(?:[578]\d{8}|2\d{7,8}|33\d{6})$/,
    /^(?:(?:00)?2310?|0)(?:[578]\d{8}|2\d{7,8}|33\d{6})$/,
  ],
  sl: [/^2320?(?:[2-8]\d{7})$/, /^(?:(?:00)?2320?|0)(?:[2-8]\d{7})$/],
  gm: [/^220(?:[2-9]\d{6})$/, /^(?:(?:00)?220)?(?:[2-9]\d{6})$/],
  mt: [/^356(?:[279]\d{7})$/, /^(?:(?:00)?356)?(?:[279]\d{7})$/],
  // The Caribbean's, most of them under North America's 1. At home the seven digits alone.
  jm: [/^1(?:876|658)[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?(?:876|658))?[2-9]\d{6}$/],
  bs: [/^1242[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?242)?[2-9]\d{6}$/],
  tt: [/^1868[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?868)?[2-9]\d{6}$/],
  bb: [/^1246[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?246)?[2-9]\d{6}$/],
  gd: [/^1473[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?473)?[2-9]\d{6}$/],
  vc: [/^1784[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?784)?[2-9]\d{6}$/],
  ag: [/^1268[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?268)?[2-9]\d{6}$/],
  dm: [/^1767[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?767)?[2-9]\d{6}$/],
  kn: [/^1869[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?869)?[2-9]\d{6}$/],
  lc: [/^1758[2-9]\d{6}$/, /^(?:(?:(?:00)?1)?758)?[2-9]\d{6}$/],
  bz: [/^501[2-8]\d{6}$/, /^(?:(?:00)?501)?[2-8]\d{6}$/],
  gy: [/^592[2-7]\d{6}$/, /^(?:(?:00)?592)?[2-7]\d{6}$/],
  // The Pacific's, with no trunk 0 (Wikipedia, read 2026-12-28). Five and six digits are phones there too.
  fj: [/^679[2-9]\d{6}$/, /^(?:(?:00)?679)?[2-9]\d{6}$/],
  pg: [/^675(?:[78]\d{7}|[3-9]\d{6})$/, /^(?:(?:00)?675)?(?:[78]\d{7}|[3-9]\d{6})$/],
  sb: [/^677(?:[78]\d{6}|[1-6]\d{4})$/, /^(?:(?:00)?677)?(?:[78]\d{6}|[1-6]\d{4})$/],
  ws: [
    /^685(?:[2-6]\d{4,5}|7\d{6}|8[3-7]\d{5}|89\d{8})$/,
    /^(?:(?:00)?685)?(?:[2-6]\d{4,5}|7\d{6}|8[3-7]\d{5}|89\d{8})$/,
  ],
  to: [/^676(?:[2-8]\d{4}|[5-8]\d{6})$/, /^(?:(?:00)?676)?(?:[2-8]\d{4}|[5-8]\d{6})$/],
  tv: [/^688(?:2\d{4}|9\d{5}|7[01]\d{5})$/, /^(?:(?:00)?688)?(?:2\d{4}|9\d{5}|7[01]\d{5})$/],
  ki: [/^686(?:[67]\d{7}|[2-9]\d{4})$/, /^(?:(?:00)?686)?(?:[67]\d{7}|[2-9]\d{4})$/],
  nr: [/^674[458]\d{6}$/, /^(?:(?:00)?674)?[458]\d{6}$/],
  mh: [/^692[2-6]\d{6}$/, /^(?:(?:00)?692)?[2-6]\d{6}$/],
  fm: [/^691[39]\d{6}$/, /^(?:(?:00)?691)?[39]\d{6}$/],
  pw: [/^680[2-8]\d{6}$/, /^(?:(?:00)?680)?[2-8]\d{6}$/],
  // The Gulf's and Yemen's. Only Saudi Arabia, the Emirates and Yemen's landlines have a trunk 0.
  sa: [
    /^9660?(?:5\d{8}|1[1-7]\d{7}|800\d{7}|9200\d{5})$/,
    /^(?:(?:(?:00)?9660?|0)?(?:5\d{8}|1[1-7]\d{7})|800\d{7}|9200\d{5})$/,
  ],
  ye: [/^9670?(?:7\d{8}|[1-7]\d{6})$/, /^(?:(?:00)?9670?|0)?(?:7\d{8}|[1-7]\d{6})$/],
  ae: [
    /^9710?(?:5\d{8}|[2-46-9]\d{7})$/,
    /^(?:(?:(?:00)?9710?|0)(?:5\d{8}|[2-46-9]\d{7})|800\d{4,7})$/,
  ],
  qa: [/^974[3-7]\d{7}$/, /^(?:(?:00)?974)?[3-7]\d{7}$/],
  kw: [/^965(?:[24569]\d{7}|1\d{6})$/, /^(?:(?:00)?965)?(?:[24569]\d{7}|1\d{6})$/],
  bh: [/^973[1367]\d{7}$/, /^(?:(?:00)?973)?[1367]\d{7}$/],
  om: [/^968[279]\d{7}$/, /^(?:(?:00)?968)?[279]\d{7}$/],
  // Iraq's to Lebanon's, all with a trunk 0, which mobiles are often written without. Palestinian phones are reached
  // over 970 and 972.
  iq: [/^9640?(?:7\d{9}|[1-6]\d{6,8})$/, /^(?:(?:(?:00)?9640?|0)(?:7\d{9}|[1-6]\d{6,8})|7\d{9})$/],
  sy: [/^9630?(?:9\d{8}|[1-5]\d{7,8})$/, /^(?:(?:(?:00)?9630?|0)(?:9\d{8}|[1-5]\d{7,8})|9\d{8})$/],
  jo: [
    /^9620?(?:7[789]\d{7}|[2356]\d{7})$/,
    /^(?:(?:(?:00)?9620?|0)(?:7[789]\d{7}|[2356]\d{7})|7[789]\d{7})$/,
  ],
  ps: [
    /^97[02]0?(?:5[69]\d{7}|[2489]\d{7})$/,
    /^(?:(?:(?:00)?97[02]0?|0)(?:5[69]\d{7}|[2489]\d{7})|5[69]\d{7})$/,
  ],
  lb: [
    /^9610?(?:7\d{7}|81\d{6}|[1-9]\d{6})$/,
    /^(?:(?:(?:00)?9610?|0)?(?:7\d{7}|81\d{6}|3\d{6})|(?:(?:00)?9610?|0)[14-9]\d{6})$/,
  ],
  // Morocco's, Algeria's and Libya's with a trunk 0; Tunisia's, Mauritania's and Somalia's without (Somalia's is often
  // written with one).
  ma: [/^2120?[5-8]\d{8}$/, /^(?:(?:00)?2120?|0)[5-8]\d{8}$/],
  dz: [/^2130?(?:[5-79]\d{8}|[2-4]\d{7})$/, /^(?:(?:00)?2130?|0)(?:[5-79]\d{8}|[2-4]\d{7})$/],
  tn: [/^216[2-57-9]\d{7}$/, /^(?:(?:00)?216)?[2-57-9]\d{7}$/],
  ly: [/^2180?(?:9\d{8}|[2-7]\d{7,8})$/, /^(?:(?:00)?2180?|0)(?:9\d{8}|[2-7]\d{7,8})$/],
  mr: [/^222[2-4]\d{7}$/, /^(?:(?:00)?222)?[2-4]\d{7}$/],
  so: [
    /^2520?(?:[679]\d{7,8}|[1-5]\d{5,6})$/,
    /^(?:(?:00)?2520?|0)?(?:[679]\d{7,8}|[1-5]\d{5,6})$/,
  ],
} satisfies Record<string, [RegExp, RegExp]>;

/**
 * The phones a number right after "+" may be: each country's international form only. A form with
 * a trunk prefix ("0…", Russia's "8…") is dialled only at home, never after "+".
 */
export const AFTER_PLUS = [
  ...Object.values(PHONE_SHAPES).map(([international]) => international),
  // Germany's mobiles only: 49, then 15x and eight more digits, or 16x or 17x and seven or eight
  // more. Twelve or thirteen digits, never a card's sixteen.
  /^491(?:5\d{9}|[67]\d{8,9})$/,
  // Austria's, Switzerland's, Liechtenstein's, Belgium's and Luxembourg's mobiles
  // (`NEIGHBOUR_SHAPES`), the only phones of theirs Alex reads.
  ...Object.values(NEIGHBOUR_SHAPES).map(([international]) => international),
  // Portugal's mobiles and landlines (`PT_SHAPES`).
  PT_SHAPES.pt[0],
  // The phones of Angola, Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe,
  // Timor-Leste and Equatorial Guinea (`LUSOPHONE_SHAPES`).
  ...Object.values(LUSOPHONE_SHAPES).map(([international]) => international),
  // Argentina's and Chile's phones (`SOUTHERN_CONE_SHAPES`).
  ...Object.values(SOUTHERN_CONE_SHAPES).map(([international]) => international),
  // Colombia's, Peru's and Bolivia's (`ANDEAN_SHAPES`).
  ...Object.values(ANDEAN_SHAPES).map(([international]) => international),
  // Guatemala's and Costa Rica's (`CENTRAL_AMERICAN_SHAPES`).
  ...Object.values(CENTRAL_AMERICAN_SHAPES).map(([international]) => international),
  // Spain's and Mexico's (`ES_MX_SHAPES`).
  ...Object.values(ES_MX_SHAPES).map(([international]) => international),
  // Those of the French-speaking countries and Canada (`FRENCH_SHAPES`).
  ...Object.values(FRENCH_SHAPES).map(([international]) => international),
  // Those of the United Kingdom, Ireland, Australia and New Zealand (`ENGLISH_SHAPES`).
  ...Object.values(ENGLISH_SHAPES).map(([international]) => international),
];

export interface Run {
  /** The run as written, its digits, and where it starts in the answer. */
  text: string;
  digits: string;
  start: number;
}

/**
 * Bangladesh's tax number, "TIN" or "e-TIN", in capitals only: the Vietnamese "tin" (thông tin,
 * information; tin học, computing) is an ordinary word.
 */
export const TIN = '(?<![\\p{L}\\p{N}])[eE]?-?TIN(?![\\p{L}\\p{N}])';
/**
 * "tin" in any case with a number word or mark after it ("Tin:", "tin no."), but never after
 * "thông" or "thong": "Thông tin: …" is "Information: …".
 */
export const ANY_CASE_TIN =
  '(?<!th[oô]ng\\s+)(?<![\\p{L}\\p{N}])e?-?tin(?=\\s*(?:no\\.?(?![\\p{L}\\p{N}])|number|n[º°]|#|:))';
const TIN_CAPS = new RegExp(TIN, 'u');
const TIN_ANY_CASE = new RegExp(ANY_CASE_TIN, 'iu');
/** Whether a text names the tax number. */
export const namesTin = (text: string) => TIN_CAPS.test(text) || TIN_ANY_CASE.test(text);

/**
 * Russia's tax number in Latin letters, "INN", only in capitals: "inn" and "Inn" are ordinary
 * words ("Holiday Inn"). ИНН counts in any case, in the names above.
 */
export const INN = '(?<![\\p{L}\\p{N}])INN(?![\\p{L}\\p{N}])';
const INN_WORD = new RegExp(INN, 'u');

/**
 * A word that names another kind of number: order, reference and invoice numbers, tracking and
 * transaction numbers, timestamps, barcodes (EAN, GTIN, ISBN), SKUs and serial numbers. In Urdu,
 * آرڈر (order) and انوائس (invoice), loanwords Urdu forms write as in English.
 */
const OTHER_NUMBER_WORD =
  /(?:(?<![\p{L}\p{N}])(?:order|ref|reference|invoice|tracking|transaction|txn|timestamp|ean|barcode|gtin|isbn|sku|serial)(?![\p{L}\p{N}])|آرڈر|انوائس)/giu;
/** Such a word with at most two more words between it and the number ("Order no. "). */
const OTHER_NUMBER_BEFORE = new RegExp(
  `${OTHER_NUMBER_WORD.source}(?:[\\s\\p{P}]+[\\p{L}\\p{N}]+){0,2}[\\s\\p{P}]*$`,
  'iu',
);
/**
 * A word for an ID number, of any country: the names `ID_LABEL_BEFORE` knows, and "ID",
 * "identity", "identification", شناخت and পরিচয়পত্র on their own.
 */
export const ID_WORD =
  /(?<![\p{L}\p{N}])(?:nif|niss|utente|cpf|rg|nik|ktp|npwp|cccd|cmnd|cnic|nicop|nic|nid|brn|e-tin|ntn|b-?form|aadhaa?r|uidai|pan|my ?number|id|identity|identification|căn cước|định danh|снилс|инн|snils|паспорт|passport|иин|iin|пин)(?![\p{L}\p{N}])|マイナンバー|個人番号|الرقم القومي|رقم الهوية|شناخت|आधार|এনআইডি|পরিচয়পত্র|জন্ম নিবন্ধন|টিআইএন/iu;

/**
 * Whether the text right before a number names another kind of number, and that word is the
 * nearest label before it: an ID word after it ("Reference: my ID ", "Txn ID ") wins.
 */
export function namesOtherNumber(before: string): boolean {
  if (!OTHER_NUMBER_BEFORE.test(before)) return false;
  const last = [...before.matchAll(OTHER_NUMBER_WORD)].at(-1);
  if (!last) return false;
  const after = before.slice(last.index + last[0].length);
  return !ID_WORD.test(after) && !INN_WORD.test(after) && !namesTin(after);
}

/**
 * The line of the answer a run of digits is on, and the few words before it on that line. A run
 * that starts its line is named by the line before too, whose end is often its label ("NID:"
 * above the number); only its own line's words count as a word for another number, so a run
 * under "Order no." is read as before.
 */
export function lineOf(run: Run, value: string): { line: string; before: string } {
  const lineStart = value.lastIndexOf('\n', run.start - 1) + 1;
  const startsLine = lineStart > 0 && value.slice(lineStart, run.start).trim() === '';
  const namedFrom = startsLine ? value.lastIndexOf('\n', lineStart - 2) + 1 : lineStart;
  const lineEnd = value.indexOf('\n', run.start);
  return {
    line: value.slice(namedFrom, lineEnd === -1 ? undefined : lineEnd),
    // The last 60 characters are plenty, and keep a long line cheap.
    before: value.slice(Math.max(lineStart, run.start - 60), run.start),
  };
}
/**
 * Portugal's "CC" (Cartão de Cidadão) and "BI" (Bilhete de Identidade), also the BI of Angola,
 * Mozambique, Guinea-Bissau, and São Tomé and Príncipe, Cape Verde's "CNI" (Cartão Nacional de
 * Identificação) and Mozambique's "DIRE" (a foreigner's residence document), in capitals only:
 * "cc" and "bi" are parts of ordinary text (a copy, "bi-weekly"), "dire" an English word. The
 * abbreviations may be written with dots, as they usually are in Portugal and its former colonies
 * ("B.I.", "C.C.", "C.N.I."), but not inside a longer dotted one ("M.B.I.").
 */
export const CAPS_NAME = (letters: string) => `${[...letters].join('(?:\\.\\s?)?')}\\.?`;
/**
 * A noun of things counted right after a number ("12000000 records", "12000000 de registros"):
 * the one clear sign, on a line with "BI" (business intelligence) or "CC" (a copy), that the
 * number is no document's. Any other number there is refused: when unsure, privacy wins.
 */
export const COUNTED_AFTER =
  /^\s*(?:de\s+)?(?:records?|rows|users|people|customers|clients|transactions|events|messages|emails|registros|registos|filas|usuarios|usu[áa]rios|utilizadores|personas|pessoas|clientes|transacciones|transa[çc][õo]es|eventos|mensajes|mensagens|correos)(?![\p{L}\p{N}])/iu;

/**
 * Eight digits that are a date, YYYYMMDD or DDMMYYYY: after date wording ("valid until 20271231",
 * `DATE_WORDING_BEFORE`) no document's number, though it stands next to one's name.
 */
export function eightDigitDate(found: string): boolean {
  if (!/^\d{8}$/.test(found)) return false;
  // A day of the calendar, past or to come (a passport's expiry is to come).
  const read = (year: string, month: string, day: string) => {
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    return (
      Number(year) >= 1900 &&
      Number(year) <= 2100 &&
      date.getUTCMonth() === Number(month) - 1 &&
      date.getUTCDate() === Number(day)
    );
  };
  return (
    read(found.slice(0, 4), found.slice(4, 6), found.slice(6)) ||
    read(found.slice(4), found.slice(2, 4), found.slice(0, 2))
  );
}
/**
 * Whether a number with its check digit after a dash is written as an ID is: dotted, with a K, or
 * all there is between commas or brackets, after "my number is" or not, in a text that names no other
 * kind of number before it. "License 1079017-4" passes the check by chance as often.
 */
export function isWrittenAsId(text: string, value: string, index: number): boolean {
  if (/[.Kk]/.test(text)) return true;
  const before = value.slice(Math.max(0, index - 100), index);
  const after = value.slice(index + text.length, index + text.length + 100);
  return (
    !OTHER_CODE_WORD.test(before) &&
    /(?:^|[,;()]|(?<!\p{L})(?:es|is|é))[^\p{L}\p{N},;()]*$/iu.test(before) &&
    /^[^\p{L}\p{N},;()]*(?:$|[,;()])/u.test(after)
  );
}

// Spain and Mexico (sources in `es.ts` and `mx.ts`). Every check reads both an answer
// (`isNeverKept`) and an imported resume's line (`removeForbiddenLines`).

/** Digits with up to three spaces, dots, slashes or dashes between two of them ("28 / 12345678 / 40"). */
const SPACED_RUN = /\d(?:[ ./-]{0,3}\d)*/g;

/**
 * Every window of `length` digits that starts and ends where a group of digits does, wherever it is
 * in a run, so other digits beside a number ("2020 54362315K", "+34 612 345 678 54362315K") hide
 * nothing. `plus`: it starts right after "+".
 */
export function* groupWindows(value: string, length: number) {
  for (const { 0: run, index } of value.matchAll(SPACED_RUN)) {
    const groups = [...run.matchAll(/\d+/g)];
    for (let from = 0; from < groups.length; from++) {
      let digits = '';
      for (let to = from; to < groups.length && digits.length < length; to++) {
        digits += groups[to]![0];
        if (digits.length !== length) continue;
        const start = index + groups[from]!.index;
        const end = index + groups[to]!.index + groups[to]![0].length;
        const plus = value[start - 1] === '+';
        yield { digits, text: value.slice(start, end), start, end, plus };
      }
    }
  }
}

/**
 * Spain's DNI (eight digits and a letter), NIE (X, Y or Z, seven digits and a letter) and the NIFs
 * starting K, L or M: the letter is the number modulo 23 in this list, X, Y and Z read as 0, 1 and
 * 2, and K, L and M not read. In any groups ("12.345.678-Z"); a letter apart from the digits only in
 * capitals or after a dash ("trained 12345678 a year" is no DNI). Never part of a link, nor right
 * after a word for another kind of number ("Certificate 13491658L": one letter in 23 fits by chance).
 */
export const OTHER_CODE_NAME =
  '(?<!\\p{L})(?:certificat(?:e|ion)|certificado|certifica[çc][ãa]o|zertifikat|licen[cs]e|credential|registration|membership|order|invoice|part|serial|model|patent|ref(?:erence)?|ticket)';
const OTHER_CODE_WORD = new RegExp(`${OTHER_CODE_NAME}(?!\\p{L})`, 'iu');

/**
 * Spain's Social Security number (NUSS, NAF): the province (01 to 53, or 66), eight digits and two
 * check digits, the ten before them modulo 97; with a number under 10,000,000 the province goes
 * right before it without the leading zero. Unverified (`es.ts`).
 */
export function nuss(digits: string): boolean {
  const province = Number(digits.slice(0, 2));
  if (!((province >= 1 && province <= 53) || province === 66)) return false;
  const number = Number(digits.slice(2, 10));
  if (number === 0) return false;
  const read = number < 10_000_000 ? province * 10_000_000 + number : Number(digits.slice(0, 10));
  return read % 97 === Number(digits.slice(10));
}

/** Whether digits are written in groups of these lengths, with the same sign between all of them. */
export const inGroups = (text: string, ...lengths: number[]) => {
  const groups = lengths.map((length) => `\\d{${length}}`).join('\\k<sign>');
  return new RegExp(`^${groups.replace('\\k<sign>', '(?<sign>\\D{1,3})')}$`).test(text);
};
/** The word around a match is an email address or link ("juan800101abc@example.com"): no RFC. */
const ADDRESS_LIKE = /@|:\/\/|^www\.|[a-z\d]\.[a-z]{2,10}\//iu;
export function inAddress(value: string, start: number, length: number): boolean {
  const before = /[^\s,;|<>()]*$/u.exec(value.slice(Math.max(0, start - 100), start))![0];
  const after = /^[^\s,;|<>()]*/u.exec(value.slice(start + length, start + length + 100))![0];
  // "ana@example.com/12345678Z": the address ended before the slash.
  if (/@[\w.-]+\.[a-z]{2,}\/$/iu.test(before)) return false;
  return ADDRESS_LIKE.test(before + value.slice(start, start + length) + after);
}
