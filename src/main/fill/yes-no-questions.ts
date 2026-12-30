import { countryCodeOf } from '@shared/countries/names';
import type { FormLanguage } from '@shared/languages';
import { foldArabic } from './field-labels';

/**
 * What a question on being 18 or older is made of in each language, and nothing else: fixed phrases,
 * taken out first, then single words. "Are you a US citizen and over 18?" holds more, so the saved age
 * alone can't answer it. A word missing here means Alex asks, which is the cheaper mistake. A word that
 * turns the question round ("menos", "moins", "не", "कम") stands only in a phrase, never alone.
 */
const AGE: Partial<Record<FormLanguage, { phrases?: string; words: string }>> = {
  en: {
    words:
      'are you am i is the applicant candidate at least over above aged age of years year old yrs yr or older and more than turned have reached reach the legal adult an legally currently now already please confirm certify that do does your you must be required',
  },
  es: {
    phrases: 'al menos|por lo menos|como mínimo',
    words:
      'eres es usted tienes tiene tengo soy más mas de años anos o mayor edad cumplidos la confirmas confirma que',
  },
  fr: {
    phrases: 'au moins|au minimum',
    words:
      'avez vous êtes etes ai je suis plus de ans ou révolus revolus majeur majeure e l âge age d a et confirmez que ayant atteint la majorité majorite',
  },
  de: {
    words:
      'sind sie bist du ich bin hast haben mindestens über uber jahre jahr alt oder älter alter volljährig volljahrig vollendet das lebensjahr bereits',
  },
  nl: { words: 'ben je u bent ik minstens ouder dan jaar oud of en meerderjarig' },
  'pt-BR': {
    phrases: 'pelo menos|no mínimo',
    words: 'tem você voce tens é maior idade ou mais de sou tenho anos completos o a',
  },
  id: {
    phrases: 'atau lebih|lebih dari|di atas',
    words: 'apakah anda berusia berumur minimal tahun sudah usia umur saya',
  },
  vi: {
    // "Không" and "chưa" ask at the end; before the age they deny it.
    phrases: 'trở lên|(?:không|chưa)(?=\\s*[?.*]*\\s*$)',
    words: 'bạn anh chị có đủ trên từ tuổi đã',
  },
  ru: {
    phrases: 'не менее|не младше',
    words:
      'вам вы есть ли уже исполнилось лет полных старше больше мне являетесь совершеннолетним совершеннолетней совершеннолетний совершеннолетняя',
  },
  ar: {
    phrases: 'على (?:الأقل|الاقل)',
    words:
      'هل عمرك انت أنت تبلغ من العمر عاما عامًا سنة او أو اكثر أكثر فوق فاكثر فأكثر عن أكبر اكبر',
  },
  ur: { phrases: 'کم از کم', words: 'کیا آپ کی عمر سال یا اس سے زیادہ ہے زائد ہیں کے' },
  hi: {
    phrases: 'कम से कम',
    words: 'क्या आप आपकी आयु उम्र वर्ष या उससे से अधिक है की के हैं साल ऊपर',
  },
  mr: { words: 'तुम्ही तुमचे वय वर्षे किंवा त्याहून जास्त आहे का किमान आहात पूर्ण' },
  bn: { words: 'আপনি কি আপনার বয়স বছর বা তার বেশি কমপক্ষে অন্তত উপরে' },
  te: {
    words: 'మీ మీరు వయస్సు వయసు సంవత్సరాలు కనీసం లేదా అంతకంటే ఎక్కువ ఉందా నిండాయా పైబడిన వారా',
  },
  // Taken apart by `AGE_IN_HAN`.
  ja: { words: '' },
};
const AGE_IN_ONE_LANGUAGE = Object.values(AGE).map(({ phrases, words }) => ({
  phrases: phrases
    ? new RegExp(`(?<![\\p{L}\\p{M}])(?:${plain(phrases)})(?![\\p{L}\\p{M}])`, 'gu')
    : null,
  words: new Set(words.split(' ').map(plain)),
}));
/** The same in Japanese and Chinese, which put no spaces between words. */
const AGE_IN_HAN =
  /あなたは|ですか|でしょうか|以上|満|歳|才|年齢|成人|は|が|の|です|ますか|您|你|是否|已|年满|年滿|周岁|周歲|岁|歲|或|及|的|吗|嗎|年龄|成年/gu;

