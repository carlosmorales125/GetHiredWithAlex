import { asciiDigits } from '../../fill/field-labels';
import { FIRST, NO_DATE, NO_MONEY, NOT_COUNTED } from './african-maltese-ids';
import { any, END, label, NAMED_SAID, NUMBER_WORD } from './english-id-parts';
import { digits, NO_GULF_MONEY, numbered, said } from './gulf-ids';
import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of Morocco, Algeria, Tunisia, Libya, Mauritania and Somalia (sources in their packs), read as in
 * `levant-ids.ts`, in French, Arabic, English and Somali. No rule of a check digit is published for any, so a number
 * counts right after its name; with no name only Tunisia's tax number, whose letters nothing else has. The funds
 * ("CNSS", "CNAM", "NIRA") are employers too, "AMO" is project management, "RIP" a protocol and "Sahal" a first name:
 * after those a year, an amount or a count stays.
 */

/** From a name in French or English to its number: "n°", "numéro", "est le", "sous le matricule", a colon. */
const FR = `(?: (?:\\([^()\\d]{1,20}\\)|${any('(?:n°|nº|no\\.?|num\\.?|num(?:é|e)ro|number|matricule|immatriculation|inscription|sous|le|la|est|is|de|du|au|porte|lambar|tunisien(?:ne)?|marocaine?|alg(?:é|e)rien(?:ne)?|mauritanien(?:ne)?|libyen(?:ne)?|nationale?)')}))*[ \\t]{0,2}[:.|=–-]?[ \\t]?(?:${any('(?:n°|nº)')} ?)?`;
/** The same in Arabic; "عدد" is Tunisia's "number". */
const IS = '(?: ?(?:رقم|عدد|هو|هوّ|هي|تحت))*[ \\t]{0,2}[:：|/=–-]?[ \\t]?';
const NOT_ROUND = `${NOT_COUNTED}${NO_MONEY}${NO_GULF_MONEY}(?! ?(?:MAD|DH|DHS|HT|TTC|m2|m²|DZD|DA|TND|DT|LYD|MRU|MRO|SOS|درهم|أوقي|شلن|موظف|شخص|ملف|سن[ةه]|لسن[ةه]))`;
/** A run of digits in any groups, which may start with 0 and have a stroke before its key; never a date or years. */
const run = (least: number, most: number) =>
  `${NO_DATE}\\d(?:[ .-]?\\d| ?\\/ ?\\d){${least - 1},${most - 1}}${END}${NOT_ROUND}`;
/** Not an amount or a chart's account: "2 500 000", "41100000". */
const NOT_THOUSANDS = '(?!\\d{1,3}(?:[ .]\\d{3})*[ .]000(?!\\d)|\\d{2,5}000(?!\\d))';
/** Not a phone of an office named by its letters: "CNAM 01 40 27 20 00", "CNSS 0522547054", "CNAM : 71 104 200". */
const NO_OFFICE_PHONE = '(?!0\\d(?:[ .-]?\\d){7,8}(?!\\d)|\\d\\d \\d{3} \\d{3}(?!\\d))';
/** A code of letters and digits, three digits at least ("12/345678", "P00123456"). */
const FILE = `${NO_DATE}(?=[A-Z/-]*\\d[A-Z /-]*\\d[A-Z/-]*\\d)[A-Z\\d][A-Z\\d/-]{3,18}(?![\\p{L}\\d])${NOT_ROUND}`;
/** Morocco's card: one to three letters and five to seven digits. */
const MOROCCAN_CARD = `[A-Z]{1,3}[ -]?\\d{5,7}${END}`;
/** A phone as an account goes by it. */
const PHONE = `(?!0?[ -]?800)\\+?${NO_DATE}\\d(?:[ .-]?\\d){6,13}${END}${NOT_ROUND}`;
const OF_IDENTITY = "d['’ ]?identit(?:é|e)";
const NATIONAL = 'national(?:e)?';
/** The names of the national card, in French. */
const CARD = any(
  `(?:c\\.? ?i\\.? ?n\\.?(?: ?e\\.?)?|c\\.? ?n\\.? ?i\\.?(?: ?e\\.?)?|cnibe|carte ${NATIONAL}(?: ${OF_IDENTITY})?(?: (?:biom(?:é|e)trique|(?:é|e)lectronique))*|carte ${OF_IDENTITY}(?: ${NATIONAL})?(?: (?:biom(?:é|e)trique|(?:é|e)lectronique))*|pi(?:è|e)ce ${OF_IDENTITY})`,
);
/** Funds and offices with a person's number in them; each is also an employer. */
const FUNDS =
  '(?:CNSS|CNRPS|CNAM|CNAS|CASNOS|CNOPS|CIMR|RCAR|RAMED|AMO|PPR|SOM|DOTI|ANEM|ANAPEC|ANETI|RSU|IDCS)';
