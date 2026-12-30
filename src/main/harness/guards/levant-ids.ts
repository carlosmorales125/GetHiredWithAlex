import { asciiDigits } from '../../fill/field-labels';
import { FIRST, NO_DATE, NO_MONEY, NOT_COUNTED } from './african-maltese-ids';
import { any, END, GAP, label, NAMED_SAID, NUMBER_WORD } from './english-id-parts';
import { digits, NO_GULF_MONEY, numbered, said } from './gulf-ids';
import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of Iraq, Syria, Jordan, Palestine and Lebanon (sources in their packs), read as in `gulf-ids.ts`,
 * in English, Arabic and, for Lebanon, French. No check digit is confirmed for any and few have an official length, so a
 * number counts only right after its name. A civil register's number is short and stands beside a place ("محل ورقم
 * القيد: الميدان 245"): it tells where a family comes from. The same words also name a commercial or professional
 * register and an accounting entry, which stay.
 */

/** From a name in Arabic to its number: "رقم", "هو", a colon, in any order people write them. */
const IS = '(?: ?(?:رقم|هو|هي|رقمه[ا]?))*[ \\t]?[:：|–-]?[ \\t]?';
/** What is counted after a number in Arabic ("2500 قيد يومي", "12 مشروعا"). */
const NO_COUNT =
  '(?! ?(?:طالب|قيد|مشروع|منازل|موظف|عملي[ةه]|معامل[ةه]|سجل|عميل|شخص|عضو|حال[ةه]|للبناء))';
const NOT_ROUND = `${NOT_COUNTED}${NO_MONEY}${NO_GULF_MONEY}`;
/** The numbers of Iraq's old card, Syria's and Lebanon's may start with 00, as no other here does. */
const WITH_ZEROS = (least: number, most: number) =>
  `\\d(?:[ -]?\\d){${least - 1},${most - 1}}${END}${NOT_ROUND}`;
/** A code of letters and digits with strokes ("123-12C12345", "1-23456789", "001-21-L012345"). */
const FILE = `${NO_DATE}(?=[A-Z\\d/-]*\\d[A-Z/-]*\\d[A-Z/-]*\\d[A-Z/-]*\\d)[A-Z\\d][A-Z\\d/-]{4,20}(?![\\p{L}\\d])${NOT_ROUND}`;
/** The register's number, a place before it or none; never a range of years. */
const PLACE_AND_NUMBER = `(?:\\p{L}[\\p{L}'’-]{1,20}(?: (?:[-–] )?\\p{L}[\\p{L}'’-]{1,20}){0,3}[ ,]{1,2})?(?!(?:19|20)\\d\\d ?[–-] ?(?:19|20)?\\d\\d)\\d{1,8}(?:\\/\\d{1,6})?${END}${NO_COUNT}${NOT_ROUND}`;
/** From the register's name to its number, also over a cell's edge. */
const OVER = '[ \\t]?[:：|–-]?[ \\t]?';
const REGISTER = '(?:ال)?(?:قيد|سجل|خان[ةه])';
/** Registers of companies, engineers and courts, and an entry in the books. */
const OTHER_REGISTER =
  '(?! ?(?:ال)?(?:تجاري|مهني|هندسي|ضريبي|نقابي|محاسبي|صناعي|عقاري|طبي|عدلي|أكاديمي|دراسي|جامعي))';
/** Wallets and payment cards; the number is the person's phone or a long code. */
const WALLETS =
  '(?:zain ?cash|fast ?pay|asia ?hawala|dinarak|u ?wallet|pal ?pay|jawwal ?pay|whish(?: money)?|omt (?:pay|wallet)|syriatel ?cash|mtn ?cash|sham ?cash|qi ?card)';
const ARABIC_WALLETS =
  '(?:زين ?كاش|فاست ?باي|[آا]سيا ?حوال[ةه]|[أا]ورن?ج ?موني|دينارك|يو ?والت|بال ?باي|جوال ?باي|كليك|ويش(?: ?ماني)?|شام ?كاش|سيرياتيل ?كاش|[إا]م ?تي ?[إا]ن ?كاش|(?:ال)?كي ?كارد)';
