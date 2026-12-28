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
/**
 * No phone written as one, after a bare name and a colon, and no round figure. Seven digits together may be either:
 * after a name alone at the start of a line or cell they are the person's number.
 */
const NO_PHONE =
  '(?! ?(?:\\+|00)|[ \\t]*\\(?\\d{3}\\)?[ .-]\\d{3}[ .-]?\\d{4}(?!\\d)|[ \\t]*\\d{3}[ .-]\\d{4}(?!\\d)|[ \\t]*1?[38]00[ -]?\\d{3}[ -]?\\d{3}(?!\\d)|[ \\t]*\\d{1,4}000(?!\\d))';
/** From a name at the start of a line or cell to its number: a colon, a cell's edge, "No." or a space. */
const CELL = `${ASIDE}(?: ?(?:${any('(?:numbers?|nos?\\.?|id)')}|#))?[ \\t]?[:|]?[ \\t]?(?:\\|[ \\t]?)?${NO_PHONE}`;
/** A number alone, five digits or more, which a bare name needs. */
const ALONE = `[A-Z]{0,3}\\d{5,19}${END}${NOT_COUNTED}${NO_MONEY}`;
const COUNTRY = any('(?:fiji|png|solomon islands|samoa|tonga|tuvalu|kiribati|nauru)');
/** The funds of the eleven by their own names, some with dots. */
const OWN_FUND = any(
  '(?:(?:f|s|t|si)?npf|f\\.n\\.p\\.f\\.|n\\.p\\.f\\.|kpf|nasfund|nambawan super|ctsl|posf|nrbf|(?:fiji|samoa|tuvalu|solomon islands|kiribati) (?:national )?provident fund)',
);
const FUND = `(?:${OWN_FUND}|${any('(?:(?:national )?provident fund|superannuation|super fund|national retirement(?: benefits?)? fund|retirement(?: benefits?)? fund board)')})(?: ?\\([A-Z.]{2,7}\\))?${any('(?: member(?:ship)?| joint)?(?: card| id)?')}`;
const BANK = `(?:${any('(?:anz|bsp|bank (?:of the )?south pacific|nbs|mbf|westpac|hfc|bred|kina|pan oceanic|samoa commercial|tonga development|national development|bendigo|bankpacific|bomi|nbt)(?: bank)?(?: kundu| savings)?')}|${any('bank of (?:the )?(?:\\p{L}+)(?: islands)?')})(?: ${COUNTRY})?${ASIDE}`;
const WALLET = any('(?:m-?paisa|mycash|micash|cellmoni|m-?tala|m-?selen)');
const WHOSE_SSN = any(
  '(?:rmi|fsm|rop|palau|marshall islands|micronesian?|u\\.?s\\.?|(?:u\\.?s\\.? ?\\/ ?)?pseudo)',
);

