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

export const FIRST = '(?<=(?:^|[|•·]) ?)';
/** Before a bare "ID": nothing, or a word that makes it the person's. */
const OWN_ID =
  '(?<=(?:^|[|,;:(.•·-]) ?|(?:[Mm]y|[Tt]he|[Yy]our|[Nn]ational|[Ss]wazi|[Mm]altese|[Mm]alawi(?:an)?|[Zz]imbabwean) )';
export const NOT_COUNTED = '(?! ?(?!(?:issued|dated|valid|exp|renew|from|on)\\p{Ll}*)\\p{Ll}{3})';
/**
 * `NO_DATE` after a word that says an account's number follows, which may end in 00 too, but isn't 1000000 or 125000. `NO_FIGURE` where nothing does:
 * years worked, a date, a round figure or an amount after a bank's or an operator's name: "Orange Money 2018-2021".
 */
export const NO_DATE =
  '(?! ?(?:\\d{1,4}000(?!\\d)|(?:19|20)\\d\\d ?[/–-] ?(?:19|20)?\\d\\d(?!\\d)|\\d\\d?[ ./-]\\d\\d?[ ./-](?:19|20)\\d\\d(?!\\d)|(?:\\d\\d?[ ./-])?(?:19|20)\\d\\d(?!\\d)))';
export const NO_FIGURE =
  '(?! ?(?:(?:19|20)\\d\\d ?[/–-] ?(?:19|20)?\\d\\d(?!\\d)|\\d\\d?[ ./-]\\d\\d?[ ./-](?:19|20)\\d\\d(?!\\d)|(?:\\d\\d?[ ./-])?(?:19|20)\\d\\d(?!\\d)|\\d[\\d .,]*00(?!\\d)))';
export const NO_MONEY =
  '(?! ?(?:[%+$€£]|(?:FCFA|F ?CFA|CFA|XOF|XAF|USD|EUR|GBP|ZMW|MWK|MUR|SDG|SSP|LRD|SLE|SLL|GMD|JMD|TTD|BBD|XCD|BSD|BZD|GYD|CAD|AUD|NZD|FJD|PGK|SBD|WST|TOP)(?!\\p{L})))';
/** A phone as a mobile money account's name goes by it: seven digits or more. */
export const BY_PHONE = `${NO_FIGURE}\\+?\\d(?:[ .-]?\\d){6,13}${END}${NOT_COUNTED}${NO_MONEY}`;
/** The same after "account" or a number word. */
export const BY_NUMBER = `${NO_DATE}\\+?\\d(?:[ .-]?\\d){6,13}${END}${NOT_COUNTED}${NO_MONEY}`;
/** "Orange Money" right before a phone is an employer beside a person's name: the account needs a colon, a number word, or the line's start. */
const ACCOUNT = '(?: (?:account|a\\/c|wallet))?';
/** Zimbabwe's: the district, six or seven digits, a letter and the district of origin. */
const ZIMBABWEAN = '\\d{2}[ -]?\\d{6,7}[ -]?[A-Za-z][ -]?\\d{2}(?![\\p{L}\\d]|-)';
/** Zambia's, with its strokes: the last figure is 1 for a citizen, 2 or 3 for others. */
const ZAMBIAN = '\\d{6}\\/\\d{2}\\/[1-3](?![\\p{L}\\d/])';
/** Mauritius': the surname's first letter, the birth date, six digits and a check character. */
const MAURITIAN = '[A-Z](?:0[1-9]|[12]\\d|3[01])(?:0[1-9]|1[0-2])\\d{2}[ -]?\\d{6}[ -]?[A-Z\\d]';
/** Malta's: up to seven digits and one of eight letters, now and then in brackets. */
const MALTESE = '\\d{3,7}(?:[MGAPLHBZ]| (?:[GAPLHBZ]|(?<!0 )M)| ?\\([MGAPLHBZ]\\))(?![\\p{L}\\d])';
/** Eswatini's: the birth date, and seven digits. */
const DATE = '\\d\\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])';

