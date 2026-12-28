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
/** Letters, digits and dashes together, at least four of them digits. */
const DASHED = `(?=(?:[A-Z-]*\\d){4})[A-Z\\d](?:[A-Z\\d-]{3,28})[A-Z\\d]${END}`;
/** A phone as an account's name goes by it. */
const BY_PHONE = `\\+?\\d(?:[ .-]?\\d){8,13}${END}`;
const FOURS = groups(4, 4, 4);
/** Nigerian banks and wallets: ten digits right after one are an account, which has no phone's 0 and ten more. */
const NIGERIAN_BANK =
  '(?:GT ?Bank|GTB|GTCO|UBA|FCMB|(?:First|Zenith|Access|Fidelity|Union|Sterling|Wema|Polaris|Stanbic IBTC|Keystone|Jaiz|Providus|Unity|Heritage) ?[Bb]ank|Ecobank|Kuda(?: Bank)?|O[Pp]ay|Palm[Pp]ay|Moniepoint)';

export const AFRICAN_PHILIPPINE_NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // South Africa's thirteen digits, and Namibia's older cards.
      `${any('(?:id|identity)(?: (?:document|book|card))?')}${GAP}(?:${groups(6, 4, 2, 1)}|${groups(6, 4, 3)})${END}`,
      // Namibia's eleven.
      `${any('(?:id|identity)(?: (?:document|card))?')}${GAP}(?:${groups(6, 5)}|${groups(6, 4, 1)})${END}`,
      // Botswana's Omang, Kenya's ID and any other, only as the field itself.
      `${FIRST}${any('(?:(?:national|kenyan|ugandan|tanzanian) )?(?:id|identity)(?: card)?(?: ?\\/ ?passport)?')}${NAMED_SAID}${groups(2)}\\d?(?:[ .-]?\\d){4,12}${END}`,
      `${any('omang(?: ?\\/ ?passport)?')}${GAP}(?:${groups(3, 3, 3)}|${groups(4, 1, 4)})${END}`,
      `${any('national (?:registration|identification|identity)')}${GAP}(?:\\d(?:[ -]?\\d){7,13}|${MIXED})${END}`,
      `${any('(?:maisha|huduma)(?: (?:namba|card))?')}${GAP}\\d(?:[ ]?\\d){6,8}${END}`,
      `${any('zan(?:zibari?)? ?id(?: card)?')}${GAP}${CODE}`,
      // Taxes. "SARS" and "KRA" are employers, so the bare name needs the word tax or PIN.
      `${any('(?:income tax|tax ref(?:erence)?\\.?|sars(?: income)? tax(?: ref(?:erence)?)?)')}${GAP}(?:\\d{4}\\/\\d{3}\\/\\d{3}|\\d{10})${END}`,
      `${any('sars')}${NAMED_SAID}(?:\\d{4}\\/\\d{3}\\/\\d{3}|\\d{10})${END}`,
      `${any('(?:namra(?: tin)?|income tax)')}${GAP}(?:\\d{7}-\\d{2}-\\d|\\d{9})${END}`,
      `${any('burs(?: tin)?')}${GAP}(?:BW\\d{11}|I\\d{9,11})${END}`,
      `${any('(?:kra(?: pin)?|(?:kenya revenue authority )?pin)')}${GAP}[APap]\\d{9}[A-Za-z]${END}`,
      // Funds and health schemes, which are employers too.
      `${any('(?:uif|persal|medical aid|gipf|psemas|bpomas|bpopf|ssc|social security commission|nhf|nhis|nhia|nssf|nhif|shif|sha|psssf|zssf|ssnit|gsis|helb|heslb)(?: (?:member(?:ship)?|ref(?:erence)?|bp|id|card))?')}${NAMED_SAID}(?:\\d{7}\\/\\d|${CODE}|${DASHED})`,
      `${any('ssnit')}${GAP}[A-Z]\\d{12}${END}`,
      `${any('sss')}${GAP}(?:\\d{2}-\\d{7}-\\d|\\d{10})${END}`,
      `${any('philhealth(?: identification)?')}${GAP}(?:\\d{2}-\\d{9}-\\d|${FOURS})${END}`,
      `${any('(?:pag-?ibig|hdmf)(?: (?:mid|rtn))?')}${GAP}${FOURS}${END}`,
      `${any('(?:umid(?: crn)?|crn|common reference)')}${GAP}\\d{4}-\\d{7}-\\d${END}`,
      `${any('(?:philsys|philid|ephilid|psn|pcn)')}${GAP}(?:${groups(4, 4, 4, 4)}|${FOURS})${END}`,
      // Papers. A PRC license is a qualification and stays; the card's ID number doesn't.
      `${any('(?:refugee(?: (?:id|permit))?|exemption certificate|community tax certificate|ctc|cedula|prc id|good conduct|pcc)')}${NAMED_SAID}(?:${CODE}|${DASHED})`,
      `${any("driv(?:ing|er(?:'|’)?s?) permit")}${NAMED_SAID}\\d{5,10}(?:\\/\\d{1,2}){0,2}${END}`,
      `${any("voter(?:'|’)?s?(?: (?:id|card|identification|registration))?(?: \\(pvc\\))?")}${SAID}(?:${CODE}|${DASHED})`,
      // Nigeria's voter's card has nineteen signs; a car's VIN has seventeen.
      `VIN${GAP}(?=[A-Z ]*\\d)[A-Z\\d]{4} ?[A-Z\\d]{4} ?[A-Z\\d]{4} ?[A-Z\\d]{4} ?[A-Z\\d]{3}${END}`,
      `${any('(?:form (?:iv|vi|four|six) |a?csee |necta )?index')}${NAMED_SAID}[SP]\\d{4}[ /.-]\\d{4}(?:[ /.-]\\d{4})?${END}`,
      // Accounts.
      `${any('(?:bvn|bank verification)')}${GAP}${groups(3, 4, 4)}${END}`,
      `${any('ghana card(?: (?:pin|id))?')}${GAP}[A-Z]{3}[ -]?\\d{8,9}[ -]?\\d${END}`,
      `${any('(?:bank|cheque|savings?|salary|transmission|nuban) account')}${GAP}\\d(?:[ -]?\\d){7,15}${END}`,
      `${NIGERIAN_BANK} ?[,:–-]? ?\\d{10}${END}`,
      `${any('(?:momo|mtn momo|gcash|maya|paymaya|mobile money|m-?pesa|airtel money|tigo ?pesa|halopesa|e-?zwich)')}${SAID}${BY_PHONE}`,
    ].join('|') +
    ')',
  'u',
);