/** A phone of the five (never a Beirut landline, a company's), or a card's sixteen digits and more. */
const WALLET_NUMBER = `(?:(?!0?1[ /-]|0?[67][ ]?0{3})(?=\\+|0|9[67]|[357])\\+?${WITH_ZEROS(8, 14)}|${digits(16, 19)})${NO_GULF_MONEY}`;
const PASSPORT = `[A-Z]{0,2} ?\\d{6,9}${END}`;
const PALESTINIAN = `[489][ -]?\\d{7}[ -]?\\d${END}`;
/** The words before a number in English: no toll-free or London phone. */
const NO_SERVICE = '(?!0?[ -]?800|1[ -]?[38]00|0[ -]?2[ -]?0[ -]?[378]|0\\d{0,3}[ -])';
/** A refugee file ("123-12C12345", "1-23456789"): no years or month and year. */
const REFUGEE_FILE = `\\d{1,3}-(?:\\d{2})?[A-Z]?\\d{5,8}${END}`;
const FIVE = '(?:iraq|syria|jordan|palestine|lebanon|kurdistan)';
const BANKS =
  '(?:(?:rafidain|rasheed|arab|housing|byblos|blom|cairo amman) bank|bank (?:audi|of palestine|of beirut))';
/** At the start of a line or cell, or after a comma or colon. */
const APART = '(?<=(?:^|[|,،;:·] ?))';
/** After a register's bare number: the end of the cell, or a place with the article. */
const ALONE_OR_PLACE = '(?= ?(?:$|[|,،/\\n]| ال| [A-Z]))';

const NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // Iraq: the National Card's twelve digits, or the card's own number.
      said(
        '(?:(?:iraqi )?(?:unified )?national (?:id )?card|iraqi (?:national )?id|hawiya)',
        `(?:${digits(12)}|[A-Z]{2}\\d{7}${END})`,
      ),
      said('(?:family|household) (?:number|no\\.?)', `(?=[A-Z]*\\d)[A-Z\\d]{17,20}${END}`),
      said('civil(?: status| affairs)? (?:id|card|identity)', `${NO_DATE}${WITH_ZEROS(5, 12)}`),
      said('unified id(?: card)?', digits(12)),
      said('jinsiya', `${NO_DATE}${digits(5, 12)}`),
      said('(?:krg )?(?:housing|pds|magnetic|residency) card', `${NO_DATE}${digits(6, 12)}`),
      said('general security card', digits(6, 12)),
      numbered('(?:nationality certificate|certificate of nationality|jinsiya)', FILE),
      numbered('(?:ration|housing|pds|magnetic) card', FILE),
      // "البطاقة الوطنية الموحدة", "رقم البطاقة الوطنية".
      `(?:ال)?بطاق(?:[ةه]|تي) (?:ال)?(?:وطني[ةه]|موحد[ةه])(?: (?:ال)?(?:موحد[ةه]|عراقي[ةه]))?${IS}(?:${digits(12)}|[A-Z]{2}\\d{7}${END})`,
      `(?:رقم )(?:ال)?بطاق(?:[ةه]|تي)${IS}[A-Z]{2}\\d{7}${END}`,
      `(?:الرقم العائلي|رقم العائل[ةه]|الرقم التعريفي للعائل[ةه])${IS}(?=[A-Z]*\\d)[A-Z\\d]{17,20}${END}`,
      `(?:ال)?هوي[ةه] (?:ال)?[أا]حوال(?: (?:ال)?مدني[ةه])?${IS}${WITH_ZEROS(5, 12)}`,
      `(?:ال)?شهاد[ةه] (?:ال)?جنسي[ةه](?: (?:ال)?\\p{L}+[ةه])?${IS}${FILE}`,
      `(?:ال)?بطاق(?:[ةه]|تي) (?:ال)?(?:سكن|تمويني[ةه]|ممغنط[ةه]|ذكي[ةه])${IS}${FILE}`,
      `(?:رقم )(?:ال)?(?:[إا]جاز[ةه]|رخص[ةه]) (?:ال)?(?:سوق|سواق[ةه]|قياد[ةه])${IS}${FILE}`,
      // The national number of Syria (eleven digits) and Jordan (ten).
      `(?:ال)?رقم(?:[يك])? (?:ال)?وطني(?: (?:ال)?(?:سوري|[أا]ردني))?(?: ?\\/ ?(?:ال)?شخصي)?${IS}${WITH_ZEROS(10, 12)}`,
      said('nat(?:ional|\\.)? ?(?:id )?(?:number|no\\.?|#)', `${NO_SERVICE}${WITH_ZEROS(10, 12)}`),
      said(
        '(?:syrian|jordan(?:ian)?|palestinian|lebanese|kurdistan|jerusalem|israeli) (?:national )?(?:id(?:entity)?|permit)',
        `${NO_DATE}(?:${WITH_ZEROS(8, 12)}|${FILE})`,
      ),
      `${any(`id ?\\(${FIVE}\\)`)}${GAP}${WITH_ZEROS(8, 12)}`,
      `(?:Jordanian|[أا]ردني[ةه]?), ?9\\d{9}${END}`,
      said('(?:teudat zehut)', digits(9)),
      said('(?:identity|hawiya)', PALESTINIAN),
      `${any('id')}${GAP}[489]-\\d{7}-\\d${END}`,
      // Papers of Syria and of people registered as refugees.
      `(?:رقم )?(?:ال)?دفتر (?:ال)?(?:عائل[ةه]|خدم[ةه](?: (?:ال)?علم)?|عسكري[ةه])${IS}${FILE}`,
      `رقم [إا]صدار (?:ال)?جواز(?: (?:ال)?سفر)?${IS}${FILE}`,
      `(?:ال)?جواز (?:ال)?سفر (?:ال)?\\p{L}+${IS}${PASSPORT}`,
      numbered('passport', PASSPORT),
      `(?:ال)?رقم (?:ال)?ت[أا]ميني${IS}${digits(6, 12)}`,
      said('(?:(?:t\\.?c\\.? )?kimlik(?: card)?|temporary protection (?:card|id))', digits(11)),
      `(?:رقم )?(?:ال)?كي?ملك${IS}${digits(11)}`,
      said(
        '(?:unhcr|unrwa)(?: (?:case|file|registration|card|family|refugee|progres|id))*',
        REFUGEE_FILE,
      ),
      `(?:ال)?(?:مفوضي[ةه](?: (?:ال)?لاجئين)?|[أا]ونروا|وكال[ةه] (?:ال)?غوث)${IS}${REFUGEE_FILE}`,
      numbered('(?:unhcr|unrwa)(?: (?:case|file|registration|card|family|refugee))*', FILE),
      `(?:رقم )?(?:(?:ال)?(?:ملف|كرت|بطاق[ةه]|تسجيل) (?:ال)?(?:مفوضي[ةه]|[أا]ونروا|وكال[ةه]|مؤن|لاجئ))${IS}${FILE}`,
      `رقم (?:ال)?(?:مفوضي[ةه]|[أا]ونروا|لاجئ|مؤقت[ةه])${IS}${FILE}`,
      // Jordan's and Palestine's identity cards.
      `(?:رقم )?(?:ال)?هوي(?:[ةه]|تي)(?: (?:ال)?(?:شخصي[ةه]|فلسطيني[ةه]|[أا]ردني[ةه]|لبناني[ةه]|سوري[ةه]|مقدسي[ةه]))?${IS}(?:[A-Z]{2,4}\\d{4,8}${END}|${PALESTINIAN}|${WITH_ZEROS(12, 12)})`,
      `(?:ال)?هوي[ةه] (?:ال)?مقدسي[ةه]${IS}\\d{9}${END}`,
      `(?:رقم )(?:ال)?هوي(?:[ةه]|تي) (?:ال)?شخصي[ةه]${IS}${WITH_ZEROS(8, 12)}`,
      numbered('(?:id|identity)(?: card)?', `[489]-\\d{7}-\\d${END}`),
      numbered('(?:social security)', digits(10)),
      `رقم (?:ال)?(?:تصريح|مشتغل(?: (?:ال)?مرخص)?)${IS}${NO_DATE}${digits(6, 12)}${NO_COUNT}`,
      `(?:ال)?مشتغل (?:ال)?مرخص${IS}${digits(9)}`,
      `(?:رقم )?(?:ال)?ضمان(?: (?:ال)?اجتماعي)?${IS}${NO_DATE}${digits(7, 12)}${NOT_ROUND}`,
      said('nssf', `${NO_DATE}${digits(6, 9)}`),
      `(?:ال)?[إا]قام[ةه] رقم ?:? ?${digits(5, 12)}`,
      `(?:ال)?رخص[ةه] (?:ال)?(?:سوق|سواق[ةه]|قياد[ةه]) رقم ?:? ?${digits(5, 12)}`,
      `(?:رقم )?(?:ال)?دفتر (?:ال)?سواق[ةه]${IS}${digits(5, 12)}`,
      `(?:ال)?دفتر (?:ال)?عائل[ةه]${IS}\\p{L} ?${digits(5, 9)}`,
      // Lebanon's Ministry of Finance.
      `MOF${NAMED_SAID}${NO_DATE}${digits(5, 10)}`,
      `MOF ${NO_DATE}${digits(6, 10)}`,
      `(?:ال)?رقم (?:ال)?مالي[ةه]?${IS}${NO_DATE}${digits(4, 10)}${NO_COUNT}${NOT_ROUND}`,
      // Bank accounts: after the bank's name and "account", or a run no phone has.
      `(?:(?:ال)?(?:بنك|مصرف) (?:\\p{L}+ ){1,2}حساب|حساب (?:(?:ال)?(?:بنك|مصرف) (?:\\p{L}+ ?){1,2}|(?:ال)?(?:رافدين|رشيد)))${IS}${NO_DATE}\\d(?:[ -]?\\d){6,19}${END}${NOT_ROUND}`,
      `${any(BANKS)} ${any('(?:account|acct\\.?|a\\/c)')}${GAP}${NO_DATE}\\d(?:[ -]?\\d){6,19}${END}`,
      `${any(BANKS)}${GAP}${NO_DATE}(?:\\d{11,19}|[1-9]\\d{9})${END}`,
      said('efawateercom', digits(6, 12)),
      // Wallets, and a name picked for payments.
      `${any(WALLETS)}(?: (?:JO|IQ|LB|${any('jordan|iraq')}))?(?: (?:${any('account|wallet')}))?(?:${NAMED_SAID}| ?:? ?)${WALLET_NUMBER}`,
      `${any('orange money')}(?:${NAMED_SAID}| ?: ?)${WALLET_NUMBER}`,
      `${ARABIC_WALLETS}${IS}${WALLET_NUMBER}`,
      `(?:${any('sham ?cash')}|شام ?كاش) ?[:：] ?(?=[a-z]*\\d)[a-f\\d]{10,64}(?![\\p{L}\\d])`,
      `${any('cliq')}(?: ${any('(?:alias|name|id)')})(?: ${any('is')})? ?:? ?(?=[A-Za-z]*\\d)[A-Za-z\\d]{3,20}(?![\\p{L}\\d])`,
      `${any('cliq')}(?: ?: ?| )${WALLET_NUMBER}`,
      `${any('cliq')} ?: ?(?=[A-Za-z]+\\d)[A-Za-z\\d]{3,20}(?![\\p{L}\\d])`,
    ].join('|') +
    ')',
  'u',
);
/** The civil register by its full name, whatever else the line says. */
const CIVIL = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      `(?:محل|مكان) ?و ?(?:ال)?رقم ?${REGISTER}(?:[ ](?:ال)?(?:مدني|نفوس|عائلي))?${OVER}${PLACE_AND_NUMBER}`,
      `(?:رقم )?${REGISTER} (?:ال)?(?:مدني|نفوس|عائلي)${OVER}${PLACE_AND_NUMBER}`,
      `${any('(?:place and (?:number|no\\.?) of (?:the )?(?:civil )?regist(?:er|ry|ration)|place and record (?:number|no\\.?))')}${OVER}${PLACE_AND_NUMBER}`,
      `${any('civil (?:record|regist(?:er|ry))(?: id)?')}(?:${NAMED_SAID}| ?[:|] ?)${PLACE_AND_NUMBER}`,
    ].join('|') +
    ')',
  'u',
);
/**
 * The civil register by a word that also names others: a number and a place in any order. Not beside a union, a company, a
 * school or a trade, whose registers are a person's work.
 */
