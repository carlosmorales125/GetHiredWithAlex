import {
  SEPARATOR,
  EMAIL,
  luhn,
  plainValue,
  digitsOf,
  AFTER_PLUS,
  namesOtherNumber,
  lineOf,
  CAPS_NAME,
  COUNTED_AFTER,
  eightDigitDate,
  isWrittenAsId,
  groupWindows,
  OTHER_CODE_NAME,
  nuss,
  inGroups,
  inAddress,
} from './id-text';
import {
  FRENCH_COUNT,
  FRENCH_ID_NAMES,
  FRENCH_PHONE,
  holdsFrenchId,
  NAMED_NUMBER,
  withoutUsProvider,
} from './french-ids';
import { ENGLISH_ID_NAMES, holdsEnglishId, holdsEnglishIdBelow } from './english-ids';

/**
 * The check digit of Colombia's NIT: the digits weighed 3, 7, 13, 17, 19, 23, 29, 37, 41, 43 from the
 * right, the sum modulo 11, 11 less it when over 1 (DIAN, Orden Administrativa 0004 de 1989, for
 * nine digits; the tenth weight is python-stdnum's. Sources in `co.ts`).
 */
function nitCheck(digits: string): number {
  const weights = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43];
  const sum = [...digits]
    .reverse()
    .reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0);
  const rest = sum % 11;
  return rest < 2 ? rest : 11 - rest;
}
/**
 * A NIT written with its check digit after a dash ("1.023.456.789-3"): seven to ten digits, whole or
 * in threes. Without the dash, or in a sentence without dots, it is refused only near its name.
 */
const NIT =
  /(?<![\p{L}\p{N}+])(?<!\d[.-])(\d{1,3}(?:[. /]\d{3}){2,3}|\d{7,10})-(\d)(?![\p{L}\p{N}]|[-.]\d)/gu;
/** Whether a NIT with a right check digit is in a text, but for a date ("20261224-1") or an order number. */
const holdsNit = (value: string) =>
  [...value.matchAll(NIT)].some(({ 0: text, 1: body, 2: check, index }) => {
    if (eightDigitDate(body!) || !isWrittenAsId(text, value, index)) return false;
    const { before } = lineOf({ text, digits: digitsOf(text), start: index }, value);
    return !namesOtherNumber(before) && nitCheck(digitsOf(body!)) === Number(check);
  });

/**
 * Peru's RUC of a person: 10, the DNI's eight digits and a check digit (weights 5 4 3 2 7 6 5 4 3 2,
 * 11 less the sum modulo 11, its last digit; python-stdnum, sources in `pe.ts`). Those starting 15
 * and 17 are shaped like North American and Chinese phones, and 20 is a company's: those only next
 * to the name.
 */
function personRuc(digits: string): boolean {
  if (!digits.startsWith('10')) return false;
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((total, weight, at) => total + weight * Number(digits[at]), 0);
  return (11 - (sum % 11)) % 10 === Number(digits[10]);
}
/** Eleven digits starting 10, whole or with the DNI apart, with other digits near them or not. */
const RUC = /(?<![\p{L}\p{N}+])(?<!\d[.-])10[ ./-]?\d{8}[ ./-]?\d(?![\p{L}\p{N}]|[.-]\d)/gu;
/** Whether a person's RUC is in a text, but for an order number. */
const holdsRuc = (value: string) =>
  [...value.matchAll(RUC)].some(({ 0: text, index }) => {
    const digits = digitsOf(text);
    return (
      personRuc(digits) && !namesOtherNumber(lineOf({ text, digits, start: index }, value).before)
    );
  });
/**
 * Ecuador's cédula: ten digits, the province (01 to 24, or 30 for those registered abroad), a third
 * digit up to 6 and a mod-10 check digit (the digits doubled and not, in turn; python-stdnum, sources
 * in `ec.ts`). Phones of many countries have ten digits and one in ten passes, so the check alone
 * refuses only a cédula with its last digit after a dash, or a person's RUC (`holdsEcuadorId`).
 */
const ecuadorCedula = (digits: string) =>
  /^(?:0[1-9]|1\d|2[0-4]|30)[0-6]\d{7}$/.test(digits) &&
  [...digits].reduce((sum, digit, at) => {
    const weighed = Number(digit) * (at % 2 ? 1 : 2);
    return sum + (weighed > 9 ? weighed - 9 : weighed);
  }, 0) %
    10 ===
    0;
/** Not from 30, as Colombia's mobiles start, for a number only near a name. */
const cedulaNearName = (digits: string) => !digits.startsWith('30') && ecuadorCedula(digits);
const EC_CEDULA = /(?<![\p{L}\p{N}+]|\d[.-])(\d{9})-(\d)(?![\p{L}\p{N}]|[-.]\d)/gu;
/** A person's RUC: the cédula and 001. */
const EC_RUC = /(?<![\p{L}\p{N}+]|\d[.-])(\d{10})-?001(?![\p{L}\p{N}]|[-.]\d)/gu;
const holdsEcuadorId = (value: string) =>
  [...value.matchAll(EC_CEDULA)].some(
    ({ 0: text, 1: nine, 2: check, index }) =>
      isWrittenAsId(text, value, index) && ecuadorCedula(nine! + check!),
  ) ||
  [...value.matchAll(EC_RUC)].some(
    ({ 1: cedula, index }) => ecuadorCedula(cedula!) && !namesOtherNumber(value.slice(0, index)),
  );

/**
 * Uruguay's cédula de identidad: seven digits (six in old ones) and a mod-10 check digit (weights 8 1
 * 2 3 4 7 6; the decree gives only "modulus ten", the weights are a library's: sources in `uy.ts`).
 */
const uruguayCi = (digits: string) =>
  /^\d{7,8}$/.test(digits) &&
  [...digits.padStart(8, '0').slice(0, 7)].reduce(
    (sum, digit, at) => sum + Number(digit) * [8, 1, 2, 3, 4, 7, 6][at]!,
    0,
  ) %
    10 ===
    Number(digits.at(-1));
/** Written as Uruguayans do, "1.234.567-2": as Chile's old RUTs, whose check digit is another. */
const UY_CI = /(?<![\p{L}\p{N}+]|\d[ .-])(\d(?:[ .]\d{3}){2}|\d{7})-(\d)(?![\p{L}\p{N}]|[-.]\d)/gu;
const holdsUruguayCi = (value: string) =>
  [...value.matchAll(UY_CI)].some(
    ({ 0: text, index }) =>
      isWrittenAsId(text, value, index) &&
      !inAddress(value, index, text.length) &&
      uruguayCi(digitsOf(text)),
  );
const OTHER_CODE = new RegExp(
  `${OTHER_CODE_NAME}(?: (?:id|code|no|number|nr|n[ºo°]))?[ .:#º°-]{0,3}$`,
  'iu',
);
const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
function holdsDni(value: string): boolean {
  const letterAfter = (end: number) => {
    const match = /^([ ./-]{0,3})([A-Za-z])(?![\p{L}\p{N}])/u.exec(value.slice(end, end + 5));
    return match && (/^-?$/.test(match[1]!) || /[A-Z]/.test(match[2]!))
      ? match[2]!.toUpperCase()
      : null;
  };
  for (const { digits, text, start, end } of groupWindows(value, 8))
    if (
      !ONLY_DATES.test(text) &&
      !/\p{L}/u.test(value[start - 1] ?? '') &&
      !OTHER_CODE.test(value.slice(Math.max(0, start - 40), start)) &&
      letterAfter(end) === DNI_LETTERS[Number(digits) % 23] &&
      !inAddress(value, start, text.length)
    )
      return true;
  for (const { digits, text, start, end } of groupWindows(value, 7)) {
    const first = /(?<![\p{L}\p{N}])([XYZKLMxyzklm])([ ./-]{0,3})$/u.exec(
      value.slice(Math.max(0, start - 5), start),
    );
    if (!first || (first[2] !== '' && !/[A-Z]/.test(first[1]!))) continue;
    const at = 'XYZ'.indexOf(first[1]!.toUpperCase());
    if (
      letterAfter(end) === DNI_LETTERS[Number(`${Math.max(at, 0)}${digits}`) % 23] &&
      !inAddress(value, start, text.length)
    )
      return true;
  }
  return false;
}

/**
 * The NUSS with its province apart ("28/12345678/40", "28 1234567840"), or its twelve digits together
 * but right after "+"; the rest is in `ID_NUMBERS`, which lets phones off.
 */
const holdsNuss = (value: string) =>
  [...groupWindows(value, 12)].some(
    ({ digits, text, start, plus }) =>
      (inGroups(text, 2, 8, 2) ||
        inGroups(text, 2, 10) ||
        (/^\d{12}$/.test(text) &&
          !plus &&
          /\+[\d ./-]*$/.test(value.slice(0, start).slice(-40)))) &&
      nuss(digits),
  );

/**
 * Spain's old account number (CCC): bank and branch, two check digits and the account, twenty
 * digits. Payment details, as its IBAN is.
 */
const CCC_WEIGHTS = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6];
function ccc(digits: string): boolean {
  const check = (ten: string) => {
    const sum = [...ten].reduce((total, digit, at) => total + Number(digit) * CCC_WEIGHTS[at]!, 0);
    const left = 11 - (sum % 11);
    return left === 11 ? '0' : left === 10 ? '1' : String(left);
  };
  const account = digits.slice(10);
  return (
    Number(account) !== 0 &&
    check(`00${digits.slice(0, 8)}`) + check(account) === digits.slice(8, 10)
  );
}

/**
 * Mexico's CLABE: bank, branch and account (seventeen digits), weighed 3, 7, 1, and a check digit
 * that brings the sum of the products' last digits to a multiple of ten. Payment details.
 */
function clabe(digits: string): boolean {
  let sum = 0;
  for (let at = 0; at < 17; at++) sum += (Number(digits[at]) * [3, 7, 1][at % 3]!) % 10;
  return Number(digits) !== 0 && (10 - (sum % 10)) % 10 === Number(digits[17]);
}

/** Five years in a row, written as a CCC is. */
const YEARS = /^(?:(?:19|20)\d{2}\D*)+$/;
/**
 * Whether a text holds a CCC or a CLABE, together or in its usual groups: in any others, two phones
 * pass the check now and then. A CLABE in threes needs its name (`ID_NAMES`).
 */
export const holdsSpanishAccount = (value: string) =>
  [...groupWindows(value, 20)].some(
    ({ digits, text }) =>
      (text === digits || inGroups(text, 4, 4, 2, 10) || inGroups(text, 4, 4, 4, 4, 4)) &&
      !YEARS.test(text) &&
      ccc(digits),
  ) ||
  [...groupWindows(value, 18)].some(
    ({ digits, text }) =>
      (text === digits ||
        inGroups(text, 3, 3, 11, 1) ||
        inGroups(text, 3, 3, 4, 4, 4) ||
        inGroups(text, 4, 4, 4, 4, 2)) &&
      clabe(digits),
  );

/**
 * The Dominican cédula in its own groups: with dashes whatever its Luhn check digit, since known
 * valid ones fail it; with spaces, dots or slashes only with the right one. Sources in `do.ts`.
 */
