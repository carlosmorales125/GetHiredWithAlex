import { foldArabic } from '../fill/field-labels';
import { foldedReadings } from './levant-life';
import { withoutOtherMeanings } from './other-meanings';

/**
 * Personal questions of Morocco, Algeria and Tunisia that no word for a trait holds: the Hirak, the Polisario and the
 * camps near Tindouf, a martyr's or a moudjahid's family, an amnesty, a party or movement of the three, a people, and
 * the douar or wilaya a family comes from. Such a word is the person's wherever it stands. Only a label that is, whole,
 * one closed shape is work: "Describe your coverage of the Hirak (as a journalist)"; any other word in it leaves it to
 * the person. Written by hand; no speaker of Arabic or French checked them.
 *
 * `asksLevantLife` reads this file, and this file its `foldedReadings`, so nothing here may call that one while loading:
 * the patterns are written as it folds a text, without accents, hamzas ("عائلتك" as "عايلتك") and vowel marks.
 */
/**
 * What `foldedReadings` leaves of the ways to write one Arabic letter: "ة" as "ه", and the Persian and Urdu keyboards'
 * "ک", "ی" and "ہ". The patterns and the texts both go through this one fold.
 */
const fold = (text: string): string => foldArabic(text).replace(/[ہەۀۃ]/gu, 'ه');
const words = (...patterns: readonly string[]): RegExp =>
  new RegExp(`(?<!\\p{L})(?:${patterns.map(fold).join('|')})(?!\\p{L})`, 'iu');

/** Every joined-on Arabic letter before a word: "وللحراك", "بالبوليساريو". */
const AR = '(?:[وف]?(?:[بكل]?ال|لل|[بكل])?)';
const AR_YOUR = '(?:ا|ي|ك|كم|ه|ها|هم|نا)?';

