import {
  any,
  CODE,
  END,
  GAP,
  groups,
  label,
  MIXED,
  NAMED_SAID,
  NUMBER_WORD,
  SAID,
} from './english-id-parts';
import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of Zambia, Zimbabwe, Malawi, Mauritius, Lesotho, Eswatini, South Sudan, Sudan, Liberia,
 * Sierra Leone, The Gambia and Malta (sources in their packs), read as in `english-ids.ts`. No source gives a
 * check digit but Mauritius' (python-stdnum's rule), and most lengths are unconfirmed. Many names are
 * employers ("NAPSA", "NASSIT", "NRC") or mean much else ("NIC", "TAN", "PE").
 */

const FIRST = '(?<=(?:^|[|•·]) ?)';
/** Before a bare "ID": nothing, or a word that makes it the person's. */
const OWN_ID =
  '(?<=(?:^|[|,;:(.•·-]) ?|(?:[Mm]y|[Tt]he|[Yy]our|[Nn]ational|[Ss]wazi|[Mm]altese|[Mm]alawi(?:an)?|[Zz]imbabwean) )';
const NOT_COUNTED = '(?! ?(?!(?:issued|dated|valid|exp|renew|from|on)\\p{Ll}*)\\p{Ll}{3})';
/** A phone as a mobile money account's name goes by it: seven digits or more. */
const BY_PHONE = `\\+?\\d(?:[ .-]?\\d){6,13}${END}${NOT_COUNTED}`;
/** Zimbabwe's: the district, six or seven digits, a letter and the district of origin. */
const ZIMBABWEAN = '\\d{2}[ -]?\\d{6,7}[ -]?[A-Z][ -]?\\d{2}(?![\\p{L}\\d]|-)';
/** Mauritius': the surname's first letter, the birth date, six digits and a check character. */
const MAURITIAN = '[A-Z](?:0[1-9]|[12]\\d|3[01])(?:0[1-9]|1[0-2])\\d{2}[ -]?\\d{6}[ -]?[A-Z\\d]';
/** Malta's: up to seven digits and one of eight letters, now and then in brackets. */
const MALTESE = '\\d{3,7} ?(?:[MGAPLHBZ]|\\([MGAPLHBZ]\\))(?![\\p{L}\\d])';
/** Eswatini's: the birth date, and seven digits. */
const DATE = '\\d\\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])';

export const AFRICAN_MALTESE_NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // Zambia's NRC, and the tax number Malawi has too.
      `${any('(?:nrc|national registration card)(?: ?\\/ ?passport)?')}${GAP}\\d{6}[ /.-]?\\d{2}[ /.-]?\\d${END}`,
      `${any('tpin')}${GAP}(?:${groups(3, 3, 4)}|\\d{8})${END}${NOT_COUNTED}`,
      // The ID cards told by their form.
      `${OWN_ID}${any('i\\.?d\\.?(?: card)?(?: ?\\/ ?passport)?')}${GAP}${ZIMBABWEAN}`,
      `${any('national registration')}${GAP}${ZIMBABWEAN}`,
      `${any('(?:nic|nid|national id(?:entity)?(?: card)?|identity card)')}${GAP}${MAURITIAN}${END}`,
      `${OWN_ID}${any('(?:e-?id|i\\.?d\\.?|identity)(?: card)?')}${GAP}${MALTESE}`,
      `TIN${GAP}${MALTESE}`,
      `${any('(?:n\\.?i\\.?|social security)')}${NAMED_SAID}(?:${MALTESE}|[A-Z]\\d{6}${END})`,
      `${any('(?:national|malawi(?:an)?) id(?: card)?')}${GAP}(?=\\d*[A-Z])(?=[A-Z]*\\d)[A-Z\\d]{8}${END}`,
      `${FIRST}${any('id')}${NAMED_SAID}(?=\\d*[A-Z])(?=[A-Z]*\\d[A-Z]*\\d)[A-Z\\d]{8}${END}`,
      `${any('(?:pin|personal identi(?:ty|fication)|(?:swazi|eswatini) id|graded tax(?: ?\\/ ?pin)?)')}${GAP}(?=${DATE})${groups(6, 4, 3)}${END}`,
      `${any('nomoro ea boitsibiso')}${GAP}\\d{4} ?\\d{4} ?\\d{4}${END}`,
      `${any('nationality (?:id|certificate)')}${SAID}${CODE}`,
      // Sudan's eleven digits. "National No: 18005551234" is a phone.
      `${any('national')}${NAMED_SAID}(?!1[2-9])${groups(3, 4, 4)}${END}`,
      `${any('(?:nir|ncra|citizen id(?: card)?)')}${NAMED_SAID}${CODE}`,
      // Funds, health schemes and payrolls, most of them employers too.
      `${any('(?:napsa|nhima|nssa|npf|ncid|enpf|graded tax|nasscorp|nassit|sshfc|(?<=(?:^|[|,;•·]) ?)pension)(?: (?:member(?:ship)?|id|card))?')}${NAMED_SAID}(?:${CODE}|${MIXED})`,
      `${any('ncid')} ?: ?\\d{6,14}${END}`,
      `${any('(?:zimra )?bp')}${NAMED_SAID}\\d{9,10}${END}`,
      // Zimbabwe's payroll number; an enzyme's has dots.
      `${any('ec')}${NAMED_SAID}\\d{7} ?[A-Z]${END}`,
      // "Mr TAN: 81234567" is a person's phone.
      `TAN${NAMED_SAID}\\d{8}${END}${NOT_COUNTED}`,
      `${FIRST}TAN(?: ?: ?| )[157]\\d{7}${END}${NOT_COUNTED}`,
      `${any('(?:msce|jce|mce|psle) exam(?:ination)?')}${NAMED_SAID}(?:[A-Z]?\\d{3,5}\\/\\d{3,4}${END}|${CODE})`,
      // Papers.
      `${any('(?:occupation|alien|residence|single) (?:permit|card)')}${NAMED_SAID}${CODE}`,
      `${FIRST}${any('residential permit')}${NAMED_SAID}${CODE}`,
      `${any('(?:certificate of )?naturali(?:s|z)ation(?: certificate)?')}${NAMED_SAID}[A-Z]{0,3}\\d{4,9}${END}`,
      `${any('national service card')}${NAMED_SAID}${CODE}`,
      `${any("voter(?:'|’)?s?(?:'|’)? registration card")}${GAP}${CODE}`,
      // Accounts.
      `${any('(?:(?:tnm )?mpamba|orange money|afri-?money|q-?money|m-?gurush|bankak)')}${GAP}${BY_PHONE}`,
      `حساب بنكك ?[:.-]? ?\\d{6,16}${END}`,
      `${any('juice')}${NAMED_SAID}5\\d{3} ?\\d{4}${END}`,
      `${any('bank')}(?: of \\p{Lu}\\p{L}+)?${any(' account')}${GAP}\\d(?:[ -]?\\d){6,15}${END}${NOT_COUNTED}`,
      `(?:Commercial|Trust|Savings) Bank ?[:–-]? ?\\d{13,18}${END}`,
    ].join('|') +
    ')',
  'u',
);