/** "CNSS n°", "CNAM matricule": the number is the person's, whatever it looks like. */
const NUMBER_NAMED = `(?: ${any('(?:n°|nº|num(?:é|e)ro|matricule|immatriculation|number)')}[ ]?[:.]?[ ]?)`;
const ACCOUNTS =
  '(?:inwi money|m-?wallet|cash plus|wafacash|bankily|bimbank|barid ?cash|masrvi|sedad|mobi ?cash|sadad|edfali|evc(?: ?plus)?|zaad|e-?dahab|premier wallet|flouci|sobflous|d17)';
const ARABIC_ACCOUNTS =
  // Each with the phones of its own country: the names are also words and other countries' companies.
  '(?:(?:(?:ال)?سداد|موبي ?كاش|ادفع ?لي)[ ]?[:：]?[ ]?(?=(?:\\+|00)?218|0?9[1-5](?:[ -]?\\d){7}(?!\\d))|(?:بنكيلي|مصرفي|السداد|بيم ?بنك)[ ]?[:：]?[ ]?(?=(?:\\+|00)?222|[2-4](?:[ .-]?\\d){7}(?!\\d))|(?:[إا]يفي ?سي(?: ?بلس)?|زاد|سهل)[ ]?[:：]?[ ]?(?=(?:\\+|00)?252|0?(?:[67]|90)(?:[ .-]?\\d){7,8}(?!\\d))|[أا]ورن?ج ?موني[ ]?[:：]?[ ]?(?=0|\\+))';
const SOMALI_ID = '(?:(?:tirsi(?:ga)?|lambarka|warqadda) )?e?aqoonsi(?:ga)?(?: qaranka)?';