const REGISTERS = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // The civil register: a number and a place in any order.
      `(?:محل|مكان|رقم) ?(?:و ?(?:ال)?(?:رقم|محل|مكان) )?${REGISTER}${OTHER_REGISTER}(?:[ ](?:ال)?(?:مدني|نفوس|عائلي))?(?: ومحله)?[ \\t]?[:：|–-]?[ \\t]?${PLACE_AND_NUMBER}`,
      `(?:${FIRST})?(?:ال)?(?:قيد|خان[ةه]) ?[:：] ?${PLACE_AND_NUMBER}`,
      `${any('(?:place and (?:number|no\\.?) of (?:the )?(?:civil )?regist(?:er|ry|ration)|place and record (?:number|no\\.?))')} ?:? ?${PLACE_AND_NUMBER}`,
      `${any('civil (?:record|regist(?:er|ry))(?: id)?')}(?:${NAMED_SAID}| ?: ?)${PLACE_AND_NUMBER}`,
      `${any('(?:khana|qaid|qayd|kayd)')}(?:${NAMED_SAID}| ?: ?)${PLACE_AND_NUMBER}`,
      `${any('(?:n(?:°|º|o)\\.?|num(?:é|e)ro) ?(?:de |du )?registre')}(?! du)(?: ${any('civil')})? ?:? ?${PLACE_AND_NUMBER}`,
      `${APART}(?:ال)?قيد \\d{1,5}${ALONE_OR_PLACE}`,
      `(?:ال)?خان[ةه] \\d{1,5}${ALONE_OR_PLACE}`,
      `(?:ال)?سجل \\d{1,6} (?:ال)?صحيف[ةه] \\d{1,6}`,
      `${APART}(?:ال)?سجل (?:رقم )?\\d{1,5}${ALONE_OR_PLACE}`,
      `${APART}${any('(?:khana|qaid|qayd|kayd|sejel|sijil)')}${GAP}\\d{1,5}${ALONE_OR_PLACE}`,
      `${APART}${any('registre')} ?n(?:°|º|o)\\.? ?\\d{1,5}${ALONE_OR_PLACE}`,
    ].join('|') +
    ')',
  'u',
);
const INSTITUTION =
  /(?<!\p{L})(?:(?:و|ب|ل|في )?(?:ال|لل)?(?:نقاب[ةه]|جامع[ةه]|شرك[ةه])(?!\p{L})|registre (?:de |du )?commerce|professionnel|architectes?(?!\p{L})|kin[ée]sith[ée]rapeutes?|OPQ(?!\p{L})|nurs(?:e|es|ing)(?!\p{L})|lloyd|city of|county(?!\p{L}))/iu;
