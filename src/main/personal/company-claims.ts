/**
 * Sentences of a draft that say what the company aims for, values or needs. Alex knows nothing about
 * the company but its name, so these are words only the company can say, and the user checks them.
 * Each language lists words that point at the company (your, the company, its name) and words for
 * its aims; a sentence with both is marked. The list is for review, so it errs toward marking.
 */

/** What a company is said to aim for, care about or do, in English. */
const AIMS_EN =
  'focus|focuses|mission|missions|commitment|committed|values|vision|culture|goal|goals|need|needs|dedication|passion|approach|innovation|innovative|reputation|work on|emphasis';

interface Language {
  /** The languages the words are in. */
  codes: string[];
  /** Words that point at the company. `{company}` is the company's name. Whole words. */
  cues: string;
  /** Words for the company's aims. Word starts, so inflected forms count too. */
  aims: string;
  /** Scripts that don't put spaces between words (Chinese, Japanese): no word edges. */
  noSpaces?: boolean;
  /** Endings that make an aim "yours", as in Arabic رؤيتكم ("your vision"). */
  yours?: string;
}

const LANGUAGES: Language[] = [
  {
    // Spanish
    codes: ['es'],
    cues: 'su|sus|vuestro|vuestra|vuestros|vuestras|la empresa|la compañía|{company}',
    aims: 'misión|visión|valores|compromiso|cultura|enfoque|objetivo|meta|pasión|innovaci|innovador|reputación|dedicación|necesidades',
  },
  {
    // French
    codes: ['fr'],
    cues: "votre|vos|l'entreprise|l’entreprise|la société|{company}",
    aims: 'mission|vision|valeurs|engagement|culture|approche|objectif|passion|innovation|innovant|réputation|dévouement|besoins|priorité',
  },
  {
    // Portuguese, both varieties
    codes: ['pt-BR', 'pt-PT'],
    cues: 'seu|sua|seus|suas|vosso|vossa|vossos|vossas|a empresa|da empresa|na empresa|{company}',
    aims: 'missão|visão|valores|compromisso|cultura|abordagem|objetivo|objectivo|meta|paixão|inovação|inovador|reputação|dedicação|necessidades|foco',
  },
  {
    // German
    codes: ['de'],
    cues: 'ihr|ihre|ihren|ihrem|ihrer|ihres|euer|eure|das unternehmen|des unternehmens|{company}',
    aims: 'mission|vision|werte|engagement|kultur|ansatz|ziel|leidenschaft|innovation|innovativ|ruf|fokus|schwerpunkt|hingabe|bedürfnis',
  },
  {
    // Indonesian
    codes: ['id'],
    cues: 'anda|perusahaan|{company}',
    aims: 'misi|visi|nilai|komitmen|budaya|pendekatan|tujuan|semangat|inovasi|inovatif|reputasi|fokus|dedikasi|kebutuhan',
  },
  {
    // Vietnamese
    codes: ['vi'],
    cues: 'quý công ty|công ty|của bạn|{company}',
    aims: 'sứ mệnh|tầm nhìn|giá trị|cam kết|văn hóa|cách tiếp cận|mục tiêu|đam mê|đổi mới|danh tiếng|trọng tâm|cống hiến|nhu cầu',
  },
  {
    // Russian
    codes: ['ru'],
    cues: 'ваш|ваша|ваше|ваши|вашей|вашего|вашему|вашим|ваших|компания|компании|компанию|компанией|{company}',
    aims: 'мисси|видени|ценност|приверженност|культур|подход|цель|цели|целью|целей|страст|инноваци|репутаци|фокус|потребност|стремлени',
  },
  {
    // Chinese
    codes: ['zh-Hans'],
    cues: '贵公司|贵司|您的|你们的|公司的|{company}',
    aims: '使命|愿景|价值观|承诺|文化|理念|目标|热情|创新|声誉|专注|重点|需求|致力',
    noSpaces: true,
  },
  {
    // Japanese
    codes: ['ja'],
    cues: '貴社|御社|{company}',
    aims: '使命|ミッション|ビジョン|価値観|理念|取り組み|文化|目標|情熱|革新|イノベーション|評判|重視|注力|ニーズ',
    noSpaces: true,
  },
  {
    // Hindi
    codes: ['hi'],
    cues: 'आपकी|आपके|आपका|कंपनी|{company}',
    aims: 'मिशन|दृष्टि|विज़न|विजन|मूल्य|प्रतिबद्धता|संस्कृति|दृष्टिकोण|लक्ष्य|जुनून|नवाचार|प्रतिष्ठा|फोकस|ज़रूरत|जरूरत',
  },
  {
    // Marathi
    codes: ['mr'],
    cues: 'आपल्या|आपली|आपला|आपले|तुमच्या|तुमची|तुमचे|कंपनी|कंपनीचे|कंपनीची|कंपनीच्या|{company}',
    aims: 'ध्येय|मिशन|दृष्टी|मूल्ये|मूल्य|बांधिलकी|संस्कृती|दृष्टिकोन|उद्दिष्ट|नवोपक्रम|नावलौकिक|प्रतिष्ठा|गरजा',
  },
  {
    // Bengali
    codes: ['bn'],
    cues: 'আপনার|আপনাদের|কোম্পানি|কোম্পানির|প্রতিষ্ঠান|প্রতিষ্ঠানের|{company}',
    aims: 'মিশন|লক্ষ্য|দৃষ্টিভঙ্গি|মূল্যবোধ|প্রতিশ্রুতি|সংস্কৃতি|আবেগ|উদ্ভাবন|সুনাম|প্রয়োজন',
  },
  {
    // Telugu
    codes: ['te'],
    cues: 'మీ|మీయొక్క|కంపెనీ|కంపెనీ యొక్క|సంస్థ|సంస్థ యొక్క|{company}',
    aims: 'లక్ష్య|దృష్టి|విలువ|నిబద్ధత|సంస్కృతి|అభిరుచి|ఆవిష్కరణ|ప్రతిష్ట|అవసరా',
  },
  {
    // Arabic and Egyptian Arabic
    codes: ['ar', 'arz'],
    cues: 'شركتكم|شركتك|مؤسستكم|الشركة|بتاعتكم|بتاعكم|{company}',
    aims: 'رسالة|رسالت|رؤية|رؤيت|قيم|التزام|ثقافة|ثقافت|نهج|هدف|أهداف|شغف|ابتكار|سمعة|سمعت|تركيز|احتياجات|مهمة|مهمت',
    yours: 'كم|كو',
  },
  {
    // Urdu
    codes: ['ur'],
    cues: 'آپ کی|آپ کے|آپ کا|کمپنی|ادارے|{company}',
    aims: 'مشن|وژن|اقدار|عزم|ثقافت|نقطہ نظر|مقصد|اہداف|جذبہ|جدت|ساکھ|توجہ|ضروریات',
  },
];

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const START = '(?<![\\p{L}\\p{M}])';
const END = '(?![\\p{L}\\p{M}])';