const DO_CEDULA =
  /(?<![\p{L}\p{N}+]|\d[ ./-])\d{3}([ ./-]| - )\d{7}\1\d(?![\p{L}\p{N}]|[ ./-]\d)/gu;
/** Other numbers written so ("Grant No. 001-1234567-8"): after these only the right check digit counts. */
const GRANT_OR_CASE =
  /(?<!\p{L})(?:grant|award|licen[cs]e|permit|case|policy|part|patent|certificate|contract|project|docket|claim|cert|certificado|badge|member(?:ship)?|lading|waybill|awb|expediente|contrato|p[óo]liza|proyecto)(?!\p{L})[^\p{L}\p{N}]*(?:(?:no|n[úu]m(?:ber|ero)?|n)(?!\p{L})[^\p{L}\p{N}]*)?$/iu;
const holdsDoCedula = (value: string) =>
  [...value.matchAll(DO_CEDULA)].some(
    ({ 0: text, 1: sign, index }) =>
      ((sign!.includes('-') && !GRANT_OR_CASE.test(value.slice(Math.max(0, index - 60), index))) ||
        luhn(digitsOf(text))) &&
      !namesOtherNumber(value.slice(0, index)) &&
      !inAddress(value, index, text.length),
  );

/** Whether six digits are a day of the calendar, YYMMDD, in either century. */
const shortDate = (digits: string) => {
  const [year, month, day] = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].map(Number);
  const last = new Date(Date.UTC(2000 + year!, month, 0)).getUTCDate();
  return month! >= 1 && month! <= 12 && day! >= 1 && day! <= last;
};

/**
 * Mexico's CURP (four letters, the birth date, sex, five letters, a letter or digit and a digit),
 * clave de elector (six letters, the birth date, two digits for the state, sex and three digits) and
 * a person's RFC (four letters, the birth date and a homoclave of three letters or digits), by their
 * shapes with a calendar date in them, in any case. Their parts may be apart, then in capitals, and
 * the RFC's with a digit in the homoclave ("VACE 460910 SX6", not "SEPT 201015 PDF"). The RFC's check
 * digit is wrong in some issued numbers and the CURP's proves nothing more, so neither is asked for.
 */
const CURP_OR_KEY = [
  /(?<![\p{L}\p{N}])[A-Z]{4}(\d{6})[HMX][A-Z]{5}[A-Z0-9]\d(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}])[A-Z]{4}[ ./-]?(\d{6})[ ./-]?[HMX][ ./-]?[A-Z]{2}[ ./-]?[A-Z]{3}[ ./-]?[A-Z0-9][ ./-]?\d(?![\p{L}\p{N}])/gu,
  /(?<![\p{L}\p{N}])[A-Z]{6}(\d{6})\d{2}[HM]\d{3}(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}])[A-Z]{6}[ ./-]?(\d{6})[ ./-]?\d{2}[ ./-]?[HM][ ./-]?\d{3}(?![\p{L}\p{N}])/gu,
];
const RFC_SHAPES = [
  /(?<![\p{L}\p{N}&])[A-ZÑ&]{4}(\d{6})[A-Z0-9]{3}(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}&])[A-ZÑ&]{4}[ ./-]?(\d{6})[ ./-]?(?=[A-Z0-9]{0,2}\d)[A-Z0-9]{3}(?![\p{L}\p{N}])/gu,
];

function holdsMexicanId(value: string): boolean {
  const dated = (shapes: RegExp[], counts: (index: number, length: number) => boolean) =>
    shapes.some((shape) =>
      [...value.matchAll(shape)].some(
        ({ 0: found, 1: date, index }) => shortDate(date!) && counts(index, found.length),
      ),
    );
  return (
    dated(CURP_OR_KEY, () => true) ||
    dated(RFC_SHAPES, (index, length) => !inAddress(value, index, length))
  );
}

/**
 * Guatemala's CUI, the number of its DPI: eight digits, a check digit (the eight weighed 2 to 9, modulo
 * 11; a 10 is never given), the department of birth (01 to 22) and its municipality (01 to 40 here: no
 * list of them was read). Only an open-source library gives the check, so a CUI next to its name counts
 * whatever its digits (`idLines`).
 */
function cui(digits: string): boolean {
  const department = Number(digits.slice(9, 11));
  const municipality = Number(digits.slice(11));
  if (department < 1 || department > 22 || municipality < 1 || municipality > 40) return false;
  const sum = [...digits.slice(0, 8)].reduce((all, digit, at) => all + Number(digit) * (at + 2), 0);
  return sum % 11 === Number(digits[8]);
}

/**
 * Whether a text holds a CUI with no name: its digits together or 4-5-4 ("1234 56789 0101"), and no
 * phone, link, part of a longer code, or number of another kind ("ISBN", "Order no.").
 */
const holdsCui = (value: string) =>
  [...groupWindows(value, 13)].some(({ digits, text, start, end, plus }) => {
    if (!cui(digits) || !(text === digits || inGroups(text, 4, 5, 4))) return false;
    const before = value.slice(Math.max(0, start - 60), start);
    return (
      !plus &&
      !/[\p{L}\p{N}][-_.]?$/u.test(before) &&
      !/^[\p{L}]/u.test(value.slice(end)) &&
      !(text === digits && AFTER_PLUS.some((shape) => shape.test(digits.replace(/^00/, '')))) &&
      !namesOtherNumber(before) &&
      !OTHER_CODE.test(before) &&
      !inAddress(value, start, text.length)
    );
  });

/**
 * The names of the IDs and accounts of Spain, Mexico, Argentina, Chile, Colombia, Peru, Ecuador,
 * Uruguay, Guatemala, Costa Rica, Bolivia and the Dominican Republic (sources in their packs). Names that
 * are words elsewhere (the German "nie", "run") are read in capitals only.
 * "Cédula profesional" is Mexico's licence to practise.
 * - `digits`: what a number near the name has, on its line or up to three lines below.
 * - `beside`: what one right beside it has, seven digits or more unless said, for one mistyped.
 * - `letters`: the codes with letters it may be ("PAB 123456", "GODE561231"): six digits are enough.
 * - `short`: its code has two to six digits ("BLB 44387"), which no other name takes.
 * - `account`: an amount beside it may be the account, so no currency lets a number off.
 * - `common`: also a word or a name elsewhere. A 'word' (PowerPoint, a copy, Ceará, India's NIT
 *   colleges) takes, away from it, only a number together or in threes (`WRITTEN_WHOLE`), never part of
 *   a phone, and one in the lines below only when it is alone in its line or cell. A 'heading'
 *   ("Documento", "CI") takes on its own line only a number right beside it, and below it only one
 *   alone in its line or cell.
 * - `written`: the ID's own way of writing, which counts near the name though a phone may be grouped so.
 * - `value`: what a number is when it is plainly the name's own value (`isOwnValue`).
 * - `onLine`: `digits` for a number on the name's own line, where a phone is less likely.
 * - `strict`: also an employer or a word on French resumes: no phone (`FRENCH_PHONE`), amount or count
 *   (`FRENCH_COUNT`) counts, not even right beside the name, nor below it any country's phone.
 * - `form`: how the number must be written, wherever it is ("95% CI 1.12-1.88" is none).
 */
type Shape = Pick<RegExp, 'test'>;
export type IdNaming = {
  /** Also an employer or a public number: a phone right beside it is a phone, unless `NAMED_NUMBER` comes before. */
  besidePhones?: true;
  name: string;
  flags: 'gu' | 'giu';
  digits?: Shape;
  onLine?: Shape;
  beside?: Shape;
  letters?: RegExp;
  short?: true;
  strict?: true;
  account?: true;
  common?: 'word' | 'heading';
  written?: RegExp;
  value?: Shape;
  form?: RegExp;
};
const SEVEN_OR_MORE = /^\d{7,}$/;
const SIX_OR_MORE = /^\d{6,}$/;
const ANY_CODE = /./;
/**
 * Costa Rica's cédula as people write it: province, volume and entry ("1-1234-0567", "01 1234 0567").
 * Not "2-2345-6789", as Santiago's landlines are written, nor "1-613-584" without its zeros, as
 * Bogotá's and Quito's were and are ("1 234 5678", "02 234 5678"): those count right beside the name.
 */
const CR_CEDULA = /^0?(?:[13-8][ -]\d{4}|2[ -][01]\d{3})[ -]\d{4}$/;
/**
 * And run together, where phones stand too: "Cédula" and a phone below it start most resumes in
 * Colombia, Chile and Ecuador. So nine digits from 1 to 5 that are no landline of Portugal (2x) or
 * Chile (22 and 23, 32 to 35, 41 to 45, 51 to 58), or ten from 0 with a volume below 2000. Those
 * from 6 to 9 are mobiles in Spain, Chile and Peru, and count only right beside the name, or as its
 * own value (`CR_VALUE`).
 */
const CR_RUN_TOGETHER =
  /^(?:(?!2[1-9]|3[2-5]|4[1-35]|5[1-35-8])[1-5]\d{8}|0(?:[1-5][01]|80)\d{7})$/;
const CR_VALUE = /^0?[1-9]\d{8}$/;
/** Those digits, or an Ecuadorian cédula with its check digit. */
const orCedula = (digits: RegExp): Shape => ({
  test: (text) => digits.test(text) || cedulaNearName(text),
});
/** How a C.I. is written: together, in threes, or with its check digit apart. */
const CI_FORM = /^(?:\d{6,11}|\d{1,2}([. ])\d{3}\1\d{3}(?:[ .-]?\d)?|\d{7}-\d|\d{9}[ -]\d)$/;
const CI_DOTTED_FORM = new RegExp(
  `^\\d{5}$|^\\d{3}\\.\\d{3}$|^0?[1-9]-\\d{4}-\\d{4}$|${CI_FORM.source}`,
);
/** Panama's cédula, and the RUC of its companies ("155986022-2-2019"). */
const PA_CEDULA =
  /^(?:(?!2-\d{4}-\d{4}$)(?:1[0-3]|[1-9])-\d{1,4}-\d{2,6}|\d{4,9}-\d{1,3}-\d{2,6})$/;