/** Topics by their own names, personal in any sentence that isn't about work. */
const TOPICS = words(
  // Protest movements and the years of the wars.
  'hirak(?:istes?|is?|ist)?|7irak|harak movement|printemps (?:arabe|berbere|amazigh|noir)|(?:arab|berber|amazigh|black) spring',
  'mouvement du (?:20|vingt) fevrier|(?:february 20|20 february)(?:th)? movement|20 fevrier',
  'decennie noire|annees noires|annees de plomb|black decade|years of lead|dirty war|revolution du jasmin|jasmine revolution|revolution (?:tunisienne|de 2011|du (?:14 janvier|17 decembre))|tunisian revolution|revolution of 2011',
  "guerres? de liberation|front de liberation nationale|national liberation front|aln|pieds?[- ]noirs?|harraga?s?|guerre d'algerie|revolution algerienne|algerian (?:war|revolution)",
  // Western Sahara and the camps, on which Alex takes no side.
  'polisario|marche verte|green march',
  "camps? (?:\\p{L}+ ){0,3}tindouf|tindouf(?:'s)? (?:\\p{L}+ )?camps?|(?:sahrawi|sahraoui|saharawi)s?(?: refugee)? camps?|camps? (?:de refugies )?(?:sahraouis?|sahrawis?)",
  // Martyrs, veterans and those who fought on the other side.
  "cha+hids?|chouhad[ae]s?|shahids?|shuhada|ayants?[- ]droits? (?:de |d'un |des |du )?(?:cha+hids?|chouhadas?|martyrs?|moudjahid\\p{L}*)|(?:fils|filles?|enfants?|veuves?|epouses?|famille|familles) (?:de |d'un |d'une |des |du )(?:cha+hids?|chouhadas?|martyrs?|moudjahid\\p{L}*|harkis?)",
  '(?:ancien(?:ne)?s? )?moudjahid(?:s|a|ates?|ines?|een)?|mujahid(?:s|een|in|a)?|moujahid(?:s|a|ine)?|fidai(?:yine|yin)?|harkis?|anciens? combattants?|ancienne? resistante?s?|(?:armee de liberation|liberation army)(?: nationale)?',
  'pupilles? de la nation|wards? of the nation|martyrs? de la revolution|blesses? de la revolution|(?:wounded|martyrs?) of the revolution',
  // An amnesty, reconciliation, those who laid down their arms, and the missing.
  'amnisti(?:e|es|ee|ees)|amnest(?:y(?! international)|ied|ies)|grace (?:royale|presidentielle)|(?:royal|presidential) pardon|concorde civile|civil concord|reconciliation nationale|national reconciliation|charte pour la paix|repentis?|gardes? communa(?:l|ux)|disparus? (?:de la|des) \\p{L}+',
  "instance (?:verite et dignite|equite et reconciliation)|truth and dignity commission|equity and reconciliation commission|prisonniers? d'opinion|prisoners? of conscience",
  // Parties and movements.
  "front islamique du salut|gspc|aqmi|aqim|ansar (?:al|ach|ash)[- ]?(?:charia|sharia)|al adl wal? ihs+an\\p{L}*|justice et bienfaisance|(?:mouvement |parti )?ennahd(?:h)?a|nahda (?:movement|party)|ex-?rcd|rassemblement constitutionnel democratique|mouvement pour l'autonomie de la kabylie|(?:membres?|cadre|adherente?|militante?|sympathisante?|members?|supporters?|passe|past|joined|rejoint|adhere|appartenu|belonged?|support(?:ed)?|soutenu|vote|voted|anciens?|anciennes?|passage|time|years?|annees?|role|activites?|activities|engagement)(?: (?:du|de|des|la|le|l'|au|a|chez|dans|pour|the|of|to|in|for|with|any|an?|ex)){0,3} (?:rcd|pjd|fln|rnd|ffs|fis|gia|mak|gld|usfp|istiqlal|pam|hms)",
  `^ ?${AR}?(?:نهضة|عدالة والتنمية) ?[؟?:.]*$`,
  '^ ?(?:fis|fln|rcd|pjd|rnd|ffs|usfp|rachad) ?[?:.*]*$|(?:etes[- ]vous|es[- ]tu|are you|je suis|i am|i.m) (?:du |au |de l.|pro[- ]|anti[- ]|an? |with |in |the )*(?:fis|fln|rcd|pjd|rnd|ffs|mak|usfp)',
  // The same in Arabic.
  `${AR}?(?:حراك|حراكي|حراكيين?|حركة (?:عشرين|20|٢٠) فبراير|ربيع (?:العربي|الامازيغي|الاسود)|حراق|حراقة|عشرية السوداء|سنوات الرصاص|ثورة التحرير(?:ية)?|حرب التحرير(?:ية)?|ثورة الياسمين|ثورة (?:14 جانفي|17 ديسمبر|التونسية|الجزايرية))`,
  `${AR}?(?:بوليساريو|بوليزاريو|جبهة البوليساريو|مسيرة الخضراء|(?:مخيم|مخيمات)(?: \\p{L}+){0,3} (?:ب|ال)?(?:تندوف|صحراويين?|صحراوية))`,
  `${AR}?(?:شهيد|شهيدة|شهداء|مجاهد|مجاهدة|مجاهدين|مجاهدون|مجاهدات|حركيين|(?:ابن|ابنة|ابناء|بنت) (?:ال)?(?:حركي|حركيين|مقاوم|مقاومين)|من (?:ال)?(?:مقاومين|حركيين)|مقاوم سابق|مكفولي? الامة|مكفولو الامة|ذوي حقوق|ذوو حقوق|قدماء المقاومين|اسرة المقاومة|جيش التحرير|جرحي الثورة|عايلات الشهداء)${AR_YOUR}`,
  `${AR}?(?:عفوا? (?:ال)?(?:ملكي|رياسي|عام|شامل)ا?|استفدت من (?:ال)?عفو|ويام المدني|مصالحة الوطنية|ميثاق السلم|تايبا?|تايبين|حرس البلدي|مفقود(?:ين|ون|ي|و|ا)?|هيية الحقيقة والكرامة|هيية الانصاف والمصالحة|سجين راي|معتقلي? الراي)`,
  `${AR}?(?:جبهة الاسلامية للانقاذ|عدل والاحسان|حركة النهضة|حزب النهضة|تجمع الدستوري|جبهة التحرير الوطني|انصار الشريعة|قاعدة ببلاد المغرب|حزب العدالة والتنمية)`,
);
/** Whose place or people it is, beside the person. */
const FAMILY =
  "(?:pere|mere|famille|grand-?pere|grand-?mere|grands-?parents|parents|father|mother|family|grandfather|grandmother|grandparents|ancestors|ancetres|mari|epouse|husband|wife)(?:'?s'?)?";
