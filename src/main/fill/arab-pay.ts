import type { CountryCode } from '@shared/countries';
import { asciiDigits } from './field-labels';
import { payOption } from './kw-bh-om';

/**
 * The money a pay label or a list's option names, on forms for a job in the Gulf, Yemen, Iraq, Syria, Jordan, Palestine,
 * Lebanon, Libya, Mauritania and Somalia. Many of them share the names of their money (dinar, rial, pound) and write it in short ("S.P.", "TL"),
 * so a name Alex can't tell counts as another country's: the pay is then asked, never filled in the wrong money.
 */
interface OwnMoney {
  code: string;
  /** The name its money has with no country beside it, in Latin letters and in Arabic. */
  bare?: 'dinar' | 'riyal' | 'dirham' | 'pound' | 'shekel';
  /** Words for the country a label may write in capitals or brackets, which are no money: "(UAE)". */
  names: readonly string[];
}
const OWN: Readonly<Record<CountryCode, OwnMoney>> = {
  AE: { code: 'AED', bare: 'dirham', names: ['uae', 'ae'] },
  QA: { code: 'QAR', bare: 'riyal', names: ['qa'] },
  SA: { code: 'SAR', bare: 'riyal', names: ['ksa', 'sa'] },
  YE: { code: 'YER', bare: 'riyal', names: ['ye'] },
  KW: { code: 'KWD', bare: 'dinar', names: ['kw'] },
  BH: { code: 'BHD', bare: 'dinar', names: ['bh'] },
  OM: { code: 'OMR', bare: 'riyal', names: ['om'] },
  IQ: { code: 'IQD', bare: 'dinar', names: ['iq', 'kri', 'krg'] },
  SY: { code: 'SYP', bare: 'pound', names: ['sy'] },
  JO: { code: 'JOD', bare: 'dinar', names: ['jo'] },
  // Palestine uses Jordan's dinars beside its shekels.
  PS: { code: 'ILS', bare: 'shekel', names: ['ps', 'opt'] },
  LB: { code: 'LBP', bare: 'pound', names: ['lb'] },
  LY: { code: 'LYD', bare: 'dinar', names: ['ly'] },
  // Bare ouguiyas may be the old ones, and bare shillings Somaliland's: `HERE_ONLY`.
  MR: { code: 'MRU', names: ['mr'] },
  SO: { code: 'SOS', names: ['so', 'fgs', 'fms'] },
};
const ownOf = (jobCountry: CountryCode | null | undefined): OwnMoney | null =>
  jobCountry && Object.hasOwn(OWN, jobCountry) ? OWN[jobCountry]! : null;

/** Money that no other name here has: never the saved one. */
const OTHER = 'other';

/** Codes and short names, without their dots and spaces. Some are words too ("le", "id"), so a label's place decides. */
const SHORT: Readonly<Record<string, string>> = {
  ...{ aed: 'AED', dh: 'AED', dhs: 'AED', qar: 'QAR', qr: 'QAR', qrs: 'QAR', sar: 'SAR' },
  ...{ sr: 'SAR', srs: 'SAR', yer: 'YER', yrl: 'YER', yrls: 'YER', kwd: 'KWD' },
  ...{ kd: 'KWD', kds: 'KWD', bhd: 'BHD', bd: 'BHD', bds: 'BHD', omr: 'OMR', ro: 'OMR' },
  ...{ iqd: 'IQD', id: 'IQD', ids: 'IQD', syp: 'SYP', sp: 'SYP', ls: 'SYP', jod: 'JOD' },
  ...{ jd: 'JOD', jds: 'JOD', ils: 'ILS', nis: 'ILS', lbp: 'LBP', ll: 'LBP' },
  ...{ usd: 'USD', us$: 'USD', eur: 'EUR', euro: 'EUR', euros: 'EUR', gbp: 'GBP' },
  ...{ tl: 'TRY', try: 'TRY', dt: 'TND', tnd: 'TND', le: 'EGP', egp: 'EGP', da: 'DZD' },
  ...{ dzd: 'DZD', ld: 'LYD', lyd: 'LYD', mad: 'MAD', irr: 'IRR', sdg: 'SDG' },
  ...{ mru: 'MRU', sos: 'SOS' },
};
/** Notes in capitals beside a pay label that are no money. */
const NO_MONEY = new Set(
  'pm pa pcm pcpm max min no yes na nb tbd tba n/a ctc hr hrs gcc un ngo ngos ingo per net new old the your our'.split(
    ' ',
  ),
);