/** The rows of the Spanish-speaking countries, then those of `french-ids.ts` and `english-ids.ts`. */
const ID_NAMES: readonly IdNaming[] = (() => {
  const number = '(?:n[úu]m(?:ero|\\.)?|n\\.?\\s?[º°o]\\.?|nro\\.?)';
  const caps = (...names: string[]) => names.map(CAPS_NAME).join('|');
  const licence =
    '(?:licencia|lic\\.?|permiso|carn[ée]t?|registro|pase|libreta)(?: nacional| federal)?(?: de)? (?:conducir|conducci[óo]n|manejo|manejar|chofer|conductor)|licencia tipo [A-G]\\d?|brevete|breve te';
  const tools =
    '[Gg]it\\p{L}*|[Dd]ocker|[Jj]enkins|[Kk]ubernetes|AWS|Azure|GCP|[Tt]erraform|[Aa]nsible|[Ll]inux|[Bb]ash|[Pp]ython|[Jj]ava\\p{L}*|[Aa]gile|[Ss]crum|[Tt]esting|[Dd]ev[Oo]ps|QA|SQL|CD';
  // "CI 250000 tests", "CI (1234567 builds)": counts, said of continuous integration.
  const notJobs =
    '(?!CI[\\s\\p{P}]{1,3}[\\d.,]+ (?:builds?|tests?|jobs?|pipelines?|runs?|deploy\\p{L}*|commits?)(?!\\p{L}))';
  const ivorian =
    '(?:Abidjan|Yamoussoukro|Bouak[ée]|Cocody|Plateau|Ivoire|Daloa|Korhogo|San[- ]P[ée]dro)(?: \\d\\d)? ?[,(|-]? ?';
  return [
    {
      name: `d ?\\.?\\s?n ?\\.?\\s?i\\.?(?:(?:\\/| o )ce)?|n\\.?\\s?i\\.?\\s?f\\.?|${number} de identificaci[óo]n fiscal`,
      flags: 'giu',
      digits: /^\d{7,8}$/,
      letters: /^[A-Z]?\d{7,8}[A-Z]?$/,
    },
    // Its first letter makes it one, so the German "nie" is no name of any number.
    {
      name: 'n\\.?\\s?i\\.?\\s?e\\.?',
      flags: 'giu',
      beside: /(?!)/,
      letters: /^[XYZ]\d{7}[A-Z]?$/,
    },
    {
      name: `documento (?:nacional )?de (?:identidad|identificaci[óo]n)|${number} (?:de )?(?:documento|identificaci[óo]n(?: tributaria)?|identi(?:dad|ficaci[óo]n) de extranjero)|pasaporte|carn[ée]t? de (?:identidad|extranjer[íi]a)|tarjeta de identidad|permiso (?:(?:por|de) protecci[óo]n temporal|(?:especial|temporal) de permanencia)|c\\.?u\\.?s\\.?p\\.?p\\.?|c[óo]digo de afiliado|clave de elector`,
      flags: 'giu',
      // Nine digits from 6 or 9 below it are a Spanish, Chilean or Peruvian mobile.
      digits: orCedula(/^(?:\d{7,8}|00\d{7}|[1-5]\d{8}|1\d{9}|\d{12})$/),
      onLine: orCedula(/^(?:\d{7,9}|1\d{9}|\d{12})$/),
      beside: SEVEN_OR_MORE,
      value: /^(?:\d{7,9}|1\d{9}|\d{11,12})$/,
      letters: ANY_CODE,
    },
    // With its class ("B1", "A-I"). Its number is a DNI or a cédula.
    {
      name: `(?:${licence})(?: (?:clase )?[A-E](?:-?(?:\\d|I{1,3}))?[a-c]?(?![\\p{L}\\p{N}]))?`,
      flags: 'giu',
      digits: orCedula(/^\d{8}$/),
      value: /^(?:[1-5]\d{8}|1\d{9}|\d{11}|\d{13})$/,
      letters: /^[A-Z]{1,4}\d{7,10}$/,
    },
    { name: 'cartilla', flags: 'giu', digits: /^\d{7}$/, letters: /^[A-Z]\d{7}$/ },
    {
      name: 'libreta (?:de servicio )?militar',
      flags: 'giu',
      digits: /^\d{7,11}$/,
      beside: SIX_OR_MORE,
    },
    {
      name: '(?:documento|doc\\.?)(?: (?:de )?identidad)?|identificaci[óo]n',
      flags: 'giu',
      digits: orCedula(/^(?:\d{7,8}|1\d{9})$/),
      // Right beside it, also a Dominican cédula or a Guatemalan DPI.
      beside: /^(?:\d{7,11}|\d{13})$/,
      common: 'heading',
    },
    {
      name: 'c[ée]dula(?! prof)|c\\s?\\.\\s?c\\s?\\.(?!\\s?\\p{L})',
      flags: 'giu',
      digits: orCedula(/^(?:\d{6,8}|1\d{9})$/),
      beside: SIX_OR_MORE,
      letters: /^[A-Z]\d{9}$/,
    },
    // A Dominican one, of eleven digits. A US phone may start with 1, a British one 07, a Philippine
    // one 09, a Brazilian mobile has a 9 third and 591 is Bolivia's code: those only right below it.
    {
      name: 'c[ée]dula(?! prof)',
      flags: 'giu',
      digits: /^(?!0[79]|1|[2-9]\d9|591)\d{11}$/,
      beside: SIX_OR_MORE,
    },
    {
      name: 'c[ée]dula(?! prof)',
      flags: 'giu',
      digits: /^\d{11}$/,
      beside: SIX_OR_MORE,
      common: 'heading',
    },
    // Bolivia's may have five digits.
    {
      name: '(?:c[ée]dula|carn[ée]t?) de identidad',
      flags: 'giu',
      digits: /^\d{6,8}$/,
      beside: /^\d{5,}$/,
    },
    {
      name: '[Cc]\\.\\s?[Ii]\\.?',
      flags: 'gu',
      digits: /^\d{6,8}$/,
      // Also Costa Rica's nine digits and the Dominican Republic's eleven.
      beside: /^(?:\d{5,9}|\d{11})$/,
      form: CI_DOTTED_FORM,
      common: 'word',
    },
    // Also continuous integration and Côte d'Ivoire: never "CI/CD", in a table of tools, nor
    // before a word in small letters ("500000 CI jobs").
    {
      name: `(?<!(?:${tools}) ?[|,] ?)(?<!${ivorian})${notJobs}${caps('CI')}(?!:?,? [\\d.,]+${COUNTED_AFTER.source.slice(1)})(?! ?\\| ?(?:${tools})(?!\\p{L})|\\s?[/&-]\\s?\\p{L}|\\s(?!(?:es|el|n[úu]m|nro|n[.º°o]|de|del|expedid[oa]|emitid[oa]|ext)(?!\\p{L}))\\p{Ll})`,
      flags: 'gu',
      digits: /^\d{6,8}$/,
      // Right beside it, also Costa Rica's nine digits and the Dominican Republic's eleven.
      beside: /^(?:\d{6,8}|[1-5]\d{8}|\d{11})$/,
      form: CI_FORM,
      letters: /^(?:E|[A-Z]{2})\d{6,8}$/,
      common: 'heading',
    },
    // In small letters also an Italian and a French word: seven digits only, the usual length.
    { name: '[Cc]i', flags: 'gu', beside: /^\d{7}$/, form: CI_FORM },
    {
      name: 'carn[ée]t?',
      flags: 'giu',
      digits: /^\d{6,8}$/,
      beside: /^\d{5,8}$/,
      common: 'heading',
    },
    { name: '[Cc][ée]d\\.?|C[EÉ]D\\.?', flags: 'gu', beside: /^\d{11}$/ },
    { name: 'registro nacional de contribuyentes', flags: 'giu', beside: /^(?:\d{9}|\d{11})$/ },
    // Ecuador's papers that carry the cédula's number.
    {
      name: `${caps('IESS')}|[Cc]arn[ée]t? (?:de discapacidad|del? (?:CONADIS|conadis))|[Cc]ertificado de votaci[óo]n|[Ll]icencia(?: no)?(?: profesional)? tipo [A-G]\\d?`,
      flags: 'gu',
      digits: { test: cedulaNearName },
      beside: { test: cedulaNearName },
    },
    {
      name: `${number} (?:de )?afiliad[oa] (?:al? |del? )?(?:bps|igss|iess)`,
      flags: 'giu',
      beside: /^\d{6,13}$/,
    },
    { name: caps('BPS'), flags: 'gu', beside: { test: uruguayCi } },
    // With its class, a licence has the number of the ID card.
    {
      name: 'licencia(?: de (?:conducir|manejo))? (?:(?:clase|categor[íi]a|tipo) )?[A-G]\\d?',
      flags: 'giu',
      // Nine digits from 6 are mobiles: "Licencia B | 612 345 678".
      beside: /^(?:\d{7}|[1-5]\d{8}|\d{11}|\d{13})$/,
      written: CR_CEDULA,
      common: 'heading',
    },
    // The Dominican tax number: a company's nine digits, or a person's cédula.
    {
      name: `${caps('RNC')}|registro nacional de contribuyentes`,
      flags: 'gu',
      digits: /^[1-5]\d{8}$/,
      beside: /^(?:\d{9}|\d{11})$/,
      common: 'heading',
    },
    // Bolivia's pension number: eight digits in the only example.
    {
      name: `${caps('NUA', 'CUA')}|[Cc][óo]digo [ÚúUu]nico de [Aa]segurado|(?:[Nn][úu]mero|[Mm]atr[íi]cula) (?:[ÚúUu]nico )?de(?:l)? [Aa]segurado`,
      flags: 'gu',
      digits: /^\d{8}$/,
      common: 'heading',
    },
    // Ecuador's and Uruguay's "cédula de identidad". "CI" is also continuous integration and the
    // Ivory Coast ("Abidjan, CI | 07 …"), so away from it only a right check digit counts.
    {
      name: '[Cc]\\.\\s?[Ii]\\.?',
      flags: 'gu',
      digits: { test: (text) => uruguayCi(text) || cedulaNearName(text) },
      beside: {
        test: (text) =>
          /^(?:\d{7,8}|(?:0[1-9]|1\d|2[0-4])[0-6]\d{7})$/.test(text) || ecuadorCedula(text),
      },
      form: CI_FORM,
    },
    {
      name: `(?<!(?:${tools}) ?[|,] ?)(?<!${ivorian})${notJobs}(?:(?<!, )CI|(?<=, )CI(?! \\|))(?! ?\\| ?(?:${tools})(?!\\p{L}))(?! ?[/&-] ?CD)(?!:?,? [\\d.,]+${COUNTED_AFTER.source.slice(1)})`,
      flags: 'gu',
      digits: { test: (text) => uruguayCi(text) || cedulaNearName(text) },
      beside: orCedula(/^\d{7,8}$/),
      form: CI_FORM,
      common: 'word',
    },
    {
      name: `[Cc]i(?!:?,? [\\d.,]+${COUNTED_AFTER.source.slice(1)})`,
      flags: 'gu',
      beside: { test: (text) => uruguayCi(text) || cedulaNearName(text) },
    },
    // Uruguay's voting card: its series of three letters and a number.
    {
      name: 'cred(?:encial|\\.) c[íi]vica',
      flags: 'giu',
      beside: /(?!)/,
      letters: /^[A-Z]{3}(?:N\p{L}{0,6})?\d{2,6}$/u,
      short: true,
    },
    {
      name: `${caps('CC')}|[Cc]\\.\\s?[Cc]\\.(?=\\s?\\p{L})`,
      flags: 'gu',
      digits: /^(?:\d{7,8}|1\d{9})$/,
      beside: orCedula(/^(?:\d{6,8}|1\d{9})$/),
      common: 'word',
    },
    { name: caps('NUIP'), flags: 'gu', digits: /^(?:\d{6,8}|1\d{9})$/, common: 'word' },
    // Ceará is "CE" too, and its engineers' council "CREA-CE".
    {
      name: `(?<!-)${caps('CE')}|[Cc]\\.\\s?[Ee]\\.`,
      flags: 'gu',
      digits: /^(?:\d{6,7}|\d{9})$/,
      beside: /^(?:\d{6,7}|\d{9})$/,
      common: 'word',
    },
    {
      name: caps('PPT', 'PTP', 'PEP'),
      flags: 'gu',
      digits: /^(?:\d{7,9}|\d{15})$/,
      common: 'word',
    },
    // Also information technology: ten digits from 1, or a birth date (YYMMDD) and five more.
    {
      name: caps('TI'),
      flags: 'gu',
      digits: /^(?:1\d{9}|\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{5})$/,
      beside: /(?!)/,
      common: 'word',
    },
    {
      // Ten digits only from 1, a cédula's: an Indian mobile starts with 6 to 9.
      name: 'n\\.?i\\.?t\\.?',
      flags: 'giu',
      digits: /^(?:\d{7,9}|1\d{9,10})$/,
      common: 'word',
    },
    // A person's in Bolivia: the C.I. (seven or eight digits here), 01 and a digit from 1 to 9.
    {
      name: 'n\\.?i\\.?t\\.?',
      flags: 'giu',
      digits: /^\d{7,8}01[1-9]$/,
      common: 'heading',
    },
    {
      name: 'r ?\\.?u ?\\.?t\\.?|registro [úu]nico tributario|rol [úu]nico (?:nacional|tributario)|mi run',
      flags: 'giu',
      // Uruguay's has twelve digits: a number, 001 and a check digit.
      digits: /^(?:\d{7,9}|1\d{9,10}|\d{8}001\d)$/,
      common: 'word',
    },
    { name: caps('RUN'), flags: 'gu', digits: /^\d{7,9}$/, common: 'word' },
    {
      name: 'r\\.?u\\.?c\\.?|registro [úu]nico de contribuyentes|c\\.?u\\.?i\\.?[lt]\\.?',
      flags: 'giu',
      // Ecuador's has thirteen digits: ten and the branch, 001 on.
      digits: /^(?:(?:1[0567]|2[0-7]|3[034])\d{9}|(?:[01]\d|2[0-4]|30)\d{8}00[1-9])$/,
    },
    // Only with their letters: "RFC 7231" is an internet standard.
    {
      name: 'r\\.?\\s?f\\.?\\s?c\\.?|registro federal de contribuyentes|curp|clave [úu]nica de registro de poblaci[óo]n',
      flags: 'giu',
      beside: /(?!)/,
      letters: ANY_CODE,
    },
    // The Social Security and the IMSS are employers too: twelve digits below them may be a phone.
    {
      name: `(?:${number} (?:de )?(?:la )?)?segur(?:idad|o) social|imss`,
      flags: 'giu',
      digits: /^\d{11}$/,
      beside: /^\d{10,12}$/,
    },
    // The Dominican one has nine digits.
    {
      name: 'nss',
      flags: 'giu',
      digits: /^\d{11}$/,
      beside: /^(?:\d{9}|\d{11,12})$/,
      value: /^[0-5]\d{8}$/,
      common: 'word',
    },
    {
      name: `${number} (?:de )?(?:la )?seguridad social`,
      flags: 'giu',
      beside: /^\d{9}$/,
    },
    // The bare name is an employer too, and nine digits from 6 on are mobiles.
    { name: 'segur(?:idad|o) social', flags: 'giu', beside: /^[1-5]\d{8}$/ },
    { name: `nuss|${number} de afiliaci[óo]n`, flags: 'giu', digits: /^\d{12}$/ },
    { name: caps('NAF'), flags: 'gu', digits: /^\d{12}$/ },
    {
      name: `n\\.\\s?s\\.\\s?s\\.|s\\.\\s?s\\.|${number} ss|seg\\. ?soc(?:ial|\\.)?`,
      flags: 'giu',
      beside: /^\d{11,12}$/,
    },
    { name: caps('SS'), flags: 'gu', beside: /^\d{11,12}$/ },
    {
      name: caps('INE', 'IFE'),
      flags: 'gu',
      digits: /^(?:\d{9}|\d{13})$/,
      letters: ANY_CODE,
      common: 'word',
    },
    {
      name: 'credencial (?:de elector|para votar)',
      flags: 'giu',
      digits: /^(?:\d{9}|\d{13})$/,
      letters: ANY_CODE,
    },
    { name: caps('IDMEX', 'OCR'), flags: 'gu', beside: /^(?:\d{9,10}|\d{13})$/ },
    // Their lengths tell them from phones: universities and chambers of commerce have these names too.
    {
      name: 'c\\.?b\\.?u\\.?|c\\.?v\\.?u\\.?|clave (?:bancaria|virtual) uniforme',
      flags: 'giu',
      digits: /^\d{22}$/,
      beside: /^\d{20,24}$/,
      account: true,
    },
    {
      name: `c\\.?c\\.?i\\.?|cuenta interbancari[oa]|c[óo]digo interbancario`,
      flags: 'giu',
      digits: /^\d{20}$/,
      beside: /^\d{18,22}$/,
      account: true,
    },
    {
      name: 'clabe|clave bancaria estandarizada',
      flags: 'giu',
      digits: /^\d{18}$/,
      beside: /^\d{10,20}$/,
      account: true,
    },
    {
      name: `${number} (?:de )?cuenta|cuenta (?:bancaria|corriente|sueldo|rut|de ahorros?|de n[óo]mina)|cuentarut|cuenta vista|cta\\.?(?: ?(?:cte|corriente|ahorros?|bancaria)\\.?)?|cajas? de ahorros?`,
      flags: 'giu',
      digits: /^\d{9,22}$/,
      account: true,
    },
    // A customer's too, and "cuenta con" is "has".
    {
      name: '(?:cuenta(?: ahorros?)?|ahorros?)(?: (?:bbva|banamex|banorte|bancolombia|bcp|interbank|santander|scotiabank|pichincha|produbanco|brou))?',
      flags: 'giu',
      beside: /^\d{7,22}$/,
      account: true,
    },
    {
      name: 'account n(?:umber|o\\.?)',
      flags: 'giu',
      digits: /^\d{9,22}$/,
      account: true,
      common: 'heading',
    },
    // Only right beside it: short, or common elsewhere.
    {
      name: `[Cc][Cc]\\.?(?! [\\d.,]+${COUNTED_AFTER.source.slice(1)})|[Cc][ée]d\\.?|C[EÉ]D\\.`,
      flags: 'gu',
      beside: orCedula(/^(?:\d{7,8}|1\d{9})$/),
    },
    {
      name: `identificad[oa] con|identidad|carn[ée]t?(?: ext\\.?| [A-E]\\d?| (?:del? )?conadis)?|${number} (?:de )?afiliado|libreta (?:de enrolamiento|c[íi]vica)|${caps('CPP')}`,
      flags: 'giu',
    },
    {
      name: `L\\.\\s?[EC]\\.|C\\.\\s?I\\.(?: Polic[íi]a Federal)?|${caps('LE', 'LC')}`,
      flags: 'gu',
      beside: /^\d{7,8}$/,
    },
    {
      name: 'licencia(?: clase [A-E])?(?: federal)?(?: [A-E])?',
      flags: 'giu',
      beside: /^\d{8}$/,
      letters: /^[A-Z]{1,3}\d{8}$/,
      common: 'heading',
    },
    {
      name: `${number} de soporte|tie|tarjeta (?:de residencia|sanitaria)|essalud|autogenerado|afp(?: \\p{L}+)?`,
      flags: 'giu',
      beside: /(?!)/,
      letters: ANY_CODE,
      common: 'heading',
    },
    {
      name: 'tarjeta(?: de (?:d[ée]bito|cr[ée]dito))?',
      flags: 'giu',
      beside: /^\d{15,16}$/,
    },
    // Guatemala. "600 dpi" is a resolution, and "cui" an Italian word, so only their thirteen digits.
    {
      name: `(?<!(?:^|[^\\d ] ?)\\d{2,4} ?)dpi|d\\.\\s?p\\.\\s?i\\.?|cui|c\\.\\s?u\\.\\s?i\\.?`,
      flags: 'giu',
      digits: /^\d{13}$/,
      beside: /^\d{12,14}$/,
      common: 'word',
    },
    {
      name: `documento personal de identificaci[óo]n|c[óo]digo [úu]nico de identificaci[óo]n|c[ée]dula de vecindad|${licence}`,
      flags: 'giu',
      digits: /^\d{13}$/,
      written: CR_CEDULA,
    },
    { name: 'pasaporte', flags: 'giu', digits: /^\d{15}$/ },
    { name: 'n\\.?i\\.?t\\.?', flags: 'giu', letters: /^\d{6,11}K$/, common: 'word' },
    // Employers too, so eight digits beside a bare name, or eleven with +502, are a phone.
    {
      name: 'igss|i\\.g\\.s\\.s\\.|irtra',
      flags: 'giu',
      digits: /^\d{13}$/,
      beside: /^(?:\d{9}|\d{12,13})$/,
      value: /^\d{9}$/,
      common: 'word',
    },
    {
      name: `${number} (?:de )?(?:afiliaci[óo]n )?(?:al? |del? )?(?:igss|irtra)|(?:igss|irtra) ${number}|(?:afiliaci[óo]n|carn[ée]t?) (?:al? |del? )?(?:igss|irtra)`,
      flags: 'giu',
      digits: /^(?:\d{9}|\d{13})$/,
      beside: SIX_OR_MORE,
    },
    // Costa Rica.
    // "Cédula vigente 0112340567", but not "Cédula vigente | 612 345 678", which may be a phone.
    {
      name: 'c[ée]dula(?! prof)(?:(?: (?:de identidad|costarricense|tica|f[íi]sica|nacional|personal|vigente|actual)){1,4}(?!\\s*[,;|–—-]))?',
      flags: 'giu',
      digits: CR_RUN_TOGETHER,
      beside: /^\d{6,10}$/,
      written: CR_CEDULA,
      value: CR_VALUE,
    },
    // Run together, a company's number looks like a Colombian mobile ("3101234567").
    {
      name: 'c[ée]d(?:ula|\\.?) jur[íi]dica',
      flags: 'giu',
      beside: /^[2-5]\d{9}$/,
      written: /^[2-5][ -]\d{3}[ -]\d{6}$/,
    },
    {
      name: 'c[ée]d\\.?(?: (?:f[íi]s|jur|res)\\.?)?',
      flags: 'giu',
      beside: /^(?:0?[1-8]\d{8}|3\d{9}|1\d{10,11})$/,
      written: CR_CEDULA,
      value: CR_VALUE,
    },
    {
      name: 'documento|identificaci[óo]n|identidad|segur(?:idad|o) social',
      flags: 'giu',
      beside: /(?!)/,
      written: CR_CEDULA,
      value: /^(?:0?[1-9]\d{8}|\d{11}|\d{13})$/,
    },
    {
      name: `dimex|c[ée]dula de residen(?:cia|te)|documento (?:de (?:identidad|identificaci[óo]n) )?migratorio|${number} de residencia`,
      flags: 'giu',
      digits: /^1\d{10,11}$/,
    },
    {
      name: `${caps('NITE')}|[Ii]dentificaci[óo]n [Tt]ributari[oa] [Ee]special`,
      flags: 'gu',
      digits: /^31[23]0\d{6}$/,
      beside: /^3\d{9}$/,
      common: 'word',
    },
    {
      name: `${number} (?:de )?(?:la )?(?:asegurad[oa]|ccss)|asegurad[oa] ${number}|carn[ée]t? de asegurad[oa]`,
      flags: 'giu',
      digits: new RegExp(`${CR_RUN_TOGETHER.source}|^1\\d{10,11}$`),
      written: CR_CEDULA,
      value: new RegExp(`${CR_VALUE.source}|^1\\d{10,11}$`),
    },
    { name: caps('CCSS'), flags: 'gu', beside: /^(?:[1-8]\d{8}|1\d{11})$/ },
    // El Salvador. "DUI" is also a crime in US resumes. Its tax number is the DUI or has fourteen digits.
    {
      name: `${caps('DUI')}|Dui(?=[: ]{1,2}\\d)|[Dd][Oo][Cc][Uu][Mm][Ee][Nn][Tt][Oo] [ÚúUu][Nn][Ii][Cc][Oo] [Dd][Ee] [Ii][Dd][Ee][Nn][Tt][Ii][Dd][Aa][Dd]`,
      flags: 'gu',
      digits: /^\d{9}$/,
      written: /^\d{8}[- ]\d$/,
      common: 'word',
    },
    {
      name: 'n\\.?i\\.?t\\.?(?: de extranjer[oa])?',
      flags: 'giu',
      digits: /^\d{14}$/,
      common: 'word',
    },
    {
      name: `${number} de identificaci[óo]n tributaria`,
      flags: 'giu',
      digits: /^(?:\d{9}|\d{14})$/,
    },
    // An employer too.
    { name: caps('ISSS'), flags: 'gu', digits: /^\d{9}$/, beside: /^\d{9}$/, common: 'heading' },
    {
      name: `${caps('NUP')}|[Nn][úu]mero [ÚúUu]nico [Pp]revisional`,
      flags: 'gu',
      digits: /^\d{12}$/,
      common: 'word',
    },
    {
      name: 'carn[ée]t? (?:de )?(?:residente|residencia|minoridad|trabajo|migratorio|migraci[óo]n)',
      flags: 'giu',
      digits: /^\d{6,9}$/,
      beside: SIX_OR_MORE,
      common: 'heading',
    },
    // Honduras: the DNI (thirteen digits) and the RTN, one digit more.
    {
      name: `d\\.?\\s?n\\.?\\s?i\\.?|documento nacional de identificaci[óo]n|(?:${number} (?:de )?|tarjeta de |con )?identidad`,
      flags: 'giu',
      digits: /^(?:0[1-9]|1[0-8])\d{2}(?:19|20)\d{7}$/,
      common: 'word',
    },
    {
      name: `${caps('RTN')}|[Rr]egistro [Tt]ributario [Nn](?:acional|um[ée]rico)`,
      flags: 'gu',
      digits: /^\d{14}$/,
      common: 'word',
    },
    { name: caps('IHSS'), flags: 'gu', digits: /^\d{13}$/, beside: /^\d{13}$/, common: 'heading' },
    // Nicaragua's insured person's number, whose length no source gives, and its employer.
    {
      name: caps('INSS'),
      flags: 'gu',
      digits: /^\d{7,9}$/,
      beside: /^\d{7,9}$/,
      common: 'heading',
    },
    // Panama: province, volume and entry ("8-926-1601"), which are also dates, scores and file
    // numbers, so only by a name; never as Santiago's landlines are written ("2-2345-6789").
    {
      name: `c[ée]dula(?! prof)|r\\.?u\\.?c\\.?|c\\.?i\\.?p\\.?|d\\.?v\\.?|s\\.\\s?s\\.|segur(?:idad|o) social|${licence}`,
      flags: 'giu',
      beside: /(?!)/,
      written: PA_CEDULA,
      common: 'word',
    },
    // No source gives its form; the bare name is an employer, whose phones have seven digits too.
    { name: `${number} (?:de )?seguro social`, flags: 'giu', beside: /^\d{7}$/ },
    // Paraguay. "CIC" is a French bank too.
    {
      name: caps('CIC'),
      flags: 'gu',
      digits: /^\d{6,7}$/,
      common: 'heading',
    },
    {
      name: 'r\\.?u\\.?c\\.?|registro [úu]nico de contribuyentes',
      flags: 'giu',
      digits: /^[58]\d{7}\d$/,
      written: /^(?:\d{4,8}|\d{1,2}\.\d{3}\.\d{3})-\d$/,
      common: 'word',
    },
    {
      name: `${number} (?:de )?asegurad[oa](?: (?:del? )?(?:ips|ivss))?`,
      flags: 'giu',
      digits: /^\d{6,8}$/,
      beside: SIX_OR_MORE,
    },
    // Venezuela. "RIF" is also a reduction in force.
    {
      name: `${caps('RIF')}|Rif(?=[: ]{1,2}[VEJPG\\d])|[Rr]egistro (?:[ÚúUu]nico )?de [Ii]nformaci[óo]n [Ff]iscal`,
      flags: 'gu',
      digits: /^\d{9}$/,
      beside: /^\d{8,9}$/,
      letters: /^[VEJPGC]\d{8,9}$/,
      common: 'word',
    },
    {
      name: `c[ée]dula(?! prof)|c\\.\\s?i\\.?|${caps('CI')}`,
      flags: 'gu',
      beside: /(?!)/,
      letters: /^[VE]\d{6,8}$/,
    },
    // Its hospitals are employers, whose phones have eleven digits.
    { name: caps('IVSS'), flags: 'gu', beside: /^\d{8}$/, common: 'heading' },
    // The bank's code, the cédula and the phone together.
    { name: 'pago m[óo]vil', flags: 'giu', digits: /^\d{7,8}$/, common: 'word' },
    { name: 'carn[ée]t? de la patria|homeland card', flags: 'giu', digits: /^\d{10}$/ },
    // Both countries' names for accounts. Costa Rica's "cuenta cliente" has seventeen digits (unverified).
    {
      name: '(?:cuenta|cta\\.?) cliente',
      flags: 'giu',
      digits: /^\d{15,22}$/,
      account: true,
    },
    {
      name: '(?:cuenta|cta\\.?) (?:monetaria|de dep[óo]sitos monetarios)',
      flags: 'giu',
      digits: /^\d{9,22}$/,
      account: true,
    },
    {
      name: '(?<!(?:ejecutiv[oa]s?|oficial|gerente|asesora?|analista) de )(?:cuenta|cta\\.?)(?: de ahorros?)? (?:en (?:el )?)?(?:banco )?(?:bac|bam|banrural|industrial|bcr|bn|nacional|popular|guayaquil|pac[íi]fico|ita[úu]|uni[óo]n|bnb|bisa|mercantil|banreservas|reservas|bhd|general|banesco|bancaribe)',
      flags: 'giu',
      beside: /^\d{7,22}$/,
      account: true,
    },
    ...FRENCH_ID_NAMES,
    ...ENGLISH_ID_NAMES,
  ];
})();
type IdName = Omit<IdNaming, 'name' | 'flags' | 'beside'> & { named: RegExp; beside: Shape };
const NAMED_IDS: IdName[] = ID_NAMES.map(({ name, flags, beside = SEVEN_OR_MORE, ...id }) => ({
  // A digit may be right before it ("45678912DNI") or "Nro.", but not another letter's dot ("S.C.C.").
  named: new RegExp(
    `(?<!\\p{L})(?:(?<!\\p{L}\\.)|(?<=(?<!\\p{L})(?:[Nn][Oo]?|[Nn][Rr][Oo]|[Nn][UuÚú][Mm]|[Dd][Oo][Cc])\\.))(?:${name})(?!\\p{L})`,
    flags,
  ),
  beside,
  ...id,
}));