/** How near to the register's name and number such a word counts. */
const NEAR = 28;
/** Words ordinary elsewhere ("a permit", "the register"), so only at the start of a line or cell. */
const NAMED_FIRST = new RegExp(
  `${FIRST}(?:${any('permit')}${NAMED_SAID}${digits(9)}|${any('regist(?:er|ry)')}${NAMED_SAID}${PLACE_AND_NUMBER})`,
  'u',
);

/** Whether a line names an ID number or account of the five countries with its number. */
export const namesLevantId = (written: string): boolean => {
  const line = asciiDigits(written);
  if (NAMED.test(line) || CIVIL.test(line)) return true;
  // Read over the edges of cells, so a name in one and its number in the next count too.
  for (const pattern of [REGISTERS, NAMED_FIRST])
    for (const { 0: found, index } of line.matchAll(new RegExp(pattern, 'gu'))) {
      const before = line.slice(0, index).split('|').at(-1)!.slice(-NEAR);
      const after = line
        .slice(index + found.length)
        .split('|')[0]!
        .slice(0, NEAR);
      if (!INSTITUTION.test(`${before}${found}${after}`)) return true;
    }
  return false;
};

/** Words before "ID" that make it a company's, a project's or a course's number ("Tax ID No. 45-1234567"). */
const WORK_ID =
  'tax|employer|employee|staff|student|project|order|customer|client|vendor|supplier|company|business|badge|user|member|licen[cs]e|certificate|certification|credential|exam|candidate|ticket|job|course|product|device|asset|case|contract|invoice|transaction|patent|grant|team|group|account|apple|google|adobe';
/** Names a number may stand further below, or in a table's column. */
export const LEVANT_ID_NAMES: readonly IdNaming[] = [
  label(
    `(?:unified )?national card(?: ${NUMBER_WORD})?|iraqi id(?: ${NUMBER_WORD})?`,
    /^\d{12}$/,
    /^[A-Z]{2}\d{7}$/,
  ),
  label(
    `(?:syrian|jordanian|palestinian|lebanese) id(?: ${NUMBER_WORD})?`,
    /^(?!0[1-9]\d{8}$)\d{9,12}$/,
  ),
  label(`national id(?: ${NUMBER_WORD})?`, /^(?:19|20)\d{10}$/),
  label(`national ${NUMBER_WORD}`, /^(?!020[378]|07)(?:[259]\d{9}|0\d{10}|[12](?:19|20)\d{9})$/),
  label(`(?:unrwa|unhcr)(?: ${NUMBER_WORD})?`, /^\d{8,11}$/, /^\d{3}-?\d{2}[A-Z]\d{5}$/),
  label(
    `(?<!(?:${WORK_ID})[ .]{1,2})(?:(?:my|your|personal|own|palestine|palestinian|jerusalem|israeli|applicant'?s?|passport (?:and|or|\\/)) )?id ${NUMBER_WORD}`,
    /^[489]\d{8}$/,
  ),
  label(`(?:tc )?kimlik(?: ${NUMBER_WORD})?`, /^[1-9]\d{10}$/),
  {
    name: '(?:رقم )?(?:ال)?بطاق[ةه] (?:ال)?(?:وطني[ةه]|موحد[ةه])|(?:ال)?رقم (?:ال)?وطني|رقم (?:ال)?هوي[ةه]',
    flags: 'gu',
    digits: /^(?!0[1-9]\d{8}$|07\d{9}$)(?:[489]\d{8}|\d{10,12})$/,
    // Morocco's card.
    letters: /^[A-Z]{1,3}\d{5,7}$/,
    beside: /(?!)/,
    common: 'heading',
  },
];
