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
 * The IDs and accounts of South Africa, Namibia, Botswana, Nigeria, Ghana, the Philippines, Kenya, Uganda and
 * Tanzania (sources in their packs), read as in `english-ids.ts`. Few have a published length or check digit, so
 * a name with its number word takes any code (`CODE`), and a bare name only a number of the form people write.
 * Many names are employers ("NSSF", "SSNIT", "SARS") or everyday words ("PIN", "VIN", "SHA").
 */

/** The start of a line or cell: "Project ID number" is a thing's, and "PMP (ID #1234567890)" a certification's. */
const FIRST = '(?<=(?:^|[|•·]) ?)';
/** "12345678 records", "2016-2020" and "2016 2018 2020" are counts and years. */
const NOT_COUNTED = '(?! ?(?!(?:issued|dated|valid|exp|renew|from|on)\\p{Ll}*)\\p{Ll}{3})';
const NOT_YEARS = '(?!(?:19|20)\\d\\d ?[/ –-] ?(?:19|20)\\d\\d(?!\\d))';
/** Before a bare "ID": nothing, or a word that makes it the person's. "Scopus Author ID" and "Order ID" are others'. */
const OWN_ID =
  '(?<=(?:^|[|,;:(.•·-]) ?|(?:[Mm]y|[Tt]he|[Yy]our|[Ss]outh [Aa]frican|SA|RSA|[Nn]ational|[Nn]amibian|[Vv]alid) )';
/** Letters, digits and dashes together, at least four of them digits. */
const DASHED = `${NOT_YEARS}(?=(?:[A-Z-]*\\d){4})[A-Z\\d](?:[A-Z\\d-]{3,28})[A-Z\\d]${END}${NOT_COUNTED}`;
/** A phone as an account's name goes by it. */
const BY_PHONE = `\\+?\\d(?:[ .-]?\\d){8,13}${END}${NOT_COUNTED}`;
const FOURS = groups(4, 4, 4);
/** "SSS ID: …", "Omang card number: …". */
const CARD_WORD = any('(?: (?:id|card))?');
/** A birth date as six digits, which starts the ID numbers of South Africa and Namibia. */
const DATE = '\\d\\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])';
/**
 * Banks and wallets of Nigeria only: ten digits right after one, and nothing else in the cell, are an account.
 * "First Bank", "Union Bank" and "Fidelity Bank" are elsewhere too, with a phone after them, so they need
 * "Plc" or "of Nigeria", or a number that starts with 0 or 1, as no phone of ten digits there does.
 */
const NIGERIAN_BANK =
  '(?:GT ?Bank|GTB|GTCO|Guaranty Trust(?: Bank)?|UBA|FCMB|(?:Zenith|Wema|Polaris|Stanbic IBTC|Keystone|Jaiz|Providus) ?[Bb]ank|Kuda(?: Bank)?|O[Pp]ay|Palm[Pp]ay|Moniepoint)';
const SHARED_BANK = '(?:First|Union|Fidelity|Sterling|Access|Unity|Heritage) ?[Bb]ank';
const PLC = '(?: (?:[Pp]lc|PLC|(?:of )?Nigeria|Ltd))';
const NUBAN = `(?!\\d{3}0{7})\\d{10}(?= *(?:$|[|,;()]))`;

