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

const TABLES: Record<string, Table> = {
  en: {
    ...table(
      'two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen',
    ),
    ...tens('twenty thirty forty fifty sixty seventy eighty ninety'),
    hundred: 100,
  },
  es: {
    ...table('dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince'),
    ...tens('veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa'),
    cien: 100,
    ciento: 100,
  },
  fr: {
    ...table(
      'deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize',
    ),
    ...tens('vingt trente quarante cinquante soixante'),
    cent: 100,
  },
  pt: {
    ...table('dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze'),
    duas: 2,
    ...tens('vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'),
    cem: 100,
  },
  de: {
    ...table(
      'zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn',
    ),
    ...tens('zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'),
    hundert: 100,
  },
  id: {
    ...table('dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'),
    seratus: 100,
  },
  vi: { hai: 2, bốn: 4, sáu: 6, bảy: 7, tám: 8, chín: 9, mười: 10, trăm: 100 },
  ru: {
    ...table('два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать'),
    две: 2,
    ...table('двух трёх четырёх пяти шести семи восьми девяти десяти одиннадцати двенадцати'),
    трех: 3,
    четырех: 4,
    ...tens('двадцать тридцать сорок пятьдесят'),
    ...tens('двадцати тридцати сорока пятидесяти'),
    сто: 100,
  },
  hi: {
    ...table('दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह'),
    पांच: 5,
    ...tens('बीस तीस चालीस पचास'),
    सौ: 100,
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
const CJK_NUMBER =
  /([二两三四五六七八九十百]+)(?=年|个|名|人|位|项|家|次|倍|%|％|月|ヶ月|か月|件|社|回|つ)/gu;

/** The value of 二十, 十二, 百 and the like. */
function cjkValue(text: string): number | null {
  let total = 0;
  let digit = 0;
  for (const char of text) {
    if (char === '十' || char === '百') {
      total += (digit || 1) * (char === '十' ? 10 : 100);
      digit = 0;
    } else {
      digit = CJK_DIGITS[char] ?? 0;
    }
  }
  total += digit;
  return total > 1 ? total : null;
}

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
    for (const [word] of text.matchAll(pattern)) {
      const value = TABLES[code]![word.toLocaleLowerCase(code)];
      if (value !== undefined) found.push({ word, value });
    }
  }
  return found;
}

/** Every language with number words, for reading sources whatever their language. */
export const NUMBER_LANGUAGES = [...Object.keys(TABLES), 'zh-Hans', 'ja'];