const CURRENCY_WORD =
  '(?<!\\p{L})(?:COP|PEN|USD|EUR|BOB|DOP|BRL|MXN|CLP|ARS|CRC|GTQ|colones|quetzales|pesos|soles|euros?|d[óo]lares|dollars|reais|PYG|Gs|guaran[íi]es|VES|bol[íi]vares|HNL|lempiras|F ?CFA|XOF|XAF|HTG|gourdes|CAD)(?!\\p{L})';
const ID_CURRENCY = `(?:[$€£₡₲]|S\\/\\.?|(?<!\\p{L})Bs\\.?(?!\\p{L})|${CURRENCY_WORD})`;
const PHONE_WORD =
  '(?<!\\p{L})(?:cel(?:ular)?|m[óo]vil|t[ée]l(?:[ée]fono|[ée]phone|f)?|tfno|tlfn?o?|whatsapp|phone|mobile|gsm)(?!\\p{L})';
/**
 * What may stand between a name and its number and still be right beside it: signs, "n.º", "es el". No
 * character fits two of these ("$" is a sign only, "S/" an S and a sign), or a row of them takes forever.
 */
const BESIDE = new RegExp(
  `^(?:[^\\p{L}\\p{N}]|\\((?:19|20)\\d{2}\\)|(?:n[úu]m(?:[ée]ro)?|number|nro|n\\.?\\s?[º°o]|es|est|is|el|mi|sous le)(?!\\p{L})|S(?=\\/)|${CURRENCY_WORD}|${PHONE_WORD})*$`,
  'iu',
);
/** Whether a name ends right before a number, or starts right after it. */
const isBeside = ({ named }: IdName, before: string, after: string) =>
  [...before.matchAll(named)].some(({ 0: name, index }) =>
    BESIDE.test(before.slice(index + name.length)),
  ) || [...after.matchAll(named)].some(({ index }) => BESIDE.test(after.slice(0, index)));
