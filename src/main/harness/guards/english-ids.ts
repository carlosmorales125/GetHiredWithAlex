import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of the United Kingdom, Ireland, Australia and New Zealand (sources in their packs):
 * a name and the number right after it (`NAMED`), numbers told by their own form, and the names a
 * number may stand below (`ENGLISH_ID_NAMES`). Many names are employers or everyday words ("NHS", "IRD",
 * "Medicare", "PPS"), so on one line only a number of the right form, right after the name, counts.
 */
const MARK = '(?:[Nn]umbers?|NUMBER|[Nn][Oo]s?\\.?|[Nn]um\\.?|#)';
/** Between a name and its number: a number word, "is", a colon or a dash. */
const GAP = `(?: ?${MARK})?(?: is)? ?[:.–-]? ?`;
/** The same with the number word or a colon, for names that mean much else. */
const SAID = `(?: ?${MARK}(?: is)? ?[:.–-]? ?| ?: ?)`;
const NAMED_SAID = ` ?${MARK}(?: is)? ?[:.–-]? ?`;
const END = '(?![\\p{L}\\d]|[ .,/-]\\d)';
const groups = (...lengths: number[]) => lengths.map((n) => `\\d{${n}}`).join('[ .-]?');
/** A code of five digits or more, with letters at its ends, and no range of years, date or round figure. */
const CODE =
  '(?!(?:19|20)\\d\\d ?[/–-] ?(?:19|20)?\\d\\d(?!\\d)|\\d\\d?[./-]\\d\\d?[./-](?:19|20)\\d\\d|\\d{1,3}(?:[ .,]\\d{3})*[ .,]000(?!\\d))' +
  `[A-Z]{0,4} ?\\d(?:[ ./-]?\\d){4,18}(?: ?[A-Z]{1,2})?${END}(?! ?(?:\\p{Ll}{3}|%))`;
/** Letters and digits together, two of them digits at least ("1234AB", "MORGA657054SM9IJ"). */
const MIXED = `(?=[A-Z]*\\d[A-Z]*\\d)[A-Z\\d]{5,16}${END}`;

const NI = '(?:[Nn]ational [Ii]ns(?:urance|\\.)?|NATIONAL INSURANCE|N\\.?I\\.?|NINO)';
const NINO_START = '(?!BG|GB|KN|NK|NT|TN|ZZ)[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z]';
const NINO_DIGITS = '[ -]?\\d{2}[ -]?\\d{2}[ -]?\\d{2}';
const PPS =
  '(?:P\\.?P\\.?S\\.?(?:N\\.?)?|[Pp]ersonal [Pp]ublic [Ss]ervice|PERSONAL PUBLIC SERVICE|RSI)';
const LICENCE = "[Dd]riv(?:er['’]?s?['’]?|ing) [Ll]icen[cs]e";
/** An account in the United Kingdom, Ireland and Australia: six to ten digits. */
const ACCOUNT = `\\d(?:[ -]?\\d){5,9}${END}`;

const NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // The United Kingdom.
      `${NI}${GAP}[A-Za-z]{2}${NINO_DIGITS}(?:[ -]?[A-Da-d])?${END}`,
      `(?:UTR|[Uu]nique [Tt]axpayer(?:['’]s)? [Rr]eference|[Tt]ax(?:payer)? [Rr]ef(?:erence)?\\.?)${GAP}(?:${groups(5, 5)}|${groups(3, 3, 4)}|\\d{3}\\/\\d{7}|${groups(3, 7)}) ?K?${END}`,
      `(?:NHS|H ?& ?C|[Hh]ealth (?:and|&) [Cc]are|CHI|[Cc]ommunity [Hh]ealth [Ii]ndex)${SAID}(?:${groups(3, 3, 4)}|${groups(6, 4)})${END}`,
      `[Ss]hare [Cc]ode${GAP}(?=[A-Z ]*\\d)[A-Z\\d]{3}[ -]?[A-Z\\d]{3}[ -]?[A-Z\\d]{3}${END}`,
      `(?:BRP|[Bb]iometric [Rr]esidence (?:[Pp]ermit|[Cc]ard))${GAP}[A-Z]{1,2} ?[A-Z\\d]?\\d{6,7}${END}`,
      `(?:DBS|CRB|[Dd]isclosure|PVG|AccessNI)(?: [Ss]cheme)?(?: (?:[Cc]ertificate|[Mm]embership|[Cc]heck|[Uu]pdate [Ss]ervice))?(?: ID)?${GAP}${CODE}`,
      // Ireland.
      `${PPS}${GAP}\\d{7} ?[A-Wa-w][A-Ia-iWwTtXx]?${END}`,
      `(?:IRP|GNIB)(?: [Cc]ard)?${GAP}${CODE}`,
      `[Ee]mployment [Pp]ermit${NAMED_SAID}${CODE}`,
      `(?:[Mm]edical|GP [Vv]isit|[Pp]assport) [Cc]ard${GAP}${CODE}`,
      `GMS${NAMED_SAID}${CODE}`,
      // Australia. The Medicare card's last digit is the person's place on it.
      `(?:TFN|[Tt]ax [Ff]ile)${GAP}${groups(3, 3)}[ .-]?\\d{2,3}${END}`,
      `[Mm]edicare(?: [Cc]ard)?${GAP}[2-6]\\d{3}[ -]?\\d{5}[ -]?\\d(?: ?[/-]? ?\\d)?${END}`,
      `(?:CRN|[Cc]entrelink(?: (?:[Cc]ustomer )?[Rr]eference| CRN)?|[Cc]ustomer [Rr]eference)${GAP}${groups(3, 3, 3)} ?[A-Z]${END}`,
      `(?:WWCC?|WWVP|[Ww]orking [Ww]ith (?:[Cc]hildren|[Vv]ulnerable [Pp]eople)(?: [Cc]heck| [Cc]ard)?|[Bb]lue [Cc]ard|[Oo]chre [Cc]ard)${GAP}${CODE}`,
      // "Superannuation: AustralianSuper, member no. 101234567".
      `(?:[Ss]uper(?:annuation)?|SMSF|[Kk]iwi[Ss]aver)(?!\\p{L})[^\\d|\\n]{0,60}?(?:[Mm]ember(?:ship)?|[Aa]ccount)${NAMED_SAID}${CODE}`,
      `BSB${GAP}\\d{3}[ -]?\\d{3}[^\\p{L}\\d]{1,4}(?:[Aa]cc(?:oun)?t?\\.?|A\\/C|ACC)${GAP}${ACCOUNT}`,
      `(?:[Ss]ort [Cc]ode|S\\/C)${GAP}\\d\\d[ -]?\\d\\d[ -]?\\d\\d[^\\p{L}\\d]{1,4}(?:[Aa]cc(?:oun)?t?\\.?|A\\/C|ACC)${GAP}${ACCOUNT}`,
      // New Zealand.
      `(?:IRD|[Ii]nland [Rr]evenue|[Tt]ax)${SAID}(?:\\d{8,9}|\\d{2,3}([ .-])\\d{3}\\1\\d{3})${END}`,
      `IRD ?\\d{2,3}-\\d{3}-\\d{3}${END}`,
      `(?:NHI|[Nn]ational [Hh]ealth [Ii]ndex)${GAP}[A-HJ-NP-Z]{3} ?(?:\\d{4}|\\d{2}[A-HJ-NP-Z]{2})${END}`,
      `(?:[Aa]ccount|[Aa]\\/[Cc]|[Aa]cct?\\.?)${GAP}\\d{2}[ -]\\d{4}[ -]\\d{7}[ -]\\d{2,3}${END}`,
      // All four: the driving licence, always with its number word, since classes follow the bare name.
      `(?:${LICENCE}|[Dd]river)${NAMED_SAID}(?:${CODE}|${MIXED})`,
    ].join('|') +
    ')',
  'u',
);

/** The United Kingdom's National Insurance number, whole and with its last letter: nothing else is written so. */
const NINO = new RegExp(
  `(?<![\\p{L}\\p{N}+-])${NINO_START}(?:\\d{6}| \\d{2} \\d{2} \\d{2} |-\\d{2}-\\d{2}-\\d{2}-|\\d{6} )[A-D](?![\\p{L}\\p{N}]|-)`,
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
  NAMED.test(`${above.trim()} ${line.trim()}`) &&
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