const NATIONS: Readonly<Record<string, Partial<Record<string, string>>>> = {
  dinar: {
    ...{ kuwaiti: 'KWD', kuwait: 'KWD', bahraini: 'BHD', bahrain: 'BHD', iraqi: 'IQD' },
    ...{ iraq: 'IQD', jordanian: 'JOD', jordan: 'JOD', libyan: 'LYD', libya: 'LYD' },
  },
  riyal: {
    ...{ saudi: 'SAR', arabian: 'SAR', arabia: 'SAR', qatari: 'QAR', qatar: 'QAR' },
    ...{ omani: 'OMR', oman: 'OMR', yemeni: 'YER', yemen: 'YER' },
  },
  dirham: { emirati: 'AED', uae: 'AED', emirates: 'AED' },
  pound: {
    ...{ syrian: 'SYP', syria: 'SYP', lebanese: 'LBP', lebanon: 'LBP', egyptian: 'EGP' },
    ...{ turkish: 'TRY', british: 'GBP', syrienne: 'SYP', syriennes: 'SYP' },
    ...{ libanaise: 'LBP', libanaises: 'LBP' },
  },
  shekel: { israeli: 'ILS', new: 'ILS' },
  dollar: { us: 'USD', american: 'USD', américains: 'USD', américain: 'USD' },
};
const NOUNS: readonly (readonly [name: keyof typeof NATIONS, noun: string])[] = [
  ['dinar', 'dinars?'],
  ['riyal', 'ri(?:y|)als?'],
  ['dirham', 'dirhams?'],
  ['pound', 'pounds?|liras?|livres?'],
  ['shekel', 'sh[ea]kels?'],
  ['dollar', 'dollars?'],
];
/** An adjective of a country no list above has ("Tunisian dinars", "Iranian rials"), never "monthly" or "in". */
const NATIONALITY = /(?:ian|ese|ish|ani|aqi|sian|rian|wan|can)$/u;
const ARABIC_NOUNS: readonly (readonly [
  name: keyof typeof NATIONS,
  noun: RegExp,
  nations: readonly (readonly [RegExp, string])[],
])[] = [
  [
    'dinar',
    /(?:ال|بال)?(?:دينار|دنانير)/u,
    [
      [/كويتي/u, 'KWD'],
      [/بحريني/u, 'BHD'],
      [/عراقي/u, 'IQD'],
      [/[أا]ردني/u, 'JOD'],
      [/ليبي/u, 'LYD'],
    ],
  ],
  [
    'riyal',
    /(?:ال|بال)?(?:ريالات|ریال|ريال)/u,
    [
      [/سعودي/u, 'SAR'],
      [/قطري/u, 'QAR'],
      [/عماني/u, 'OMR'],
      [/يمني/u, 'YER'],
    ],
  ],
  ['dirham', /(?:ال|بال)?(?:درهم|دراهم)/u, [[/[إا]ماراتي/u, 'AED']]],
  [
    'pound',
    /(?:ال|بال)?(?:ليرات|ليرة|ليره|جنيهات|جنيه)/u,
    [
      [/سوري/u, 'SYP'],
      [/لبناني/u, 'LBP'],
      [/تركي/u, 'TRY'],
      [/مصري/u, 'EGP'],
      [/سوداني/u, 'SDG'],
      [/[إا]سترليني/u, 'GBP'],
    ],
  ],
  ['shekel', /(?:ال|بال)?(?:شيكل|شيقل|شاقل|شواكل)/u, [[/[إا]سرائيلي|جديد/u, 'ILS']]],
  ['dollar', /(?:ال|بال)?(?:دولارات|دولار)/u, [[/[أا]مريكي|[أا]ميركي/u, 'USD']]],
];
/** Short names in Arabic letters: "د.أ", "ل.س". Two letters with no dot between them may be anything. */
const ARABIC_SHORT: Readonly<Record<string, string>> = {
  ...{ دك: 'KWD', دب: 'BHD', دع: 'IQD', دأ: 'JOD', دا: 'JOD', رس: 'SAR', رق: 'QAR' },
  ...{ رع: 'OMR', ري: 'YER', دإ: 'AED', لس: 'SYP', لل: 'LBP', جم: 'EGP', دت: 'TND', لت: 'TRY' },
};
/** Names of other money, wherever they stand. */
const FOREIGN =
  /(?<!\p{L})(?:krona|kronor|krone[rn]?|zloty|forint|rupees?|rupiahs?|pesos?|rubles?|roubles?|yen|yuan|renminbi|rmb|francs?|birr|shillings?|tomans?|takas?|afghanis?|ringgit|baht|naira|rand|won|real|reais|manats?|hryvnia)(?!\p{L})|فرنك|روبية|تومان|كرونة/u;