export const AFRICAN_PHILIPPINE_NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // South Africa's thirteen digits, and Namibia's older cards.
      `${OWN_ID}${any('(?:id|identity)(?: (?:document|book|card))?')}${GAP}(?=${DATE})(?:${groups(6, 4, 2, 1)}|${groups(6, 4, 3)})${END}`,
      // Namibia's eleven.
      `${OWN_ID}${any('(?:id|identity)(?: (?:document|card))?')}${GAP}(?=${DATE})(?:${groups(6, 5)}|${groups(6, 4, 1)})${END}`,
      // Botswana's Omang, Kenya's ID and any other, only as the field itself.
      `${FIRST}${any('(?:(?:national|kenyan|ugandan|tanzanian) )?(?:id|identity)(?: card)?(?: ?\\/ ?passport)?')}${NAMED_SAID}${groups(2)}\\d?(?:[ .-]?\\d){4,12}${END}`,
      // Kenya's.
      `${FIRST}${any('(?:national|kenyan) id(?: card)?')} ?:? ?\\d{7,9}${END}`,
      `${any('omang(?: ?\\/ ?passport)?')}${CARD_WORD}${GAP}(?:${groups(3, 3, 3)}|${groups(4, 1, 4)})${END}`,
      // "NREMT, National Registration No. E1234567" is a paramedic's.
      `${any('national registration')}${GAP}\\d{9}${END}`,
      `${any('national (?:registration card|identification|identity)')}${GAP}(?:\\d(?:[ -]?\\d){7,13}|${MIXED})${END}`,
      `${any('(?:maisha|huduma)(?: (?:namba|card))?')}${GAP}\\d(?:[ ]?\\d){6,8}${END}`,
      `${any('zan(?:zibari?)? ?id(?: card)?')}${GAP}${CODE}`,
      // Taxes. "SARS" and "KRA" are employers, so the bare name needs the word tax or PIN.
      `${any('(?:income tax|tax ref(?:erence)?\\.?|sars(?: income)? tax(?: ref(?:erence)?)?)')}${GAP}(?:\\d{4}\\/\\d{3}\\/\\d{3}|\\d{10})${END}`,
      `${any('sars')}${NAMED_SAID}(?:\\d{4}\\/\\d{3}\\/\\d{3}|\\d{10})${END}`,
      `${any('(?:namra(?: tin)?|income tax)')}${GAP}(?:\\d{7}-\\d{2}-\\d|\\d{9})${END}`,
      `${any('burs(?: tin)?')}${GAP}(?:BW\\d{11}|I\\d{9,11})${END}`,
      `${any('(?:kra(?: pin)?|(?:kenya revenue authority )?pin)')}${GAP}[APap]\\d{9}[A-Za-z]${END}`,
      // Funds and health schemes, which are employers too.
      `${any('(?:uif|persal|medical aid|gipf|psemas|bpomas|bpopf|social security commission|nhf|nhis|nhia|nssf|nhif|shif|sha|psssf|zssf|ssnit|gsis|helb|heslb)(?: (?:member(?:ship)?|ref(?:erence)?|bp|id|card))?')}${NAMED_SAID}(?:\\d{7}\\/\\d|${CODE}|${DASHED})`,
      // Six digits after "SSC No." are a school certificate's in South Asia.
      `(?<!\\/)${any('ssc')}${NAMED_SAID}\\d{7,9}${END}${NOT_COUNTED}`,
      `${any('(?:nssf|nhis|nhif|shif|psssf|zssf)')} ?: ?\\d{7,13}${END}${NOT_COUNTED}`,
      `${any('(?:nin|national identification)(?: slip)?')}${GAP}${groups(4, 3, 4)}${END}`,
      `PVC${SAID}(?=[A-Z]*\\d)[A-Z\\d]{19}${END}`,
      `NBI(?: [Cc]learance)?${SAID}${DASHED}`,
      `${any('ssnit')}${CARD_WORD}${GAP}[A-Z]\\d{12}${END}`,
      `${any('(?:sss|social security system)')}${CARD_WORD}${GAP}(?:\\d{2}-\\d{7}-\\d|\\d{10})${END}`,
      `${any('(?:philhealth(?: identification)?|phic)')}${CARD_WORD}${GAP}(?:\\d{2}-\\d{9}-\\d|${FOURS})${END}`,
      `${any('(?:pag-?ibig|hdmf)(?: (?:mid|rtn))?')}${CARD_WORD}${GAP}${FOURS}${END}`,
      `${any('(?:umid(?: crn)?|crn|common reference)')}${GAP}\\d{4}-\\d{7}-\\d${END}`,
      `${any('(?:philsys|philid|ephilid|psn|pcn)')}${GAP}(?:${groups(4, 4, 4, 4)}|${FOURS})${END}`,
      // Papers. A PRC license is a qualification and stays; the card's ID number doesn't.
      `${any('(?:refugee(?: (?:id|permit))?|exemption certificate|community tax certificate|ctc|cedula|prc id|good conduct|pcc)')}${NAMED_SAID}(?:${CODE}|${DASHED})`,
      `${any("driv(?:ing|er(?:'|’)?s?) permit")}${SAID}\\d{7,10}(?:\\/\\d{1,2}){0,2}${END}`,
      `${any("voter(?:'|’)?s?(?:'|’)? (?:id|card|identification)(?: card)?(?: \\(pvc\\))?")}${GAP}(?:${CODE}|${DASHED})`,
      `${any("voter(?:'|’)?s?(?:'|’)?(?: registration)?")}${NAMED_SAID}(?:${CODE}|${DASHED})`,
      // Nigeria's voter's card has nineteen signs; a car's VIN has seventeen.
      `VIN${GAP}(?=[A-Z ]{0,22}\\d)[A-Z\\d]{4} ?[A-Z\\d]{4} ?[A-Z\\d]{4} ?[A-Z\\d]{4} ?[A-Z\\d]{3}${END}`,
      `${any('(?:form (?:iv|vi|four|six) |a?csee |necta )?index')}${NAMED_SAID}[SP]\\d{4}[ /.-]\\d{4}(?:[ /.-]\\d{4})?${END}`,
      // Accounts.
      `${any('(?:bvn|bank verification)')}${GAP}${groups(3, 4, 4)}${END}`,
      `${any('ghana card(?: (?:pin|id))?')}${GAP}[A-Z]{3}[ -]?\\d{8,9}[ -]?\\d${END}`,
      `${any('(?:bank|cheque|savings?|salary|transmission|nuban) account')}${GAP}\\d(?:[ -]?\\d){7,15}${END}${NOT_COUNTED}`,
      `${FIRST}${any('(?:account|acct?\\.?|a/c)')}${NAMED_SAID}\\d{10,11}${END}`,
      `(?:${NIGERIAN_BANK}${PLC}?|${SHARED_BANK}${PLC}) ?[,:–-]? ?${NUBAN}`,
      `${SHARED_BANK} ?[,:–-]? ?(?=[01])${NUBAN}`,
      `${any('(?:momo|mtn momo|gcash|maya|paymaya|mobile money|m-?pesa|airtel money|tigo ?pesa|halopesa|e-?zwich)')}${SAID}${BY_PHONE}`,
    ].join('|') +
    ')',
  'u',
);

