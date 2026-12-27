import { CAPS_NAME, FRENCH_SHAPES, groupWindows, inGroups, luhn } from './id-text';
import type { IdNaming } from './spanish-ids';

/**
 * The IDs and accounts of France, Monaco, Ivory Coast, Senegal, Canada, Haiti, Cameroon, Gabon, Mali,
 * Burkina Faso, the two Congos, Benin, Togo, Niger, Chad, Guinea, the Central African Republic,
 * Madagascar, Seychelles, Vanuatu, Burundi, Rwanda, Djibouti and the Comoros (sources in their packs): rows for the scan of `spanish-ids.ts`, and the numbers read by their shape or check digits.
 */

/** "n°", "no", "numéro", "matricule": how French writes "number", with what may follow it. */
const NUMBER = '(?:num[ée]ro|num\\.|n\\.?\\s?[º°o]\\.?|matricule|#)';
const NUMBER_OF = `${NUMBER} ?(?:de la |de l['’]|de |du |d['’])?`;

/**
 * Phones of these countries that stand beside an employer's name as often as an ID ("CNPS,
 * 0701020304"). Canada's ten digits are read by each row, since a Haitian tax number has ten too.
 * The eight and nine digits of Central Africa, Mali and Burkina Faso are let off only grouped (`FRENCH_PHONE`).
 */
const PHONES = [
  FRENCH_SHAPES.fr,
  FRENCH_SHAPES.mc,
  FRENCH_SHAPES.ci,
  FRENCH_SHAPES.sn,
  FRENCH_SHAPES.ht,
].flat();
const notPhone = (digits: RegExp) => ({
  test: (text: string) => digits.test(text) && !PHONES.some((shape) => shape.test(text)),
});

/**
 * A phone of those countries as it is written ("27 22 44 55 66", "77 123 45 67", "+33 6 12 34 56 78"),
 * for the names with `strict`: a part of one is no ID either.
 */
export const FRENCH_PHONE =
  '(?:\\+\\(?\\d(?:[ ().-]{0,3}\\d){7,13}|(?<!\\d[ .-]?)(?:(?:0\\d|2[157])(?:[ .-]?\\d\\d){4}|(?:7[025-8]|3[0236])[ .-]?\\d{3}(?:[ .-]?\\d\\d){2}|' +
  // Central Africa, Mali and Burkina Faso: eight and nine digits are as often an ID's, so only grouped as
  // phones are ("6 71 23 45 67", "671 23 45 67", "077 28 01 50", "081 234 56 78", "76 12 34 56").
  '6[ .-][25-9]\\d(?:[ .-]\\d\\d){3}|(?:0(?:1\\d|6[0256]|7[4-7])|6[25-9]\\d|2[234]\\d)(?:[ .-]\\d\\d){3}|(?:0\\d{1,2}|22)[ .-]\\d{3}(?:[ .-]\\d\\d){2}|(?:0[1-7]|[2-9]\\d)(?:[ .-]\\d\\d){3}|' +
  // Rwanda's and Madagascar's: "0788 123 456", "020 22 421 19".
  '07[2389]\\d[ .-]\\d{3}[ .-]\\d{3}|0(?:20|3[23478])[ .-]\\d\\d[ .-]\\d{3}[ .-]\\d\\d))(?![\\p{L}\\d])';

/**
 * A count of things ("250 000 salariés", "3 000 000 de bénéficiaires") or an amount in francs, for the
 * same names: any word in small letters after the number counts, but for one that goes with a card.
 */
export const FRENCH_COUNT =
  "(?<!\\d[., ]?)(?:\\d{1,3}(?:[., ]\\d{3})+|\\d{1,9})(?!\\d) ?(?:(?:de |d['’])?(?!(?:d[ée]livr|[ée]tabli|[ée]mis|obtenu|vala?i?[bd]|expir|depuis)\\p{L}*)\\p{Ll}{3}|F ?CFA|XOF|HTG)";

/** Born in Corsica, without the key. */
const CORSICAN_NIR = /^[1-478]\d{4}2[AB]\d{6}$/;
const FIVE_OR_MORE = /^\d{5,}$/;
const SIX_OR_MORE = /^\d{6,}$/;
/** A Social Insurance Number: nine digits, but no round amount ("SIN 250 000 000 DE DEUDA"). */
const SIN = /^(?!\d{3}0{6}$)\d{9}$/;

/**
 * A US provider's public NPI, which nurses and doctors put on a resume: ten digits from 1 or 2 with
 * Luhn's check digit after the prefix 80840 (the CMS's rule). Benin's NPI has no published length.
 */
const isUsProvider = (digits: string) => /^[12]\d{9}$/.test(digits) && luhn(`80840${digits}`);
/**
 * Benin's NPI and CIP with a colon or a number word: what follows is that number, though it may look
 * like a phone ("NPI : 01 23 45 67 89", "N° CIP 0123456789").
 */
export const NAMED_NUMBER =
  /(?<![\p{L}\p{N}])(?:(?:num[ée]ro|n\.?\s?[°ºo]\.?) ?(?:de |du )?(?:NPI|CIP) ?:? ?|(?:NPI|CIP)(?: ?\([A-Z]{2,8}\))? ?(?:: ?|(?:num[ée]ro|n\.?\s?[°ºo]\.?) ?:? ?))$/iu;