function plain(word: string): string {
  return foldArabic(word.normalize('NFKC').toLowerCase());
}

/** Whether a label asks whether the person is 18 or older, and nothing else, all of it in one language. */
export function asksOnlyAge(label: string): boolean {
  if (label.length > 300) return false;
  const text = plain(label.replace(/\p{Default_Ignorable_Code_Point}/gu, '')).replace(
    /(?<=\p{Nd})\s*\+/gu,
    ' ',
  );
  return AGE_IN_ONE_LANGUAGE.some(({ phrases, words }) =>
    ((phrases ? text.replace(phrases, ' ') : text).match(/\p{Nd}+|[\p{L}\p{M}]+/gu) ?? []).every(
      (word) =>
        /^\p{Nd}+$/u.test(word)
          ? /^(?:18|١٨|۱۸|१८|১৮|౧౮)$/u.test(word)
          : words.has(word) ||
            (/[\p{Script=Han}\p{Script=Hiragana}]/u.test(word) &&
              word.replace(AGE_IN_HAN, '') === ''),
    ),
  );
}

const set = (words: string): ReadonlySet<string> => new Set(words.split(' '));
const COMMON =
  'tell us are you am i is the a an do does did will would can could have be your please confirm certify indicate state whether that if yes no to for in of at or this now currently presently applicant candidate';
const JOB =
  'position role job opportunity vacancy required requested necessary needed selected offered hired';