/** Numbers told by their own form, unless they are said to be a thing's ("Part number A012345678Z"). */
const OF_A_THING = any(
  '(?:part|serial|model|order|invoice|batch|product|patent|item|drawing|sku|tracking|ref(?:erence)?|certificate|certification|credential(?: id)?|asset(?: tag)?|lot|p/n|s/n|bosch|bmw)',
);
const BY_FORM = new RegExp(
  `(?<!${OF_A_THING}(?: ?${any('(?:numbers?|nos?\\.?|#)')})? ?:? ?)(?<![\\p{L}\\p{N}+/-])(?:` +
    [
      // Ghana's card, and Nigeria's pension PIN.
      'GHA(?: ?- ?| )?\\d{8,9}(?: ?- ?| )?\\d',
      `PEN ?${groups(4, 4, 4)}`,
      // Kenya's tax PIN.
      '[AP]\\d{9}[A-Z]',
      // Uganda's NIN: citizen, sex, two digits of the birth year.
      '(?=(?:[A-Z]*\\d){6})C[MF]\\d{2}[A-Z\\d]{10}',
      // Tanzania's NIDA number: the birth date and twelve digits.
      '(?:19|20)\\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])[ -]?\\d{5}[ -]?\\d{5}[ -]?\\d{2}',
    ].join('|') +
    ')(?![\\p{L}\\p{N}]|[-/]\\d)',
  'u',
);

/** South Africa's ID number: a birth date, a sequence, the status and a Luhn digit. */
const SOUTH_AFRICAN =
  /(?<!(?:EAN|GTIN|UPC|ISBN|[Bb]arcode|[Tt]el|[Pp]hone|[Mm]obile|[Cc]ell|WhatsApp)\P{L}{0,3})(?<![\p{L}\p{N}+.,/-]|\d )(\d{6}) ?(\d{4}) ?([0-2]\d) ?(\d)(?![\p{L}\d]|[ .,/-]\d)/gu;
const holdsSouthAfricanId = (line: string) =>
  [...line.matchAll(SOUTH_AFRICAN)].some(([, date, ...rest]) => {
    const month = Number(date!.slice(2, 4));
    const day = Number(date!.slice(4));
    // The century isn't written, so 29 February always passes.
    if (month < 1 || month > 12 || day < 1 || day > new Date(2000, month, 0).getDate())
      return false;
    const sum = [...`${date}${rest.join('')}`].reduce((total, digit, at) => {
      const value = Number(digit) * (at % 2 === 1 ? 2 : 1);
      return total + (value > 9 ? value - 9 : value);
    }, 0);
    return sum % 10 === 0;
  });

/** Whether a line holds an ID number or account of the nine countries. */
export const holdsAfricanPhilippineId = (line: string) =>
  AFRICAN_PHILIPPINE_NAMED.test(line) || BY_FORM.test(line) || holdsSouthAfricanId(line);

/** Names a number may stand further below, or in a table's column. */
export const AFRICAN_PHILIPPINE_ID_NAMES: readonly IdNaming[] = [
  // "Employee ID number", "Scopus Author ID" are others' numbers.
  label(
    `(?:south african|sa|rsa|namibian) (?:id|identity) ${NUMBER_WORD}|(?<!\\p{L} )(?:id|identity) ${NUMBER_WORD}`,
    /^(?:\d{11}|\d{13})$/,
  ),
  label(`national id(?: ${NUMBER_WORD})?`, /^\d{8}$/),
  label(`omang(?: ${NUMBER_WORD})?`, /^\d{9}$/),
  label(
    `(?:nin|bvn)(?: ${NUMBER_WORD})?|bank verification ${NUMBER_WORD}`,
    /^\d{11}$/,
    /^C[MF]\d{2}[A-Z\d]{10}$/,
  ),
  label(`ssnit(?: ${NUMBER_WORD})?`, /(?!)/, /^[A-Z]\d{12}$/),
  label(`sss(?: ${NUMBER_WORD})?`, /^\d{10}$/),
  // One row each: a number uses up one label.
  label(`philhealth(?: ${NUMBER_WORD})?`, /^\d{12}$/),
  label(`(?:pag-?ibig(?: mid)?|hdmf)(?: ${NUMBER_WORD})?`, /^\d{12}$/),
  label(`philsys(?: ${NUMBER_WORD})?`, /^(?:\d{12}|\d{16})$/),
  label(`tax ${NUMBER_WORD}`, /^\d{10}$/),
  label(`kra pin(?: ${NUMBER_WORD})?`, /(?!)/, /^[AP]\d{9}[A-Z]$/),
  label(`nida(?: ${NUMBER_WORD})?`, /^\d{20}$/),
  label(`(?:nssf|nhif|shif|sha|psssf|uif|(?<!\\/)ssc|gsis) ${NUMBER_WORD}`, /^\d{7,13}$/),
];
