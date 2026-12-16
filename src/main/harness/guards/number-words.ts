/**
 * Numbers written as words, by language, so a made-up "twelve nurses" is caught like "12 nurses".
 * Left out on purpose: "one" (it is also "a", "someone" and "the first" in many languages), and
 * words that often mean something else, such as Vietnamese "năm" (year) and "ba" (father), or
 * Bengali "নয়" (is not). Chinese and Japanese numerals count only before a counter word, since
 * 十分 means "very".
 */

type Table = Record<string, number>;
const table = (words: string, start = 2): Table =>
  Object.fromEntries(words.split(' ').map((word, i) => [word, start + i]));
const tens = (words: string): Table =>
  Object.fromEntries(words.split(' ').map((word, i) => [word, (i + 2) * 10]));

function germanCompounds(): Table {
  const units = ['ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun'];
  const tensWords = [
    'zwanzig',
    'dreißig',
    'vierzig',
    'fünfzig',
    'sechzig',
    'siebzig',
    'achtzig',
    'neunzig',
  ];
  const words: Table = {};
  tensWords.forEach((ten, t) => {
    units.forEach((unit, u) => (words[`${unit}und${ten}`] = (t + 2) * 10 + u + 1));
  });
  units.forEach((unit, u) => {
    words[`${unit}hundert`] = (u + 1) * 100;
    words[`${unit}tausend`] = (u + 1) * 1000;
  });
  return words;
}

const TABLES: Record<string, Table> = {
  en: {
    ...table(
      'two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen',
    ),
    ...tens('twenty thirty forty fifty sixty seventy eighty ninety'),
    hundred: 100,
    thousand: 1000,
    million: 1_000_000,
  },
  es: {
    ...table(
      'dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve',
    ),
    ...tens('veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa'),
    cien: 100,
    ciento: 100,
    mil: 1000,
    millón: 1_000_000,
    millones: 1_000_000,
  },
  fr: {
    ...table(
      'deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize',
    ),
    'dix-sept': 17,
    'dix-huit': 18,
    'dix-neuf': 19,
    ...tens('vingt trente quarante cinquante soixante'),
    'soixante-dix': 70,
    'quatre-vingt': 80,
    'quatre-vingts': 80,
    'quatre-vingt-dix': 90,
    cent: 100,
    mille: 1000,
    million: 1_000_000,
    millions: 1_000_000,
  },
  pt: {
    ...table('dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze'),
    duas: 2,
    dezesseis: 16,
    dezasseis: 16,
    dezessete: 17,
    dezassete: 17,
    dezoito: 18,
    dezenove: 19,
    dezanove: 19,
    ...tens('vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'),
    cem: 100,
    mil: 1000,
    milhão: 1_000_000,
    milhões: 1_000_000,
  },
  de: {
    ...table(
      'zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn',
    ),
    ...tens('zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'),
    sechzehn: 16,
    siebzehn: 17,
    achtzehn: 18,
    neunzehn: 19,
    hundert: 100,
    tausend: 1000,
    million: 1_000_000,
    millionen: 1_000_000,
    // German writes 21 to 999 as one word: einundzwanzig, zweihundert.
    ...germanCompounds(),
  },
  id: {
    ...table('dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'),
    seratus: 100,
    ratus: 100,
    seribu: 1000,
    ribu: 1000,
    juta: 1_000_000,
  },
  vi: { hai: 2, bốn: 4, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10, trăm: 100 },
  ru: {
    ...table('два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать'),
    две: 2,
    ...table('двух трёх четырёх пяти шести семи восьми девяти десяти одиннадцати двенадцати'),
    трех: 3,
    четырех: 4,
    ...table(
      'тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать',
      13,
    ),
    ...table(
      'тринадцати четырнадцати пятнадцати шестнадцати семнадцати восемнадцати девятнадцати',
      13,
    ),
    ...tens('двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто'),
    ...tens('двадцати тридцати сорока пятидесяти шестидесяти семидесяти восьмидесяти девяноста'),
    сто: 100,
    тысяча: 1000,
    тысячи: 1000,
    тысяч: 1000,
    миллион: 1_000_000,
    миллиона: 1_000_000,
    миллионов: 1_000_000,
  },
  hi: {
    ...table('दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस'),
    पांच: 5,
    पन्द्रह: 15,
    ...tens('बीस तीस चालीस पचास साठ सत्तर अस्सी नब्बे'),
    सौ: 100,
    हज़ार: 1000,
    हजार: 1000,
    लाख: 100_000,
  },
  mr: {
    ...table('दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा'),
    ...tens('वीस तीस चाळीस पन्नास'),
    शंभर: 100,
  },
  bn: {
    দুই: 2,
    তিন: 3,
    চার: 4,
    পাঁচ: 5,
    ছয়: 6,
    সাত: 7,
    আট: 8,
    দশ: 10,
    এগারো: 11,
    বারো: 12,
    ...tens('বিশ ত্রিশ চল্লিশ পঞ্চাশ'),
    একশো: 100,
  },
  te: {
    ...table('రెండు మూడు నాలుగు ఐదు ఆరు ఏడు ఎనిమిది తొమ్మిది పది పదకొండు పన్నెండు'),
    ...tens('ఇరవై ముప్పై నలభై యాభై'),
    వంద: 100,
  },
  ar: {
    'اثني عشر': 12,
    'اثنا عشر': 12,
    'أحد عشر': 11,
    اثنان: 2,
    اثنين: 2,
    ...table('ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة', 3),
    ...table('ثلاث أربع خمس ست سبع ثماني تسع عشر', 3),
    ...tens('عشرون ثلاثون أربعون خمسون'),
    ...tens('عشرين ثلاثين أربعين خمسين'),
    مئة: 100,
    مائة: 100,
  },
  ur: {
    ...table('دو تین چار پانچ چھ سات آٹھ'),
    دس: 10,
    گیارہ: 11,
    بارہ: 12,
    ...tens('بیس تیس چالیس پچاس'),
  },
};
TABLES['pt-BR'] = TABLES.pt!;
TABLES['pt-PT'] = TABLES.pt!;
TABLES.arz = TABLES.ar!;

