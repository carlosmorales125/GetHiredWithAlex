import { countryCodeOf } from '@shared/countries/names';
import type { FormLanguage } from '@shared/languages';
import { jobCountryOf } from '../jobs/country';
import { foldArabic, YES_NO } from './field-labels';

/**
 * What a question on being 18 or older is made of in each language, and nothing else: fixed phrases,
 * taken out first, then single words. "Are you a US citizen and over 18?" holds more, so the saved age
 * alone can't answer it. A word missing here means Alex asks, which is the cheaper mistake. A word that
 * turns the question round ("menos", "moins", "не", "कम") stands only in a phrase, never alone.
 */
const AGE: Partial<Record<FormLanguage, { phrases?: string; words: string }>> = {
  en: {
    phrases:
      'at the time of (?:application|applying|hire|employment)|as of today|(?:eighteen|18) \\((?:18|eighteen)\\)|age verification|to work in this (?:position|role|job)|for this (?:position|role|job)|minimum age requirement of|have you (?:completed|attained)|i acknowledge',
    words:
      'are you am i is the applicant candidate at least over above aged age of years year old yrs yr or older and more than turned have reached reach the legal adult an legally currently now already please confirm certify that do does your you must be required meet',
  },
  es: {
    phrases: 'al menos|por lo menos|como mínimo',
    words:
      'eres es usted tienes tiene tengo soy más mas de años anos o mayor edad cumplidos la confirmas confirma que',
  },
  fr: {
    phrases: "au moins|au minimum|d['’]au moins|(?:18 )?ans et plus",
    words:
      'âgé agé âgée agée ee avez vous êtes etes ai je suis plus de ans ou révolus revolus majeur majeure e l âge age d a et confirmez que ayant atteint la majorité majorite',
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
    words: 'apakah anda berusia berumur minimal tahun ke atas sudah usia umur saya',
  },
  vi: {
    // "Không" and "chưa" ask at the end; before the age they deny it.
    phrases: 'trở lên|phải không|(?:không|chưa)(?=\\s*[?.*]*\\s*$)',
    words: 'bạn anh chị có đủ trên từ tuổi đã',
  },
  ru: {
    phrases: 'не менее|не младше',
    words:
      'вам вы есть ли уже исполнилось лет полных старше больше мне являетесь совершеннолетним совершеннолетней совершеннолетний совершеннолетняя',
  },
  ar: {
    phrases: 'على (?:الأقل|الاقل)|هل يزيد عمرك عن|هل يبلغ عمرك',
    words:
      'هل عمرك انت أنت تبلغ من العمر عاما عامًا سنة او أو اكثر أكثر فوق فاكثر فأكثر عن أكبر اكبر',
  },
  ur: { phrases: 'کم از کم', words: 'کیا آپ کی عمر سال یا اس سے زیادہ ہے زائد ہیں کے' },
  hi: {
    phrases: 'कम से कम|पूरे कर लिए',
    words: 'क्या आप आपने आपकी आयु उम्र वर्ष या उससे से अधिक है की के हैं साल ऊपर',
  },
  mr: { words: 'तुम्ही तुमचे वय वर्षे किंवा त्याहून जास्त आहे का किमान आहात पूर्ण' },
  bn: { words: 'আপনি কি আপনার বয়স বছর বা তার বেশি কমপক্ষে অন্তত উপরে' },
  te: {
    words: 'మీ మీకు మీరు వయస్సు వయసు సంవత్సరాలు కనీసం లేదా అంతకంటే ఎక్కువ ఉందా నిండాయా పైబడిన వారా',
  },
  // Taken apart by `AGE_IN_HAN`.
  ja: { words: '' },
};
/** The answers named at the end: "(Yes/No)", "Oui / Non", "（はい・いいえ）", "(Y/N)". */
const ANSWERS_AT_END = new RegExp(
  `(?<![\\p{L}\\p{M}])[(（]?\\s*(?:${[...Object.values(YES_NO), { yes: ['y'], no: ['n'] }]
    .flatMap(({ yes, no }) =>
      yes.flatMap((one) => no.map((other) => `${one}\\s*(?:[/,،、・|]|or|ou|oder|o)\\s*${other}`)),
    )
    .join('|')})\\s*[)）]?[\\s.*?:]*$`,
  'iu',
);
const withoutAnswers = (label: string): string =>
  label.normalize('NFKC').replace(ANSWERS_AT_END, '');