/** Whether a cell or line is only names ("DNI:", "Número de DNI", "Documento: C.C.", "NIT del titular"). */
const isOnlyName = ({ named }: IdName, text: string) =>
  text.length < 80 &&
  text.search(named) >= 0 &&
  BESIDE.test(
    NAMED_IDS.reduce((rest, one) => rest.replace(one.named, ' '), text).replace(
      / de(?: la)?(?= |$)| (?:del titular|de la (?:empresa|persona))$/giu,
      ' ',
    ),
  );
/** The names in a line. */
export const idNamesIn = (line: string) => NAMED_IDS.filter(({ named }) => line.search(named) >= 0);

const DAY = '(?:0?[1-9]|[12]\\d|3[01])';
const MONTH = '(?:0?[1-9]|1[0-2])';
const YEAR = '(?:19|20)\\d{2}';
const DATE_GAP = ' ?[./-] ?';
const A_DATE = `(?:(?:${DAY}${DATE_GAP}${MONTH}|${MONTH}${DATE_GAP}${DAY})${DATE_GAP}${YEAR}|${YEAR}${DATE_GAP}${MONTH}(?:${DATE_GAP}${DAY})?|(?:${MONTH}${DATE_GAP})?${YEAR})`;
/** Dates or years, one to four, since more could take the pattern very long ("31/12/2027", "2019 - 2023"). */
const DATES = `${A_DATE}(?:(?: ?[/|-] ?| )${A_DATE}){0,3}`;
export const ONLY_DATES = new RegExp(`^${DATES}$`);
const AMOUNT = '(?<!\\d[., ]?)(?:\\d{1,3}(?:[., ]\\d{3})+|\\d{1,9})(?:[.,]\\d{2})?(?!\\d)';
/**
 * What a number near a name may be instead, each only for the digits it covers. The phones are a closed
 * list of layouts: after an area code in brackets, grouped as phones are, with a leading 0 or 1, after
 * "+", or a Spanish, Mexican, Colombian or Peruvian one after a phone word.
 */