/** A people of the three, as what somebody is; the language alone ("Do you speak Amazigh?") is work. */
const PEOPLE =
  '(?:amazighe?s?|amazigh(?:en)?|imazighen|berberes?|berbers?|kabyles?|chaouie?s?|shawiya|mozabites?|touaregs?|tuaregs?|rifaine?s?|riffians?|soussie?s?|chleuhe?s?|shilha|sahraouie?s?|sahrawis?|saharawis?|hassanie?s?)';
/** Where "je suis", "are you" and the like may be followed by a language or a job with it. */
const NOT_AS_A_PEOPLE =
  '(?! ?(?:-|/)? ?(?:speakers?|speaking|language|teachers?|translators?|interpreters?|phone|linguists?|locuteurs?|traduct\\p{L}*|interpretes?)(?!\\p{L}))';
const IS_ONE = words(
  // Where a person or a family is from: Western Sahara, on which Alex takes no side.
  '(?:originaires?|nee?s?|born|from|venez|vient|native) (?:du |de |au |in |of |the |d.une famille )*(?:sahara (?:occidental|marocain)|western sahara|moroccan sahara)',
  `(?:etes[- ]vous|es[- ]tu|je suis|(?:vous |tu )(?:etes|es)|(?:votre|vos|mon|ma|mes|my|your|nos|notre|our) ${FAMILY}(?: (?:est|sont|etait|etaient|is|are|was|were))?(?:[- ](?:elle|il|ils))?|are you|were you|i am|i'm|is your (?:family|father|mother|wife|husband|spouse)|as(?: an?)?|comme|en tant que|d'origine) (?:(?:an?|une?|de|d'origine|of|ethnic(?:ally)?|also|vous-meme|yourself|originally|issue?|the|la|famille|region|from|partly|half|either|soit|plutot|or|ou|arabe?|arabs?) ){0,4}${PEOPLE}${NOT_AS_A_PEOPLE}`,
  // The bare word, or a choice of two, as a heading.
  `^ ?(?:arabe?s? (?:ou|or|/|and|et) )?${PEOPLE}(?: ?(?:ou|or|/|and|et|,) ?(?:arabe?s?|${PEOPLE}|autres?|others?))* ?[?:.*]*$`,
  `(?:identite|origines?|ascendance|appartenance|identity|origins?|descent|ancestry|heritage|roots|racines)(?: [\\p{L}'-]+){0,3} ${PEOPLE}|${PEOPLE} (?:identity|origins?|descent|ancestry|heritage|roots|family|tribe)`,
  `(?:من|عايلتك|عايلتي|اصلك|اصولك)(?: من)? ${AR}?صحراء (?:الغربية|المغربية)`,
  `(?:هل )?(?:ا?انت|انتي|انتم|انا|اصلك|اصولك|عايلتك|من اصل|من اصول|كنت|نفسك|والدك|والدتك|والدي|والدتي|ابي|امي|عايلتي|اسرتك|اصلي|اصولي) (?:من )?(?:اصول? |عايلة |اسرة )?${AR}?(?:امازيغ|بربر|قبايل|شاوي|مزاب|طوارق|تارق|ريفي|سوسي|شلح|صحراوي)(?:ي|ية|يون|يين|ة|يا|ا)?`,
  `^ ?${AR}?(?:امازيغي|بربري|قبايلي|شاوي|مزابي|طارقي|ريفي|سوسي|شلحي|صحراوي)(?:ة|ون|ين)?(?: (?:ام|او|و) \\p{L}+)? ?[؟?:.]*$`,
  '(?:امازيغي|قبايلي|شاوي|صحراوي|ريفي)تك',
);

/** Words between "your" and the place that make it work: "your project in the douar". */
const AT_WORK_WORD =
  '(?:projects?|projets?|works?|travail|experiences?|missions?|roles?|jobs?|teams?|equipes?|clients?|customers?|studies|study|etudes?|research|recherches?|thesis|these|reports?|rapports?|interventions?|visits?|visites?|office|bureau|agences?|branch|company|entreprise|employers?|employeurs?|coverage|couverture|reportages?|campaigns?|campagnes?|programmes?|programs?|approach|approche|knowledge|connaissances?|poste|position|stages?|internships?|volunteering|benevolat|in|on|with|about|for|dans|en|sur|avec|pour|at)';