/** Money named in words only on forms for a job in Mauritania or Somalia, before `FOREIGN` reads what is left. */
const HERE_ONLY: Readonly<Record<string, readonly (readonly [RegExp, string])[]>> = {
  MRU: [
    [
      /nouvelles? ouguiyas?|ouguiyas? nouvelles?|new ouguiyas?|[أا]وقي(?:ة|ات) (?:ال)?جديدة/gu,
      'MRU',
    ],
    [/ou?gu?iyas?|[أا]وقي(?:ة|ات)/gu, OTHER],
  ],
  SOS: [
    [/somali(?:a|an)? shillings?|شلن صومالي/gu, 'SOS'],
    [/شلن/gu, OTHER],
  ],
};

function signs(text: string): string[] {
  const found: string[] = [];
  // "C$", "A$": another dollar.
  for (const [, before = ''] of text.matchAll(/(\p{L}{0,3})[$＄﹩]/gu))
    found.push(before === '' || /^us$/iu.test(before) ? 'USD' : OTHER);
  if (/£/u.test(text)) found.push(/(?<!\p{L})e£/iu.test(text) ? 'EGP' : 'GBP');
  if (/€/u.test(text)) found.push('EUR');
  if (/₪/u.test(text)) found.push('ILS');
  if (/\u20C1/u.test(text)) found.push('SAR');
  if (/[₺₹₽₩₫฿¥₦₵₱₨₼₾₴₸₡₲]/u.test(text)) found.push(OTHER);
  return found;
}

/** Names of money in words, in both languages, with the country beside them where one stands there. */
function words(text: string, own: OwnMoney): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const [name, noun] of NOUNS) {
    const pattern = new RegExp(
      `(?:(?<!\\p{L})(\\p{L}+)[ -]+)?(?<!\\p{L})(?:${noun})(?!\\p{L})(?:[ ]+(\\p{L}+))?`,
      'gu',
    );
    for (const [, before = '', after = ''] of lower.matchAll(pattern)) {
      const nations = NATIONS[name]!;
      const code = nations[before] ?? nations[after];
      if (code) found.push(code);
      else if (NATIONALITY.test(before)) found.push(OTHER);
      else if (name === 'dollar') found.push('USD');
      // Jordan's dinars are used in Palestine too.
      else if (name === 'dinar' && own.code === 'ILS') found.push('JOD');
      else if (name === 'dirham') found.push('AED');
      else found.push(own.bare === name ? own.code : OTHER);
    }
  }
  for (const [name, noun, nations] of ARABIC_NOUNS) {
    const pattern = new RegExp(
      `(?<!\\p{L})(?:${noun.source})(?!\\p{L})(?: +(\\p{Script=Arabic}+))?`,
      'gu',
    );
    for (const [, after = ''] of lower.matchAll(pattern)) {
      const code = nations.find(([nation]) => nation.test(after))?.[1];
      if (code) found.push(code);
      else if (/^(?:ال)?\p{L}+ي[ةه]?$/u.test(after) && !/^(?:ال)?شهري[ةه]?$/u.test(after))
        found.push(OTHER);
      else if (name === 'dollar') found.push('USD');
      else if (name === 'dinar' && own.code === 'ILS') found.push('JOD');
      else found.push(own.bare === name ? own.code : OTHER);
    }
  }
  for (const [short] of lower.matchAll(
    /(?<!\p{L})\p{Script=Arabic} ?\. ?\p{Script=Arabic}(?!\p{L})/gu,
  ))
    found.push(ARABIC_SHORT[short.replace(/[ .]/gu, '')] ?? OTHER);
  if (/(?<!\p{L})يورو(?!\p{L})/u.test(lower)) found.push('EUR');
  let rest = lower;
  for (const [pattern, code] of HERE_ONLY[own.code] ?? []) {
    if (rest.search(pattern) >= 0) found.push(code);
    rest = rest.replace(pattern, ' ');
  }
  if (FOREIGN.test(rest)) found.push(OTHER);
  return found;
}