/** Chinese and Japanese numerals, before a counter word. */
const CJK_DIGITS: Record<string, number> = {
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};
/** 三月 alone is March, so 月 counts only as "months" (三个月, 3か月). */
const CJK_NUMBER =
  /([二两三四五六七八九十百千万]+)(?=年|个|名|人|位|项|家|次|倍|%|％|ヶ月|か月|件|社|回|つ)/gu;

/** The value of 二十, 十二, 百 and the like. */
function cjkValue(text: string): number | null {
  let total = 0;
  let digit = 0;
  for (const char of text) {
    if (char === '万') {
      total = (total + digit || 1) * 10_000;
      digit = 0;
    } else if (char === '十' || char === '百' || char === '千') {
      total += (digit || 1) * (char === '十' ? 10 : char === '百' ? 100 : 1000);
      digit = 0;
    } else {
      digit = CJK_DIGITS[char] ?? 0;
    }
  }
  total += digit;
  return total > 1 ? total : null;
}

const MULTIPLIERS = new Set([100, 1000, 100_000, 1_000_000]);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patterns = new Map<string, RegExp>();
/** Longer words first, so "اثني عشر" wins over "عشر". */
function patternOf(code: string): RegExp | null {
  const words = TABLES[code];
  if (!words) return null;
  let pattern = patterns.get(code);
  if (!pattern) {
    const alternatives = Object.keys(words)
      .sort((a, b) => b.length - a.length)
      .map(escape)
      .join('|');
    pattern = new RegExp(`(?<![\\p{L}\\p{M}])(?:${alternatives})(?![\\p{L}\\p{M}])`, 'giu');
    patterns.set(code, pattern);
  }
  return pattern;
}

/** Numbers written as words in a text, in the given languages, with their values. */
export function numberWords(text: string, languages: string[]): { word: string; value: number }[] {
  const found: { word: string; value: number }[] = [];
  for (const code of new Set(languages)) {
    if (code === 'zh-Hans' || code === 'ja') {
      for (const [, word] of text.matchAll(CJK_NUMBER)) {
        const value = cjkValue(word!);
        if (value !== null) found.push({ word: word!, value });
      }
      continue;
    }
    const pattern = patternOf(code);
    if (!pattern) continue;
    let last: { word: string; value: number; end: number } | null = null;
    for (const match of text.matchAll(pattern)) {
      const word = match[0];
      const value = TABLES[code]![word.toLocaleLowerCase(code)];
      if (value === undefined) continue;
      // "three thousand" is 3000: a multiplier right after a smaller number multiplies it.
      const between = last ? text.slice(last.end, match.index) : '';
      if (last && MULTIPLIERS.has(value) && last.value < value && /^\s*$/.test(between)) {
        const merged: { word: string; value: number; end: number } = {
          word: `${last.word}${between}${word}`,
          value: last.value * value,
          end: match.index + word.length,
        };
        found[found.length - 1] = { word: merged.word, value: merged.value };
        last = merged;
        continue;
      }
      found.push({ word, value });
      last = { word, value, end: match.index + word.length };
    }
  }
  return found;
}

/** Every language with number words, for reading sources whatever their language. */
export const NUMBER_LANGUAGES = [...Object.keys(TABLES), 'zh-Hans', 'ja'];
