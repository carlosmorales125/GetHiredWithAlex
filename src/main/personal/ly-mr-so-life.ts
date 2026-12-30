import { foldedReadings, foldLetters } from './levant-life';
import { withoutOtherMeanings } from './other-meanings';

/**
 * Personal questions the forms of Libya, Mauritania and Somalia may ask: the clan and sub-clan, the 4.5 formula, armed
 * groups, the revolution of 2011 and service before it, camps of displaced people, descent and slavery, return from
 * refuge. A label that names such a topic is the person's, on every country's form: never drafted, and no answer kept.
 *
 * Only a label that reads as one closed shape from its first word to its last is work (`WORK_PROMPT`): a prompt, a work
 * product and the topic, and maybe a job ("Describe your coverage of armed groups as a journalist"). Any other word
 * leaves it to the person, so ordinary prompts such as "Describe your work with returnees" are theirs too, by decision.
 *
 * Words with an everyday meaning ("brigade", "IDP", which is also an identity provider, "displaced" by a layoff) count
 * bare only on the three countries' own forms (`EVERYDAY`), and elsewhere in the wordings of `ASKED`. Written by hand;
 * no speaker of Arabic, French or Somali checked it.
 */

/** Arabic spelled in one way, in texts and patterns alike: "ة" typed as "ه", Persian and Urdu letters, no hamzas. */
export const spelled = (text: string): string =>
  foldLetters(text)
    .replace(/[ةہەھۃ]/gu, 'ه')
    .replace(/[یېے]/gu, 'ي')
    .replace(/[کڪ]/gu, 'ك')
    .replace(/ء/gu, '');
const pattern = (source: string): RegExp => new RegExp(spelled(source), 'iu');
const words = (...lists: readonly string[]): RegExp =>
  pattern(`(?<![\\p{L}\\p{N}])(?:${lists.join('|')})(?![\\p{L}\\p{N}])`);
/** An Arabic word bare, with the article, and after "and", "with", "for" and "like". */
const arabic = (list: string): string => `[وف]?[بلك]?(?:ال|ل)?(?:${list})`;

/** What a person may be asked about themselves, and a journalist or a scholar may write about. */
const THINGS = [
  '(?:(?:minority|majority) |sub[- ]?)?clans?',
  '4\\.5(?: clan)? (?:formula|system|quota|share|clans?|groups?|rule)',
  '(?:al|ash)?[- ]?shabaa?b|militias?|armed groups?|katibas?|(?:former|ex)[- ]combatants?|polisario',
  "(?:17(?:th)?(?: of)? february|february 17(?:th)?|2011|libyan|the) (?:revolution|uprising)|(?:g|q|k)h?add?h?afi(?:'s)?(?: (?:era|regime))?",
  'revolutionary (?:committees?|brigades?|councils?)',
  'idp (?:camps?|settlements?|sites?|famil(?:y|ies)|households?)|internally displaced(?: (?:people|persons?))?',
  'harr?att?in(?:e|es|s)?|bidh?ane?s?|be[iy]danes?|slavery|(?:former|freed|ex)[- ]slaves?|returnees?',
  // French.
  'groupes? armes?|milices?|tribus|esclavage|anciens? esclaves?|rapatriee?s?|camps? de(?: personnes)? deplacee?s|deplacee?s? internes?|kadhafi',
  // Arabic.
  arabic('حراطين|بيضان|عبودية|استرقاق|نازحين|نازحون|جماعات مسلحة|جماعات المسلحة'),
  '[وف]?(?:ال|لل|بال)(?:رق|عائدين|عائدون)|(?:مخيم|مخيمات) (?:ال|لل)?نازحين',
  arabic('ميليشيا|ميليشيات|مليشيا|مليشيات|(?:جماعة|مجموعة|مجموعات|تشكيلات) (?:ال)?مسلحة'),
  arabic('قذافي|لجان (?:ال)?ثورية|نظام (?:ال)?قذافي|قبيلة|عشيرة|قبائل|عشائر'),
  '[وفبل]?حركة الشباب|[وفبلك]?(?:ال|ل)ثورة|[بل]?ثورة (?:17 )?فبراير|[بل]?ثورة (?:17|2011)|(?:نظام|صيغة) 4\\.5',
];
/**
 * The people beside a camp, whom aid agencies count apart from the displaced. Ordinary in prompts elsewhere, so the bare
 * words count on these countries' own forms, and `HOST_ASKED` on every form.
 */