/** A family's place, never where somebody lives now. */
const RURAL = '(?:douars?|douwars?|duwars?|bled|dechra|ksar|qsar|mechta|zaouias?|zawiyas?)';
/** Parts of a country, also of the home's address: the person's only as where they or their family come from. */
const PART =
  '(?:douars?|wil+ayas?|dairas?|communes?|gouvernorats?|governorates?|delegations?|dechra|ksar|mechta|villages?|tribus?|tribes?|caidats?)';
const OWN_PLACE = words(
  `(?:your|my|votre|vos|mon|ma|notre|ton|ta|our)(?: (?!${AT_WORK_WORD}(?!\\p{L}))[\\p{L}'-]+){0,6} ${RURAL}`,
  `(?:your|my|votre|vos|mon|ma|notre|ton|ta|our)(?: (?!${AT_WORK_WORD}(?!\\p{L}))[\\p{L}'-]+){0,3} ${FAMILY}(?: (?!${AT_WORK_WORD}(?!\\p{L}))[\\p{L}'-]+){0,4} ${PART}`,
  `${PART} (?:of |de |d'|d )?(?:votre |your |the |la |my )?(?:family'?s? |famille |parents |pere |mere |ancestral )?(?:origins?|origines?|naissance|birth|natale?s?|ancestrale?|ancetres?|ancestors)`,
  `(?:home|native|ancestral|birth) (?:douar|wil+aya|gouvernorat|governorate|commune|daira)`,
  `${PART} (?:de |d'|du |of )(?:votre |vos |your |my |mon |ma |la |the )${FAMILY}`,
  `${PART} (?:etes[- ]vous|es[- ]tu|(?:est )?votre famille|are you|is your family|do you|were you) (?:\\p{L}+ ){0,4}(?:originaires?|issue?s?|nee?s?|from|born|belong)`,
  `(?:originaires?|native?s?|issue?s?|nee?|born|vien[st]|venez(?:[- ]vous)?|coming|come|comes|hail|from|grandi|grew up|raised) (?:de |du |d'un |d'une |d'|from |in |of |au |dans )?(?:la |le |l'|the |a |an |un |une |quel(?:le)? |which |what |(?:meme|same) )?(?:douars?|wil+aya|daira|gouvernorat|bled|dechra|tribu)`,
  '(?:de|dans) quel(?:le)?s? (?:douar|wil+aya|commune|gouvernorat|daira|village|tribu|region) (?:etes[- ]vous (?:originaire|nee?|issue?)|venez[- ]vous|vient votre|est (?:originaire|issue?|nee?))',
  // A life led there: "Avez-vous vécu dans un douar ?", "your childhood in a village".
  `(?:lived|living|grew up|growing up|grown up|born|raised|vecu|vivre|viviez|grandi|nee?|habite) (?:in|at|near|dans|a|au|en|pres de) (?:(?:an?|the|un|une|le|la|les|des|some|any) )?(?:\\p{L}+ ){0,2}(?:${RURAL}|tindouf)`,
  `(?:childhood|youth|upbringing|enfance|jeunesse|racines|roots)(?: [\\p{L}'-]+){0,4} (?:${RURAL}|${PART})`,
  // Bare headings; a bare "Wilaya", "Commune" or "Gouvernorat" is also the home's, so not here.
  `(?:quel(?:le)?s?|which|what|nom (?:du|de la|de votre)|name of (?:the |your )?) ?${RURAL}`,
  `^ ?${RURAL} ?(?:\\/|ou|or|et|and)? ?${PART} ?[?:*.]*$`,
  "(?:ville|city|town) (?:natale|d'origine|de naissance|of birth|of origin)",
  `${AR}?اسم (?:ال)?(?:دوار|دشرة|عرش|قبيلة)`,
  '^ ?(?:douar|dechra|mechta|tribu|bled) ?[?:*.]*$',
  `^ ?${AR}?(?:دوار|دشرة|مشتي|عرش|مسقط الراس|مداشر) ?[؟?:*.]*$`,
  `(?:دوار|دشرت|عرش|قريت|قبيلت)(?:ك|كم|ي|نا)(?: (?:ال)?اصلي?ة?)?|(?:بلدت|ولايت|بلديت|عمالت|جهت)(?:ك|كم|ي|نا) (?:ال)?(?:اصلية|ام)`,
  `${AR}?(?:دوار|ولاية|بلدية|بلدة|قرية|جهة|عمالة|اقليم|معتمدية|دايرة|دشرة|عرش|منطقة) (?:(?:ال)?(?:اصل|اصلية|اصلي|منشا|ميلاد|ولادة|ازدياد|مولد|منحدر)(?:ك|كم|ي)?|عايلتك|اسرتك|والدك|ابيك|جدك|اجدادك|امك|والدتك|جدي|ابي|عايلتي)`,
  `(?:تنحدر|ينحدر|انحدر|اصلك|اصولك|ولدت|تنتمي|جذورك)(?: \\p{L}+){0,4} ${AR}?(?:دوار|ولاية|بلدية|قرية|جهة|معتمدية|دشرة|عرش|قبيلة)`,
  `(?:من )?[وف]?(?:اي|اية) (?:ولاية|دوار|بلدية|قرية|جهة|عرش|معتمدية) (?:انت|انتم|تنحدر|عايلتك|ولدت|اصلك|جيت)`,
);