/** What a plain question on moving house is made of. */
const RELOCATE = set(
  `${COMMON} ${JOB} willing willingness able open prepared ready happy consider considering relocate relocating relocation move moving location area city office site`,
);
/** On leave to work. "Without", "not", "citizen", "visa" and "and" make it another question. */
const AUTHORIZED = set(
  `${COMMON} ${JOB} legal legally lawful lawfully right rights authorized authorised authorization authorisation eligible eligibility entitled permitted allowed able permission work working employment employed any every all employer employers company country which where located applying applied live reside us u s usa united states america`,
);
/** On needing a sponsor, with the examples US forms give. */
const SPONSORSHIP = set(
  `${COMMON} ${JOB} future any time point require requires need needs requiring sponsorship sponsor sponsored support visa visas work working employment immigration related based status permit authorization authorisation from by our us company employer employers e g ie i eg etc such as example including canada mexico h 1b h1b h1 b tn opt cpt stem e3 o1 l1 f1 green card case petition process obtain get maintain continue extend begin start commence remain retain transfer legally lawfully legal u s usa united states america country which where located applying application`,
);
/** "Live and work", "live and be employed": one question all the same. */
const LIVE_AND = /(?<!\p{L})(?:live|reside)(?: and| or|\/) (?=(?:be )?(?:work|employ))/giu;
/** The place or employer at the end, by its name: "in the United Kingdom", "to Austin, TX", "for Bank of India". */
const NAME_AT_END =
  /(?<!\p{L})(in|to|at|for)( (?:the )?\p{Lu}[\p{L}\p{M}.'’&-]*(?:,? (?:(?:of|the|and|&) ){0,2}\p{Lu}[\p{L}\p{M}.'’&-]*){0,5})(?=\s*(?:[?.:*(]|$))/u;
/** Where a name at the end may start. */
const BEFORE_A_NAME = /(?<!\p{L})(?:in|to|at|for)(?: the)? (?=\p{L})/giu;

/**
 * The label without the name it ends with. A country counts however it is written. Another name is
 * known only by its capitals, so not in a label that writes ordinary words with them too ("Are You
 * Willing To Relocate And Travel?"), and never when it holds "and" or a word that isn't a name's.
 */
function withoutNameAtEnd(text: string): string {
  for (const start of text.matchAll(BEFORE_A_NAME)) {
    const from = start.index + start[0].length;
    const last = text.slice(from).replace(/[\s?.:*]+$/u, '');
    if (last.length <= 60 && countryCodeOf(last) !== null) return text.slice(0, from);
  }
  const name = NAME_AT_END.exec(text);
  if (!name) return text;
  const before = text.slice(0, name.index).split(' ').slice(1);
  const inCapitals = before.some((word) => /^\p{Lu}\p{Ll}+$|^\p{Lu}{4,}$/u.test(word));
  const holdsMore = name[2]!
    .toLowerCase()
    .split(/[^\p{L}\p{M}]+/u)
    .some((word) => NO_NAME.has(word));
  return inCapitals || holdsMore ? text : text.replace(NAME_AT_END, ' $1');
}
const NO_NAME = set(
  'and or not no without with travel relocate relocating relocation work working visa visas sponsorship sponsor citizen citizens citizenship national restriction restrictions restricted limitation limitations conditions condition permit immigration status nights weekends overtime over under years age immediately expense only any other if unless',
);
/** "And", "without" and "not" in the other languages, which ask a second thing or the opposite. */
const SECOND_WORDS: Partial<Record<FormLanguage, string>> = {
  es: 'y|e|sin|no',
  fr: "et|sans|pas|ni|n'",
  de: 'und|ohne|nicht|kein|keine',
  'pt-BR': 'e|sem|não',
  'pt-PT': 'e|sem|não',
  id: 'dan|tanpa|tidak|serta',
  vi: 'và|không cần|không có',
  ru: 'и|без|не',
  ar: 'و|بدون|دون|لا|لست',
  arz: 'و|بدون|من غير|مش',
  ur: 'اور|بغیر|نہیں',
  hi: 'और|बिना|नहीं',
  mr: 'आणि|शिवाय|नाही',
  bn: 'এবং|ছাড়া|না',
  te: 'మరియు|లేకుండా',
  nl: 'en|zonder|niet|geen',
};
const SECOND_THING = new Map(
  Object.entries(SECOND_WORDS).map(([language, words]) => [
    language,
    new RegExp(`(?<![\\p{L}\\p{M}(])(?:${words})(?![\\p{L}\\p{M})])`, 'iu'),
  ]),
);
/** Dutch is left out: its "and" is the French "in". */
const OTHER_LANGUAGES = [...SECOND_THING.keys()].filter((one) => one !== 'nl');
const IN_ENGLISH =
  /(?<!\p{L})(?:you|your|work|relocat\p{L}*|sponsorship|authori[sz]ed|unwilling|willing)(?!\p{L})/iu;
/** Japanese and Chinese, which put no spaces between words. */
const SECOND_IN_HAN = /および|及び|なしで|ない(?!です)|並びに|并且|並且|以及|无需|不需要/u;

/**
 * Whether a label asks only for the yes or no kept under this key. "Are you authorized to work here
 * without a visa?" or "Are you willing to relocate and travel?" ask more than was saved, and "Are you
 * not authorized…?" the opposite: Alex asks. In English every word must be known; in the other
 * languages a second thing or a negation makes it another question. `label` is as the form writes it,
 * since a place at the end is known by its capitals.
 */
export function asksOnlyKept(
  key: 'atLeast18' | 'authorized' | 'sponsorship' | 'relocate',
  label: string,
  language: FormLanguage,
): boolean {
  if (key === 'atLeast18') return asksOnlyAge(label);
  if (label.length > 400) return false;
  const text = label.normalize('NFKC').replace(/\p{Default_Ignorable_Code_Point}/gu, '');
  // The label's own language counts, not the form's: "Are you not authorized…?" on a German form is
  // read as English, "Êtes-vous autorisé…?" on an English one as French.
  if (!IN_ENGLISH.test(text)) {
    const others = language === 'en' ? OTHER_LANGUAGES : [language];
    return !others.some((one) => SECOND_THING.get(one)?.test(text)) && !SECOND_IN_HAN.test(text);
  }
  const known = { authorized: AUTHORIZED, sponsorship: SPONSORSHIP, relocate: RELOCATE }[key];
  const words =
    withoutNameAtEnd(text)
      .replace(LIVE_AND, '')
      .toLowerCase()
      .match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  return words.every((word) => known.has(word));
}