const AGE_IN_ONE_LANGUAGE = Object.values(AGE).map(({ phrases, words }) => ({
  phrases: phrases
    ? new RegExp(`(?<![\\p{L}\\p{M}])(?:${plain(phrases)})(?![\\p{L}\\p{M}])`, 'gu')
    : null,
  words: new Set(words.split(' ').map(plain)),
}));
/** The same in Japanese and Chinese, which put no spaces between words. */
const AGE_IN_HAN =
  /あなたは|ですか|でしょうか|以上|満|歳|才|年齢|成人|は|が|の|です|ますか|您|你|是否|已|了|年满|年滿|周岁|周歲|岁|歲|或|及|的|吗|嗎|年龄|成年/gu;

function plain(word: string): string {
  return foldArabic(word.normalize('NFKC').toLowerCase()).replace(/[\u064b-\u0652]/gu, '');
}

/** Whether a label asks whether the person is 18 or older, and nothing else, all of it in one language. */
export function asksOnlyAge(label: string): boolean {
  if (label.length > 300) return false;
  const text = plain(
    withoutAnswers(label.replace(/\p{Default_Ignorable_Code_Point}/gu, '')),
  ).replace(/(?<=\p{Nd})\s*\+/gu, ' ');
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

const set = (words: string): ReadonlySet<string> => new Set(words.split(' ').map(plain));
const phrase = (...all: string[]) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${all.join('|')})(?![\\p{L}\\p{M}\\p{N}])`, 'giu');
type Kept = 'authorized' | 'sponsorship' | 'relocate';

/** What says nothing of its own in an English question: "for this position", "if required". */
const ASIDE = phrase(
  '(?:for|in) (?:this|the) (?:position|role|job|opportunity|vacancy)',
  '(?:if|as|when) (?:required|requested|necessary|needed|selected|offered|hired)(?: for (?:this|the) (?:position|role|job))?',
  '(?:please )?(?:confirm|certify|indicate|select|state|tell us) (?:whether|that|if)',
  '\\(?required\\)?$',
);
/**
 * What a plain question in English is made of: fixed phrases, taken out first, then single words.
 * "No", "not", "if", "or" and "and" stand only in a phrase, since alone they join a second question or
 * turn this one round. A word missing here means Alex asks, the cheaper mistake.
 */
const ENGLISH: Record<Kept, { phrases: RegExp; words: ReadonlySet<string>; asks: RegExp }> = {
  authorized: {
    phrases: phrase(
      'in the (?:country|location|state|city|u\\.s\\. state)(?! of (?!(?:this|the) (?:job|position|role)))(?:\\(s\\)|s)?(?: (?:in which|where|for which|of|for) (?:this|the|you are) (?:job|position|role|applying)(?: (?:is )?(?:located|based))?)?',
      '(?:to|for) which you are applying',
      'for (?:any|every|all) employers?(?: in)?',
      'for our company',
      'for employment',
      'on an? (?:full|part)[- ]time basis',
      '(?:live|reside)(?: and| or| ?/)(?= (?:be )?(?:work|employ))',
      '(?:eligible|authori[sz]ed|entitled|permitted) (?:and|or)(?= (?:eligible|authori[sz]ed|entitled|permitted))',
    ),
    words: set(
      'are you do i am have the a legal legally lawful lawfully right rights authorized authorised authorization authorisation eligible eligibility entitled permitted allowed able permission to work working be employed employment in at currently now presently this country',
    ),
    asks: /(?:^|\P{L})(?:right|legal|lawful|authori|eligib|entitled|permi|allowed)/u,
  },
  sponsorship: {
    phrases: phrase(
      '(?:either )?(?:now|currently|today),? or (?:at any (?:time|point) )?in the future',
      'now,? or (?:will|would) you(?:,? in the future,?)?',
      'do you or will you(?: in the future)?',
      'at any (?:time|point)(?: in the future)?',
      'in the future',
      'in order to',
      '(?:a )?certificate of(?= sponsorship)',
      '(?:an? )?skilled worker',
      'tier (?:2|5)',
      'employer sponsorship',
      '(?:from|by) (?:us|our company|the company|an employer|your employer)',
      'for us',
    ),
    words: set(
      'is do does will would you require requires requiring need needs sponsorship sponsor sponsored visa visas immigration employment related based status to legally work working be employed employ continue in the a an for this country obtain maintain keep extend ever currently now presently required needed company commence case petition permit authorization authorisation lmia',
    ),
    asks: /sponsor/u,
  },
  relocate: {
    phrases: phrase(
      '(?:able and willing|willing and able|willing or able|able or willing)',
      '(?:currently )?(?:located|based|living) in or willing(?= to relocate)',
      '(?:for )?the right opportunity',
      'to (?:the|this|our|another|a different|a new) (?:area|city|state|country|location|office|region)',
      'pan[- ]india',
      'anywhere(?= in)',
    ),
    words: set(
      'are would you be i am willing willingness able open prepared ready happy interested ok okay consider considering to in within relocating relocate relocation move moving a',
    ),
    asks: /(?:^|\P{L})(?:willing|able|open|prepared|ready|happy|interested|ok|okay|consider)|^\W*(?:relocat\p{L}+|located in or willing)\W*$|would you relocate/u,
  },
};
/** Visas named as examples: "(e.g., H-1B visa status)", "(for example, H-1B, TN or O-1)". */
const EXAMPLES =
  /\(?(?<!\p{L})(?:e\.? ?g\.?|i\.? ?e\.?|for example|such as|including|like)[,:]? ((?:[\p{L}\d&-]+(?:[ ,/.]+|$|(?=[)?])))+)\)?/giu;
const EXAMPLE_WORDS =
  /^(?:for|in|canada|mexico|mexican|canadian|h-?1-?b1?|h-?1|h-?2-?b|b|tn|opt|cpt|stem|e-?[123]|o-?1|l-?1[ab]?|f-?1|j-?1|green|cards?|visas?|status|an?|or|and|other|employment|work|immigration|based|employment-based|case|petition|permits?|sponsorship|authorization|etc|transfers?|extension)$/iu;
const withoutExamples = (text: string): string =>
  text.replace(EXAMPLES, (whole: string, named: string) =>
    named.split(/[ ,/.]+/u).every((word) => word === '' || EXAMPLE_WORDS.test(word)) ? ' ' : whole,
  );
const LONE_VISA = phrase('h-?1-?b', 'tn', 'o-?1', 'e-?3', 'l-?1');

/** Words that no place's or employer's name holds, though a form may write them with capitals. */
const NO_NAME = set(
  'and or not no without with travel relocate relocating relocation work working visa visas sponsorship sponsor citizen citizens citizenship national restriction restrictions restricted unrestricted limitation limitations conditions condition permit immigration status nights night shift shifts weekends overtime over under years age immediately permanently indefinitely temporarily expense expenses cost costs own self funded only any other if unless before after until during short notice lower less half reduced pay salary bond period car contract contractors heights spaces healthcare hospitals schools children remote rural areas environments conditions height zone zones storage altura alturas hauteur horario noche nuit confined shifts teams clubs casinos time once twice family alone your my our their from by per at for frequently often abroad overseas',
);
const COMPANY =
  /(?:^| )(?:corp|corporation|inc|llc|ltd|limited|plc|gmbh|group|company|co|bank|university|hospital)\b/iu;
const nameWords = (name: string): string[] => name.match(/[\p{L}\p{M}'’-]+/gu) ?? [];
/** Several words count only as a country's whole name or when each has its capital: "egypt next month" is no place. */
const isKnownPlace = (name: string): boolean =>
  countryCodeOf(name) !== null ||
  (name.split(',').every((part) => !/\S\s+(?!\p{Lu})\p{L}/u.test(part.trim())) &&
    jobCountryOf({ location: name, url: '', formLanguage: '', home: null }) !== null);
/** "Austin, TX", "bangalore", "Hyderabad": a place Alex knows, or one or two words written as a name. */
function isPlace(name: string, byCapitals: boolean): boolean {
  const parts = name.split(',').map((part) => part.trim());
  if (parts.length > 3 || /[.!?;:] /u.test(name.replace(/(?<!\p{L})st\. /giu, ''))) return false;
  if (countryCodeOf(name) !== null) return true;
  for (const part of parts) {
    const words = nameWords(part);
    if (words.length === 0 || words.length > 4 || /\p{N}/u.test(part)) return false;
    if (words.some((word) => word.split('-').some((piece) => NO_NAME.has(plain(piece)))))
      return false;
  }
  return (
    isKnownPlace(name) ||
    (byCapitals &&
      parts.every((part) => !/(?<![\p{L}'’])\p{Ll}/u.test(part.replace(/ of (?:the )?/gu, ' '))))
  );
}
/** The label without the place or employer it ends with: "in the United Kingdom", "to Austin, TX". */
function withoutNameAtEnd(key: Kept, text: string): string {
  // Where ordinary words have capitals too, they tell nothing.
  const inCapitals =
    /^\P{L}*\p{L}+(?:.*? )(?:Work|Relocate|Willing|Authorized|Authorised|Legally|Require|Sponsorship)(?!\p{L})/u.test(
      text,
    ) || !/\p{Ll}/u.test(text);
  for (const start of text.matchAll(/(?<!\p{L})(in|to|within|for|from|at) (?:the )?(?=\p{L})/giu)) {
    const from = start.index + start[0].length;
    const name = text.slice(from).replace(/[\s?.:*()]+$/u, '');
    if (name.length > 80) continue;
    const joint = start[1]!.toLowerCase();
    if (joint === 'for' || joint === 'from' || (joint === 'at' && key !== 'authorized')) {
      const words = nameWords(name);
      const isEmployer =
        !inCapitals &&
        key !== 'relocate' &&
        words.length <= (joint === 'from' ? 2 : 5) &&
        /^\p{Lu}/u.test(name) &&
        !words.some((word) => NO_NAME.has(plain(word))) &&
        (joint !== 'for' || COMPANY.test(name));
      if (isEmployer) return withoutNameAtEnd(key, text.slice(0, start.index).trim());
      continue;
    }
    const places = key === 'relocate' ? name.split(/ ?\/ ?| or /u) : [name];
    if (places.every((place) => isPlace(place, !inCapitals)))
      return text.slice(0, start.index + joint.length);
  }
  return text;
}

/** The other languages: the same closed lists, each with the endings its forms use. */
const OTHERS: Partial<Record<FormLanguage, Record<Kept, string>>> = {
  es: {
    authorized:
      'está esta estás estas usted autorizado autorizada autorizado/a a para trabajar legalmente tiene tienes cuenta cuentas dispone dispones puede puedes dentro del con de permiso autorización autorizacion trabajo derecho en el la los las este país pais actualmente vigente válido',
    sponsorship:
      'necesita necesitas necesitará necesitarás requiere requieres requerirá requerirás ahora o en el futuro actualmente patrocinio de visa visado para trabajar',
    relocate:
      'está esta estás estas estaría estarías dispuesto dispuesta dispuesto/a a reubicarse reubicarte reubicación reubicacion mudarse mudarte trasladarse trasladarte cambiar cambio de residencia ciudad disponibilidad para traslado tiene tienes puede puedes la',
  },
  fr: {
    authorized:
      'êtes etes vous autorisé autorisée autorisés autorisé(e) e légalement legalement à a travailler avez le droit en de une un autorisation permis de travail en au aux dans le la ce pays actuellement valide valable',
    sponsorship:
      'avez aurez vous besoin nécessitez aujourd hui maintenant actuellement ou à a l avenir d de un une parrainage sponsorisation visa pour travailler salarié salarie',
    relocate:
      'êtes etes seriez vous prêt prête prêt(e) pret prete disposé disposée e à a déménager demenager acceptez accepteriez envisagez de relocalisation mobilité mobilite géographique geographique ouvert ouverte une',
  },
  de: {
    authorized:
      'haben besitzen verfügen sie hast du über eine einen die gültige gültigen arbeitserlaubnis arbeitsberechtigung für in den der dem deutschland derzeit aktuell',
    sponsorship:
      'benötigen brauchen werden sie benötigst brauchst du jetzt derzeit aktuell oder in der zukunft künftig zukünftig ein eine einen visumsponsoring sponsoring für visum',
    relocate:
      'sind wären sie bist wärst du bereit zu zum einem einen umzug umzuziehen umziehen umzugsbereitschaft ist besteht für möglich vorhanden',
  },
  nl: {
    authorized:
      'bent ben mag mogen u je gerechtigd toestemming om te werken heeft heb hebt een in nederland belgië werkvergunning',
    sponsorship: 'heeft heb hebt u je nu of in de toekomst een visumsponsoring sponsoring nodig',
    relocate: 'bent ben u je bereid om te verhuizen verhuisbereidheid',
  },
  'pt-BR': {
    authorized:
      'você voce está esta autorizado autorizada autorizado(a) a trabalhar legalmente tem possui autorização autorizacao permissão permissao de trabalho no na nos em portugal brasil para atualmente válida',
    sponsorship:
      'você voce precisa precisará necessita necessitará de patrocínio patrocinio visto agora ou no futuro atualmente para trabalhar',
    relocate:
      'você voce está esta estaria disposto disposta disposto(a) disponível a para realocação relocalização mudar mudança mudar-se se de cidade residência residencia tem disponibilidade aceita',
  },
  id: {
    authorized:
      'apakah anda memiliki mempunyai izin kerja berhak diizinkan bekerja secara sah resmi di untuk indonesia saat ini yang',
    sponsorship:
      'apakah anda memerlukan membutuhkan butuh akan sponsor visa sponsorship sekarang atau di masa depan saat ini',
    relocate: 'apakah anda bersedia siap mau untuk pindah relokasi direlokasi',
  },
  vi: {
    authorized: 'bạn anh chị có được phép làm việc giấy lao động tại ở việt nam hợp pháp hiện',
    sponsorship: 'bạn anh chị có cần bảo lãnh visa thị thực hiện tại hoặc trong tương lai',
    relocate: 'bạn anh chị có sẵn sàng sẵn lòng muốn thể chuyển địa điểm nơi ở đồng ý',
  },
  ru: {
    authorized:
      'есть ли у вас вы имеете имеется действующее разрешение право на работу в россии рф беларуси казахстане кыргызстане киргизии сша',
    sponsorship:
      'нужна ли вам вы понадобится потребуется требуется сейчас или в будущем визовая поддержка спонсорство визы',
    relocate:
      'готовы ли вы к на переезд переезду согласны рассматриваете релокация релокацию релокации готовность возможен',
  },
  ar: {
    authorized:
      'هل يحق أنت مصرح لك مصرّح بالعمل قانونيا قانونًا قانونا بشكل قانوني في لديك تصريح إذن العمل عمل حاليا حاليًا ساري سارٍ',
    sponsorship:
      'هل تحتاج ستحتاج إلى الى الآن أو في المستقبل رعاية التأشيرة تأشيرة كفالة حاليا حاليًا',
    relocate:
      'هل أنت مستعد مستعدة على استعداد للانتقال الانتقال النقل للنقل يمكنك ترغب في تقبل إلى مدينة أخرى',
  },
  ur: {
    authorized: 'کیا آپ کو کے پاس میں کام کرنے کی اجازت ورک پرمٹ ہے قانونی طور پر',
    sponsorship: 'کیا آپ کو ابھی یا مستقبل میں ویزا اسپانسرشپ کی ضرورت ہے ہوگی',
    relocate: 'کیا آپ نقل مکانی منتقل ہونے کے لیے لئے تیار ہیں پر کرنے کو',
  },
  hi: {
    authorized: 'क्या आप आपके आपको पास में काम करने की अनुमति वर्क परमिट है कानूनी रूप से',
    sponsorship: 'क्या आपको अभी या भविष्य में वीज़ा वीजा प्रायोजन की आवश्यकता ज़रूरत जरूरत है होगी',
    relocate: 'क्या आप स्थानांतरण स्थानांतरित होने के लिए तैयार इच्छुक हैं को',
  },
  mr: {
    authorized: 'तुम्हाला तुमच्याकडे मध्ये काम करण्याची परवानगी वर्क परमिट आहे का कायदेशीर',
    sponsorship: 'तुम्हाला आता किंवा भविष्यात व्हिसा प्रायोजकत्व प्रायोजकत्वाची गरज आवश्यकता आहे लागेल का',
    relocate: 'तुम्ही स्थलांतर स्थलांतरित होण्यास करण्यास तयार आहात का',
  },
  bn: {
    authorized: 'আপনার আপনি কি কাছে কাজ করার অনুমতি ওয়ার্ক পারমিট আছে আইনত',
    sponsorship: 'আপনার কি এখন বা ভবিষ্যতে ভিসা স্পনসরশিপ স্পনসরশিপের প্রয়োজন দরকার হবে',
    relocate: 'আপনি কি স্থানান্তর স্থানান্তরিত হতে করতে রাজি প্রস্তুত ইচ্ছুক',
  },
  te: {
    authorized: 'మీకు మీ వద్ద లో పని చేయడానికి అనుమతి వర్క్ పర్మిట్ ఉందా చట్టబద్ధంగా',
    sponsorship: 'మీకు ఇప్పుడు లేదా భవిష్యత్తులో వీసా స్పాన్సర్‌షిప్ అవసరమా కావాలా',
    relocate: 'మీరు మకాం మార్చడం మార్చడానికి బదిలీ బదిలీకి సిద్ధంగా ఉన్నారా సిద్ధమా',
  },
};
/** Phrases taken out first, where a word alone would say too much. */
const OTHER_PHRASES: Partial<Record<FormLanguage, RegExp>> = {
  // "Không" at the end only asks; before the verb it denies.
  vi: /(?:hay |phải )?không(?=\s*[?.*]*\s*$)/giu,
};
const CLOSED = new Map(
  Object.entries(OTHERS).map(([language, kept]) => [
    language,
    Object.fromEntries(
      Object.entries(kept).map(([key, words]) => [
        key,
        new Set((plain(words).match(/[\p{L}\p{M}\u200c]+/gu) ?? []).map(joined)),
      ]),
    ) as unknown as Record<Kept, ReadonlySet<string>>,
  ]),
);
function joined(word: string): string {
  return word.replace(/\u200c/gu, '');
}
/** The same in Japanese and Chinese, which put no spaces between words, the longest first. */
const IN_HAN: Record<Kept, RegExp> = {
  authorized:
    /就労許可|就労資格|就労ビザ|お持ちですか|持っていますか|ありますか|日本で|現在|の|を|が|は|您|你|是否|拥有|持有|具有|具备|有|在|合法|工作许可|工作资格|工作|的|吗|嗎|目前/gu,
  sponsorship:
    /ビザのスポンサー|ビザスポンサー|就労ビザ支援|必要ですか|必要になりますか|必要|現在|将来|今後|または|あなたは|の|が|は|に|您|你|是否|需要|现在|目前|将来|未来|或|公司|雇主|提供|签证担保|工作签证|担保|吗|嗎/gu,
  relocate:
    /転居|引っ越し|移住|可能ですか|できますか|していただけますか|あなたは|は|が|を|に|您|你|是否|愿意|接受|可以|能够|能|搬迁|异地工作|调动|吗|嗎/gu,
};
const HAN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
/** The names of countries, taken out wherever they stand: "in Deutschland", "भारत में", "在美国". */
function withoutCountries(text: string): string {
  const words = text.split(/(\s+)/u);
  for (let from = 0; from < words.length; from += 2)
    for (const count of [4, 3, 2, 1]) {
      const until = from + count * 2 - 1;
      if (until > words.length) continue;
      const name = words
        .slice(from, until)
        .join('')
        .replace(/^[(¿]+|[?.,،؟:*)]+$/gu, '');
      // Two letters are a country's code only in capitals: "in", "do" and "es" are words.
      if (name.length < 2 || (name.length === 2 && !/^\p{Lu}{2}$/u.test(name) && !HAN.test(name)))
        continue;
      if (countryCodeOf(name) === null) continue;
      words.splice(from, count * 2 - 1, '');
      break;
    }
  return words
    .join('')
    .replace(
      /在(\p{Script=Han}{2,8}?)(?=合法|工作|拥有|持有)|^(\p{L}{2,8}?)で/gu,
      (whole, one, other) => (countryCodeOf(String(one ?? other)) === null ? whole : ''),
    );
}
/**
 * The place a question on leave to work ends with in the other languages: "au Québec", "à Moroni", "في سلطنة عمان".
 * Whether the permission saved is for it is read elsewhere (`authorizationFor`).
 */
const BEFORE_PLACE =
  /(?<![\p{L}\p{M}])(?:en|au|aux|à|no|na|nos|nas|em|di|in|tại|ở|в|في)(?: (?:l['’]|la |los |el )?)(?=\p{L})/giu;
function withoutPlaceAtEnd(text: string): string {
  // "بجيبوتي": the Arabic "in" is joined to the name.
  for (const start of text.matchAll(/(?<![\p{L}\p{M}])ب(?=\p{L})/gu)) {
    const name = text.slice(start.index + 1).replace(/[\s*?.؟:]+$/u, '');
    if (countryCodeOf(name) !== null) return text.slice(0, start.index);
  }
  for (const start of text.matchAll(BEFORE_PLACE)) {
    const from = start.index + start[0].length;
    const name = text
      .slice(from)
      .replace(/[\s*?.؟:]+$/u, '')
      .replace(/^(?:سلطنة|دولة|جمهورية) /u, '');
    const words = nameWords(name);
    if (words.length > 5 || words.some((word) => NO_NAME.has(plain(word)))) continue;
    const named = words.length <= 3 && words.every((word) => /^\p{Lu}/u.test(word));
    if (named || isKnownPlace(name) || name === 'عمان') return text.slice(0, from);
  }
  return text;
}
function asksKeptIn(language: string, key: Kept, text: string): boolean {
  const known = CLOSED.get(language)?.[key];
  const phrases = OTHER_PHRASES[language as FormLanguage];
  const words =
    plain(phrases ? text.replace(phrases, ' ') : text).match(/[\p{L}\p{M}\p{N}\u200c]+/gu) ?? [];
  return words.every(
    (word) => known?.has(joined(word)) || (HAN.test(word) && word.replace(IN_HAN[key], '') === ''),
  );
}

const IN_ENGLISH =
  /(?<!\p{L})(?:you|your|work|relocat\p{L}*|sponsorship|authori[sz]ed|unwilling|willing)(?!\p{L})/iu;

/**
 * Whether a label asks only for the yes or no kept under this key. "Are you authorized to work here
 * without a visa?" or "Are you willing to relocate and travel?" ask more than was saved, and "Are you
 * not authorized…?" or "Do you need a work permit?" something else: Alex asks. Every word must be known,
 * all of them in one language. `label` is as the form writes it, since an unknown place at the end is
 * told by its capitals.
 */
export function asksOnlyKept(key: 'atLeast18' | Kept, label: string): boolean {
  if (key === 'atLeast18') return asksOnlyAge(label);
  if (label.length > 400) return false;
  const text = withoutAnswers(
    label.replace(/\p{Default_Ignorable_Code_Point}/gu, (sign) => (sign === '\u200c' ? sign : '')),
  );
  // The label's own language counts, whatever the form's: "Are you not authorized…?" on a German form is
  // read as English, "Êtes-vous autorisé…?" on an English one as French. Two questions are never one.
  if (/[?？؟].*\p{L}/su.test(text)) return false;
  if (!IN_ENGLISH.test(text) || /sponsorship/iu.test(text)) {
    const plainText = withoutCountries(key === 'authorized' ? withoutPlaceAtEnd(text) : text);
    if ([...CLOSED.keys(), 'ja'].some((one) => asksKeptIn(one, key, plainText))) return true;
    if (!IN_ENGLISH.test(text)) return false;
  }
  const { phrases, words, asks } = ENGLISH[key];
  let rest = text.replace(/\s+/gu, ' ').replace(ASIDE, ' ');
  if (key === 'sponsorship') rest = withoutExamples(rest).replace(LONE_VISA, ' ');
  rest = rest.replace(phrases, ' ').replace(/ {2,}/gu, ' ').trim();
  rest = withoutNameAtEnd(key, rest).toLowerCase();
  return (
    asks.test(text.toLowerCase()) &&
    (rest.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).every((word) => words.has(word))
  );
}
