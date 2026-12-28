import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of the United Kingdom, Ireland, Australia and New Zealand (sources in their packs):
 * a name and the number right after it (`NAMED`), numbers told by their own form, and the names a
 * number may stand below (`ENGLISH_ID_NAMES`). Many names are employers or everyday words ("NHS", "IRD",
 * "Medicare", "PPS"), so on one line only a number of the right form, right after the name, counts.
 */
/** A name in any mix of small and capital letters; the numbers after it keep their capitals. */
const any = (name: string) =>
  name.replace(/\\.|\p{Ll}/gu, (part) =>
    part.startsWith('\\') ? part : `[${part.toUpperCase()}${part}]`,
  );
const MARK = any('(?:numbers?|nos?\\.?|num\\.?|#)');
/** "WWCC (VIC): …", "PPS Number (Ireland): …". */
const ASIDE = '(?: ?\\([^()\\d|\\n]{1,30}\\))?';
/** Between a name and its number: a number word, "is", a colon or a dash. */
const GAP = `${ASIDE}(?: ?${MARK})?${ASIDE}(?: is)? ?[:.–-]? ?`;
const NAMED_SAID = `${ASIDE} ?${MARK}${ASIDE}(?: is)? ?[:.–-]? ?`;
/** The same with the number word or a colon, for names that mean much else. */
const SAID = `(?:${NAMED_SAID}|${ASIDE} ?: ?)`;
const END = '(?![\\p{L}\\d]|[ .,/-]\\d)';
const groups = (...lengths: number[]) => lengths.map((n) => `\\d{${n}}`).join('[ .-]?');
/**
 * A code of five digits or more, with letters at its ends, and no range of years, date, month or round
 * figure. `GAP` may leave its last space here, so these are looked for after one too.
 */
const CODE =
  '(?! ?[A-Z]{0,4} ?(?:(?:19|20)\\d\\d ?[/–-] ?(?:19|20)?\\d\\d(?!\\d)|\\d\\d?[ ./-]\\d\\d?[ ./-](?:19|20)\\d\\d(?!\\d)|\\d\\d?[ ./-](?:19|20)\\d\\d(?!\\d)|\\d{1,3}(?:[ .,]\\d{3})*[ .,]000(?!\\d)))' +
  `[A-Z]{0,4} ?\\d(?:[ ./-]?\\d){4,18}(?: ?[A-Z]{1,2}(?:-\\d\\d)?)?${END}` +
  // "DBS 12345 checks" is a count; "001234567890 issued 2023" isn't.
  '(?! ?(?:(?!(?:issued|dated|valid|exp|renew|from|on)\\p{Ll}*)\\p{Ll}{3}|%))';
/** Letters and digits together, two of them digits at least ("1234AB", "MORGA657054SM9IJ"). */
const MIXED = `(?=[A-Z]*\\d[A-Z]*\\d)[A-Z\\d]{5,16}${END}`;

const NI = any('(?:national ins(?:urance|\\.)?|n\\.?i\\.?|nino)');
const NINO_START = '(?!BG|GB|KN|NK|NT|TN|ZZ)[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z]';
const NINO_DIGITS = '[ -]?\\d{2}[ -]?\\d{2}[ -]?\\d{2}';
const PPS = any('(?:p\\.?p\\.?s\\.?(?:n\\.?)?|personal public service|rsi)');
const LICENCE = any("driv(?:er(?:'|’)?s?(?:'|’)?|ing) licen(?:c|s)e");
/** An account in the United Kingdom, Ireland and Australia: six to ten digits. */
const ACCOUNT = `\\d(?:[ -]?\\d){5,9}${END}`;
/** Between a branch's code and the account: "Account number:", or only a stroke. */
const THEN_ACCOUNT = `[^\\p{L}\\d]{1,4}(?:(?:${any('acc(?:oun)?t?\\.?')}|${any('a/c')})${GAP})?${ACCOUNT}`;

const NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // The United Kingdom.
      `${NI}${GAP}[A-Za-z]{2}${NINO_DIGITS}(?:[ -]?[A-Da-d])?${END}`,
      `${any("(?:utr|unique taxpayer(?:['’]s)? reference|tax(?:payer)? ref(?:erence)?\\.?)")}${GAP}(?:${groups(5, 5)}|${groups(3, 3, 4)}|\\d{3}\\/\\d{7}|${groups(3, 7)}) ?K?${END}`,
      `${any('(?:nhs|h ?& ?c|health (?:and|&) care|chi|community health index)')}${SAID}(?:${groups(3, 3, 4)}|${groups(6, 4)})${END}`,
      `${any('share code')}${GAP}(?:(?=[A-Z ]*\\d)[A-Z\\d]{3}[ -]?[A-Z\\d]{3}[ -]?[A-Z\\d]{3}|[wrs]\\d[a-z\\d][ -]?[a-z\\d]{3}[ -]?[a-z\\d]{3})${END}`,
      `${any('(?:brp|biometric residence (?:permit|card))')}${GAP}[A-Z]{1,2} ?[A-Z\\d]?\\d{6,7}${END}`,
      `${any('(?:dbs|crb|disclosure|pvg|accessni)(?: scheme)?(?: (?:certificate|membership|check|update service))?(?: id)?')}${GAP}${CODE}`,
      // Ireland.
      `${PPS}${GAP}\\d{7} ?[A-Wa-w][A-Ia-iWwTtXx]?${END}`,
      `${any('(?:irp|gnib)(?: card)?')}${GAP}${CODE}`,
      `${any('employment permit')}${NAMED_SAID}${CODE}`,
      `${any('(?:medical|gp visit|passport) card')}${GAP}${CODE}`,
      `${any('gms')}${NAMED_SAID}${CODE}`,
      // Australia. The Medicare card's last digit is the person's place on it.
      `${any('(?:tfn|tax file)')}${GAP}${groups(3, 3)}[ .-]?\\d{2,3}${END}`,
      `${any('medicare(?: card)?')}${GAP}[2-6]\\d{3}[ -]?\\d{5}[ -]?\\d(?: ?[/-]? ?\\d)?${END}`,
      `${any('(?:crn|centrelink(?: (?:customer )?reference| crn)?|customer reference)')}${GAP}${groups(3, 3, 3)} ?[A-Z]${END}`,
      `${any('(?:wwcc?|wwvp|working with (?:children|vulnerable people)(?: check| card)?|blue card|ochre card)')}${GAP}${CODE}`,
      // "Superannuation: AustralianSuper, member no. 101234567", "KiwiSaver number: 49-098-576".
      `(?:\\p{L}{0,20}${any('super(?:annuation)?')}|${any('(?:smsf|kiwisaver)')})(?!\\p{L})[^\\d|\\n]{0,60}?${any('(?:member(?:ship)?|account)')}${NAMED_SAID}${CODE}`,
      `${any('kiwisaver')}${NAMED_SAID}${CODE}`,
      // The fund and the number alone; "AustralianSuper 1300 300 273" is its phone.
      `\\p{Lu}\\p{L}{2,20}Super ?[:,–-]? ?(?! ?(?:1[38]00|0[2-478]))${CODE}`,
      `BSB${GAP}\\d{3}[ -]?\\d{3}${THEN_ACCOUNT}`,
      `BSB${GAP}\\d{3}-\\d{3}${END}`,
      `${any('(?:sort code|s/c)')}${GAP}\\d\\d[ -]?\\d\\d[ -]?\\d\\d${THEN_ACCOUNT}`,
      // New Zealand. "VAT / Tax No: 12345678" is a company's.
      `${any('(?:ird|inland revenue)')}${SAID}(?:\\d{8,9}|\\d{2,3}([ .-])\\d{3}\\1\\d{3})${END}`,
      `(?<!${any('vat')} ?[/&] ?)${any('tax')}${NAMED_SAID}(?:\\d{8,9}|\\d{2,3}-\\d{3}-\\d{3})${END}`,
      `IRD ?\\d{2,3}-\\d{3}-\\d{3}${END}`,
      `${any('(?:nhi|national health index)')}${GAP}[A-HJ-NP-Z]{3} ?(?:\\d{4}|\\d{2}[A-HJ-NP-Z]{2})${END}`,
      `${any('(?:account|a/c|acct?\\.?)')}${GAP}\\d{2}[ -]\\d{4}[ -]\\d{7}[ -]\\d{2,3}${END}`,
      // All four: the driving licence, always with its number word, since classes follow the bare name.
      `(?:${LICENCE}|${any('driver')})${NAMED_SAID}(?:${CODE}|${MIXED})`,
    ].join('|') +
    ')',
  'u',
);

/**
 * The United Kingdom's National Insurance number, whole and with its last letter, unless it is said to be
 * a thing's ("Part number AB123456C").
 */