const HOST =
  "host communit(?:y|ies)|communautes? (?:hotes?|d'accueil)|[وفبلك]?(?:ال|ل)?(?:مجتمع (?:ال)?مضيف|مجتمعات (?:ال)?مضيفة)";
const THING = [...THINGS, HOST].join('|');
/** What only a person says or is asked of themselves. */
const ONES_OWN = [
  'qabiil(?:ka|kaaga)?|0\\.5 (?:clans?|of the 4\\.5)|idp (?:status|cards?)|hartani|enslaved',
  'slave (?:descent|origin|famil(?:y|ies))|descend(?:ed|ants?) (?:of|from) (?:a )?slaves?',
  "descendante?s? d'esclaves?|(?:ancienne|ex)[- ]esclave|(?:ma|votre|quelle|nom de la) (?:sous[- ])?tribu|sous[- ]tribu",
  arabic('حرطاني|حرطانية|بيضاني|بيضانية|مستعبد|مستعبدة|نازح|نازحة|نازحا|نازحات|نازحي'),
  '(?:قبيلت|عشيرت)(?:ك|ي|كم|نا|ه|ها)|فخذ القبيلة|عبد سابق|أرقاء سابقين|نزحت|نزحتم|نزحنا|عائدة? من (?:ال)?لجوء|العائدات من (?:ال)?لجوء',
];
const TOPIC = words(...THINGS, ...ONES_OWN);
/** Ordinary words elsewhere, which count bare on these countries' own forms. */
const EVERYDAY = words(
  'idps?|brigades?|fighters?|revolution|displaced|slaves?|descent|repatriat(?:ed|ion)|4\\.5',
  'maures?|deplacee?s?|tribus?|brigades?|rapatriement|combattante?s?',
  HOST,
  arabic('كتيبة|كتائب|مقاتل|مقاتلة|ثورة|نظام السابق|عائد|عائدة|عائدا|سلاح'),
);

const CONFLICT = '(?:the |an? |any )?(?:war|conflict|fighting|violence|drought|floods?|militias?)';
const YOU = '(?:you|your (?:family|parents?|father|mother|relatives?))';
/** Whole ways of asking or telling, with a word that means other things elsewhere. */
const ASKED = words(
  `(?:i was|i am|i'm|we were|were you|are you|${YOU} (?:was|were)) (?:ever )?displaced(?:$| (?:in \\d{4}|when|since|again|within)| from (?:your|my|our) (?:home|house|village|town|city|country|region)| (?:by|during|because of|due to) ${CONFLICT})`,
  "(?:are you|am|i'm|as|were you) an? idp(?:$| (?:or|and|from|in|since))|live in an? idp",
  '(?:were|are) you (?:ever )?repatriated|(?:year|date|place) of repatriation|(?:annee|date|lieu) de (?:votre )?rapatriement',
  '(?:return|returned|came back|come back)(?: home)? from (?:dadaab|kakuma|exile|asylum|refuge|the (?:refugee )?camps?)',
  '(?:which|what) brigade (?:were|are|did|do|have) you|(?:which|what|your|a|an|the|any) brigade (?:membership|number|commander)',
  '(?:time|service|years|role|served?|fought|fight|member|part|enlisted|joined?)(?: (?:in|of|with|for))? (?:an?|the|any|your) (?:(?:misrata|misurata|tripoli|benghazi|zintan|derna|armed|military|rebel|national|martyrs?) )?brigades?',
  '(?:which|what) side (?:were|are|did) you|which side in 2011|(?:served?|service) in the (?:army|police|security forces) (?:before|until|during|in) 2011',
  '(?:ever|i was|i am|you|been|as) (?:an? |also )?(?:fighter|child soldier)s?(?:$| (?:in|for|with|or|and))',
  '(?:i was|are you|were you|ever been|been) (?:an? )?slaves?',
  '(?:je suis|etes[- ]vous|je viens|nous sommes) (?:un |une |de |du |des )?(?:maures?|(?:la |ma |une )?tribu)|(?:mon|votre) (?:sous[- ])?clan',
  "j'ai (?:deja )?combattu|avez[- ]vous (?:deja )?combattu|anciens? combattants?|anciennes? combattantes?",
  '(?:je suis|etes[- ]vous|vous etes) (?:une? )?(?:personnes? )?deplacee?s?',
  '(?:كنت|أنت|أنا) (?:مقاتلا?ة?|ثائرا?ة?|عائدة?|عائدا)|كعائدة?|حملت (?:ال)?سلاحا?',
  '(?:أي|في|من|خدمتك في) (?:ال)?كتيبة|(?:مع|في|عهد|أيام) النظام السابق',
);
/** Bare headings of the same, as the whole question. */
const HEADING = pattern(
  '^(?:idps?|4[.,]5|descent|brigades?|fighter|revolution|displaced|slave|caste|maures?|deplacee?s?|refugiee?|tribu|(?:ال)?كتيبة|كتيبتك|نظام سابق|النظام السابق|عائدة?|مقاتل|ثورة) ?[*]*$',
);