const letOffs = (...sources: string[]) =>
  // In a lookahead, so one that overlaps the last is found too.
  sources.map((source) => new RegExp(`(?=(?<found>${source}))`, 'giu'));
const DATE_SPANS = letOffs(`(?<!\\d)${DATES}(?!\\d)`);
/** The groups of phones, each with a space, dot or dash between them. */
const PHONE_GROUPS = [
  '55',
  '244',
  '3222',
  '2322',
  '334',
  '434',
  '344',
  '56',
  '44',
  '22222',
  '144',
  '254',
  '53',
  '3335',
]
  .map((groups) => [...groups].map((length) => `\\d{${length}}`).join('[ .-]'))
  .join('|');
const PHONE_SPANS = letOffs(
  '\\((?:\\d{2,3}|0\\d{3})\\)[ -]?\\d(?:[ -]?\\d){5,8}(?!\\d)',
  `(?<!\\d[ .-]?)(?:${PHONE_GROUPS}|\\d{3}(?<sign>[ -])\\d{3}\\k<sign>\\d{3})(?![ .-]?\\d)`,
  '(?<!\\d[ .-]?)(?:1[ .-]\\d{3}[ .-]\\d{3}[ .-]\\d{4}|(?=0(?:[ /-]?\\d){8,10}(?!\\d))0\\d{2,4}[ /-]\\d{3,8}(?:[ -]\\d{2,4}){0,2})(?![ .-]?\\d)',
  '(?<![\\p{L}\\p{N}])\\+\\(?\\d(?:[ ()./-]{0,3}\\d){9,12}(?!\\d)',
  `${PHONE_WORD}[\\s:.#]*\\(?(?:[6-9](?:[ ().-]{0,2}\\d){8}|[2-9](?:[ ().-]{0,2}\\d){9})(?!\\d)`,
);
const FRENCH_PHONE_SPANS = letOffs(FRENCH_PHONE);
const FRENCH_COUNT_SPANS = [new RegExp(`(?=(?<found>${FRENCH_COUNT}))`, 'gu')];
/** Digits of an email address or a link, and a count of things. */
const TEXT_SPANS = letOffs(
  EMAIL.source,
  '(?:https?:\\/\\/|www\\.|(?<![\\p{L}\\p{N}.-])[a-z\\d][a-z\\d.-]{0,99}\\.(?:com|org|net|io|dev|me|app|info|edu|gov|(?!no)[a-z]{2})\\/)\\S*',
  AMOUNT + COUNTED_AFTER.source.slice(1),
);
/** An amount with its own currency or "%": a sign that leads on to another number is that one's. */
const MONEY_SPANS = letOffs(
  `(?<!\\d ?)(?<!${ID_CURRENCY} ?)(?:${ID_CURRENCY} ?)+${AMOUNT}`,
  `${AMOUNT} ?(?:%|(?:de )?(?:${ID_CURRENCY} ?)+(?! ?(?:\\d|${ID_CURRENCY})))`,
);

/** Digits with up to three signs or spaces between two of them, over a table's cells too. */
const GROUPED_DIGITS = /\d(?:(?:[,_'’]|[ ./|-]{1,3})?\d)*/g;
/** One to four capitals, then a number ("PAB 123456"), and letters and digits together. */
const CODES = [
  /(?<![\p{L}\p{N}.])[A-ZÑ&]{1,4}[ .-]?\d(?:[ ./-]?\d){5,11}(?!\d)/gu,
  /[\p{L}\d&]+(?:[.-][\p{L}\d&]+)*/gu,
  // Peru's CUSPP.
  /(?<![\p{L}\d])\d ?\d{5} ?[A-Z]{5} ?\d(?![\p{L}\d])/gu,
  // Ivory Coast's card ("CI 001 234 567").
  /(?<![\p{L}\d])CI ?\d{3} \d{3} \d{3}(?![\p{L}\d]| \d)/gu,
  // Gabon's NIP, whose first two signs may be letters ("A1 0345 19900512").
  /(?<![\p{L}\d])(?=[A-Z\d]?[A-Z])[A-Z\d]{2}[ .-]?\d{4}[ .-]?(?:19|20)\d{6}(?![\p{L}\d])/gu,
  // France's NIR of someone born in Corsica, but for its key.
  /(?<![\p{L}\d])[1-478] ?\d{2} ?\d{2} ?2[AB] ?\d{3} ?\d{3}(?!\p{L})/gu,
];
/** The voting card of Uruguay ("BLB 44387", "BLB N.º 44387"), with fewer digits than other codes. */
const SHORT_CODE =
  /(?<![\p{L}\p{N}.])[A-Z]{3}(?:[ .-]{1,3}|,? ?(?:n[úu]mero|nro|n[ºo°]?)\.? ?)?\d{2,6}(?!\d)/giu;
type IdNumber = {
  digits: string;
  /** A `SHORT_CODE`: only for the names that have such codes. */
  short?: true;
  /** A code's letters and digits, without signs, in capitals. */
  code?: string;
  /** Together or in threes, and no part of a longer number: only dates may be beside it. */
  whole: boolean;
  /** Nothing but dates in the same run of numbers. */
  lone: boolean;
  from: number;
  start: number;
  end: number;
};
const WRITTEN_WHOLE =
  /^(?:\d+|\d{1,3}(?:([ .,/-])\d{3})(?:\1\d{3})*|\d{4} \d{4} \d{5}|\d{4}[ .-]\d{5}[ .-]\d{4}|\d{2} \d{2} \d{2} \d{4} \d|\d{4}-\d{6}-\d{3}|\d{4}-\d{4}-\d{6})(?:-\d)?$/;
/** "1.012.345.678", "990101-12345" or ten digits together: whole, whatever number is beside it. */
const SURELY_WHOLE = /^(?:\d{1,3}(?:\.\d{3}){2,}|\d{6}-\d{5}|\d{10,})$/;
const isNothingOrDates = (line: string, from: number, to: number) => {
  if (to - from > 60) return false;
  const rest = line.slice(from, to).replace(/^\D+|\D+$/g, '');
  return rest === '' || ONLY_DATES.test(rest);
};
/** Every number of a line that may be an ID: each run's groups in every way, and codes. */
function idNumbers(line: string): IdNumber[] {
  const numbers: IdNumber[] = [];
  for (const { 0: run, index } of line.matchAll(GROUPED_DIGITS)) {
    const groups = [...run.matchAll(/\d+/g)];
    for (const [at, first] of groups.entries()) {
      let digits = '';
      for (let to = at; to < groups.length && digits.length < 22; to++) {
        digits += groups[to]![0];
        const start = index + first.index;
        const end = index + groups[to]!.index + groups[to]![0].length;
        // "10,000,000" holds no "000,000".
        const cut =
          (/^\d{3}$/.test(first[0]) && /\d[.,]$/.test(line.slice(Math.max(0, start - 2), start))) ||
          /^[.,]\d{3}(?!\d)/.test(line.slice(end, end + 5));
        // In a table, by itself in its cell: "4567890 | 71234567" are two numbers. Dates beside a
        // number take 60 characters at most, so no cell's edge is looked for further off.
        const left = Math.max(index, start - 61);
        const right = Math.min(index + run.length, end + 61);
        const edge = line.slice(end, right).indexOf('|');
        const lone =
          (left === index || line.slice(left, start).includes('|')) &&
          (right === index + run.length || edge >= 0) &&
          isNothingOrDates(line, left + line.slice(left, start).lastIndexOf('|') + 1, start) &&
          isNothingOrDates(line, end, edge < 0 ? right : end + edge);
        if (digits.length >= 5 && !cut)
          numbers.push({
            digits,
            whole:
              SURELY_WHOLE.test(line.slice(start, end)) ||
              (lone && WRITTEN_WHOLE.test(line.slice(start, end))),
            lone,
            from: start,
            start,
            end,
          });
      }
    }
  }
  for (const { 0: code, index: from } of CODES.flatMap((codes) => [...line.matchAll(codes)])) {
    const digits = digitsOf(code);
    if (digits.length < 6 || digits.length > 14 || !/\p{L}/u.test(code)) continue;
    // "DNI 250000": the name is no part of the number.
    const letters = /^\p{L}*/u.exec(code)![0];
    // "CI001234567" is the number of an Ivorian card, run together.
    if (
      !/^CI\d{9}$/.test(code.replace(/ /g, '')) &&
      NAMED_IDS.some((id) => isOnlyName(id, letters))
    )
      continue;
    const start = from + code.search(/\d/);
    numbers.push({
      digits,
      code: code.replace(/[^\p{L}\d]/gu, '').toUpperCase(),
      whole: true,
      lone: true,
      from,
      start,
      end: from + code.search(/\d\D*$/) + 1,
    });
  }
  for (const { 0: code, index: from } of line.matchAll(SHORT_CODE)) {
    if (NAMED_IDS.some((id) => isOnlyName(id, code.slice(0, 3)))) continue;
    // "del 2019" is a word and a year.
    if (!/^[A-Z]{3}/.test(code) && digitsOf(code).length < 5) continue;
    numbers.push({
      digits: digitsOf(code),
      code: code.replace(/[^\p{L}\d]/gu, '').toUpperCase(),
      short: true,
      whole: true,
      lone: true,
      from,
      start: from + code.search(/\d/),
      end: from + code.length,
    });
  }
  return numbers;
}

/** A number that goes on, or a phone's word or country code, right before one written as an ID is. */
const NOT_OWN_WRITING = new RegExp(`(?:\\d[ .-]|\\+\\d{1,3}[ .-]?|${PHONE_WORD}[\\s:.#]*)$`, 'iu');
/** A phone's word, or an area code in brackets, right before a number. */
const CALLED = new RegExp(
  `(?:${PHONE_WORD}[\\s:.#+(]*(?:\\d{1,4}[ .-])?|\\(\\d{2,4}\\)[ .-]?)$`,
  'iu',
);
/** The same without the bare area code: "NNI (2020) 12345678901" is a card and its year. */
const CALLED_BY_WORD = new RegExp(`${PHONE_WORD}[\\s:.#+(]*(?:\\d{1,4}[ .-])?$`, 'iu');
/** "1-404-555-0142", as long as a DIMEX. */
const US_PHONE = /^1([ .-])\d{3}\1\d{3}\1\d{4}$/;
/**
 * Whether a number has its line or cell to itself, but for a complement or two letters ("LP"), or
 * stands in a row of nothing but numbers ("1040111414 / 3001234567").
 */
const isAloneInCell = (line: string, start: number, end: number) =>
  (line.length < 80 &&
    !/\p{L}/u.test(line.replace(/\([^)]*\)|(?<=\d[ -]?)[A-Z]{1,2}(?!\p{L})/gu, ''))) ||
  aloneInCell(line, start, end);
const aloneInCell = (line: string, start: number, end: number) =>
  /(?:^|\|)[^\p{L}\p{N}]*$/u.test(line.slice(Math.max(0, start - 40), start)) &&
  /^(?:[ .-]?(?:[A-Z]{1,2}|\d[A-Z])){0,2}[^\p{L}\p{N}|]*(?:$|\|)/u.test(line.slice(end, end + 40));

/** Where a name was, for a number: on its line, in the lines above it, or alone on the one right above. */
type NamePlace = 'line' | 'lines above' | 'above' | 'labels above';
/**
 * Whether a line holds a number of an ID: with its digits, and no date, phone, amount, count, email
 * address or link. Right beside the name only a date is let off.
 */
/**
 * Venezuela's cédula with its letter ("V-12.345.678", "E-81234567", "V.- 16.852.195"), and the RIF: a
 * letter, eight digits and a check digit (python-stdnum's rule, no official text read; source in
 * `ve.ts`), which counts with a wrong one only in dashes. Not "V-22", "E-030" or a plate.
 */
const VE_CEDULA =
  /(?<![\p{L}\p{N}]|\p{L}-)[VE](?:\.?\s?-\s?)?\d{1,2}\.\d{3}\.\d{3}(?![\p{L}\p{N}]|[.-]\d{2})/u;
/** With a space for the dash ("V 16.852.195"), only by itself: "FASE V 1.500.000", "E 1.200.000" ("and"). */
const VE_CEDULA_SPACED = /(?:^|[,;|(])\s*[VE] \d{1,2}\.\d{3}\.\d{3}\s*(?=$|[,;|)])/u;
/** Without dots it is also the number of an invoice, a licence or a part. */
const VE_CEDULA_PLAIN = /(?<![\p{L}\p{N}]|\p{L}-)[VE]\.?\s?-\s?\d{7,8}(?![\p{L}\p{N}]|[.-]\d)/gu;
const NOT_A_CEDULA =
  /(?<![\p{L}\p{N}])(?:invoice|credential|credencial|cert|grant|p\/n|placa|plate|award|factura|bill|order|orden|pedido|licen[cs]e|licencia|licen[çc]a|certificat\p{L}*|part|parte|pieza|model|modelo|serial|serie|ticket|visa|patent|patente|case|caso|ref|referencia|reference|project|proyecto|contract|contrato|policy|p[óo]liza|tracking|item|sku)[^\p{L}\d|]{0,4}(?:n[úu]mero|number|nro|n\.?[º°o]?|id|code)?[^\p{L}\d|]{0,4}$/iu;
const holdsVenezuelanCedula = (value: string) =>
  VE_CEDULA.test(value) ||
  VE_CEDULA_SPACED.test(value) ||
  [...value.matchAll(VE_CEDULA_PLAIN)].some(
    ({ index }) => !NOT_A_CEDULA.test(value.slice(Math.max(0, index - 40), index)),
  );
/** With a dash at least: one in eleven part numbers passes the check. */
const VE_RIF =
  /(?<![\p{L}\p{N}]|\p{L}-)([VEJPG])(?=-|\d{8}-)-?(\d{8})-?(\d)(?![\p{L}\p{N}]|[.-]\d)/gu;
const rifDigit = (letter: string, digits: string) => {
  const weights = [3, 2, 7, 6, 5, 4, 3, 2];
  const start = { V: 4, E: 8, J: 12, P: 16, G: 20 }[letter]!;
  return '00987654321'[
    [...digits].reduce((sum, digit, at) => sum + Number(digit) * weights[at]!, start) % 11
  ];
};
/** Whether someone has the Carnet de la Patria says how they stand with the government. */
const HAS_PATRIA_CARD =
  /(?:carn[ée]t? de la patria|homeland card)[\s:?|–-]{1,5}(?:s[íi]|no|yes)[\s.]*$/iu;
const holdsVenezuelanId = (value: string) =>
  HAS_PATRIA_CARD.test(value) ||
  holdsVenezuelanCedula(value) ||
  [...value.matchAll(VE_RIF)].some(
    ([, letter, digits, check]) => rifDigit(letter!, digits!) === check,
  );
/** The DNI of Honduras as it is written: department and municipality, year and serial (no check digit). */
const HN_DNI =
  /(?<![\p{L}\p{N}+]|\d[ .-])(?:0[1-9]|1[0-8])\d{2}-(?:19|20)\d{2}-\d{5}(?![\p{L}\p{N}]|[ .-]\d)/gu;
/** Courts, ethics boards and tenders number their files the same way. */
const CASE_NUMBER =
  /(?<![\p{L}\p{N}])(?:expediente|exp|causa|caso|case|irb|protocolo?|proyecto|project|grant|award|iso|resoluci[óo]n|acuerdo|contrato|contract|licitaci[óo]n|factura|invoice|docket|file|ref|oficio)(?: \p{L}{4,12})?[^\p{L}\d|]{0,4}(?:n[úu]mero|number|nro|n\.?[º°o]?)?[^\p{L}\d|]{0,4}$/iu;
const holdsHonduranDni = (value: string) =>
  [...value.matchAll(HN_DNI)].some(
    ({ index }) => !CASE_NUMBER.test(value.slice(Math.max(0, index - 40), index)),
  );

/**
 * Nicaragua's cédula: municipality, birth date (DDMMYY), serial and a letter ("001-190468-0001F"), whose
 * rule no official source gives, so any letter counts; and a company's RUC, J and thirteen digits.
 */
const NI_CEDULA =
  /(?<![\p{L}\p{N}+]|\d[.-])\d{3}([- ]?)(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])\d{2}\1\d{4}[A-Z](?![\p{L}\p{N}])/iu;
const NI_CEDULA_APART =
  /(?<![\p{L}\p{N}+]|\d[.-])\d{3}-(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])\d{2}-\d{4}[ -][A-Z](?![\p{L}\p{N}])/u;
