/**
 * What the person may save and use again on a form, but no model writes about or reads: convictions
 * and arrests, and citizenship or immigration status. The words are written by hand and not checked
 * by native speakers. A question about others ("Describe your work with arrested youths") counts
 * too: Alex asks instead of drafting, and leaves the saved answer out of other drafts.
 */

/** Convictions as beliefs ("your strongest convictions", "with conviction") don't count. */
const CONVICTIONS = new RegExp(
  '(?<!\\p{L})(?:' +
    [
      'convicted|(?<!(?:strong|strongest|deep|deepest|personal|religious|political|moral|core|with) )convictions?|criminal (?:offen[cs]es?|records?|charges?|history|background)|found guilty|charged with|commit(?:ted)? (?:a|an|any) (?:crime|offen[cs]e|felony)|(?:pending|outstanding|open) (?:criminal )?charges|(?:on|under) (?:probation|parole)|felon(?:s|y|ies)?|misdemeanou?rs?|arrested|arrests?(?: record)?|(?:pleaded|pled|plead|plea of) (?:guilty|no contest)',
      'condamn(?:[ée]e?s?|[ée]\\(e\\)|ations?)|infractions? (?:criminelle|p[ée]nale)s?|casiers? judiciaires?|(?:[ée]t[ée]|[êe]tes|suis) arr[êe]t[ée]\\p{L}*|(?:d[ée]clar[ée]|reconnu)e?s?(?:\\(e\\))? coupables?|accus[ée]e?s?(?:\\(e\\))? d.une (?:infraction|crime|d[ée]lit)|ant[ée]c[ée]dents (?:criminels|judiciaires|p[ée]naux)',
      'condenad\\p{L}*|arrestad\\p{L}*|antecedentes|delitos?|detenid[oa]|detid[oa]',
      'vorbestraft|vorstrafen?|verurteilt|verhaftet|straftat(?:en)?|veroordeeld|strafblad|gearresteerd',
      'dihukum|dipidana|terpidana|kết án|tiền án|bị bắt',
      'судим\\p{L}*|осужд\\p{L}*|арестов\\p{L}*',
    ].join('|') +
    ')(?!\\p{L})|(?:إ|ا)دان|(?:أ|ا)دين|(?:إ|ا)عتقال|سوابق|سزا یافتہ|گرفتار|दोषी|गिरफ्तार|आपराधिक|अटक झाली|দোষী|গ্রেপ্তার|దోషి|అరెస్ట|有罪|前科|逮捕|犯罪|定罪|刑事|被捕',
  'iu',
);

/** "Citizens Bank", "citizen science", immigration law and Visa the company don't count. */
const STATUS = new RegExp(
  '(?<!\\p{L})(?:' +
    [
      'citizenship|(?:u\\.? ?s\\.?|american|canadian|british|eu|dual|naturali[sz]ed|a|lawful) citizens?(?! (?:science|scientist|journalis))|citizens? (?:of|or)|nationality|nationalities|permanent residen(?:t|ts|ce|cy)|green ?card|immigration status|visa (?:status|type|sponsorship|holder)|(?:a|your|my|work|student|valid|current|hold|holds|need|require|h[- ]?1b|f[- ]?1|j[- ]?1|tn|l[- ]?1) visas?|h[- ]?1b|work (?:permits?|authori[sz]ation|pass(?:es)?)|employment authori[sz]ation|residency status|resident status|asylum|asylee|refugee status',
      'citoyennet[ée]|citoyen(?:ne|s|nes)?(?:\\(ne\\))? (?:am[ée]ricain|canadien|fran[çc]ais|de)\\p{L}*|nationalit[ée]s?|r[ée]sidence permanente|r[ée]sident(?:e|\\(e\\))? permanent\\p{L}*|titre de s[ée]jour|permis de (?:s[ée]jour|travail)|statut d.immigration|carte de r[ée]sident',
      'ciudadan[íi]a|ciudadan[oa]s? (?:de|estadounidense|american[oa])|nacionalidad|residen(?:te|cia) permanente|permiso de (?:trabajo|residencia)|(?:estatus|estado|situaci[óo]n|condici[óo]n) migratori[oa]',
      'cidadania|cidad[ãa][oã]?s? (?:de|do|dos|da|american[oa]|brasileir[oa]|portugu[eê]s\\p{L}*)|nacionalidade|autoriza[çc][ãa]o de resid[êe]ncia|situa[çc][ãa]o migrat[óo]ria',
      'staatsangeh[öo]rig\\p{L}*|staatsb[üu]rger\\p{L}*|nationalit[äa]t|aufenthalts\\p{L}+|arbeitserlaubnis|arbeitsgenehmigung|nationaliteit|staatsburger\\p{L}*|verblijfs\\p{L}+|werkvergunning',
      'kewarganegaraan|warga negara|izin (?:kerja|tinggal)|status imigrasi|quốc tịch|công dân|thường trú nhân|giấy phép lao động|tình trạng (?:nhập cư|di trú)',
      'гражданств\\p{L}*|граждан(?:ин|ка)\\p{L}*|вид\\p{L}* на жительство|разрешени\\p{L}* на работу|(?:иммиграционн|миграционн)\\p{L}* статус\\p{L}*',
    ].join('|') +
    ')(?!\\p{L})|جنسي[ةته]|مواطن|تصريح (?:ال)?عمل|شہریت|شہری|नागरिकता|नागरिक|राष्ट्रीयत्व|राष्ट्रीयता|নাগরিকত্ব|নাগরিক|జాతీయత|పౌరసత్వ|పౌరు|国籍|市民権|永住|在留資格|公民|永久居民|绿卡|签证',
  'iu',
);

/**
 * The text as the words are written: full-width letters and hard spaces as plain ones, without
 * characters nobody sees, and with hyphens and underscores also read as spaces ("Green-card").
 */
function readings(text: string): string[] {
  const plain = text
    .normalize('NFKC')
    .replace(/\p{Default_Ignorable_Code_Point}/gu, '')
    .replace(/[’‘ʼ]/gu, "'")
    .replace(/[\u2010-\u2015]/gu, '-')
    .replace(/\s+/gu, ' ');
  return [plain, plain.replace(/[-_/]+/gu, ' ')];
}

/** Whether a text asks about or tells of the person's convictions or arrests. */
export const namesConvictions = (text: string): boolean =>
  readings(text).some((one) => CONVICTIONS.test(one));

/** Whether a text asks about or tells of a citizenship or immigration status. */
export const namesStatus = (text: string): boolean =>
  readings(text).some((one) => STATUS.test(one));

/** Whether a question or answer never goes into a request for a draft. */
export const isPrivateTopic = (text: string): boolean =>
  namesConvictions(text) || namesStatus(text);