const OF_A_THING = any(
  '(?:part|certificate|serial|model|order|invoice|batch|product|patent|item|drawing|sku)',
);
const NINO = new RegExp(
  `(?<!${OF_A_THING}(?: ?${MARK})? ?:? ?)(?<![\\p{L}\\p{N}+-])${NINO_START}(?:\\d{6}| \\d{2} \\d{2} \\d{2} |-\\d{2}-\\d{2}-\\d{2}-|\\d{6} )[A-D](?![\\p{L}\\p{N}]|-)`,
  'u',
);
/** Great Britain's driving licence: the surname, the birth date with its digits moved, initials and check. */
const GB_LICENCE =
  /(?<![\p{L}\p{N}-])(?=[A-Z])[A-Z]{1,5}9{0,4}(?<=(?<![A-Z9])[A-Z9]{5}) ?\d[0156]\d(?:0[1-9]|[12]\d|3[01])\d ?[A-Z][A-Z9][A-Z\d] ?[A-Z]{2}(?![\p{L}\p{N}])/u;

/** Ireland's PPS number by itself between commas or in a cell, with its right check letter. */
const PPS_ALONE = /(?:^|[|,;(])\s*(\d{7}) ?([A-W])([A-IWTX]?)\s*(?=$|[|,;)])/gu;
const holdsPps = (line: string) =>
  [...line.matchAll(PPS_ALONE)].some(([, digits, check, second]) => {
    const extra = /[A-I]/.test(second!) ? (second!.charCodeAt(0) - 64) * 9 : 0;
    const sum = [...digits!].reduce((total, digit, at) => total + Number(digit) * (8 - at), extra);
    return 'WABCDEFGHIJKLMNOPQRSTUV'[sum % 23] === check;
  });

/** An ABN after its name, when its check digits are right (weights from python-stdnum). */
const ABN =
  /(?<![\p{L}\p{N}])(?:ABN|[Aa]ustralian [Bb]usiness [Nn]umber)[^\p{L}\d|]{0,4}(?:[Nn]umber|[Nn]o\.?)?[^\p{L}\d|]{0,4}(\d{2} ?\d{3} ?\d{3} ?\d{3})(?!\d| \d)/gu;
const holdsAbn = (line: string) =>
  [...line.matchAll(ABN)].some(([, written]) => {
    const digits = [...written!.replace(/ /g, '')].map(Number);
    const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    return (
      digits.reduce((sum, digit, at) => sum + (at === 0 ? digit - 1 : digit) * weights[at]!, 0) %
        89 ===
      0
    );
  });

/** Whether a line holds an ID number or account of the four countries. */
export const holdsEnglishId = (line: string) =>
  /\d/.test(line) &&
  (NAMED.test(line) ||
    NINO.test(line) ||
    GB_LICENCE.test(line) ||
    holdsPps(line) ||
    holdsAbn(line));

/** The name at the end of one line, its number at the start of the next. */
export const holdsEnglishIdBelow = (above: string, line: string) =>
  !/\d/.test(above) &&
  above.length < 80 &&
  /^[\s(]*[A-Z\d]/u.test(line) &&
  [`${above.trim()} ${line.trim()}`].some((both) => NAMED.test(both) || holdsAbn(both)) &&
  !NAMED.test(line);

/** Names a number may stand further below, or in a table's column. */
const label = (name: string, digits: RegExp, letters?: RegExp): IdNaming => ({
  name,
  flags: 'giu',
  digits,
  beside: /(?!)/,
  common: 'heading',
  ...(letters && { letters }),
});
const NUMBER_WORD = '(?:number|no\\.?|#)';
export const ENGLISH_ID_NAMES: readonly IdNaming[] = [
  label(`(?:national insurance|n\\.?i\\.?) ${NUMBER_WORD}|nino`, /(?!)/, /^[A-Z]{2}\d{6}[A-D]?$/),
  label(`unique taxpayer reference(?: ${NUMBER_WORD})?|utr(?: ${NUMBER_WORD})?`, /^\d{10}$/),
  label(`(?:nhs|chi|h&c|health and care) ${NUMBER_WORD}`, /^\d{10}$/),
  label(
    `(?:pps|p\\.p\\.s\\.|personal public service) ${NUMBER_WORD}|ppsn`,
    /(?!)/,
    /^\d{7}[A-W][A-Z]?$/,
  ),
  label(`tax file ${NUMBER_WORD}|tfn`, /^\d{8,9}$/),
  label(`medicare(?: card)? ${NUMBER_WORD}`, /^[2-6]\d{9,10}$/),
  label(`ird ${NUMBER_WORD}|inland revenue ${NUMBER_WORD}`, /^\d{8,9}$/),
];