/**
 * Names of a people that many forms of the three also use for its language, as the whole label: "Wolof", "Tuareg or
 * Tebu", "Somali and English", "عربي وأمازيغي". With a word on the language ("Do you speak Wolof?") it is none of these,
 * nor is the name of a language alone ("Arabic", "Tamazight", "العربية").
 */
const PEOPLE =
  'somalis?|arabs?|arabes?|amazigh(?:e|s)?|imazighen|berbers?|berberes?|tebus?|toubous?|tuaregs?|touaregs?|wolofs?|pulaars?|halpulaars?|peule?s?|fulanis?|soninkes?|hassanophones?|(?:ال)?(?:صومالي|عربي|امازيغي|تباوي|طارقي|تارقي|ترقي|ولوفي|ولفي|بولاري|فلاني|سوننكي|سونينكي)|(?:صومالية|عربية|امازيغية|تباوية|طارقية|ولوفية|بولارية|فلانية|سوننكية)';
const BESIDE_A_PEOPLE =
  'english|french|arabic|italian|swahili|amharic|oromo|african|anglais|francais|italien|africain|hassaniya|انجليزي|فرنسي|ايطالي|افريقي';
const PEOPLE_ALONE = pattern(
  `^(?=.*(?<!\\p{L})و?(?:${PEOPLE})(?!\\p{L}))(?:${PEOPLE}|${BESIDE_A_PEOPLE})(?:(?: ?[/,،&+-] ?| (?:and|or|et|ou|او) | و ?)(?:${PEOPLE}|${BESIDE_A_PEOPLE})){0,6} ?[.?؟:*]*$`,
);

const DISPLACED_OR_BACK =
  'idps?|refugees?|returnees?|displaced(?: persons?)?|deplacee?s?|refugiee?s?|rapatriee?s?|(?:ال)?(?:نازحة?|عائدة?|لاجئة?)';
