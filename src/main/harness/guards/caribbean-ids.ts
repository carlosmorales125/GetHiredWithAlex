import { BY_PHONE, FIRST, NO_FIGURE, NO_MONEY, NOT_COUNTED } from './african-maltese-ids';
import {
  any,
  CODE,
  END,
  GAP,
  groups,
  label,
  NAMED_SAID,
  NUMBER_WORD,
  SAID,
} from './english-id-parts';
import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of the English-speaking Caribbean: Jamaica, the Bahamas, Belize, Guyana, Trinidad and
 * Tobago, Barbados, Grenada, Saint Vincent and the Grenadines, Antigua and Barbuda, Dominica, Saint Kitts and
 * Nevis, and Saint Lucia (sources in their packs), read as in `english-ids.ts`. Hardly any of them publishes a
 * length and none a check digit, so a number counts only right after its name, never by its shape. Most names
 * are employers ("NIS", "NHT", "Social Security Board") or mean much else ("NIC", "DP", "MBS").
 */

/** A code as `CODE`, or one of four digits, which permits and certificates there have. */
const SHORT = `(?:${CODE}|(?!(?:19|20)\\d\\d(?!\\d))\\d{4}${END}${NOT_COUNTED})`;
/** A phone at home: seven digits, three and four. */
const NO_PHONE = '(?!\\d{3}[ .-]?\\d{4}(?!\\d))';
/** A letter and a dash may stand before the figures: "A-1234567". */
const LETTER = '(?:[A-Z]-)?';
/** The insurance's number: "NIS No. A 123456". Alone or after a colon, only what is no phone. */
const INSURANCE = any(
  '(?:n\\.?i\\.?s\\.?|n\\.?i\\.?b\\.?(?:tt)?|national insurance(?: (?:scheme|board|corporation))?)(?: card)?',
);
const SOCIAL_SECURITY = any('(?:social security|soc\\.? sec\\.?)(?: card)?');
const PERMIT = any("driv(?:er(?:'|’)?s?(?:'|’)?|ing) permit");
const BANK = `(?:${any('bank')}(?: of \\p{Lu}\\p{L}+)?|BOSVG|GBTI|NCB|ACB|ECAB|WASA|T&TEC|${any('credit union')})`;
const WALLET = any('(?:lynk|digi-?wallet|e-?kyash|mmg)');