/** Numbers told by their own form, unless they are said to be a thing's ("Part number A012345678Z"). */
const OF_A_THING = any(
  '(?:part|serial|model|order|invoice|batch|product|patent|item|drawing|sku|tracking|ref(?:erence)?)',
);
const BY_FORM = new RegExp(
  `(?<!${OF_A_THING}(?: ?${any('(?:numbers?|nos?\\.?|#)')})? ?:? ?)(?<![\\p{L}\\p{N}+/-])(?:` +
    [
      // Ghana's card, and Nigeria's pension PIN.
      'GHA[ -]?\\d{8,9}[ -]?\\d',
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
  /(?<![\p{L}\p{N}+.,/-]|\d )(\d{6}) ?(\d{4}) ?([0-2]\d) ?(\d)(?![\p{L}\d]|[ .,/-]\d)/gu;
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
  label(`(?:south african |sa |rsa )?(?:id|identity) ${NUMBER_WORD}`, /^(?:\d{11}|\d{13})$/),
  label(`omang(?: ${NUMBER_WORD})?`, /^\d{9}$/),
  label(
    `(?:nin|bvn)(?: ${NUMBER_WORD})?|bank verification ${NUMBER_WORD}`,
    /^\d{11}$/,
    /^C[MF]\d{2}[A-Z\d]{10}$/,
  ),
  label(`ssnit ${NUMBER_WORD}`, /(?!)/, /^[A-Z]\d{12}$/),
  label(`sss ${NUMBER_WORD}`, /^\d{10}$/),
  label(`(?:philhealth|pag-?ibig(?: mid)?|hdmf|philsys) ${NUMBER_WORD}`, /^\d{12}$/),
  label(`kra pin(?: ${NUMBER_WORD})?`, /(?!)/, /^[AP]\d{9}[A-Z]$/),
  label(`nida(?: ${NUMBER_WORD})?`, /^\d{20}$/),
  label(`(?:nssf|nhif|shif|sha|psssf|uif|ssc|gsis) ${NUMBER_WORD}`, /^\d{6,13}$/),
];