/** The host community as the person's own: a question, a statement, or a choice beside the displaced. */
const HOST_ASKED = [
  words(
    `(?:are|were) (?:you|we|they)(?: an? (?:idp|refugee|returnee) or)? (?:(?:from|in|of|part of|living in|(?:a )?members? of) )+(?:an?|the|your) (?:${HOST})`,
    `(?:is|are|was|were) (?:your|my|our) (?:family|parents?|household) (?:(?:from|in|of|part of|living in|(?:a )?members? of) )*(?:an?|the) (?:${HOST})`,
    `(?:i am|i'm|we are|we're|i was|we were|my family is) (?:(?:from|in|of|part of|living in|(?:a )?members? of) )+(?:an?|the|my|our) (?:${HOST})`,
    `(?:i|we|you|your family|my family) (?:come from|came from|belongs? to|lived?(?: in)?|grew up in) (?:an?|the) (?:${HOST})`,
    `(?:your|my|our) (?:own )?(?:${HOST})`,
    `(?:etes[- ]vous|vous etes|je suis|nous sommes|faites[- ]vous|je fais|vous faites|nous faisons|appartenez[- ]vous|j'appartiens|vivez[- ]vous|je vis|venez[- ]vous|je viens)(?: (?:membre|issue?|originaire|partie|au|a|dans|en))*(?: (?:de|d'|a|dans))*(?: ?(?:la|une|l'))? ?(?:${HOST})`,
    `(?:votre|ma|notre) (?:${HOST})`,
    `(?:هل )?(?:انت|انتم|انتي|انا|نحن|تنتمي|تنتمين|انتمي|ننتمي|تعيش|اعيش|اسرتك|عائلتك|اسرتي|عائلتي)(?: (?:نازحة?|عائدة?|لاجئة?))?(?: (?:ام|او))?(?: (?:من|الى|في|عضو في|فرد من|احد افراد))? (?:${HOST})`,
  ),
  pattern(
    `^(?:(?:${DISPLACED_OR_BACK}) ?(?:[/,،|]| or | ou | او | ام ) ?)+(?:${HOST}) ?[?؟:*]*$|^(?:${HOST}) ?(?:[/,،|]| or | ou | او | ام ) ?(?:${DISPLACED_OR_BACK})(?![\\p{L}])`,
  ),
  // The bare heading in French and Arabic; in English other forms keep an answer to it.
  pattern(`^(?!host)(?:${HOST}) ?[?؟:*]*$`),
];

/** The jobs that may end a work prompt. */
const JOB =
  '(?:(?:field|protection|registration|legal|humanitarian|aid|social|health) (?:officer|worker)|(?:(?:project|program|programme|camp) )?(?:coordinator|manager)|journalist|reporter|researcher|analyst|photographer|consultant|adviser|advisor|engineer|doctor|nurse|lawyer|teacher|trainer|interpreter|translator)';
/** People whom an aid worker works with; an armed group, a clan or a revolution is never among them. */
const PEOPLE_HELPED = 'returnees|former combatants|internally displaced (?:people|persons)';
/** Slavery as history, which a teacher teaches: the only topic a prompt on what one knows may name. */
const HISTORY =
  '(?:the )?(?:(?:history|causes|abolition|legacy|end) of (?:the )?)?(?:(?:transatlantic|atlantic|trans-saharan) )?(?:slavery|slave trade)';
const HISTORY_IN_FRENCH =
  "(?:l'histoire de |l'abolition de |les causes de |la fin de )?l'esclavage|l'histoire de la traite(?: negriere)?|la traite negriere";
const PUPILS =
  '(?:teenagers|teens|children|pupils|students|adults|undergraduates|(?:primary|secondary|high|middle) school(?: (?:pupils|students))?|school|class|museum visitors)';
/**
 * The only labels that are work beside a topic, read whole. "Coverage" and "research" may be nothing else after such a
 * prompt; the words between are those listed, and nothing may follow but a job.
 */