const plainShort = (text: string) => text.toLowerCase().replace(/[.\s]/gu, '');
/** One word that may be a short name, "S.P." among them. */
const WORD = /[\p{Script=Latin}$]+(?:\.\p{Script=Latin}+)*\.?/gu;

/** Money a label names, by code: 'other' for one Alex can't tell. */
function moneyInLabel(label: string, own: OwnMoney): Set<string> {
  const found = [...signs(label), ...words(label, own)];
  const shout = !/\p{Ll}/u.test(label);
  const allowed = (text: string) => NO_MONEY.has(text) || own.names.includes(text);
  // Where a label names its money: in brackets, after a dash, a colon, a stroke or "in", and at its end.
  const spots = [
    ...[...label.matchAll(/[([]([^()[\]]{1,60})[)\]]/gu)].map(([, inside]) => inside!),
    ...[...label.matchAll(/(?: [-–—] ?|[:/,] ?)([^()[\]:/,–—]{1,30}?)(?= [-–—] |[([:/,]|$)/gu)].map(
      ([, after]) => after!,
    ),
    ...[
      ...label.matchAll(
        /(?<!\p{L})(?:in|en) ([\p{Script=Latin}.]{1,8})(?![\p{L}.])(?![ -]?(?:\$|dollars?))/giu,
      ),
    ].map(([, after]) => after!),
    ...[
      ...label.matchAll(/(?<=[\s\p{Script=Arabic}])([\p{Script=Latin}.]{2,6})\s*[:*]?\s*$/gu),
    ].map(([, end]) => end!),
  ];
  for (const spot of spots) {
    for (const piece of spot.split(/[/,;|&]| or | and /iu)) {
      const whole = piece.trim().replace(/[*:]+$/u, '');
      const text = plainShort(whole);
      if (Object.hasOwn(SHORT, text)) found.push(SHORT[text]!);
      // "(XYZ)", "(P.T.)": a short name in capitals Alex doesn't know.
      else if (
        !shout &&
        !allowed(text) &&
        /^(?:\p{Lu}{2,3}|(?:\p{Lu}\. ?){2,3}|(?:\p{Lu}\. ?){1,2}\p{Lu})$/u.test(whole)
      )
        found.push(OTHER);
      else
        for (const [one] of whole.matchAll(WORD)) {
          const short = plainShort(one);
          // In a longer note only names written as such: "(per month, in TL)", never "your ID".
          if (Object.hasOwn(SHORT, short) && one === one.toUpperCase() && short !== 'id' && !shout)
            found.push(SHORT[short]!);
        }
    }
  }
  return new Set(found);
}

/** Money an option of a list names: every short word in it counts, since an option is an amount and its money. */
function moneyInOption(option: string, own: OwnMoney): Set<string> {
  const found = [...signs(option), ...words(option, own)];
  for (const [one] of option.matchAll(WORD)) {
    const short = plainShort(one);
    if (Object.hasOwn(SHORT, short)) found.push(SHORT[short]!);
    else if (/^\p{Lu}{3}$/u.test(one) && !NO_MONEY.has(short)) found.push(OTHER);
  }
  return new Set(found);
}

/** Whether a pay label on a form in one of the twelve names money other than the pay saved is in. */
export function namesMoneyOtherwise(
  label: string,
  saved: string,
  jobCountry: CountryCode | null | undefined,
): boolean {
  const own = ownOf(jobCountry);
  if (!own || label.length > 400) return false;
  const currency = saved.trim().toUpperCase();
  return [...moneyInLabel(label, own)].some((code) => code !== currency);
}

/** Words beside an option's amount that change nothing in it. */
const PLAIN_WORDS =
  /(?<!\p{L})(?:monthly|per month|a month|month|\/ ?month|mensuels?|par mois|\/ ?mois|شهريا|شهريًا|في الشهر)(?!\p{L})/giu;
/** An option's amount, where nothing but its money and the period stands beside it. */
function amountIn(option: string): string | null {
  const text = asciiDigits(option.normalize('NFKC'))
    .replace(/٫/gu, '.')
    .replace(/[٬،]/gu, ',')
    .replace(/[ً-ْـ]/gu, '')
    .replace(PLAIN_WORDS, ' ')
    .replace(/[/()]/gu, ' ')
    .trim();
  const number = /\d[\d.,]*\d|\d/u.exec(text);
  if (!number) return null;
  const around = `${text.slice(0, number.index)} ${text.slice(number.index + number[0].length)}`;
  // Its money is no figure, range, "from" or "+": those stay in the way.
  const rest = around
    .replace(/[$€£₪]|\u20C1/gu, ' ')
    .replace(WORD, (one) => (Object.hasOwn(SHORT, plainShort(one)) ? ' ' : one))
    .replace(
      /(?<!\p{L})(?:(?:saudi(?: arabian)?|qatari?|omani?|yemeni?|kuwaiti?|bahraini?|iraqi?|jordanian|syrian|lebanese|israeli|libyan|somali|new|us|american) )*(?:dinars?|ouguiyas?|shillings?|ri(?:y|)als?|dirhams?|pounds?|liras?|sh[ea]kels?|dollars?)(?!\p{L})/giu,
      ' ',
    )
    .replace(
      /(?<!\p{L})(?:دينار|أوقية|اوقية|شلن|ريال|ریال|درهم|ليرة|ليره|شيكل|شيقل|دولار|جنيه)(?: (?:\p{Script=Arabic}+ي[ةه]?|(?:ال)?جديدة))?(?!\p{L})/gu,
      ' ',
    )
    .replace(/(?<!\p{L})\p{Script=Arabic} ?\. ?\p{Script=Arabic}\.?(?!\p{L})/gu, ' ')
    .trim();
  if (rest !== '') return null;
  // "1.500.000": two points part thousands, one may be a decimal point.
  return /^\d{1,3}(?:\.\d{3}){2,}$/u.test(number[0]) ? number[0].replaceAll('.', '') : number[0];
}

/** Whose lists were read before by `matchingOption`: it still has to find the amount there. */
const READ_AS_TEXT: ReadonlySet<CountryCode> = new Set(['SA', 'YE', 'AE', 'QA']);
/** Iraq to Lebanon, and Libya to Somalia, where an amount with no money counts only under a label that names the saved one. */
const NAMES_MONEY: ReadonlySet<CountryCode> = new Set([
  ...['IQ', 'SY', 'JO', 'PS', 'LB'],
  ...['LY', 'MR', 'SO'],
]);

/**
 * How a list for the pay wanted is answered in one of the twelve: only by the option that is that very amount, in the
 * money saved. An option that names no money is in the label's, or, in the Gulf, in the country's own, as a text field
 * there is read. Undefined for any other country.
 */
export function payChoice(
  label: string,
  { amount, currency }: { amount: number; currency: string },
  jobCountry: CountryCode | null | undefined,
  matching: (value: string, options: readonly string[]) => string | null,
): ((options: readonly string[]) => string | null) | undefined {
  const own = ownOf(jobCountry);
  if (!own) return undefined;
  const saved = currency.trim().toUpperCase();
  const inLabel = moneyInLabel(label, own).has(saved);
  return (options) => {
    const inMoney = options.filter((option) => {
      const money = moneyInOption(option, own);
      if (money.size === 0) return inLabel || !NAMES_MONEY.has(jobCountry!);
      return money.size === 1 && money.has(saved);
    });
    const amounts = inMoney.map((option) => amountIn(option) ?? '');
    const same = payOption(amount, amounts);
    if (same === null) return null;
    const option = inMoney[amounts.indexOf(same)]!;
    return !READ_AS_TEXT.has(jobCountry!) || matching(String(amount), inMoney) === option
      ? option
      : null;
  };
}