/** A US provider's valid NPI with its name is public: taken out, so that no phone beside it is read as the ID. */
const US_PROVIDER =
  /(?<![\p{L}\p{N}])NPI(?: ?(?:[Nn]umber|[Nn]o\.?|#))? ?[:#]? ?([12]\d{9})(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])([12]\d{9}) ?\(NPI\)/gu;
export const withoutUsProvider = (line: string) =>
  line.includes('NPI')
    ? line.replace(US_PROVIDER, (found, after?: string, before?: string) =>
        isUsProvider((after ?? before)!) ? ' ' : found,
      )
    : line;
const NPI: { test: (text: string) => boolean } = {
  // No round figure ("Launched NPI 1250000000").
  test: (text) => /^\d{8,18}$/.test(text) && !/0{5}$/.test(text) && !isUsProvider(text),
};

/** The names of IDs and accounts in Arabic (Chad's; other countries' too), spelled as people write them. */
const ARABIC_ID = [
  'الرقم الوطني',
  'رقم التعريف(?: الوطني)?',
  '(?:رقم )?بطاق[ةه] (?:(?:ال)?هوي[ةه]|(?:ال)?تعريف|[إا]ثبات الهوي[ةه])(?: (?:ال)?وطني[ةه])?',
  '(?:رقم )?البطاق[ةه] (?:الوطني[ةه]|الشخصي[ةه])',
  'رقم (?:وثيق[ةه] )?الهوي[ةه](?: الوطني[ةه])?',
  'رقم بطاق[ةه] (?:الناخب|ال[إا]قام[ةه])',
  'رقم تصريح ال[إا]قام[ةه]',
  '(?:رقم )?جواز (?:ال)?سفر',
  '(?:رقم )?رخص[ةه] (?:ال)?(?:قياد[ةه]|سياق[ةه])',
  // Without "number" it is the fund, an employer.
  'رقم الضمان الاجتماعي',
  'الضمان الاجتماعي رقم',
  'الرقم (?:الضريبي|الجبائي)',
  'رقم (?:ال)?حساب(?: (?:ال)?(?:بنكي|مصرفي))?',
].join('|');

export const FRENCH_ID_NAMES: readonly IdNaming[] = (() => {
  const caps = (...names: string[]) => names.map(CAPS_NAME).join('|');
  const card =
    "carte (?:nationale )?d['’]identit[ée](?: nationale)?|pi[èe]ce d['’]identit[ée](?: \\(cni\\))?|cnie";
  const nation =
    '(?: (?:ivoirien|s[ée]n[ée]galais|fran[çc]ais|canadien|ha[ïi]tien|mon[ée]gasque|camerounais|gabonais|malien|burkinab[èe]|b[ée]ninois|togolais|nig[ée]rien|tchadien|guin[ée]en|centrafricain)(?:ne|e)?)?';
  const FUNDS =
    'cnps|cmu|ipres|css|ona|ofatma|cnss|cnamgs|inps|amo(?:/canam)?|canam|inpp|inss|onem|camu|inam|amu|ramu|arch|anpe|onape|cnaps|ostie|anefip|cnsps';
  const wallet =
    "(?:orange money|airtel money|m-?pesa|coris money|flooz|t-?money|mixx by yas|celtiis cash|sama money|mtn (?:momo|money|mobile money)|moov money|mobile money|free money|wave|m['’]?vola|lumicash|ecocash|d-money|waafi|huri money|holo)";
  return [
    // Social security funds and health cover, whose numbers' lengths no source gives (CNPS, IPRES,
    // CSS, ONA, OFATMA), or only a search result (CMU). With a number word, any five digits or more.
    {
      name: `(?:num[ée]ro )?(?:${FUNDS}) (?:est|porte) le(?: ${NUMBER})?|${NUMBER_OF}(?:${FUNDS}|mfp|cps)|(?:(?:${FUNDS}) ${NUMBER}|(?:cnps|ipres|ofatma|rssb|vnpf|cnsps|spf|csr) number)|carte (?:cnamgs|amo|aes|cib-aes|inam|amu|ramu|arch|lepi|anpe|onape|mfp|ostie|anefip)(?: ${NUMBER})?|cib-aes`,
      flags: 'giu',
      digits: /^\d{5,15}$/,
      beside: /^\d{5,15}$/,
      value: /^(?!0\d{9}$)\d{5,15}$/,
      common: 'heading',
    },
    // The bare names are employers. "CSS" (style sheets), "ONA" and "OFATMA" never count alone.
    {
      name: caps(
        'CNPS',
        'IPRES',
        'CNSS',
        'CNAMGS',
        'INPS',
        'CANAM',
        'CAMU',
        'INPP',
        'ONEM',
        'INAM',
        'RAMU',
      ),
      strict: true,
      written: /^\d{4} \d{4}$/,
      flags: 'gu',
      // Benin's CNSS number has fourteen (a student's thesis).
      digits: notPhone(/^\d{6,14}$/),
      beside: notPhone(/^\d{6,14}$/),
      common: 'heading',
    },
    // The same for the seven countries of `NAMED_CODE`, but no phone from 0 and no round amount
    // ("CNaPS : 020 22 421 19", "RSSB : 12 000 000").
    {
      name: caps('CNaPS', 'OSTIE', 'CNSPS', 'VNPF', 'RSSB'),
      strict: true,
      besidePhones: true,
      written: /^\d{4} \d{4}$/,
      flags: 'gu',
      digits: notPhone(/^(?!0\d{9}$|\d+0{5}$)\d{6,14}$/),
      beside: notPhone(/^(?!0\d{9}$|\d+0{5}$)\d{6,14}$/),
      common: 'heading',
    },
    // Also a client's side of a project ("assistance à maîtrise d'ouvrage").
    {
      // And a university, or urgent medical care.
      name: caps('AMO', 'AMU'),
      strict: true,
      besidePhones: true,
      flags: 'gu',
      digits: notPhone(/^\d{8,13}$/),
      beside: notPhone(/^\d{8,13}$/),
      common: 'heading',
    },
    // Cameroon's taxpayer number: a letter, twelve digits (eleven in one example) and a letter; the
    // Republic of the Congo's a letter and sixteen. Also Northern Illinois University.
    {
      name: `${caps('NIU')}|${NUMBER_OF}(?:niu|contribuable)|taxpayer(?:['’]s)? (?:identification )?number|unique identifier number`,
      strict: true,
      flags: 'giu',
      // Togo's has twelve (unverified).
      digits: /^(?:\d{12}|\d{16,17})$/,
      beside: /^\d{12,17}$/,
      letters: /^[A-Z]\d{11,12}[A-Z]?$/,
      common: 'word',
    },
    // The identifier behind Cameroon's card (seventeen digits), Burkina Faso's twelve and Guinea's fifteen.
    {
      name: `(?:${NUMBER_OF})?(?:identifiant (?:unique(?: national)?|national unique)|identification unique)(?: [ée]lectronique| du contribuable)?`,
      strict: true,
      flags: 'giu',
      digits: /^(?:\d{12}|\d{15,17})$/,
      beside: /^(?:\d{12}|\d{15,17})$/,
      // The same words name Cameroon's taxpayer number.
      letters: /^[A-Z]\d{11,12}[A-Z]?$/,
      common: 'heading',
    },
    // Benin's NPI, and the CIP that shows it, whose length no source gives; Guinea's has eighteen signs:
    // sex, year and month of birth, place, four letters or digits, and a key.
    {
      name: `(?:${NUMBER_OF})?${caps('NPI')}(?: ?\\([A-Z]{2,8}\\))?|num[ée]ro personnel d['’]identification|${NUMBER_OF}identification personnel(?:le)?`,
      strict: true,
      flags: 'giu',
      besidePhones: true,
      digits: NPI,
      beside: NPI,
      value: NPI,
      letters: /^[12]\d{2}(?:0[1-9]|1[0-2])\d{7}[A-Z\d]{4}\d{2}$/,
      common: 'heading',
    },
    // Also a medicine's code in France (seven or thirteen digits) and a rule of trade.
    {
      name: `${caps('CIP')}|certificat d['’]identification personnelle`,
      strict: true,
      besidePhones: true,
      flags: 'giu',
      digits: /^(?!\d+0{5}$)\d{10}$/,
      beside: /^(?!\d+0{5}$)\d{9,12}$/,
      common: 'heading',
    },
    // Rwanda's nine digits below "TIN" or in its column (`NAMED_CODE` reads the line).
    { name: caps('TIN'), flags: 'gu', digits: /^\d{9}$/, beside: /^\d{9}$/, common: 'heading' },
    // Gabon's: two signs, four digits and the date of birth. The Comoros' planned one has ten digits, as
    // Poland's tax number (`COMORIAN_NIP`): here only in a table's column or below the name.
    {
      name: `${caps('NIP')}|(?:${NUMBER_OF})?identification personnel(?:le)?`,
      strict: true,
      flags: 'giu',
      digits: /^(?:\d{10}|\d{14})$/,
      onLine: /^\d{14}$/,
      beside: /^\d{14}$/,
      letters: /^[A-Z\d]{2}\d{12}$/,
      common: 'heading',
    },
    // Mali's fourteen digits and a letter. "Nina" is a given name.
    {
      name: caps('NINA'),
      flags: 'gu',
      digits: /^\d{14}$/,
      beside: /^\d{13,15}$/,
      letters: /^\d{14}[A-Z]$/,
      common: 'heading',
    },
    // Burkina Faso's card: a letter and seven or eight digits; and its tax number: eight digits and a letter.
    {
      name: `${caps('CNIB')}|(?:${NUMBER_OF})?cnib`,
      strict: true,
      flags: 'giu',
      digits: /^\d{8}$/,
      // Benin's card has the name too.
      beside: /^\d{7,10}$/,
      letters: /^[A-Z]\d{7,8}$/,
      common: 'word',
    },
    {
      name: `${caps('IFU')}|${NUMBER_OF}ifu|identifiant financier unique`,
      strict: true,
      flags: 'giu',
      digits: /^\d{13}$/,
      beside: /^(?:\d{8}|\d{13})$/,
      letters: /^\d{8}[A-Z]$/,
      written: /^\d{4} \d{4}$/,
      common: 'heading',
    },
    // Also Carnegie Mellon University.
    {
      name: caps('CMU'),
      strict: true,
      flags: 'gu',
      digits: /^\d{13}$/,
      beside: /^\d{13}$/,
      common: 'heading',
    },
    {
      name: `${NUMBER_OF}(?:assur[ée](?: social)?|allocataire|immatriculation)(?: (?:[àa] )?(?:la |l['’])?(?:cnps|ipres|css|ona|ofatma|caf|cnss|cnamgs|inps|canam|s[ée]curit[ée] sociale))?`,
      strict: true,
      flags: 'giu',
      digits: /^(?:\d{13}|\d{15})$/,
      beside: /^\d{6,15}$/,
      common: 'heading',
    },
    // France's NIR with or without its key, and what Ivory Coast calls the CMU number.
    {
      name: `${NUMBER_OF}(?:s[ée]curit[ée] sociale|s[ée]cu|carte vitale|insee|ss)`,
      flags: 'giu',
      letters: CORSICAN_NIR,
      digits: /^(?:\d{13}|\d{15})$/,
      beside: /^\d{6,15}$/,
      value: /^(?:\d{13}|\d{15})$/,
    },
    // The bare names are employers and software ("SESAM-Vitale").
    {
      name: 's[ée]curit[ée] sociale|s[ée]cu|carte vitale',
      strict: true,
      flags: 'giu',
      letters: CORSICAN_NIR,
      digits: /^(?:\d{13}|\d{15})$/,
      beside: /^(?:\d{13}|\d{15})$/,
      value: /^(?:\d{13}|\d{15})$/,
      common: 'heading',
    },
    // Also near infrared.
    {
      name: caps('NIR', 'NSS'),
      flags: 'gu',
      letters: CORSICAN_NIR,
      digits: /^(?:\d{13}|\d{15})$/,
      beside: /^(?:\d{13}|\d{15})$/,
      common: 'heading',
    },
    // Ivory Coast's NNI has eleven digits, Senegal's NIN thirteen or fourteen, with a letter fifth
    // since 2012 ("1 G01 1985 00654": `holdsNin`); Haiti's older card seventeen or fourteen.
    {
      name: `(?:num[ée]ro|n\\.? ?[°ºo]\\.?) national d['’]identi(?:fication|t[ée])|${NUMBER_OF}identification nationale`,
      flags: 'giu',
      digits: /^(?:\d{11}|\d{13,14}|\d{17})$/,
      beside: /^\d{10,17}$/,
      value: /^\d{10,17}$/,
      letters: /^[12][A-Z]\d{10,12}$/,
    },
    {
      // Chad's has no published length.
      name: caps('NNI'),
      strict: true,
      flags: 'gu',
      digits: /^\d{10,11}$/,
      beside: /^\d{10,14}$/,
      value: /^\d{10,14}$/,
      common: 'word',
    },
    {
      name: caps('NIN'),
      strict: true,
      flags: 'gu',
      digits: /^(?:\d{13,14}|\d{17})$/,
      beside: /^(?:\d{10,11}|\d{13,14}|\d{17})$/,
      value: /^(?:\d{13,14}|\d{17})$/,
      letters: /^[12][A-Z]\d{10,12}$/,
      common: 'word',
    },
    // The cards. Ivory Coast's: a letter and ten digits, or one or two letters and nine; Senegal's
    // has the NIN; France's old one twelve digits (its new one: `CARD_CODE`).
    {
      name: `(?:cni|carte d['’]identit[ée]) porte le num[ée]ro|${caps('CNI')}|(?:${NUMBER_OF})?(?:${card})${nation}|nic (?:no\\.?|number)`,
      strict: true,
      flags: 'giu',
      digits: /^(?:\d{12,14}|\d{17})$/,
      // Niger's older card has seven digits.
      beside: /^\d{7,17}$/,
      value: /^(?:\d{7,9}|\d{12,14}|\d{17})$/,
      letters: /^(?:[A-Z]{1,2}\d{7,10}|[12][A-Z]\d{10,12})$/,
      common: 'word',
    },
    {
      name: 'carte consulaire|(?:titre|carte) de s[ée]jour|carte de r[ée]sident(?:e)?(?: permanent)?|certificat de r[ée]sidence|resident card',
      flags: 'giu',
      digits: /^\d{10}$/,
      beside: SIX_OR_MORE,
      letters: /^(?:[A-Z]{1,2}\d{7,10}|\d{10})$/,
      common: 'heading',
    },
    // The DR Congo's identity card; eleven digits (unverified).
    {
      name: `(?:carte|num[ée]ro|n\\.? ?[°ºo]\\.?)(?: d['’]| )[ée]lecteur|voter(?:['’]?s)?(?: id| identification)? (?:card|number)|${NUMBER_OF}national|${caps('NN')}`,
      strict: true,
      flags: 'giu',
      digits: /^\d{10,11}$/,
      beside: SIX_OR_MORE,
      value: /^\d{10,11}$/,
      letters: /^[A-Z]{1,2}\d{7,10}$/,
      common: 'word',
    },
    // The cards in English ("National identity card No. 123456789").
    {
      name: `(?:carte (?:(?:nationale )?d['’]identit[ée] )?|cni )biom[ée]trique(?: aes)? ${NUMBER}|(?:national )?(?:identity|id) card ${NUMBER}|(?:cni|passeport|carte d['’]identit[ée]) valide,? ${NUMBER}`,
      flags: 'giu',
      digits: /^\d{8,13}$/,
      beside: SIX_OR_MORE,
      letters: /^[A-Z]{1,2}\d{7,10}$/,
      common: 'heading',
    },
    // The names in Arabic: any number right beside one, or below it.
    {
      name: `(?:${ARABIC_ID})(?: ?\\((?:NNI|CNI|NIF|CNPS)\\))?(?: رقم)?`,
      flags: 'giu',
      beside: SIX_OR_MORE,
      value: SIX_OR_MORE,
      letters: /^[A-Z]{1,2}\d{6,9}$/,
      common: 'heading',
    },
    // The tax number there: a letter, seven digits and a letter.
    {
      name: `${NUMBER_OF}imp[ôo]ts?`,
      flags: 'giu',
      digits: /^\d{7}$/,
      beside: /^\d{7,9}$/,
      letters: /^[A-Z]\d{7}[A-Z]?$/,
      common: 'heading',
    },
    // Below its name, or in its column; right after it, `NAMED_LUSOPHONE_ID` reads any code.
    {
      name: `(?:${NUMBER_OF})?passeport(?: c[ée]d[ée]ao)?${nation}`,
      strict: true,
      flags: 'giu',
      digits: /^\d{9}$/,
      beside: notPhone(/^\d{7,9}$/),
      letters: /^(?:[A-Z]{1,3}\d{6,9}|\d{2}[A-Z]{2}\d{5})$/,
      common: 'heading',
    },
    {
      name: `${NUMBER_OF}permis(?: de conduire)?|(?:permis de conduire|${card})${nation} ${NUMBER}|${NUMBER_OF}neph|${caps('NEPH')}`,
      flags: 'giu',
      digits: /^\d{12}$/,
      beside: FIVE_OR_MORE,
      value: /^(?!0\d{9}$)\d{7,15}$/,
      letters: /^[A-Z]\d{9,12}$/,
      common: 'heading',
    },
    {
      name: `permis de conduire${nation}`,
      strict: true,
      flags: 'giu',
      digits: /^\d{12}$/,
      beside: notPhone(/^\d{7,15}$/),
      letters: /^[A-Z]\d{9,12}$/,
      common: 'heading',
    },
    // The tax numbers: France's thirteen digits, Haiti's ten ("003-456-789-1").
    {
      name: `${NUMBER_OF}(?:identification fiscale|immatriculation fiscale|fiscal(?: de r[ée]f[ée]rence)?|spi)|matricule fiscale?|identifiant fiscal`,
      flags: 'giu',
      digits: /^(?:00\d{8}|\d{13})$/,
      value: /^(?:\d{10}|\d{13})$/,
    },
    // Ivory Coast's has seven digits and a letter, whatever stands between them.
    {
      name: `compte contribuable|${NUMBER_OF}ncc|${caps('NCC')}`,
      strict: true,
      flags: 'giu',
      digits: /^\d{7}$/,
      beside: /^\d{7}$/,
      letters: /^\d{7}[A-Z]$/,
      common: 'heading',
    },
    // Senegal's: seven digits, or nine with zeros first, and three signs more ("3067221 2G2").
    {
      name: caps('NINEA'),
      strict: true,
      flags: 'gu',
      digits: /^(?:\d{7}|00\d{7})$/,
      beside: /^(?:\d{7,8}|00\d{7,8})$/,
      letters: /^(?:00)?\d{7}[0-2][A-Z]\d$/,
      common: 'heading',
    },
    {
      name: `${caps('NINU', 'CINU')}|(?:${NUMBER_OF})?identification nationale unique|carte d['’]identification nationale(?: unique)?`,
      flags: 'giu',
      digits: /^\d{10}$/,
      beside: /^\d{10}$/,
      value: /^\d{10}$/,
      common: 'heading',
    },
    // "CIN" is Morocco's identity card and India's company number too, and "CIN 3" a diagnosis.
    {
      name: `${caps('CIN')}|carte d['’]identification nationale(?: unique)?`,
      strict: true,
      flags: 'giu',
      // Madagascar's has twelve (unverified).
      digits: /^(?:\d{12}|\d{14}|\d{17})$/,
      beside: /^(?:\d{12}|\d{14}|\d{17})$/,
      value: /^(?:\d{12}|\d{14}|\d{17})$/,
      letters: /^[A-Z]{1,2}\d{6}$/,
      common: 'heading',
    },
    // Monaco's funds, whose numbers' length no source gives.
    {
      name: `${NUMBER_OF}(?:des )?(?:ccss|car|cmrc|camti|carti|caisses sociales)`,
      flags: 'giu',
      digits: FIVE_OR_MORE,
      beside: FIVE_OR_MORE,
      value: FIVE_OR_MORE,
      common: 'heading',
    },
    // France's number of a foreigner and of a jobseeker.
    {
      name: `${NUMBER_OF}(?:[ée]tranger|agdref|demandeur d['’]emploi|france travail|p[ôo]le emploi)|identifiant (?:france travail|p[ôo]le emploi)|${caps('AGDREF')}`,
      flags: 'giu',
      digits: /^\d{10}$/,
      beside: SIX_OR_MORE,
      letters: /^\d{7}[A-Z]$/,
      common: 'heading',
    },
    // Accounts. A mobile money account's number is the phone's; the bare names are employers.
    {
      name: `(?:${NUMBER_OF})?compte (?:bancaire|courant|ch[èe]ques?|(?:d['’])?[ée]pargne)|${NUMBER_OF}compte`,
      flags: 'giu',
      digits: /^\d{9,23}$/,
      beside: /^\d{7,23}$/,
      value: /^\d{7,23}$/,
      account: true,
      common: 'heading',
    },
    {
      name: `(?:${NUMBER_OF}|compte )${wallet}`,
      flags: 'giu',
      // The Comoros' phones have seven digits.
      digits: /^\d{7,13}$/,
      beside: /^\d{7,13}$/,
      value: /^\d{7,13}$/,
      account: true,
      common: 'heading',
    },
    {
      name: `${caps('RIB')}|[Rr]elev[ée] d['’]identit[ée] bancaire`,
      flags: 'gu',
      digits: /^\d{20,23}$/,
      beside: /^\d{10,23}$/,
      account: true,
    },
    // Canada. "Sin" is Spanish for "without" and "NAS" a disk: in capitals, right beside nine digits.
    {
      name: `${caps('SIN', 'NAS')}`,
      flags: 'gu',
      digits: SIN,
      beside: SIN,
      value: SIN,
      common: 'heading',
    },
    {
      name: `social insurance(?: (?:number|no\\.?|#))?|(?:${NUMBER_OF}|carte d['’])assurance sociale`,
      flags: 'giu',
      digits: SIN,
      beside: /^\d{9}$/,
      value: SIN,
    },
    // Ontario's ten digits, and Quebec's four letters and eight digits (unverified).
    {
      name: `health card(?: (?:number|no\\.?|#))?|(?:${NUMBER_OF}|carte d['’])assurance[ -]maladie|${caps('OHIP', 'RAMQ')}`,
      flags: 'giu',
      digits: /^\d{10}$/,
      beside: /^\d{10}$/,
      written: /^\d{4}[ -]\d{3}[ -]\d{3}$/,
      value: /^\d{10}$/,
      letters: /^[A-Z]{4}\d{8}$/,
      common: 'heading',
    },
    // The immigration service's client number, eight or ten digits (unverified). A North American
    // phone never starts with 0 or 1: the University of California, Irvine, is a UCI too.
    {
      name: `${caps('UCI', 'IUC')}|[Uu]nique [Cc]lient [Ii]dentifier|[Ii]dentificateur unique de client`,
      strict: true,
      flags: 'gu',
      digits: /^\d{8}$/,
      beside: /^(?:\d{8}|[01]\d{9})$/,
      written: /^\d{4}-\d{4}$|^\d{2}-\d{4}-\d{4}$/,
      common: 'heading',
    },
    {
      name: "(?:pr|permanent resident) card(?: (?:number|no\\.?|#))?|(?:work|study) permit (?:number|no\\.?|#)|num[ée]ro de permis (?:de travail|d[’']études)",
      flags: 'giu',
      digits: /^\d{8,10}$/,
      letters: /^[A-Z]{1,2}\d{7,10}$/,
      common: 'heading',
    },
    {
      name: `transit (?:number|no\\.?|#)|${NUMBER_OF}transit`,
      flags: 'giu',
      digits: /^\d{5}$/,
      beside: /^\d{5}$|^\d{12,17}$/,
      account: true,
      common: 'heading',
    },
  ];
})();

/** The parts of a NIR: sex, year, month, department, commune, order and key ("1 85 05 78 006 084 36"). */
const NIR =
  /(?<![\p{L}\p{N}+])(?<!\d[ .-])([1-478])[ .-]?(\d{2})[ .-]?(\d{2})[ .-]?(\d{2}|2[ABab])[ .-]?(\d{3})[ .-]?(\d{3})(?:[ ./-]{0,3}(\d{2}))?(?![\p{L}\p{N}]|[ .-]\d)/gu;
const NIR_NAME =
  /(?<!\p{L})(?:s[ée]curit[ée] sociale|s[ée]cu|carte vitale|(?:num[ée]ro|n[°o]) ss|INSEE|NIR)(?!\p{L})/iu;
/**
 * France's NIR (numéro de sécurité sociale): thirteen signs and a key, 97 less the number modulo 97,
 * where Corsica's 2A and 2B count as 19 and 18 (fr.wikipedia "Numéro de sécurité sociale en France").
 * With a right key, or for someone born in Corsica, it is refused anywhere; otherwise only near its
 * name.
 */
const holdsNir = (line: string) => {
  const named = NIR_NAME.test(line);
  return [...line.matchAll(NIR)].some(([, sex, year, month, department, commune, order, key]) => {
    const at = Number(month);
    if (at === 0 || (at > 12 && at < 20 && at !== 13) || (at > 42 && at < 50)) return false;
    // Nothing else is written with 2A or 2B there.
    if (named || /\p{L}/u.test(department!)) return true;
    if (key === undefined) return false;
    const place = department!.toUpperCase().replace('2A', '19').replace('2B', '18');
    return 97 - (Number(`${sex}${year}${month}${place}${commune}${order}`) % 97) === Number(key);
  });
};

/** A RIB's letters as digits: A to I and J to R are 1 to 9, S to Z 2 to 9 (fr.wikipedia "Clé RIB"). */
const RIB = /(?<![\p{L}\p{N}])(\d{5})([ .-]?)(\d{5})\2([A-Z\d]{11})\2(\d{2})(?![\p{L}\p{N}])/gu;
/**
 * A French or Monegasque account number: bank and branch (five digits each), account (eleven letters
 * or digits) and a key, 97 less (89 bank + 15 branch + 3 account) modulo 97. Payment details.
 */
const holdsRib = (line: string) =>
  [...line.matchAll(RIB)].some(([, bank, , branch, written, key]) => {
    const account = written!.replace(/[A-Z]/g, (letter) => {
      const place = letter.charCodeAt(0) - 65;
      return String(place < 18 ? (place % 9) + 1 : place - 16);
    });
    if (Number(account) === 0) return false;
    const sum = 89 * Number(bank) + 15 * Number(branch) + 3 * Number(account);
    return 97 - (sum % 97) === Number(key);
  });

const isYear = (digits: string) =>
  Number(digits) >= 1900 && Number(digits) <= new Date().getUTCFullYear();
/**
 * Senegal's NIN in its own groups: 1 or 2, the civil status office, the year of registration and five
 * digits or six ("1 751 1985 00654", "1 G01 1985 00654"; Décret 2005-787). It has no check digit.
 */
const NIN =
  /(?<![\p{L}\p{N}+]|\d[ .-])[12]([ .-])[A-Z\d]\d{2}\1(\d{4})\1\d{5,6}(?![\p{L}\p{N}]|[ .-]\d)/gu;
/** Run together it is also other countries' thirteen digits, so only by itself in a line or cell. */
const NIN_ALONE = /(?:^|\|)\s*[12][A-Z\d]\d{2}(\d{4})\d{5,6}\s*(?=$|\|)/gu;
const holdsNin = (line: string) =>
  [...line.matchAll(NIN)].some(([, , year]) => isYear(year!)) ||
  [...line.matchAll(NIN_ALONE)].some(([, year]) => isYear(year!));

/**
 * Haiti's older card, "01-01-99-1980-05-00123": department, commune, two digits, the birth year and
 * month, and a serial. Only in its own six groups, which nothing else is written in.
 */
const holdsHaitianCard = (line: string) =>
  [...groupWindows(line, 17)].some(
    ({ digits, text }) =>
      inGroups(text, 2, 2, 2, 4, 2, 5) &&
      isYear(digits.slice(6, 10)) &&
      Number(digits.slice(10, 12)) >= 1 &&
      Number(digits.slice(10, 12)) <= 12,
  );

/**
 * A Canadian SIN with no name, in threes: with dashes by itself between commas, brackets or in a cell, or
 * with spaces, as figures are written too, alone on its line. It has a right check digit (Luhn's rule, from Wikipedia only). Those starting 0, 2, 5 to 9, 30 to 33, 36 and 45 are
 * also written as phones of Paraguay, Portugal, Spain, Kyrgyzstan, Senegal, Poland and others are, so
 * they count only by their name. A French company's SIREN has the same form and check digit.
 */
const LONE_SIN =
  /(?:^|[|,;(])\s*(?!3[01236]|45)([134]\d{2}-\d{3}-(?!000)\d{3})\s*(?=$|[|,;)])|^\s*(?!3[01236]|45)([134]\d{2} \d{3} (?!000)\d{3})\s*$/gu;
const COMPANY = /(?<!\p{L})(?:siren|siret|rcs)(?!\p{L})/iu;
const holdsLoneSin = (line: string) =>
  !COMPANY.test(line) &&
  [...line.matchAll(LONE_SIN)].some(([, dashed, spaced]) =>
    luhn((dashed ?? spaced)!.replace(/\D/g, '')),
  );

/**
 * The code of a French card or passport with fewer digits than the scan reads ("X4RTBPFW4"), after its
 * name and a colon or a number word: nine capitals and digits, two of them digits at least.
 */
const CARD_CODE = new RegExp(
  `(?<!\\p{L})(?:[Cc]arte (?:nationale )?d['’]identit[ée]|[Pp]i[èe]ce d['’]identit[ée]|CNIE?|[Pp]asseport|[Tt]itre de s[ée]jour)(?:\\s?[:#]\\s?|(?<=CNIE?) | ?(?:[Nn]um[ée]ro|[Nn]\\.?\\s?[º°o]\\.?)\\s?:?\\s?)(?=[A-Z]*\\d[A-Z]*\\d)(?=\\d*[A-Z])[A-Z\\d]{9}(?![\\p{L}\\p{N}])`,
  'u',
);

/**
 * Quebec's driving licence ("T6512-150585-07", which holds the birth date) and health card after its
 * name ("NAM : TREM 8505 1512"), and British Columbia's Personal Health Number.
 */
const CANADIAN_CODE =
  /(?<![\p{L}\p{N}-])[A-Z]\d{4}-\d{6}-\d{2}(?![\p{L}\p{N}-])|(?<!\p{L})(?:NAM|RAMQ)(?!\p{L})[^\p{L}\p{N}]{0,8}[A-Z]{4} ?\d{4} ?\d{4}(?!\d)|(?<!\p{L})(?:[Pp]ersonal [Hh]ealth [Nn](?:umber|o\.?)|PHN)[ :#]{0,4}9\d{3} ?\d{3} ?\d{3}(?!\d)/u;

/**
 * With no name: Mali's NINA run together (1 or 2 for the nationality and the sex, a year, eleven digits' rest and
 * a letter), Gabon's NIP with its dashes and the birth date of someone of working age at its end, Guinea's NPI
 * with a letter among its last signs, and Cameroon's NIU of a person by itself in a line or cell.
 */
const AFRICAN_CODE =
  /(?<![\p{L}\p{N}-])(?:[12][12]\d{12}[A-Z]|[A-Z\d]{2}-\d{4}-(?:19[3-9]\d|200\d|201[0-2]) ?(?:0[1-9]|1[0-2]) ?(?:0[1-9]|[12]\d|3[01])|[12]\d{2}(?:0[1-9]|1[0-2])\d{7}(?=\d*[A-Z])[A-Z\d]{4}\d{2})(?![\p{L}\p{N}-])|(?:^|\|)\s*(?:[12]\d{13}|P\d{12})[A-Z]\s*(?:$|\|)/mu;

/**
 * A tax number shorter than the scan reads ("NIF : 12345/S", "N° NIF 1429"), as Niger's are; never a
 * count ("NIF 12345 entreprises") or a year.
 */
const SHORT_NIF =
  /(?<![\p{L}\p{N}])(?:(?:[Nn]um[ée]ro|[Nn]\.?\s?[º°o]\.?) ?(?:de |du )?NIF ?:? ?\d{4}|[Nn]um[ée]ro d['’]identification fiscale ?:? ?\d{4}|NIF ?(?:: ?|[Nn]\.?\s?[º°o]\.? ?:? ?)\d{4}|NIF (?!\d+000(?!\d))\d{5}|NIF \d{4}(?=\/[A-Z]))\d{0,3}(?:[/-][A-Z])?(?![\p{L}\d/-]|[ .,]\d| ?\p{L}{2})/u;

/**
 * A mobile money account by its operator's name and a colon ("T-Money : 90 12 34 56"): the number is
 * a phone's, in twos or together, and never two years or a count.
 */
const WALLET_NUMBER =
  /(?<![\p{L}\p{N}])(?:(?:orange|airtel|moov|mobile|t-?)[ -]?money|(?:mtn )?momo|mtn mobile money|flooz|mixx(?: by yas)?|celtiis cash|m-?pesa|wave|m['’]?vola|lumicash|ecocash|d-money|waafi|huri money|holo)(?: ?\([\p{L} ]{2,20}\))?(?: ?: ?| (?:number|no\.?|n[°º]) ?:? ?)(?!(?:19|20)\d\d(?:[ -]|(?:0[1-9]|1[0-2])\d\d(?!\d))|\d+0{4}(?!\d)|\d{1,3}(?:[ .,]\d{3})*[ .,]000(?!\d))(?:\(?(?:\+|00)\d{3}\)? ?)?(?:\d\d(?:[ .-]?\d\d){3,4}|\d{3}(?:[ .-]?\d\d){2,3}|0?\d\d[ .-]?\d\d[ .-]?\d{3}[ .-]?\d\d|0?\d\d\d?(?:[ .-]?\d{3}){2}|\d{3}[ .-]\d{4})(?![\d]|[ .,-]\d| ?(?:\p{Ll}|F ?CFA|XOF|XAF))/iu;

/** At least five digits, in any groups and maybe with a letter at an end, and no count, amount or year range after a name. */
const CODE =
  // Not "2015-2019", "01/2015 - 12/2019", "12/05/2019" or "12 000 000".
  '(?!(?:\\d\\d?[./-])?(?:19|20)\\d\\d ?[/–-] ?(?:\\d\\d?[./-])?(?:19|20)\\d\\d(?!\\d)|\\d\\d?[./-]\\d\\d?[./-](?:19|20)\\d\\d(?!\\d)|\\d{1,3}(?:[ .,]\\d{3})*[ .,]000(?!\\d))(?:[A-Z]{1,3} ?)?\\d(?:[ ./-]{0,2}\\d){4,18}(?:[ /-]?[A-Z])?(?![\\p{L}\\d]|[ ./-]{1,2}\\d| ?(?:\\p{Ll}{3}|%|[$€£]|(?:F ?CFA|XOF|XAF|Ar|BIF|FBU|FBu|RWF|DJF|FDJ|KMF|FC|SCR|SR|VUV|VT)(?!\\p{L})))';
/** A phone, which an employer's name and a colon may stand before ("RSSB: 0788 123 456"). */
const GROUPED_PHONE = '(?:[+(]|0\\d{1,3}[ .-]\\d)';
const MARK = '(?:[Nn]umber|[Nn]um[ée]ro|[Nn]\\.?\\s?[º°]\\.?|[Nn][Oo]\\.?|#)';
/**
 * The IDs of Madagascar, Seychelles, Vanuatu, Burundi, Rwanda, Djibouti and the Comoros right after
 * their names. No source gives most of their lengths, so any code of five digits or more counts:
 * - names that are nothing but the ID's;
 * - names of employers and other things ("SPF 50", "CT scans", "MFP 4500") only with a number word;
 * - employers known by these letters alone also with a colon ("VNPF: 123456").
 */
const NAMED_CODE = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:` +
    [
      `(?:[Kk]arapanondro|[Kk]arangamuntu|[Ii]ndangamuntu|[Ii]rangamuntu)(?: ${MARK})? ?:? ?`,
      `(?:[Nn]ational|NATIONAL|[Rr]efugee|[Ff]oreigner|[Aa]lien) (?:[Ii][Dd]|[Ii]dentity)(?: [Cc]ard)?(?: ${MARK})? ?:? ?`,
      `[Ss]ocial [Ss]ecurity ${MARK} ?:? ?`,
      `(?<![Hh]ot )(?:[Ww]ork|[Rr]esidence|[Gg]ainful [Oo]ccupation) [Pp]ermit ${MARK} ?:? ?`,
      `[Pp]ension [Ff]und ${MARK} ?:? ?`,
      `(?:TIN|[Tt]ax [Ii]dentification)(?: ${MARK}| is)? ?:? ?`,
      `(?:CNaPS|CNAPS|OSTIE|ANEFIP|CNSPS|V\\.?N\\.?P\\.?F\\.?|CNPV|RSSB|NUI) ?${MARK} ?:? ?`,
      `${MARK} ?(?:de |du |de la )?(?:NUI|CNPV) ?:? ?`,
      '(?:CNaPS|CNAPS|OSTIE|ANEFIP|CNSPS|V\\.?N\\.?P\\.?F\\.?|RSSB) ?: ?(?! ?' +
        GROUPED_PHONE +
        ')',
      `${MARK} (?:de |du )?mutuelle ?:? ?`,
      `[Nn]um[ée]ro d['’](?:affiliation(?: [àa] l['’]INSS)?|identit[ée]|identification personnel(?:le)?) ?:? ?`,
      `(?:[Nn]um[ée]ro matricule|(?:[Mm]atricule|MATRICULE) ?(?::|${MARK})) ?:? ?`,
      `(?:ANZ|BRED|BSP|NBV) [Aa]ccount(?: ${MARK})? ?:? ?`,
      `[Pp]assport(?: ${MARK})? ?: ?(?=[A-Z])`,
    ].join('|') +
    `)${CODE}` +
    // Letters that mean much else ("Electrician, CT #0123456", "HP MFP No. 281234") only at the start of a
    // line or cell and with a number word, "SPF" and "GOP" also with a colon.
    `|(?:^|\\|)\\s*(?:[Mm]y |[Mm]on |[Vv]otre |[Yy]our )?(?:(?:SPF|CSR|CPS|GOP|CT|MFP) ?(?!#)${MARK} ?:? ?|(?:SPF|GOP) ?: ?)${CODE}` +
    // "ID No. 97801231045": Seychelles' eleven digits or Rwanda's sixteen, never "PMP (ID #1234567890)".
    `|(?:^|[|,;])\\s*(?:[Mm]y )?ID(?: [Cc]ard)? ${MARK} ?:? ?\\d(?:[ ./-]?\\d){10}(?:(?:[ ./-]?\\d){5})?(?![ ./-]?\\d)` +
    // Madagascar's statistics number has seventeen digits.
    `|(?<![\\p{L}\\p{N}])STAT(?: ${MARK})? ?:? ?\\d(?:[ ./-]?\\d){16}(?!\\d)` +
    `|(?<!\\p{L})[Pp]ermis de conduire ${MARK} ?:? ?\\d{4,8}\\/[A-Z]{1,3}(?!\\p{L})`,
  'u',
);

/**
 * The Comoros' NIP (planned): ten digits after the name, together or 3-3-4. Poland's tax number is a NIP of ten
 * digits too, an ID as well: written together it is refused with it, in its own groups it isn't read.
 */
const COMORIAN_NIP =
  /(?<![\p{L}\p{N}])NIP ?(?:n[°º] ?)?:? ?(?:\d{9,10}|\d{3} \d{3} \d{4})(?![\p{L}\d]|[ ./-]\d| ?\p{Ll}{3})/u;

/**
 * Rwanda's national ID: 1 (a citizen), 2 or 3, the birth year, the sex (7 or 8), a serial, the times
 * issued and two digits whose rule is secret, together or in its groups (World Bank, 2019).
 */
const RWANDAN_ID =
  /(?<![\p{L}\p{N}+]|\d[ .-])[1-3][ .-]?((?:19|20)\d{2})[ .-]?[78][ .-]?\d{7}[ .-]?\d[ .-]?\d{2}(?![\p{L}\p{N}]|[ .-]\d)/gu;
/** Seychelles' national identity number in its own groups, "978-0123-1-0-45": nothing else is written so. */
const SEYCHELLOIS_ID = /(?<![\p{L}\p{N}]|\d-)\d{3}-\d{4}-\d-\d-\d{2}(?![\p{L}\p{N}]|-\d)/u;
const holdsRwandanId = (line: string) =>
  [...line.matchAll(RWANDAN_ID)].some(([, year]) => isYear(year!));

/** Whether a line holds one of these numbers by its shape or check digits. */
export const holdsFrenchId = (line: string) =>
  holdsNir(line) ||
  holdsRib(line) ||
  holdsNin(line) ||
  holdsHaitianCard(line) ||
  holdsLoneSin(line) ||
  AFRICAN_CODE.test(line) ||
  SHORT_NIF.test(line) ||
  WALLET_NUMBER.test(line) ||
  NAMED_CODE.test(line) ||
  COMORIAN_NIP.test(line) ||
  SEYCHELLOIS_ID.test(line) ||
  holdsRwandanId(line) ||
  CARD_CODE.test(line) ||
  CANADIAN_CODE.test(line);

/** "Extrait de naissance n° 1234 du 12/03/1990": right before a whole date, that of a birth. */
export const BIRTH_RECORD =
  /(?<!\p{L})(?:extrait|acte|jugement suppl[ée]tif)(?: d['’]acte)? de naissance(?: ?(?:num[ée]ro|n\.?\s?[º°o]\.?)? ?:? ?[\p{L}\d/-]{1,20})?,? (?:du|en date du|le)$/iu;