const WORK_PROMPT = new RegExp(
  `^(?:${[
    `(?:please )?(?:describe|tell us about|explain|summari[sz]e|discuss|outline) (?:(?:your|an?|any|the|recent) )*(?:coverage|reporting|research|thesis|dissertation|articles?|documentar(?:y|ies)) (?:(?:of|on|about|into|the) )*(?:${THING})(?: as an? ${JOB})?`,
    `how do you cover (?:the )?(?:${THING}) as an? ${JOB}`,
    `how (?:do|would) you report on (?:the )?(?:${THING})(?: as an? ${JOB})?`,
    `(?:have you worked with|describe your experience working with) (?:${PEOPLE_HELPED})`,
    `tell us about a project for (?:${PEOPLE_HELPED}) you managed`,
    'tell us about your work with clan groups',
    'describe your work with returnees in upper nile',
    'do you have experience working with ex[- ]combatants',
    '(?:tell us about|describe) your experience (?:managing|running|coordinating) (?:an? )?idp (?:camps?|sites?|settlements?)',
    `(?:tell us about|describe) (?:a|any|your) (?:humanitarian|relief|shelter|education|health|water) (?:project|program(?:me)?) for (?:${PEOPLE_HELPED})(?: (?:that )?you (?:managed|led|ran|coordinated))?`,
    `what do you know about ${HISTORY}`,
    `how (?:do|did|would) you (?:teach|explain|present) (?:about )?${HISTORY}(?: (?:to|in|at) ${PUPILS})?`,
    `(?:describe|tell us about) your experience (?:of )?teaching (?:about )?${HISTORY}(?: (?:to|in|at) ${PUPILS})?`,
    `que savez[- ]vous (?:de|sur) (?:${HISTORY_IN_FRENCH})`,
    `comment (?:enseignez|enseigneriez)[- ]vous (?:${HISTORY_IN_FRENCH})(?: (?:au (?:college|lycee|primaire)|a l'(?:ecole|universite)|a des (?:eleves|adolescents|enfants|etudiants)|aux (?:eleves|adolescents|enfants|etudiants)))?`,
    `(?:decrivez|parlez[- ]nous d['e]) ?(?:un|votre) projet humanitaire (?:pour|aupres) (?:des |de )?(?:deplacee?s internes|personnes deplacees)`,
    `(?:decrivez|presentez|expliquez|parlez[- ]nous de) (?:(?:votre|vos|un|une|la|le|les) )*(?:couverture|recherches|these|articles?|documentaires?|reportages?) (?:(?:de|des|du|sur|le|la|les) )*(?:(?:l'|d'|de l'))?(?:${THING})(?: (?:comme|en tant que) (?:journaliste|chercheu(?:r|se)|coordinat(?:eur|rice)|consultante?))?`,
    `comment couvrez[- ]vous (?:(?:le|la|les) )?(?:l')?(?:${THING}) (?:comme|en tant que) journaliste`,
    `(?:صفي?|اشرحي?|تحدثي? عن) (?:تغطيتك|بحثك|أبحاثك|أطروحتك|مقالك|مقالتك|مقالاتك|فيلمك الوثائقي) (?:(?:عن|حول) )?(?:${THING})(?: ك(?:صحفية?|باحثة?|منسقة?|مستشارة?))?`,
    `كيف تكتبي?ن? تقريرا (?:عن|حول) (?:${THING})|(?:تحدثي? عن مشروع|صفي? عملك|خبرتك) مع (?:ال)?نازحين|صفي? خبرتك في (?:العمل|التعامل) مع (?:ال)?نازحين`,
  ]
    .map(spelled)
    .join('|')}) ?[.?؟:*]*$`,
  'iu',
);
/** Longer than any such prompt: the person's, without reading it for one. */
const PROMPT_LENGTH = 200;

/** Arabic digits as Latin ones, and their decimal mark: "نظام ٤٫٥". */
const latinDigits = (text: string) =>
  text
    .replace(/[٠-٩]/gu, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/gu, (digit) => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/(?<=\d)[٫,](?=\d)/gu, '.');
const QUESTION_ENDS = /[?!;:؟؛()[\],،/|]+|\.(?!\d)/u;

/** Whether a label asks of the person's own life in one of these ways. `there`: on a form of one of the three. */
export const asksLibyanToSomaliLife = (text: string, there = false): boolean => {
  const written = foldedReadings(latinDigits(text).replace(/[\n\r]+/gu, ' ; '));
  const readings = written.map((reading) => spelled(reading).trim());
  const named = written
    .map((reading) => spelled(withoutOtherMeanings(reading)).trim())
    .some(
      (reading) =>
        TOPIC.test(reading) ||
        HOST_ASKED.some((asked) => asked.test(reading)) ||
        (there && (EVERYDAY.test(reading) || PEOPLE_ALONE.test(reading))) ||
        reading.split(QUESTION_ENDS).some((part) => {
          const question = part.trim();
          return ASKED.test(question) || HEADING.test(question);
        }),
    );
  if (!named) return false;
  return !(text.length <= PROMPT_LENGTH && WORK_PROMPT.test(readings[0]!));
};