/**
 * The one shape let off, for the whole label: a start, a thing only a job makes, the topic, and who writes on it. Between
 * them only the words of `FILLER` and `FILLER_IN_ARABIC` may stand. Nothing here forbids a word, since such a list always
 * misses some: a word that isn't named leaves the label to the person. Keep these lists short.
 */
const FILLER = "(?:(?:the|an?|any|your|of|on|about|le|la|les|une?|des?|du|sur|votre|vos) |l')*";
const SUBJECT =
  "(?:hirak|(?:front )?polisario|green march|marche verte|black decade|decennie noire|years of lead|annees de plomb|algerian (?:war|revolution)|guerre d'algerie|(?:guerre|front) de liberation(?: nationale)?|jasmine revolution|revolution du jasmin|tindouf camps?|camps? de tindouf|civil concord|concorde civile|national reconciliation|reconciliation nationale)";
const WORK = new RegExp(
  `^ ?(?:describe|tell us about|decrivez|parlez[- ]nous de) ${FILLER}(?:coverage|research|thesis|articles?|documentar(?:y|ies)|couverture|reportages?|recherches?|these|documentaires?) ${FILLER}${SUBJECT}(?: (?:as|en tant que) (?:an? |une? )?(?:journaliste?|reporter|historian|historien(?:ne)?|researcher|chercheu(?:r|se)))? ?[?.!]?$`,
  'iu',
);
const FILLER_IN_ARABIC = '(?:(?:حول|عن|في) )?';
const SUBJECT_IN_ARABIC =
  '(?:ال|لل)?(?:حراك|بوليساريو|مسيرة الخضراء|عشرية السوداء|مصالحة الوطنية)|ل?(?:جبهة البوليساريو|سنوات الرصاص|ثورة التحرير|حرب التحرير|ثورة الياسمين)';
const WORK_IN_ARABIC = new RegExp(
  fold(
    `^ ?(?:صف|صفي) (?:تغطيتك|بحثك|ابحاثك|مقالك|مقالاتك|اطروحتك) ${FILLER_IN_ARABIC}(?:${SUBJECT_IN_ARABIC})(?: ك(?:صحفي|باحث|مورخ)ة?)? ?[؟?.!]?$`,
  ),
  'u',
);

/**
 * Whether a question asks of the person's life in one of these ways: never drafted, no answer is kept, and on the
 * forms of the countries `levant` builds the field is left to the person.
 */
export const asksMaghrebLife = (text: string): boolean => {
  const readings = foldedReadings(text).map(fold);
  // "Amazigh·e", "sahraoui(e)" and "Wilaya (origine)": without the ending for a woman, or the brackets and colons.
  const looser = readings.flatMap((one) => [
    one,
    one.replace(/(?<=\p{L}{3})[·•.(-]\(?(?:e|ne|es|te)\)?(?!\p{L})/giu, ''),
    one.replace(/[()[\]:,;«»"·•]+/gu, ' ').replace(/ +/gu, ' '),
  ]);
  // Who somebody is and where a family comes from is never work.
  if (looser.some((one) => IS_ONE.test(one) || OWN_PLACE.test(one))) return true;
  if (!looser.some((one) => TOPICS.test(withoutOtherMeanings(one)))) return false;
  // Every reading must have that shape.
  return !readings.every((one) => WORK.test(one) || WORK_IN_ARABIC.test(one));
};