const NAMED = new RegExp(
  '(?<![\\p{L}\\p{N}])(?:' +
    [
      // The national cards: letters and digits in Morocco, eight digits in Tunisia, nine to twelve elsewhere.
      `${CARD}${FR}(?:${MOROCCAN_CARD}|${run(8, 18)})`,
      `(?:رقم )?(?:ال|لل|[لب])?بطاق(?:[ةه]|تي) (?:ال)?(?:تعريف|وطني[ةه]|شخصي[ةه]|تعريفي[ةه])(?: (?:ال)?(?:\\p{L}+[ةه]|للتعريف|تعريف)){0,2}${IS}(?:${MOROCCAN_CARD}|${run(6, 12)})`,
      `(?:رقم )(?:ال)?بطاق(?:[ةه]|تي)${IS}(?:${MOROCCAN_CARD}|${run(6, 12)})`,
      `(?:رقم )?ب\\.? ?(?:ت\\.? ?و|و\\.? ?ت)\\.?${IS}(?:${MOROCCAN_CARD}|${run(8, 9)})`,
      // National numbers.
      `${any('(?:nin|nni)')}${FR}${run(10, 18)}`,
      `${any(`num(?:é|e)ro (?:${NATIONAL} )?d['’ ]?identification(?: (?:${NATIONAL}|unique|fiscale))*`)}${FR}${run(8, 18)}`,
      `${any(`(?:n°|nº) d['’ ]?identification(?: (?:${NATIONAL}|unique|fiscale))*`)}${FR}${run(8, 18)}`,
      `${any('identifiant unique')}${FR}${run(8, 12)}`,
      `(?:ال)?رقم (?:ال)?تعريف(?:ي)? (?:ال)?(?:وطني|جبائي|بنكي|بريدي)(?: (?:ال)?وحيد)?${IS}${run(8, 24)}`,
      `(?:ال)?رقم(?:ي)? (?:ال)?وطن[يى](?: (?:ال)?(?:ليبي|وحيد)| للتعريف)?${IS}${run(10, 18)}`,
      `(?:ال)?رقم (?:ال)?(?:جبائي|ضماني|مضمون|ضريبي)${IS}${run(6, 15)}`,
      `(?:ال)?معرف(?:ي)? (?:ال)?(?:وحيد|اجتماعي|جبائي)(?: (?:ال)?وحيد)?${IS}(?:${run(7, 12)}|\\d{7} ?\\/?[A-Z])`,
      said(
        '(?:(?:libyan|somali|somaliland|puntland|mauritanian|moroccan|algerian|tunisian) (?:national )?id(?:entity)?(?: card)?)',
        FILE,
      ),
      said('national identification number(?: \\(nin\\))?', digits(11)),
      said('nira(?: id)?', digits(11)),
      `${any(SOMALI_ID)}${FR}${run(7, 12)}`,
      // Social insurance, health and pension funds, public servants' and job seekers' numbers.
      // With a number's word on either side it is the person's; else it may be the fund's phone or an amount.
      `${any('(?:n°|nº|matricule|immatriculation|carte|inscription|identifiant|affiliation|affili(?:é|e)e?)')} (?:${any("(?:n°|à la|a la|au|l['’])")} ?)?${FUNDS}${FR}${run(6, 14)}`,
      `${FUNDS}(?:${NUMBER_NAMED}|${FR}${NO_OFFICE_PHONE}${NOT_THOUSANDS})${run(6, 14)}`,
      `${any("(?:n(?:°|º|um(?:é|e)ro) (?:de )?|assur(?:é|e)e? )(?:s(?:é|e)curit(?:é|e) sociale|social(?:e)?|d['’ ]?assur(?:é|e))")}${FR}${run(8, 14)}`,
      // Twelve digits in Algeria; nine after "NSS" may be a phone elsewhere.
      `NSS${FR}${run(11, 12)}`,
      `${any('(?:carte )?chifa')}${FR}${run(9, 12)}`,
      // With a fund's words after it: "رقم التسجيل في هيئة المهندسين" is a profession's register.
      `رقم (?:ال)?(?:انخراط|تسجيل|منخرط|ترسيم|تقييد)(?: (?:في|لدى|ب|ال))?(?: \\p{L}{2,20}){0,3} ?(?:ب|ل|ال|لل)?(?:ضمان|صندوق|تقاعد|حيط[ةه])(?: \\p{L}{2,20}){0,4}${IS}${run(5, 14)}`,
      `رقم (?:ال)?(?:انخراط|ترسيم)${IS}${run(5, 14)}`,
      `رقم (?:ال)?(?:منخرط|مضمون|مؤمن|[إا]حصاء)(?: (?:له|عليه|(?:ال)?اجتماعي))?${IS}${run(5, 14)}`,
      `(?:رقم |بطاق[ةه] )?(?:ال)?كنام${IS}${run(8, 12)}`,
      `بطاق[ةه] (?:ال)?شفاء${IS}${run(9, 12)}`,
      `(?:رقم )?(?:ال)?(?:بطاق[ةه] (?:ال)?(?:عسكري[ةه]|ناخب)|دفتر (?:ال)?عائلي)${IS}${run(4, 12)}`,
      `${any("(?:matricule militaire|livret de famille|carte d['’ ]?(?:é|e)lecteur|kaarka codbixinta)")}${FR}${run(5, 12)}`,
      `(?:رقم )?(?:ال)?ضمان (?:ال)?اجتماعي${IS}${run(6, 14)}`,
      `رقم (?:بطاق[ةه] )?(?:ال)?(?:شفاء|ت[أا]جير(?:ي)?|ت[أا]مين (?:ال)?صحي|صندوق (?:ال)?وطني للضمان)${IS}${run(6, 14)}`,
      `(?:رقم )?(?:كتيب|ورق[ةه]|قيد|دفتر) (?:ال)?عائل[ةه]${IS}${run(4, 12)}`,
      said('family (?:booklet|book|paper)', digits(4, 12)),
      `${any("(?:num(?:é|e)ro|n°|nº) d['’ ]?enr(?:ô|o)lement")}${FR}${run(6, 12)}`,
      `${any('(?:carte|titre) (?:de (?:s(?:é|e)jour|r(?:é|e)sident|r(?:é|e)fugi(?:é|e))|militaire|anem)')}${FR}${FILE}`,
      `بطاق[ةه] (?:ال)?[إا]قام[ةه]${IS}${FILE}`,
      // Tax numbers.
      `${any('(?:nif|(?:num(?:é|e)ro|identifiant|id|matricule) fiscale?)')}${FR}(?:${run(8, 20)}|\\d{7} ?\\/?[A-Z])`,
      `MF ?:? ?\\d{7} ?\\/?[A-Z]`,
      `I\\.?C\\.?E\\.?(?:${NAMED_SAID}| ?:? ?)\\d{15}${END}`,
      `${FIRST}(?:I\\.F\\.|IF) ?:? ?\\d{8}${END}`,
      `${FIRST}IF ?: ?\\d{7}${END}`,
      `(?:ال)?تعريف (?:ال)?جبائي${IS}${run(8, 20)}`,
      // In capitals: "tin" is a Vietnamese word.
      `TIN(?:${NAMED_SAID}| ?: ?)${NO_DATE}${digits(7, 10)}`,
      // Bank and postal accounts.
      `${any("(?:rib|rip|relev(?:é|e) d['’ ]?identit(?:é|e) bancaire)")}${FR}${run(20, 24)}`,
      `(?:ال)?هوي[ةه] (?:ال)?بنكي[ةه]${IS}${run(20, 24)}`,
      `${any('(?:compte )?ccp')}${FR}${NO_DATE}\\d{6,10}(?: ?\\/ ?| ?-| ${any('cl(?:é|e)')} | )\\d{2}${END}`,
      `CCP ?:? ?${NO_DATE}\\d{6,10} ?${any('cl(?:é|e)')} ?:? ?\\d{2}${END}`,
      `(?:${any('compte')} |رقم )CCP ?:? ?${run(8, 12)}`,
      // A bank and right after it an account, never a phone from 0.
      `${any('(?:attijariwafa bank|bmce|bmci|cih bank|al barid bank|jumhouria bank|(?:salaam|premier|ibs|amal|dahabshiil) bank)')}(?: ${any('(?:compte|account)')})?${FR}(?:(?!0)${run(10, 24)}|${run(15, 24)})`,
      `مصرف (?:ال)?(?:جمهوري[ةه]|تجار[ةه]|صحار[ىي]|وحد[ةه])${IS}(?:(?!0)${run(10, 24)}|${run(15, 24)})`,
      `${any('(?:lambarka )?koontada(?: bangiga)?')}${FR}${run(8, 16)}`,
      `(?:رقم )?حسابي (?:ال)?(?:بنكي|مصرفي)${IS}${run(8, 24)}`,
      `(?:رقم )?حساب(?:ي)?(?: (?:ال)?(?:بنكي|مصرفي))?(?: (?:في|لدى)(?: \\p{L}{2,15}){1,3})? رقم ?:? ?${run(8, 24)}`,
      `رقم حساب(?:ي)? (?:في|لدى)(?: \\p{L}{2,15}){1,3} ?:? ?${run(8, 24)}`,
      `(?:ال)?حساب(?:ي)? (?:ال)?جاري(?: (?:ال)?بريدي)?${IS}${run(6, 12)}`,
      `(?:رقم )(?:ال)?حساب(?:ي)?(?: (?:ال)?(?:بنكي|بريدي|مصرفي))?${IS}${run(8, 24)}`,
      `${any('compte(?: (?:bancaire|courant|postal|ccp))*')} ${any('(?:n°|nº|num(?:é|e)ro)')} ?:? ?${NOT_THOUSANDS}${run(8, 24)}`,
      `${any('(?:n°|nº|num(?:é|e)ro) de compte')}(?: [A-Z]{2,6})?${FR}${run(8, 24)}`,
      said('(?:bank )?account', digits(9, 16)),
      `${any('(?:baridi ?mob|(?:compte |carte )?e-?dinar|(?:carte )?edahabia)')}${FR}${run(16, 20)}`,
      `(?:بريدي ?موب|(?:ال)?بطاق[ةه] (?:ال)?ذهبي[ةه])${IS}${run(16, 20)}`,
      // Accounts that go by a phone: a colon, a number word or nothing between.
      `${any(`(?:compte |num(?:é|e)ro )?${ACCOUNTS}`)}(?: ${any('(?:account|wallet|service)')})?${FR}${PHONE}`,
      // These two are employers and a line of business too: only a phone from 0 or "+" after a colon or number word.
      `${any('(?:orange money|mobile money)')}(?:${NAMED_SAID}| ?: ?)(?=0|\\+)${PHONE}`,
      `${ARABIC_ACCOUNTS}${PHONE}`,
      `${any('sahal')}(?:(?:${NAMED_SAID}| ?: ?)(?=0?(?:9|6)|\\+)| (?=0?90|\\+252))${PHONE}`,
      `${any('merchant')}(?:${NAMED_SAID}| ?: ?)${NOT_THOUSANDS}\\d{5,7}(?=\\s*(?:$|[|,;)]))`,
      // Passports and driving licences.
      `${any('(?:passeport|baasaboor(?:ka)?(?: lambar)?|lambarka baasaboorka)')}${FR}[A-Z]{0,2} ?\\d{6,9}${END}`,
      `${any('(?:libyan|somali|mauritanian|moroccan|algerian|tunisian) passport')}${FR}[A-Z]{0,2} ?\\d{6,9}${END}`,
      numbered('passport', `[A-Z]{0,2} ?\\d{6,9}${END}`),
      `(?:رقم )?(?:ال)?جواز(?: (?:ال)?سفر)?${IS}[A-Z]{0,2} ?\\d{6,9}${END}`,
      `${any('(?:permis de conduire|liisanka(?: darawalnimada)?)')}${FR}${FILE}`,
      `${any('permis')} (?:n°|nº) ?\\d{2}\\/\\d{6}${END}`,
      `(?:رقم )(?:ال)?رخص[ةه](?: (?:ال)?(?:سياق[ةه]|قياد[ةه])${IS}| ?[:：] ?)${FILE}`,
    ].join('|') +
    ')',
  'u',
);
/** Tunisia's tax number: seven digits, a key letter, two letters of kinds and three digits. */
const TUNISIAN_TAX =
  /(?<![\p{L}\p{N}])(?<!(?:[Pp]art|[Oo]rder|[Ii]tem|[Ll]ot|[Cc]ommande)(?: no\.?| n°| number)? ?:? ?)\d{7} ?\/? ?[A-HJ-NP-TV-Z] ?\/? ?[ABDNP] ?\/? ?[CEMNP] ?\/? ?\d{3}(?![\p{L}\d])/u;

/** A card or national number by its form, beside the nationality: "Marocain | BK123456", "Libyan, 119901234567". */
const BESIDE_NATIONALITY =
  /(?<!\p{L})(?:(?:marocaine?|moroccan|مغربي[ةه]?) ?[|,،;] ?[A-Z]{1,2} ?\d{5,6}|(?:libyan|libyen(?:ne)?|ليبي[ةه]?) ?[|,،;] ?[12](?:19|20)\d{9})(?![\p{L}\d])/iu;

/** An IBAN of these countries by its form, also with a wrong check digit (a slip of the pen). */
const IBAN = /(?<![\p{L}\p{N}])(?:TN59|LY\d\d|MR\d\d|SO\d\d)(?: ?\d){19,23}(?![\p{L}\d])/u;

/** Whether a line names an ID number or account of the six countries with its number. */
export const namesMaghrebId = (written: string): boolean => {
  const line = asciiDigits(written);
  return (
    NAMED.test(line) || TUNISIAN_TAX.test(line) || BESIDE_NATIONALITY.test(line) || IBAN.test(line)
  );
};

/** Names a number may stand further below, or in a table's column. */
export const MAGHREB_ID_NAMES: readonly IdNaming[] = [
  label(`(?:n° )?cine?(?: ${NUMBER_WORD}| n°)?`, /^[01]\d{7}$/, /^[A-Z]{1,3}\d{5,7}$/),
  label(`(?:n° )?nni`, /^\d{10}$/),
  label(`rib|rip`, /^\d{20,24}$/),
  label(`(?:n° )?nin`, /^\d{18}$/),
  label(`nira(?: id)?`, /^\d{11}$/),
  label(`(?:compte )?ccp`, /^\d{8,12}$/),
  label(`matricule fiscale?`, /(?!)/, /^\d{7}[A-Z]{1,3}\d{0,3}$/),
  {
    name: '(?:رقم )?(?:ال)?بطاق[ةه] (?:ال)?(?:تعريف )?(?:ال)?وطني[ةه]|ب\\.?ت\\.?و',
    flags: 'gu',
    digits: /^[01]\d{7}$/,
    letters: /^[A-Z]{1,3}\d{5,7}$/,
    beside: /(?!)/,
    common: 'heading',
  },
];