const WALLET = any('(?:(?:tnm )?mpamba|orange money|afri-?money|q-?money|m-?gurush|bankak)');

const AFRICAN_MALTESE_NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // Zambia's NRC, and the tax number Malawi has too.
      `${any('national registration')}${GAP}${ZAMBIAN}`,
      `${OWN_ID}${any('i\\.?d\\.?(?: card)?(?: ?\\/ ?passport)?')}${GAP}${ZAMBIAN}`,
      `${any('(?:n\\.?r\\.?c\\.?|national registration card)(?: ?\\/ ?passport)?')}${GAP}\\d{6}[ /.-]?\\d{2}[ /.-]?\\d${END}`,
      `${any('tpin')}${GAP}(?:${groups(3, 3, 4)}|\\d{8})${END}${NOT_COUNTED}`,
      // The ID cards told by their form.
      `${OWN_ID}${any('i\\.?d\\.?(?: card)?(?: ?\\/ ?passport)?')}${GAP}${ZIMBABWEAN}`,
      `${any('(?:national registration|nat(?:ional)?\\.? (?:id|identity)(?: card)?)')}${GAP}${ZIMBABWEAN}`,
      `${any('(?:nic|nid|national id(?:entity)?(?: card)?|identity card)')}${GAP}${MAURITIAN}${END}`,
      `${any('(?:e-?id|i\\.?d\\.?|identity) card')}${GAP}${MALTESE}`,
      `${any('karta tal-identit')}[àa]${GAP}${MALTESE}`,
      `(?:TIN|${any('tax')} ?${any('(?:number|no\\.?)')})${GAP}${MALTESE}`,
      `${any('(?:n\\.?i\\.?|social security|s\\.?s\\.?)')}(?:${NAMED_SAID}(?:${MALTESE}|[A-Z]\\d{6}${END})| ?: ?${MALTESE})`,
      `${any('(?:(?:national|malawi(?:an)?) id|identity)(?: card)?')}${GAP}(?=\\d*[A-Z])(?=[A-Z]*\\d)[A-Z\\d]{8}${END}`,
      `${any('(?:pin|personal (?:id|identi(?:ty|fication))|p\\.i\\.n\\.?|(?:swazi|eswatini) id|graded tax(?: ?\\/ ?pin)?)')}${GAP}(?=${DATE})${groups(6, 4, 3)}${END}`,
      `${any('(?:nomoro ea boitsibiso|(?:lesotho|basotho|national) id)')}${GAP}(?=0)\\d{4} ?\\d{4} ?\\d{4}${END}`,
      `${any('nationality (?:id|certificate)')}${SAID}${CODE}`,
      // Sudan's eleven digits. "National No: 18005551234" is a phone.
      `${any('national')}${NAMED_SAID}(?!0|1[2-9])${groups(3, 4, 4)}${END}`,
      `${any('(?:nir|ncra|citizen id(?: card)?)')}${NAMED_SAID}${CODE}`,
      `${any('(?:ncra|citizen id(?: card)?)')} ?: ?\\d{10,11}${END}`,
      // Funds, health schemes and payrolls, most of them employers too.
      `${any('(?:napsa|nhima|npf|ncid|enpf|graded tax|nasscorp|nassit|sshfc|(?<=(?:^|[|,;•·]) ?)pension)(?: (?:member(?:ship)?|id|card))?')}${NAMED_SAID}(?:${CODE}|${MIXED})`,
      // Zimbabwe's NSSA number has a letter; America's NSSA certifies trainers.
      `${any('nssa')}(?:${SAID}\\d{7} ?[A-Z]|${NAMED_SAID}\\d{8})${END}`,
      // With a colon alone, only what is no phone.
      `${any('(?:napsa|nhima|enpf|nasscorp|nassit|sshfc)(?: id)?')} ?: ?${NO_FIGURE}(?!0|26)(?!\\d{10}${END})(?:SSN)?\\d{6,13}${END}${NOT_COUNTED}`,
      `${any('ncid')} ?: ?\\d{6,14}${END}`,
      `${any('(?:(?:zimra )?bp|business partner)')}${SAID}0?20\\d{7}${END}`,
      // Zimbabwe's payroll number; an enzyme's has dots.
      `${any('e\\.?c\\.?')}${SAID}\\d{7} ?-? ?[A-Z]${END}`,
      // "Mr TAN: 81234567" is a person's phone.
      `(?:T\\.A\\.N\\.?|${any('tax account number')}(?: \\(TAN\\))?)${GAP}\\d{8}${END}`,
      `TAN${NAMED_SAID}\\d{8}${END}${NOT_COUNTED}`,
      `${FIRST}TAN(?: ?: ?| )[157]\\d{7}${END}${NOT_COUNTED}`,
      `${any('(?:msce|jce|psle) exam(?:ination)?')}${NAMED_SAID}(?:[A-Z]?\\d{3,5}\\/\\d{3,4}${END}|${CODE})`,
      // Papers.
      `(?<![Bb]uilding )${any('(?:occupation|alien|residence|single) (?:permit|card)')}${NAMED_SAID}${CODE}`,
      `${FIRST}${any('residential permit')}${NAMED_SAID}${CODE}`,
      `${any('(?:certificate of )?naturali(?:s|z)ation(?: certificate)?')}${NAMED_SAID}[A-Z]{0,3}\\d{4,9}${END}`,
      `${any('national service card')}${NAMED_SAID}${CODE}`,
      `${any("voter(?:'|’)?s?(?:'|’)? registration card")}${GAP}${CODE}`,
      // Accounts.
      `${WALLET}${ACCOUNT}${SAID}${BY_PHONE}`,
      `${FIRST}${WALLET}${ACCOUNT}${GAP}${BY_PHONE}`,
      `(?:حساب )?بنكك ?[:.-]? ?${NO_FIGURE}\\d{6,16}${END}`,
      // Sudan's national number and cards, as `ARABIC_ID` doesn't name them.
      `رقم وطني ?[:.-]? ?1\\d{10}${END}`,
      `الرقم الوطني هو ?:? ?1\\d{10}${END}`,
      `(?:ال)?بطاق[ةه] (?:ال)?قومي[ةه](?: رقم)? ?[:.-]? ?\\d{6,11}${END}`,
      `بطاق[ةه] الخدم[ةه] الوطني[ةه](?: رقم)? ?[:.-]? ?\\d{5,11}${END}`,
      `(?:MCB ${any('juice')}|${FIRST}${any('juice')})${SAID}5\\d{3} ?\\d{4}${END}${NOT_COUNTED}`,
      `(?:${any('bank')}(?: of \\p{Lu}\\p{L}+)?|MCB|BOV|SBM|HSBC)${any(' account')}${GAP}${NO_DATE}\\d(?:[ -]?\\d){6,15}${END}${NOT_COUNTED}${NO_MONEY}`,
      `(?:Commercial|Trust|Savings) Bank ?[:–-]? ?\\d{13,18}${END}`,
    ].join('|') +
    ')',
  'u',
);

