import { BY_NUMBER, BY_PHONE, FIRST, NO_DATE, NO_MONEY, NOT_COUNTED } from './african-maltese-ids';
import {
  any,
  ASIDE,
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
 * The IDs and accounts of Fiji, Papua New Guinea, the Solomon Islands, Samoa, Tonga, Tuvalu, Kiribati, Nauru, the
 * Marshall Islands, Micronesia and Palau (sources in their packs), read as in `caribbean-ids.ts`. Only Nauru's,
 * Samoa's and the Marshall Islands' tax numbers have a published length and none has a check digit, so a number
 * counts only right after its name, never by its shape. The funds and offices are employers too.
 */

/** A code as `CODE`, or one of four digits, which permits and certificates there have. */
const SHORT = `(?:${CODE}|(?!(?:19|20)\\d\\d(?!\\d))\\d{4}(?:\\/\\d{2,4})?${END}${NOT_COUNTED})`;
/** A phone written as one, after a bare name and a colon. */
const NO_PHONE = '(?!\\d{3}[ .-]\\d{4}(?!\\d))';
const COUNTRY = any('(?:fiji|png|solomon islands|samoa|tonga|tuvalu|kiribati|nauru)');
const FUND = any(
  '(?:(?:f|s|t|si)?npf|kpf|nasfund|nambawan super|ctsl|posf|nrbf|rfb|(?:national )?provident fund|superannuation|(?:national )?retirement(?: benefits?)? fund(?: board)?)(?: member(?:ship)?| card)?',
);
const BANK = `(?:${any('(?:anz|bsp|westpac|hfc|bred|kina|pan oceanic|samoa commercial|tonga development|national development|bendigo|bankpacific|bomi|nbt)(?: bank)?')}|${any('bank of (?:the )?(?:\\p{L}+)(?: islands)?')})(?: ${COUNTRY})?${ASIDE}`;
const WALLET = any('(?:m-?paisa|mycash|micash|cellmoni|m-?tala|m-?selen)');
const WHOSE_SSN = any(
  '(?:rmi|fsm|rop|palau|marshall islands|micronesian?|u\\.?s\\.?|(?:u\\.?s\\.? ?\\/ ?)?pseudo)',
);

const PACIFIC_NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // Provident and pension funds.
      `${FUND}(?:${NAMED_SAID}|${ASIDE} ?: ?)${NO_PHONE}${CODE}`,
      `${any('employee registration')}${NAMED_SAID}${CODE}`,
      // Tax numbers, and cards of the revenue office.
      // Alone on its line or in its cell: "VAT / Tax No" is a company's.
      `${FIRST}${any('tax')}${NAMED_SAID}${CODE}`,
      `${any('tax identification number issued by')} [^\\d|\\n]{3,40}[: ]${groups(3, 3, 3)}${END}`,
      `${any('(?:(?:fnpf ?\\/ ?)?frcs(?: id)?(?: card)?)')}(?:${NAMED_SAID}|(?<=[Dd]) ?:? ?)${CODE}`,
      `${any('ein')}${GAP}\\d{5}-04${END}`,
      // National and digital identity, registers and voters' cards.
      `${any('(?:nid|national (?:digital )?id(?:entity)?)(?: card)?')}${NAMED_SAID}(?:${CODE}|${MIXED})`,
      `${any('(?:nid|national id card)')} ?: ?${CODE}`,
      `${any('(?:sdin|samoa digital identification(?: number)?|tongapass(?: id)?)')}${GAP}${CODE}`,
      `${any('(?:vkb|vola ni kawa bula|bioreg|voter registration(?: id)?|government issued id)')}${NAMED_SAID}${CODE}`,
      // Social security. A bare "SSN" only before the forms the United States and the Marshall Islands write.
      `${WHOSE_SSN} (?:SSN|${any('social security')}(?: ${any('card')})?)${GAP}${CODE}`,
      `(?:SSN|${any('social security')})${GAP}(?:${groups(3, 2, 4)}|04[ -]?\\d{6})${END}`,
      `${any('(?:missa|fsmssa)')}${NAMED_SAID}${CODE}`,
      `${any('micare(?: card)?')}(?:${NAMED_SAID}| ${any('id')}${GAP})${CODE}`,
      // Papers.
      `${any('birth (?:registration|certificate)')}${NAMED_SAID}${SHORT}`,
      `${any("seam(?:a|e)n(?:'|’)?s?(?:'|’)?(?: (?:discharge|record))? book")}${NAMED_SAID}${SHORT}`,
      `I-94${NAMED_SAID}(?:${CODE}|${MIXED})`,
      // Accounts.
      `${BANK}${any(' (?:(?:savings|cheque|checking|current) )?(?:account|acc(?:t|oun)?\\.?|a\\/c)')}${GAP}${NO_DATE}\\d(?:[ -]?\\d){5,15}${END}${NOT_COUNTED}${NO_MONEY}`,
      `${WALLET}${any('(?: (?:account|wallet|a\\/c))?')}${SAID}${BY_PHONE}`,
      `${WALLET}${any('(?: (?:account|wallet|a\\/c))?')}${NAMED_SAID}${BY_NUMBER}`,
      `${WALLET}${any(' (?:account|wallet|a\\/c)')}${GAP}${BY_NUMBER}`,
      `${FIRST}${WALLET}${GAP}${BY_PHONE}`,
    ].join('|') +
    ')',
  'u',
);

/** Whether a line names an ID number or account of the eleven countries with its number. */
export const namesPacificId = (line: string) => PACIFIC_NAMED.test(line);

/** Names a number may stand further below, or in a table's column. */
export const PACIFIC_ID_NAMES: readonly IdNaming[] = [
  label(
    `(?:(?:f|s|t|si)?npf|kpf|nasfund|nambawan super|nrbf|provident fund|superannuation|retirement fund)(?: member(?:ship)?)? ${NUMBER_WORD}`,
    /^\d{5,10}$/,
  ),
  label(`(?:nid|national id(?: card)?) ${NUMBER_WORD}`, /^\d{7,14}$/),
  label(
    `(?:(?:rmi|fsm|rop|palau|us|pseudo) ssn|missa ${NUMBER_WORD}|fsmssa ${NUMBER_WORD})`,
    /^\d{6,9}$/,
  ),
  label(
    `(?:sdin|micare ${NUMBER_WORD}|vkb ${NUMBER_WORD}|voter registration id ${NUMBER_WORD})`,
    /^\d{5,14}$/,
  ),
];