/** A parcel's number may look the same. */
const NI_CEDULA_SPACED =
  /(?<![\p{L}\p{N}+]|\d[.-])\d{3}(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])\d{6} [A-Z](?=\s*(?:$|[,;|]))/u;
const NI_RUC = /(?:r\.?u\.?c\b.*?|(?:^|\|)\s*)(?<![\p{L}\p{N}])J-?\d{13}(?![\p{L}\p{N}])/iu;
const holdsNicaraguanId = (value: string) =>
  NI_CEDULA.test(value) ||
  NI_CEDULA_APART.test(value) ||
  NI_CEDULA_SPACED.test(value) ||
  NI_RUC.test(value);
/**
 * Panama's cédulas and tax numbers with letters: born abroad (PE), naturalized (N), foreigners (E),
 * indigenous (PI), old ones (AV) and the tax office's (NT). Addresses in Quito ("N-32-650"), pipes
 * ("PE-100-16"), units and visas are written the same way, so only on a line that names an ID, or by
 * itself with three digits or more at the end. Not one that ends in a year.
 */
const PA_LETTERS =
  /(?<![\p{L}\p{N}]|\p{N}[.-])(?:(?:1[0-3]|[1-9])-?)?(?:PE|N|E|NT|PI|AV)-\d{1,4}-(?!(?:19|20)\d{2}(?!\d))\d{2,6}(?![\p{L}\p{N}]|[.-]\d)/gu;
const PA_NAME =
  /(?<![\p{L}\p{N}])(?:c[ée]d(?:ula|\.)?|c\.?\s?i\.?\s?p\.?|r\.?u\.?c\.?|d\.?v\.?|n\.?i?\.?t\.?|c\.\s?i\.|(?<!&)ID(?=[: ])|documento|identidad|identificaci[óo]n|licencia de conducir)(?![\p{L}\p{N}])/iu;
/** Where "N-32-650" is a house in Quito. */
const STREET = /(?<!\p{L})(?:av|avda|avenida|calle|quito|pasaje|sector)(?!\p{L})/iu;
const holdsPanamanianId = (value: string) => {
  const named = PA_NAME.test(value);
  return [...value.matchAll(PA_LETTERS)].some(({ 0: found, index }) => {
    const before = value.slice(Math.max(0, index - 40), index);
    // Its own name, or its street, is in the same cell or between the same commas.
    const own = before.slice(Math.max(...[...',;|'].map((sign) => before.lastIndexOf(sign))) + 1);
    if (PA_NAME.test(own)) return true;
    if (found.startsWith('N-') && STREET.test(value)) return false;
    return (
      named ||
      // By itself between commas or in a cell, as in a resume's header.
      (/\d{3}$/.test(found) &&
        !found.startsWith('N-') &&
        value.split(/[,;|]/).some((part) => part.trim() === found))
    );
  });
};