/** A bare "ID" and a code as Malta's and Malawi's cards have: certificates are numbered so too. */
const BARE_ID = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      `(?:${FIRST}|(?<=(?:[Mm]y|[Tt]he|[Yy]our|[Nn]ational|[Mm]altese) ))${any('(?:e-?id|i\\.?d\\.?|identity)')}${GAP}${MALTESE}`,
      `(?<=[,;:(.•·-] ?)${any('(?:e-?id|i\\.?d\\.?|identity)')}${SAID}${MALTESE}`,
      // "Boise, ID 83702 A" has five digits.
      `(?<=[,;(] ?)ID \\d{6,7}[MGAPLHBZ](?![\\p{L}\\d])`,
      `${FIRST}${any('id')}${NAMED_SAID}(?=\\d*[A-Z])(?=[A-Z]*\\d[A-Z]*\\d)[A-Z\\d]{8}${END}`,
      `${FIRST}${any('id')}${SAID}0\\d{11}${END}`,
    ].join('|') +
    ')',
  'u',
);
const CREDENTIAL =
  /certif|(?<!driv(?:ing|er|er's|er’s) )licen[cs]e|accredit|credential|badge|diploma|(?<!\p{L})(?:aws|azure|google|microsoft|cisco|ccn[ap]|comptia|scrum|pmp|prince2|itil|udemy|coursera|edx|linkedin|ul|osha|first aid|cpr|cdl|nebosh|iosh|salesforce|hubspot|kaggle|six sigma|finra|oracle ocp)(?!\p{L})/iu;
/** What stands in the cell the number is in, before it, or in the cell before when it comes first. */
const rightBefore = (line: string, at: number) =>
  line
    .slice(0, at)
    .split(/[|;]/u)
    .filter((cell) => cell.trim())
    .at(-1) ?? '';
const BARE_IDS = new RegExp(BARE_ID.source, 'gu');

/** Whether a line names an ID number or account of the twelve countries with its number. */
export const namesAfricanMalteseId = (line: string) =>
  AFRICAN_MALTESE_NAMED.test(line) ||
  [...line.matchAll(BARE_IDS)].some(({ index }) => !CREDENTIAL.test(rightBefore(line, index)));

/** What else is numbered with strokes and dashes, right before the number. */
const OTHER_NUMBER =
  /(?<!\p{L})(?:docket|tenders?|parts?|invoice|case|orders?|ref(?:erence)?|project|model|serial|contract|drawing|ean|gtin|upc|isbn|sku)(?: ?(?:number|no\.?|#))?[ |,;:(]*$/iu;
/** A number that is all its line or cell holds, by its form. */
const ALONE = new RegExp(
  `(?:^|[|,;(])\\s*(?:${ZAMBIAN}|\\d{2}-\\d{6,7}[ -]?[A-Za-z][ -]?\\d{2}|${MAURITIAN}|` +
    // Bangladeshi (8801), older Mexican (521), American (001 2…) and Indonesian (0811, 0812) phones start like
    // a date too.
    `(?!8801|521|0012|081[12])${DATE}\\d{7})\\s*(?=$|[|,;)])`,
  'gu',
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
  namesAfricanMalteseId(line) ||
  [...line.matchAll(ALONE)].some(({ index }) => !OTHER_NUMBER.test(line.slice(0, index + 1))) ||
  holdsNic(line);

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
  label(`(?:napsa|nhima|enpf|nasscorp|nassit|sshfc)(?: ${NUMBER_WORD})`, /^\d{6,13}$/),
  label(`(?:national identity card|nic) ${NUMBER_WORD}`, /(?!)/, /^[A-Z]\d{12}[A-Z\d]$/),
  label(`tax account ${NUMBER_WORD}`, /^\d{8}$/),
  label(`nin`, /^\d{10,11}$/),
  label(`national id`, /^(?:0\d{11}|1\d{10})$/, /^(?=\d*[A-Z])(?=[A-Z]*\d[A-Z]*\d)[A-Z\d]{8}$/),
  label(`nationality (?:id|certificate)(?: ${NUMBER_WORD})?`, /^\d{5,10}$/),
  label(`national number`, /^1[01]\d{9}$/),
  label(`(?:pin|personal identity) ${NUMBER_WORD}`, /^\d{13}$/),
  label(`(?:identity card|id card)(?: ${NUMBER_WORD})?`, /(?!)/, /^\d{3,7}[MGAPLHBZ]$/),
];