const PACIFIC_NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // Provident and pension funds.
      `${FUND}${NAMED_SAID}(?!\\d{1,4}000(?!\\d))${CODE}`,
      `${FIRST}${OWN_FUND}(?: ?\\([A-Z.]{2,7}\\))?${any('(?: member(?:ship)?| joint)?(?: card| id)?')}${CELL}${ALONE}`,
      `${any('retirement fund(?: member(?:ship)?)?')}${NAMED_SAID}(?!\\d{1,4}000(?!\\d))${CODE}`,
      // Palau's fund only alone on its line: "RFB No." is also a request for bids.
      `${FIRST}RFB${NAMED_SAID}\\d{4,6}$`,
      // "National Provident Fund (NPF) 123456", and any fund's name alone in its cell.
      `${FIRST}${any('(?:national )?provident fund')}(?: ?\\([A-Z.]{2,7}\\))?[ \\t]?[:|]?[ \\t]?${NO_PHONE}${ALONE}`,
      `${any('employee registration')}${NAMED_SAID}${CODE}`,
      // Tax numbers, and cards of the revenue office.
      // Alone on its line or in its cell: "VAT / Tax No" is a company's.
      `${FIRST}${any('tax')}(?! ?#)${NAMED_SAID}${CODE}`,
      `${any('(?:irc|nsl)')}${NAMED_SAID}(?=(?:\\D?\\d){7})${CODE}`,
      `${any('tax identification number issued by')} [^\\d|\\n]{3,40}[: ]${groups(3, 3, 3)}${END}`,
      // "FRCS" alone is also a surgeon's title.
      `${any('(?:fnpf ?\\/ ?frcs|frcs(?: joint)?(?: id| card)+)(?: id| card)*')}${GAP}${CODE}`,
      `${FIRST}${any('frcs')}${NAMED_SAID}${CODE}`,
      `${any('ein')}${GAP}\\d{5}-04${END}`,
      // National and digital identity, registers and voters' cards.
      // "nid" is also a Drupal page's and a network device's number, mostly in small letters or short.
      `(?:NID|${any('national (?:digital )?id(?:entity)?')})${any('(?: card)?')}${NAMED_SAID}(?=(?:[ .-]?[A-Z\\d]){7})(?!\\d{1,4}000(?!\\d))(?:${CODE}|${MIXED})`,
      `(?:NID|${any('national (?:digital )?id card|national digital id|samoa digital id')}) ?[:|]? ?(?=(?:[ .-]?\\d){7})${CODE}`,
      `${any('(?:sdin|samoa digital identification(?: number)?|tongapass(?: id)?)')}(?:${GAP}|[ \\t]?\\|[ \\t]?)${CODE}`,
      `${any('(?:evr|voter) ?card')}(?:${GAP}|[ \\t]?\\|[ \\t]?)\\d{6,14}${END}${NOT_COUNTED}`,
      `${any('rop id')}${GAP}${CODE}`,
      `${FIRST}${any('vkb')}${CELL}${ALONE}`,
      `${any('(?:vkb|vola ni kawa bula|bioreg|voter registration(?: id)?|government issued id)')}${NAMED_SAID}${CODE}`,
      // Social security. A bare "SSN" only before the forms the United States and the Marshall Islands write.
      // An office's phone after its name is no number of a person: "Palau Social Security 488-2457".
      `${WHOSE_SSN} (?:SSN${GAP}|${any('social security')}(?: ${any('card')})?(?:${NAMED_SAID}|${GAP}(?! ?\\d{3}-\\d{4}(?!\\d))))${CODE}`,
      `(?:SSN|${any('social security')})(?:${GAP}|[ \\t]?\\|[ \\t]?)(?:${groups(3, 2, 4)}|04[ -]?\\d{6})${END}`,
      `${any('(?:missa|fsmssa)')}${NAMED_SAID}${CODE}`,
      `${FIRST}${any('(?:missa|fsmssa|micare)(?: card)?')}${CELL}(?:${ALONE}|04-\\d{6}${END})`,
      `${any('(?:missa|fsmssa)')} ?:? ?04-\\d{6}${END}`,
      `${any('micare(?: card)?')}(?:${NAMED_SAID}| ${any('id')}${GAP})${CODE}`,
      // Papers.
      `${any('birth (?:registration|reg\\.?|certificate)')}${NAMED_SAID}${SHORT}`,
      `${any("seam(?:a|e)n(?:'|’)?s?(?:'|’)?(?: (?:discharge|record))? book")}${NAMED_SAID}${SHORT}`,
      `${any("seafarer(?:'|’)?s? identity document")}${NAMED_SAID}${SHORT}`,
      `${FIRST}${any("seam(?:a|e)n(?:'|’)?s?(?:'|’)? book")}${CELL}${ALONE}`,
      // Eleven letters and digits; shorter, it is a road.
      `I-94${GAP}(?:[ \\t]?\\|[ \\t]?)?(?=[A-Z\\d]{11}(?![A-Z\\d]))[A-Z\\d]*\\d[A-Z\\d]*`,
      // Accounts.
      `${BANK}${any(' (?:(?:savings|cheque|checking|current) )?(?:account|acc(?:t|oun)?\\.?|a\\/c)')}(?:${GAP}|[ \\t]?\\|[ \\t]?)${NO_DATE}\\d(?:[ -]?\\d){5,15}${END}${NOT_COUNTED}${NO_MONEY}`,
      `${WALLET}${any('(?: (?:account|wallet|a\\/c))?')}${SAID}${BY_PHONE}`,
      `${WALLET}${any('(?: (?:account|wallet|a\\/c))?')}${NAMED_SAID}${BY_NUMBER}`,
      `${WALLET}${any(' (?:account|wallet|a\\/c)')}${GAP}${BY_NUMBER}`,
      `${FIRST}(?:${any('(?:vodafone|digicel) ')})?(?:${WALLET}|${any('digicel mobile money')})(?:${GAP}|[ \\t]?\\|[ \\t]?)${BY_PHONE}`,
      `${FIRST}BSP ?:? ?\\d{10}${END}`,
    ].join('|') +
    ')',
  'u',
);

/** Whether a line names an ID number or account of the eleven countries with its number. */
export const namesPacificId = (line: string) => PACIFIC_NAMED.test(line);

/** Names a number may stand further below, or in a table's column. */
export const PACIFIC_ID_NAMES: readonly IdNaming[] = [
  label(
    `(?:(?:f|s|t|si)?npf|kpf|nasfund|nambawan super|nrbf)(?: member(?:ship)?)? ${NUMBER_WORD}`,
    /^(?!\d{1,4}000$)\d{5,10}$/,
  ),
  label(`(?:nid|national id(?: card)?) ${NUMBER_WORD}`, /^\d{8,14}$/),
  label(
    `(?:(?:rmi|fsm|rop|palau|us|pseudo) ssn|missa ${NUMBER_WORD}|fsmssa ${NUMBER_WORD})`,
    /^\d{6,9}$/,
  ),
  label(
    `(?:sdin|micare ${NUMBER_WORD}|vkb ${NUMBER_WORD}|voter registration id ${NUMBER_WORD})`,
    /^\d{5,14}$/,
  ),
];