/** Whether a sentence says what the company aims for, in one of the languages above. */
function claimIn(sentence: string, language: Language, company: string): boolean {
  // A function, so "$&" in a company name isn't read as a replacement pattern.
  const cues = language.cues.replace('{company}', () => escape(company));
  const [start, end] = language.noSpaces ? ['', ''] : [START, END];
  if (
    language.yours &&
    new RegExp(`(?:${language.aims})\\S*(?:${language.yours})${END}`, 'u').test(sentence)
  ) {
    return true;
  }
  return (
    new RegExp(`${start}(?:${cues})${end}`, 'iu').test(sentence) &&
    new RegExp(`${start}(?:${language.aims})`, 'iu').test(sentence)
  );
}

/** `language` is the draft's; its words are checked, and English, which drafts may mix in. */
export function companyClaims(text: string, company: string | null, language: string): string[] {
  if (!company?.trim()) return [];
  const name = company.trim();
  const own = LANGUAGES.filter(({ codes }) => codes.includes(language));
  const english = new RegExp(
    `\\b(?:your|${escape(name)}(?:'|’)s|${escape(name)} is)\\s+(?:\\w+\\s+){0,2}(?:${AIMS_EN})\\b`,
    'i',
  );
  return text
    .replace(/\[[^\]]*\]/g, ' ')
    .split(/(?<=[.!?])\s+|(?<=[。！？।۔؟])\s*/u)
    .map((sentence) => sentence.trim())
    .filter(
      (sentence) =>
        sentence && (english.test(sentence) || own.some((words) => claimIn(sentence, words, name))),
    );
}