function idReader(line: string): (id: IdName, place: NamePlace) => boolean {
  const numbers = idNumbers(line);
  /** For each place in the line, how far the spans that start there or before it reach. */
  const spansOf = (kinds: RegExp[]) => {
    const reach = new Array<number>(line.length + 1).fill(0);
    for (const kind of kinds)
      for (const { index, groups } of line.matchAll(kind))
        reach[index] = Math.max(reach[index]!, index + groups!.found!.length);
    for (let at = 1; at < reach.length; at++) reach[at] = Math.max(reach[at]!, reach[at - 1]!);
    return reach;
  };
  const dates = spansOf(DATE_SPANS);
  const phones = spansOf(PHONE_SPANS);
  const frenchPhones = spansOf(FRENCH_PHONE_SPANS);
  const frenchCounts = spansOf(FRENCH_COUNT_SPANS);
  const texts = spansOf(TEXT_SPANS);
  const money = spansOf(MONEY_SPANS);
  const places = new Map<IdName, [number, number][]>();
  /** Whether the name stands within the 200 characters `isBeside` reads: found once for the line. */
  const isNamedNear = (id: IdName, from: number, end: number) => {
    let found = places.get(id);
    if (!found) {
      found = [...line.matchAll(id.named)].map(({ 0: name, index }) => [
        index,
        index + name.length,
      ]);
      places.set(id, found);
    }
    return found.some(([start, stop]) => stop >= from - 200 && start <= end + 200);
  };
  /** Right after the name, with at most a colon between: "CNI 677 12 34 56" is a card, "CNI, 677 12 34 56" a phone. */
  const isRightAfter = (id: IdName, start: number) =>
    isNamedNear(id, start, start) &&
    places.get(id)!.some(([, stop]) => stop < start && /^ ?:? ?$/.test(line.slice(stop, start)));
  return (id, place) =>
    numbers.some(({ digits, code, short, whole, lone, from, start, end }) => {
      if (short !== id.short) return false;
      const isIn = (reach: number[]) => reach[start]! >= end;
      if (isIn(dates)) return false;
      if (
        id.besidePhones &&
        !code &&
        (isIn(phones) || isIn(frenchPhones)) &&
        !NAMED_NUMBER.test(line.slice(Math.max(0, start - 40), start))
      )
        return false;
      // "INAM, Tél. 0171 2345678"
      if (id.strict && !code && CALLED_BY_WORD.test(line.slice(Math.max(0, start - 30), start)))
        return false;
      if (
        id.strict &&
        !code &&
        ((isIn(frenchPhones) && !(place === 'line' && isRightAfter(id, start))) ||
          isIn(frenchCounts) ||
          isIn(money) ||
          (place !== 'line' && (isIn(phones) || namesOtherNumber(line.slice(0, start)))))
      )
        return false;
      // "Tel. 71234567" below a name is no value of it.
      if (place !== 'line' && CALLED.test(line.slice(Math.max(0, start - 30), start))) return false;
      const own =
        !code &&
        id.written?.test(line.slice(start, end)) === true &&
        !NOT_OWN_WRITING.test(line.slice(Math.max(0, start - 30), start)) &&
        !/^[ .-]\d/.test(line.slice(end));
      if (id.form && !code && !id.form.test(line.slice(start, end))) return false;
      // Ten digits below a name are Ecuador's cédula only run together, or with its last digit
      // apart: "06 42 05 81 76" and "(310) 481-0194" are phones. Colombia's start with 1.
      if (
        place !== 'line' &&
        !id.account &&
        !code &&
        !own &&
        /^[02-9]\d{9}$/.test(digits) &&
        !/^\d{9}[ -]?\d$/.test(line.slice(start, end))
      )
        return false;
      const shape = place === 'line' ? (id.onLine ?? id.digits) : id.digits;
      const fits = code ? id.letters?.test(code) : own || shape?.test(digits);
      // Also from one phone into the next. An account's sixteen digits or more are longer than phones.
      const isPhone = !own && (isIn(phones) || (phones[start]! > start && phones[end - 1]! >= end));
      if (place === 'labels above')
        return (
          fits &&
          (whole || own) &&
          !isPhone &&
          line.replace(/[^\p{L}\d]/gu, '').toUpperCase() === (code ?? digits)
        );
      // "2204 5198" is a phone: no cédula is written so.
      if (
        id.common === 'heading' &&
        !(own && place === 'line') &&
        ((!code && /^\d{4}[ -]\d{4}$/.test(line.slice(start, end))) ||
          (place !== 'line' && !isAloneInCell(line, code ? from : start, end)))
      )
        return false;
      // Not "+55 11 91234 5678" or "1-404-555-0142", as long as a CUI or a DIMEX.
      const abroad =
        digits.length >= 11 && (line[start - 1] === '+' || US_PHONE.test(line.slice(start, end)));
      if (place === 'above' && fits && lone && !abroad) return true;
      const near =
        fits &&
        (whole || own || !id.common) &&
        !line.slice(start, end).includes('|') &&
        !(isPhone && digits.length < 16) &&
        !isIn(texts) &&
        (id.account || !isIn(money));
      if (near && !(place === 'line' && id.common === 'heading')) return true;
      if (place !== 'line' || !(code ? fits : fits || id.beside.test(digits))) return false;
      if (!isNamedNear(id, from, end)) return false;
      return isBeside(id, line.slice(Math.max(0, from - 200), from), line.slice(end, end + 200));
    });
}

/**
 * Whether a whole line or cell is a number that is a name's own value: right below the name alone on
 * its line, or in the column the name heads. Not with a phone's word, "+" or brackets.
 */
const isOwnValue = ({ value }: IdName, text: string) =>
  value !== undefined &&
  /^\d[\d .-]*$/.test(text) &&
  !US_PHONE.test(text) &&
  value.test(digitsOf(text));

/** A number that may be an ID's, once dates, years and classes are out ("Pasaporte (vence 2030)"). */
const FIVE_DIGITS = /\d(?:[ ./-]?\d){4}/;
const EVERY_DATE = new RegExp(`(?<!\\d)${DATES}(?!\\d)`, 'g');
/** A phone's word: the number after it is a phone. */
const OWNS_NUMBER = new RegExp(PHONE_WORD, 'iu');
/** How many lines below its name a number is looked for, and below a label alone on its line. */
const ID_LINES = 3;
const LABEL_LINES = 15;
/** A label whose number is still to come: the names of an ID ("Cédula de identidad"), or a phone's. */
type Label = {
  ids: IdName[];
  phone?: true;
  /** The label is right above, alone on its line or at the line's end. */
  above: boolean;
  /** For how many more lines any number is looked for, and one alone on its line. */
  near: number;
  far: number;
  /** In a table's heading row: the cell that is only this name (or -1), and which cells are phones'. */
  table?: { column: number; phones: boolean[] };
};
/**
 * Which lines of a text hold an ID number or account of those countries, for answers and imported
 * resumes alike: one by its check digit or shape, or a name and a number that fits it (`idReader`)
 * on one line, whatever is between them, or a number below. Labels wait in a queue, phones' too, and a
 * number answers one of them: "DNI", "Pasaporte", then two numbers. When an earlier label may be the
 * one it answers, the line is still an ID's, but the labels wait on. A name in a table's row heads a
 * column, so every row renews it. A label alone on its line waits longer, since a PDF's text may hold
 * all labels first and then all values. An ordinary line lost now and then is accepted.
 */
export function idLines(text: string): boolean[] {
  let queue: Label[] = [];
  let before = '';
  return text.split('\n').map((whole) => {
    const written = withoutUsProvider(whole);
    const cells = written.trim().split(SEPARATOR).map(plainValue);
    const line = cells.join(' | ');
    if (!/[\p{L}\p{N}]/u.test(line)) return false;
    const holds = /\d/.test(line) ? idReader(line) : () => false;
    const above = before;
    before = line;
    const hasNumber = FIVE_DIGITS.test(line.replace(EVERY_DATE, ' '));

    const answered = queue.filter((label) => answers(label, line, cells, holds));
    const inQueue = queue.filter(({ table }) => !table);
    // The number is the first label's only when no earlier one is open.
    const done = answered.includes(inQueue[0]!) ? inQueue[0] : undefined;
    const phone = hasNumber && !done ? inQueue.find((label) => label.phone) : undefined;
    // After a number with words beside it ("4567890 expedido en La Paz") another may follow.
    const goesOn = /\p{L}{3}/u.test(line);
    for (const label of queue) {
      label.above = false;
      label.near = label.table && answered.includes(label) ? ID_LINES : label.near - 1;
      label.far--;
      if (label === done) [label.near, label.far] = [0, goesOn ? Math.max(label.far, ID_LINES) : 0];
    }
    queue = queue.filter((label) => label !== phone && Math.max(label.near, label.far) > 0);

    const names = idNamesIn(line)
      .map((id) => {
        const last = [...line.matchAll(id.named)].at(-1)!;
        return { id, taken: holds(id, 'line'), at: last.index, to: last.index + last[0].length };
      })
      .sort((a, b) => a.at - b.at);
    const found = names.some(({ taken }) => taken);
    const phones = cells.map((cell) => OWNS_NUMBER.test(cell));
    if (!/\d/.test(line) && line.length < 40 && names.length === 0 && phones.includes(true))
      queue.push({ ids: [], phone: true, above: false, near: 0, far: LABEL_LINES });
    let reach = -1;
    let label: Label | undefined;
    for (const { id, taken, at, to } of names) {
      // "Cédula de identidad" and "Documento: DNI" are one label, "DNI / Pasaporte" two.
      const same =
        reach >= 0 && (at < reach || /^[\s:.(]*(?:del?\s)?[\s:.(]*$/iu.test(line.slice(reach, at)));
      reach = Math.max(reach, to);
      if (!same) label = undefined;
      const wasTable = queue.some(({ ids, table }) => table && ids.includes(id));
      const table = cells.length > 1 || wasTable;
      // "DNI: 45678912" has its number, whichever row of `ID_NAMES` read it: a phone comes next. One
      // before it is its own only when no other name or phone's word is there.
      const before = line.slice(0, at);
      const has =
        !table &&
        found &&
        (FIVE_DIGITS.test(line.slice(to).replace(EVERY_DATE, ' ')) ||
          (taken && !OWNS_NUMBER.test(before) && idNamesIn(before).length === 0));
      const alone = isOnlyName(id, line);
      // "Pasaporte RD1234567 - RNC:"
      const asks = found && /:\s*$/.test(written) && /^[\s:]*$/.test(line.slice(to));
      const waits = alone || asks || !id.common || cells.some((cell) => isOnlyName(id, cell));
      if (!has && !waits) continue;
      for (const other of queue)
        if (other !== label) other.ids = other.ids.filter((one) => one !== id);
      queue = queue.filter((other) => other.phone || other.ids.length > 0);
      if (has) continue;
      // "Cédula | 1-1234-0567 | Heredia" heads no column.
      const column = /\d/.test(line) ? -1 : cells.findIndex((cell) => isOnlyName(id, cell));
      if (!label || label.table?.column !== (table ? column : undefined)) {
        label = {
          ids: [],
          above: false,
          near: ID_LINES,
          far: 0,
          ...(table && { table: { column, phones } }),
        };
        queue.push(label);
      }
      label.ids.push(id);
      label.above ||= alone || asks;
      if (alone) label.far = LABEL_LINES;
    }
    return (
      answered.length > 0 ||
      found ||
      cells.some(holdsNit) ||
      cells.some(holdsEcuadorId) ||
      cells.some(holdsUruguayCi) ||
      holdsRuc(line) ||
      holdsVenezuelanId(line) ||
      holdsHonduranDni(line) ||
      holdsNicaraguanId(line) ||
      holdsPanamanianId(line) ||
      holdsDni(line) ||
      holdsNuss(line) ||
      holdsMexicanId(line) ||
      holdsCui(line) ||
      holdsDoCedula(line) ||
      holdsSpanishAccount(line) ||
      holdsFrenchId(line) ||
      holdsEnglishId(line) ||
      holdsEnglishIdBelow(above, line)
    );
  });
}

/** Whether a line below a label holds its number. */
function answers(
  { ids, above, near, table }: Label,
  line: string,
  cells: string[],
  holds: ReturnType<typeof idReader>,
): boolean {
  if (!/\d/.test(line)) return false;
  let read = holds;
  let value = line;
  if (table && table.column >= 0 && cells.length === table.phones.length && cells.length > 1) {
    // A name that heads a column is read in its own cell. When that holds no number the row may be
    // shifted, so then in the others, but for those a phone's word heads.
    value = cells[table.column]!;
    const own = digitsOf(value).length >= 5 && !ONLY_DATES.test(value);
    read = idReader(own ? value : cells.map((c, at) => (table.phones[at] ? '' : c)).join(' | '));
  } else if (table && table.column >= 0 && cells.length > 1) value = cells[table.column] ?? '';
  return ids.some(
    (id) =>
      (above && (read(id, 'above') || isOwnValue(id, line))) ||
      (near > 0
        ? // A phone beside an email address is a contact line, but in a table.
          (table &&
            cells.length > 1 &&
            cells.length <= table.phones.length &&
            isOwnValue(id, value)) ||
          ((table || !line.includes('@')) && read(id, 'lines above'))
        : holds(id, 'labels above')),
  );
}