/** A number that is all its line or cell holds, by its form. */
const ALONE = new RegExp(
  `(?:^|[|,;(])\\s*(?:\\d{6}\\/\\d{2}\\/\\d|\\d{2}-\\d{6,7}[ -]?[A-Z][ -]?\\d{2}|${MAURITIAN}|` +
    // Bangladeshi (8801) and older Mexican (521) phones start like a date too.
    `(?!8801|521)${DATE}\\d{7})\\s*(?=$|[|,;)])`,
  'u',
);

/** A Mauritian card number with its right check character, wherever it stands (python-stdnum's rule). */
const NIC = new RegExp(`(?<![\\p{L}\\p{N}-])${MAURITIAN}(?![\\p{L}\\p{N}-])`, 'gu');
const SIGNS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const holdsNic = (line: string) =>
  [...line.matchAll(NIC)].some(([written]) => {
    const signs = [...written.replace(/[ -]/g, '')];
    const sum = signs
      .slice(0, 13)
      .reduce((total, sign, at) => total + (14 - at) * SIGNS.indexOf(sign), 0);
    return SIGNS[(((17 - sum) % 17) + 17) % 17] === signs[13];
  });

/** Whether a line holds an ID number or account of the twelve countries. */
export const holdsAfricanMalteseId = (line: string) =>
  AFRICAN_MALTESE_NAMED.test(line) || ALONE.test(line) || holdsNic(line);

/**
 * Names that count only in an answer on a form for a job there: a "PE number" is an American engineer's
 * license, and a "Personal number" most often a phone.
 */
export const NAMED_ONLY_THERE: Readonly<Record<string, RegExp>> = {
  MT: /(?<![\p{L}\p{N}])(?:PE|[Pp]ublic [Ee]mployee) ?(?:[Nn]umber|[Nn]o\.?)(?: is)? ?:? ?\d{4,8}(?!\d)/u,
  SS: /(?<!\p{L})[Pp]ersonal (?:[Nn]umber|[Nn]o\.?)(?: is)? ?:? ?(?!0?9[1-8]|\+|00)\d{6,14}(?!\d)/u,
};

/** Names a number may stand further below, or in a table's column. */
export const AFRICAN_MALTESE_ID_NAMES: readonly IdNaming[] = [
  label(`(?:nrc|national registration card)(?: ${NUMBER_WORD})?`, /^\d{9}$/),
  label(`tpin(?: ${NUMBER_WORD})?`, /^(?:\d{8}|\d{10})$/),
  label(`(?:napsa|nhima|nssa|enpf|nasscorp|nassit|sshfc) ${NUMBER_WORD}`, /^\d{6,13}$/),
  label(`(?:national identity card|nic) ${NUMBER_WORD}`, /(?!)/, /^[A-Z]\d{12}[A-Z\d]$/),
  label(`tax account ${NUMBER_WORD}`, /^\d{8}$/),
  label(`nationality (?:id|certificate)(?: ${NUMBER_WORD})?`, /^\d{5,10}$/),
  label(`national number`, /^\d{11}$/),
  label(`(?:pin|personal identity) ${NUMBER_WORD}`, /^\d{13}$/),
  label(`(?:identity card|id card) ${NUMBER_WORD}`, /(?!)/, /^\d{3,7}[MGAPLHBZ]$/),
];