const CARIBBEAN_NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // Tax numbers. A bare "TRN" is also a teacher's reference number, of seven digits.
      `${any('(?:t\\.?r\\.?n\\.?|tax(?:payer)? registration)')}${GAP}${groups(3, 3, 3)}${END}${NOT_COUNTED}`,
      `IRD TRN${GAP}${CODE}`,
      `${any('(?:tax ?payer|tax) (?:identification|id|registration|account)(?: card)?')}(?:${GAP}${CODE})`,
      `${any('(?:b\\.?i\\.?r\\.?)(?: file)?')}${SAID}${CODE}`,
      `${any('inland revenue')}${NAMED_SAID}${CODE}`,
      // National insurance, social security and health schemes, which are employers too.
      `${INSURANCE}(?:${NAMED_SAID}${LETTER}${CODE}| ?: ?${NO_PHONE}${LETTER}${CODE})`,
      `${FIRST}N\\.?I\\.?S\\.? ${NO_PHONE.replace('\\d{3}[ .-]?', '\\d{3}[ .-]')}${LETTER}${CODE}${NO_MONEY}`,
      `${any('my (?:nis|nib|nic|national insurance|social security)')}${GAP}${LETTER}${CODE}`,
      `${SOCIAL_SECURITY}(?:${NAMED_SAID}| ?: ?| )${NO_PHONE}${CODE}${NO_MONEY}`,
      `${any('(?:s\\.?s\\.?|(?:ab)?ssb|dss|n\\.?i\\.?c\\.?(?: card)?|nht|nids|m\\.?b\\.?s\\.?|medical benefits(?: scheme)?(?: card)?)')}${NAMED_SAID}${LETTER}${CODE}`,
      // National and electoral cards.
      `${any('(?:guin|ridn|guyana unique identification|resident identification)')}${GAP}${CODE}`,
      `${any('card access')}${NAMED_SAID}${CODE}`,
      // Not "National Registration No. E1234567", an American paramedic's.
      `${any('(?:n\\.?r\\.?n\\.?|nat(?:ional)?\\.? reg(?:istration|\\.)?)')}${GAP}${groups(6, 4)}${END}`,
      // By a bare "registration" only as the card writes it, the birth date first.
      `${any('registration')}${GAP}\\d\\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])-\\d{4}${END}`,
      `${any('(?:national identification|trident|barbados|electoral|elector|svg)(?: (?:id|identification|identity|registration))?(?: card)?')}(?:${NAMED_SAID}|(?<=[DdNnYy]) ?:? ?)${CODE}`,
      `${FIRST}${any('i\\.?d\\.? card')}${GAP}${NO_PHONE}${CODE}`,
      `${FIRST}${any('i\\.d\\.')}${NAMED_SAID}${CODE}`,
      `${any('id ?\\/ ?dp ?\\/ ?pp')}${GAP}${CODE}`,
      // Papers. In capitals only: "dp" and "pp" are everywhere.
      `D\\.?P\\.?${SAID}${NO_PHONE}${CODE}`,
      `P\\.?P\\.?${NAMED_SAID}(?=[A-Z]{1,2} ?\\d)${CODE}`,
      `${PERMIT}${GAP}${CODE}`,
      `${any('(?:(?:electronic )?birth certificate|ebc)(?: pin)?')}${GAP}${CODE}`,
      // A "hot work permit" is a safety paper on a site.
      `(?<!${any('(?:hot|cold|space|height|heights|electrical|safe|excavation|confined|critical)')} )${any('(?:work|spousal|residence) permit')}${NAMED_SAID}${SHORT}`,
      `${any('(?:(?:caricom|csme)(?: skills?)?(?: certificate)?|certificate of recognition of caricom skills)')}${NAMED_SAID}${SHORT}`,
      `${FIRST}${any('skills certificate')}${NAMED_SAID}${SHORT}`,
      `${any('(?:cxc|csec|cape)(?: (?:candidate|registration))')}${NAMED_SAID}${CODE}`,
      // Accounts.
      `${BANK}${any(' (?:(?:savings|chequing|checking|current) )?(?:account|acc(?:t|oun)?\\.?|a\\/c)')}${GAP}${NO_FIGURE}\\d(?:[ -]?\\d){5,15}${END}${NOT_COUNTED}${NO_MONEY}`,
      `${WALLET}${SAID}${BY_PHONE}`,
      `${FIRST}${WALLET}${GAP}${BY_PHONE}`,
    ].join('|') +
    ')',
  'u',
);

/** Whether a line names an ID number or account of the twelve countries with its number. */
export const namesCaribbeanId = (line: string) => CARIBBEAN_NAMED.test(line);

/** Names a number may stand further below, or in a table's column. */
export const CARIBBEAN_ID_NAMES: readonly IdNaming[] = [
  label(`(?:trn|tax(?:payer)? registration)(?: ${NUMBER_WORD})?`, /^\d{9}$/),
  label(
    `(?:nis|nib|nic|n\\.i\\.s\\.|national insurance|ssb|dss|mbs|medical benefits) ${NUMBER_WORD}`,
    /^\d{5,10}$/,
    /^[A-Z]\d{5,9}$/,
  ),
  label(`social security(?: card)? ${NUMBER_WORD}`, /^\d{5,9}$/),
  label(`(?:nrn|national registration ${NUMBER_WORD})`, /^\d{10}$/),
  label(
    `(?:bir(?: file)?|d\\.?p\\.?|driver'?s permit) ${NUMBER_WORD}`,
    /^\d{6,10}$/,
    /^\d{6}[A-Z]$/,
  ),
  label(`(?:guin|ridn)(?: ${NUMBER_WORD})?`, /^\d{8,14}$/),
];
