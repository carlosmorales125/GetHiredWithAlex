/**
 * What the patterns of `english-ids.ts` and `african-philippine-ids.ts` are made of: an ID's name, what may stand
 * between it and its number, and the number.
 */
import type { IdNaming } from './spanish-ids';

/** A name in any mix of small and capital letters; the numbers after it keep their capitals. */
export const any = (name: string) =>
  name.replace(/\\.|\p{Ll}/gu, (part) =>
    part.startsWith('\\') ? part : `[${part.toUpperCase()}${part}]`,
  );
export const MARK = any('(?:numbers?|nos?\\.?|num\\.?|#)');
/** "WWCC (VIC): …", "PPS Number (Ireland): …". */
export const ASIDE = '(?: ?\\([^()\\d|\\n]{1,30}\\))?';
/** Between a name and its number: a number word, "is", a colon or a dash. */
export const GAP = `${ASIDE}(?: ?${MARK})?${ASIDE}(?: is)? ?[:.–-]? ?`;
export const NAMED_SAID = `${ASIDE} ?${MARK}${ASIDE}(?: is)? ?[:.–-]? ?`;
/** The same with the number word or a colon, for names that mean much else. */
export const SAID = `(?:${NAMED_SAID}|${ASIDE} ?: ?)`;
export const END = '(?![\\p{L}\\d]|[ .,/-]\\d)';
export const groups = (...lengths: number[]) => lengths.map((n) => `\\d{${n}}`).join('[ .-]?');
/**
 * A code of five digits or more, with letters at its ends, and no range of years, date, month or round
 * figure. `GAP` may leave its last space here, so these are looked for after one too.
 */
export const CODE =
  '(?! ?[A-Z]{0,4} ?(?:(?:19|20)\\d\\d ?[/–-] ?(?:19|20)?\\d\\d(?!\\d)|\\d\\d?[ ./-]\\d\\d?[ ./-](?:19|20)\\d\\d(?!\\d)|\\d\\d?[ ./-](?:19|20)\\d\\d(?!\\d)|\\d{1,3}(?:[ .,]\\d{3})*[ .,]000(?!\\d)))' +
  `[A-Z]{0,4} ?\\d(?:[ ./-]?\\d){4,18}(?: ?[A-Z]{1,2}(?:-\\d\\d)?)?${END}` +
  // "DBS 12345 checks" is a count; "001234567890 issued 2023" isn't.
  '(?! ?(?:(?!(?:issued|dated|valid|exp|renew|from|on)\\p{Ll}*)\\p{Ll}{3}|%))';
/** Letters and digits together, two of them digits at least ("1234AB", "MORGA657054SM9IJ"). */
export const MIXED = `(?=[A-Z]*\\d[A-Z]*\\d)[A-Z\\d]{5,16}${END}`;

/** Names a number may stand further below, or in a table's column. */
export const label = (name: string, digits: RegExp, letters?: RegExp): IdNaming => ({
  name,
  flags: 'giu',
  digits,
  beside: /(?!)/,
  common: 'heading',
  ...(letters && { letters }),
});
export const NUMBER_WORD = '(?:number|no\\.?|#)';
