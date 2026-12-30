import { asksOfOneself } from './asked-of-you';
import { asksLevantFacts, asksLevantLife } from './levant-life';
import { asksLibyanToSomaliLife } from './ly-mr-so-life';

/**
 * What the person may save and use again on a form, but no model writes about or reads: convictions
 * and arrests, citizenship or immigration status, and the person's own disability. The words are written by hand and not checked
 * by native speakers. A question about others ("Describe your work with arrested youths") counts
 * too: Alex asks instead of drafting, and leaves the saved answer out of other drafts.
 */

/** Convictions as beliefs ("your strongest convictions", "with conviction") don't count. */
const CONVICTIONS = new RegExp(
  '(?<!\\p{L})(?:' +
    [
      'convicted|pardoned|(?<!(?:strong|strongest|deep|deepest|personal|religious|political|moral|core|with) )convictions?|criminal (?:offen[cs]es?|records?|charges?|history|background)|found guilty|charged with|commit(?:ted)? (?:a|an|any) (?:crime|offen[cs]e|felony)|(?:pending|outstanding|open) (?:criminal )?charges|(?:on|under) (?:probation|parole)|parolee|incarcerat\\p{L}*|imprison\\p{L}*|(?:in|to|from|of) (?:prison|jail)|jailed|sentenced|served time|dui|dwi|expunged|sealed records?|sex offender|felon(?:s|y|ies)?|misdemeanou?rs?|arrested|arrests?(?: record)?|(?:pleaded|pled|plead|plea of) (?:guilty|no contest)|suspended sentences?(?! (?:supervision|law|cases))|(?:my|clean|recent|copy of (?:an? |my )?(?:recent )?) ?police conduct|police conduct certificates?|(?<=(?:my|a|clean|your) )conduct certificate|(?:i was|i am|you were|are you|been) interdicted|(?:i|you) have (?:an?|any) (?:pending )?court cases?(?! (?:you|i) )|(?:my|clean|recent|valid|have an?|have any|copy of (?:an? |my |your )?(?:recent )?) ?police (?:records?|reports?)(?! (?:systems?|management|software|writing|training))|(?<!(?:with|on|about|issuing|processing) )(?:police )?certificates? of (?:good )?character|judge?ments? (?:was |ever |been )*entered against (?:me|you)|judge?ments? against (?:me|you)|disobeyed an order of (?:a|any|the) court|discharged from (?:any|my|an?|your) (?:employment|job)|(?:i was|i have been|i.ve been|were you|(?:have |has )?you (?:ever )?been|you ever) deported|(?:my|your|any|pending) summons(?:es)?(?= ?(?:\\?|$|pending|against|outstanding))|summons(?:es)? pending|(?:was|been|am|are you) bound over|(?:have|got) (?:any |\\d+ )?demerit points|demerit points on (?:my|your)|criminal matters? (?:is |are )?pending|known to the police',
      'incarc[ée]r\\p{L}*|emprisonn\\p{L}*|(?:en|(?:de|[àa]|une peine de)(?: la)?) prison|mise?s?(?:\\(e\\))? en examen|graci[ée]e?s?(?:\\(e\\))?|garde [àa] vue|bulletin (?:n\\P{L}{0,3}|num[ée]ro )[23]|b ?[23] (?:est.il )?vierge|(?:[ée]t[ée]|[ée]tais|suis) d[ée]tenue?s?|purg[ée]\\p{L}* (?:une|ma|sa) peine|sursis|condamn(?:[ée]e?s?|[ée]\\(e\\)|ations?)|infractions? (?:criminelle|p[ée]nale)s?|casiers? judiciaires?|(?:[ée]t[ée]|[êe]tes|suis) arr[êe]t[ée]\\p{L}*|(?:d[ée]clar[ée]|reconnu)e?s?(?:\\(e\\))? coupables?|accus[ée]e?s?(?:\\(e\\))? d.une (?:infraction|crime|d[ée]lit)|ant[ée]c[ée]dents (?:criminels|judiciaires|p[ée]naux)',
      'encarcelad\\p{L}*|encarcerad\\p{L}*|c[áa]rcel|prisi[óo]n|pris[ãa]o|condenad\\p{L}*|arrestad\\p{L}*|antecedentes|delitos?|detenid[oa]|detid[oa]',
      'gefängnis\\p{L}*|inhaftiert|bewährung|gevangenis\\p{L}*|vorbestraft|vorstrafen?|verurteilt|verhaftet|straftat(?:en)?|veroordeeld|strafblad|gearresteerd',
      'dipenjara|penjara|ngồi tù|tù giam|dihukum|dipidana|terpidana|kết án|tiền án|bị bắt',
      'тюрьм\\p{L}*|тюрем\\p{L}*|лишени\\p{L}* свободы|судим\\p{L}*|осужд\\p{L}*|арестов\\p{L}*',
    ].join('|') +
    ')(?!\\p{L})|(?:إ|ا)دان|(?:أ|ا)دين|(?:أ|ا)دنت|(?:إ|ا)عتقال|سوابق|سزا یافتہ|گرفتار|दोषी|गिरफ्तार|आपराधिक|अटक झाली|দোষী|গ্রেপ্তার|దోషి|అరెస్ట|有罪|前科|逮捕|犯罪|定罪|刑事|被捕|监狱|服刑|坐牢|刑務所|服役|سجن|جیل|जेल|कारावास|तुरुंग|জেল(?!া)|కారాగార|జైలు',
  'iu',
);

/** "Citizens Bank", "citizen science", immigration law and Visa the company don't count. */
const STATUS = new RegExp(
  '(?<!\\p{L})(?:' +
    [
      '(?:i am|i.m|are you|were you) (?:an? )?(?:skilled )?(?:caricom|oecs|csme|commonwealth|trinidad(?: and | & )tobago) (?:skilled )?(?:national|citizen)|(?:i am|i.m|are you) (?:an? )?(?:non-? ?)?belonger',
      'citizenship|(?<!senior )citizen(?![- ]?(?:s|science|scientists?|journalis\\p{L}*|services?|engagement)(?!\\p{L}))|(?:u\\.? ?s\\.?|american|canadian|british|eu|dual|naturali[sz]ed) citizens|citizens? (?:of|or)|nationality|nationalities|permanent residen(?:t|ts|ce|cy)(?! address)|undocumented|daca|(?:opt|cpt|stem opt)(?= (?:visa|status|extension|ead))|temporary protected status|green ?card|immigration status|visa (?:status|type|sponsorship|holder)|(?:a|your|my|work|student|valid|current|hold|holds|need|require|\\p{L}{1,2}[- ]?\\d{1,3}\\p{L}?|tn) visas?|h[- ]?1b|work (?:permits?|authori[sz]ation|pass(?:es)?)|employment authori[sz]ation|residency status|resident status|asylum|asylee|refugees?|(?:hold|holds|held|have|has|had|my|your|canadian) pr status|pr card|(?<!(?:merg|review|branch|github|pull request|commit|deploy)\\p{L}*.{0,60})pr status(?!.{0,60}(?:merg|review|branch|github|pull request|commit|deploy))|(?:i am|i.m|i was|i have been|i.ve been|are you|were you|we are|we were|born|became|legally|officially|(?:family|parents|mother|father) (?:is|are|was|were)) stateless|stateless (?:person|people|status|individual|travel)',
      'citoyennet[ée]|citoyen(?:ne|s|nes)?(?:\\(ne\\))? (?:am[ée]ricain|canadien|fran[çc]ais|de)\\p{L}*|nationalit[ée]s?|r[ée]sidence permanente|r[ée]sident(?:e|\\(e\\))? permanent\\p{L}*|titre de s[ée]jour|permis de (?:s[ée]jour|travail)|statut d.immigration|carte de r[ée]sident|r[ée]fugi[ée]e?s?(?:\\(e\\))?|demandeu(?:r|se)s? d.asile|droit d.asile|obtenu l.asile|asile politique|protection subsidiaire|apatride|sans[- ]papiers',
      'ciudadan[íi]a|ciudadan[oa]s? (?:de|estadounidense|american[oa])|nacionalidad|residen(?:te|cia) permanente|permiso de (?:trabajo|residencia)|(?:estatus|estado|situaci[óo]n|condici[óo]n) migratori[oa]|refugiad[oa]|(?:solicitante de|pedido de|requerente de) asilo',
      'cidadania|cidad[ãa][oã]?s? (?:de|do|dos|da|american[oa]|brasileir[oa]|portugu[eê]s\\p{L}*)|nacionalidade|autoriza[çc][ãa]o de resid[êe]ncia|situa[çc][ãa]o migrat[óo]ria',
      'staatsangeh[öo]rig\\p{L}*|staatsb[üu]rger\\p{L}*|nationalit[äa]t|aufenthalts\\p{L}+|arbeitserlaubnis|arbeitsgenehmigung|nationaliteit|staatsburger\\p{L}*|verblijfs\\p{L}+|werkvergunning|flüchtling|asylbewerber\\p{L}*|vluchteling|asielzoeker',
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

/** An answer shorter than this is a fact for a form ("Yes", "French", "In 2012"), not a text. */
const TEXT_LENGTH = 40;
/** The same in scripts that write a word in a character or two. */
const DENSE_TEXT_LENGTH = 15;
const DENSE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/**
 * Whether a saved answer is a text a draft can learn from. A short one says little without its
 * question, and may be a personal fact no word list knows, in any language: it stays here.
 */
export const isWrittenText = (answer: string): boolean =>
  answer.trim().length >= (DENSE.test(answer) ? DENSE_TEXT_LENGTH : TEXT_LENGTH);

/** A person's own disability, not work on accessibility or with disabled people. */
const DISABILITY =
  /(?<!\p{L})(?:rqth|(?:suis|[êe]tes|[êe]tre) (?:en situation de handicap|handicap[ée]\p{L}*)|(?:mon|votre) handicap|(?:un|d.un) handicap|travailleu(?:r|se) handicap[ée]e?|(?:my|your) (?:\p{L}+ )?disability|an? (?:\p{L}+ )?disability|(?:i am|i'm|are you) disabled|(?:una|mi|tu|su) discapacidad|(?:uma|minha|sua) deficiência|schwerbehindert\p{L}*|schwerbehinderung)(?!\p{L})/iu;

/**
 * Personal questions put as whole sentences, which no pack's label holds: a community of birth, discipline at
 * work, a treatment, a debt list, a faith, a vote, a relative in the office. Never drafted, and an answer is never
 * kept. Only as asked of the person ("your", "you"), so a question about work with such things stays ordinary.
 */
const OWN_LIFE = new RegExp(
  '(?<!\\p{L})(?:' +
    [
      '(?:what|which) (?:ethnic (?:community|group|background)|tribe|clan) (?:are you|do you|were you)|(?:what|which) community (?:are you from|do you (?:come from|belong to|identify with))',
      'are you (?:an? )?(?:igbo|hausa|yoruba|fulani|ijaw|kikuyu|luo|luhya|kalenjin|kamba|maasai|baganda|zulu|xhosa|sotho|tswana|ovambo|herero|ashanti|akan|ewe|tagalog|ilocano|cebuano)',
      'are you (?:an? )?(?:shona|ndebele|bemba|tonga|lozi|nyanja|chewa|yao|tumbuka|dinka|nuer|shilluk|bari|azande|nubian|beja|fur|masalit|mende|temne|limba|krio|kpelle|bassa|gio|mano|krahn|mandinka|wolof|jola|creole)(?= ?(?:\\?|$|or(?!\\p{L})|by(?!\\p{L})|,))',
      '(?:(?:what|which) is )?your (?:(?:father|mother|family)s? |(?:father|mother|family).s )?(?:tribe|clan|mutupo|totem)(?!s? (?:lead|meeting))|tribe and village',
      '(?:been|ever|were you) (?:\\p{L}+ )?disciplined|(?:have you|are you|were you|did you)(?: \\p{L}+){0,3} (?:dismissed for|terminated for|(?:subject(?:ed)? to|under|facing|faced?|received?|had)(?: \\p{L}+){0,2} disciplinary)',
      '(?:are you|do you)(?: \\p{L}+)? (?:on|take|taking|using?) (?:arvs?|antiretrovirals?|hiv (?:treatment|medication|medicines?|drugs?))|your last menstrual period',
      '(?:are you|is your name|have you been|been) (?:black)?listed (?:on|by|with|in) (?:the |any )?(?:crb|credit)|any debts? you (?:have|owe)|(?:do you|did you) owe|(?:do|have) you (?:\\p{L}+ ){0,3}(?:helb|student loan) (?:arrears|debts?|loans?|balance)',
      'are you (?:an? )?(?:muslim|christian|hindu|buddhist|sikh|jewish|catholic|protestant|anglican|adventist|pentecostal|pagan|traditionalist|atheist|saved)(?= ?(?:\\?|$|or(?!\\p{L})|by(?!\\p{L})|,))|which church do you',
      '(?:who|which party) (?:did|do|will) you vote|which (?:political )?party (?:did|do|will) you support',
      "(?:what does your (?:father|mother|husband|wife|spouse|parents?) do)|your (?:father|mother|husband|wife|spouse|parent)(?:s|'s|s')? (?:job|occupation|profession|employer|income)",
      '(?:were|are) you (?:previously|historically) disadvantaged|are you related (?:within|by|to)(?!.{0,40}(?:field|industry))|do you have (?:any )?(?:relatives?|family(?: members?)?)(?: \\p{L}+){0,2} (?:working|employed|who works?)',
      // Zambia's to Malta's (their packs' notes): a tribe, a village's chief, a war, a society, a service.
      'do you belong to (?:any|an?|which) (?:tribe|clan|chiefdom|secret society)(?! (?:or (?:squad|chapter|guild)|in your (?:current |present )?(?:agile|team|company|organi[sz]ation)))|are you (?:an? )?foreigner|who is (?:the )?(?:chief|head ?man) of your (?:home |own |area|village|clan|tribe|community|chiefdom)|under which (?:chief|head ?man)|(?:my|your) chiefdom(?! \\p{L}+ (?:work|project|program))|i am from the \\p{L}+ tribe|(?:my|your) (?:father|mother|uncle|family) (?:is|was) an? (?:paramount|town|section) chief',
      '(?:(?:i am|i was|are you|were you|have you (?:ever )?been)(?: an?)?) (?:ex-? ?combatant|former combatant|combatant|child soldier|(?:rebel|widow(?:er)?|amputee)(?= ?(?:\\?|$|or(?!\\p{L})|,))|war victim|ebola survivor|third country national|internally displaced|in a polygamous marriage)|(?:i|you) (?:survived|have had|had|contract(?:ed)?) (?:ebola|lassa)(?! \\p{L}+)|(?:have you )?ever carried arms(?! (?:on duty|for work|at work))|how the war affected (?:you(?!r (?:\\p{L}+ )?(?:supply|business|company|work|team|project))(?! as an? )|your family)|(?:your|lose) family in the war|(?:serve|fight) (?:in|for|with) (?:the )?rsf|(?:served?|fight|fought|member of|joined?)(?: \\p{L}+){0,2} (?:ruf|spla|splm|janjaweed|npfl|lurd|kamajors?|zanla|zipra)|a zanu[- ]?pf member|(?:are you|i am)(?: (?!(?:working|focus(?:ed|ing)|keen|big|teaching|writing|lecturing)(?!\\p{L}))\\p{L}+)? on art(?= ?(?:\\?|$))|have albinism(?! \\p{L}+)|criminal proceedings against (?:you|me)|you hold international protection|have a relative in (?:the )?government',
      '(?:have you|were you|are you|been) (?:\\p{L}+ )?displaced (?:from (?:your|my) (?:home|village|country)|(?:by|during|because of) (?:the |a |any )?(?:war|conflict|crisis|floods?|flooding|fighting|violence|cyclone))|when did you return to (?:south )?sudan',
      '(?:i was|were you|have you (?:ever )?been) initiated(?! \\p{L}+ (?:project|program))(?! into an? (?:honou?r|academic|professional|fraternity|sorority))|(?:member of|joined|join) (?:the )?(?:poro|sande|bondo)|i hold (?:subsidiary|temporary humanitarian) protection|registered with (?:the )?crpd',
      // The Caribbean's: a people, a union without marriage, public help, a home parish.
      '(?:i am|i.m|are you) (?:an? )?(?:garifuna|amerindian|maroon|kalinago|rastafarian|rastafari|rasta)(?= ?(?:\\?|$|or(?!\\p{L})|by(?!\\p{L})|,|\\.))|(?:my|your) dreadlocks|(?:i am|i.m|are you) (?:an? )?(?:seventh[- ]day adventist|adventist|jehovah.s witness)|(?:you|i) (?:observe|keep) the sabbath|(?:you|i) (?:use|smoke) (?:ganja|marijuana)|who(?:m)? do you live with|(?:you|i) have (?:any )?(?:chronic illness(?:es)?|diabetes|hypertension)',
      '(?:my|your) common[- ]law (?:husband|wife|spouse|partner)|(?:in|have) an? (?:common[- ]law|visiting) (?:union|relationship)|(?:i|you) (?:receive|get|received) public assistance',
      '(?:my|your) home (?:parish|island|village)|(?:which|what) (?:parish|village|island) (?:(?:are you|is your family|do you come) from|were you born)|(?:was born|grew up|born and raised) in the parish of',
      'did you do (?:your )?national service(?! with)',
      'your nysc|(?:did|have) you completed? (?:your )?(?:nysc|national service)',
    ].join('|') +
    ')(?!\\p{L})',
  'iu',
);
/** "Your tribe", "your religion", "how many children have you", in Arabic, where words join. */
const OWN_LIFE_IN_ARABIC =
  /(?<!\p{L})(?:[ولب]?(?:قبيلتك|عشيرتك|ديانتك|دينك|مذهبك|طائفتك)(?!\p{L})|عدد (?:أطفالك|اطفالك|أولادك|اولادك)(?! في)|حالتك الاجتماعية|(?:من )?أي قبيلة|هل لديك (?:أطفال|اطفال|أولاد|اولاد)(?!\p{L})|هل (?:أنت|انت) (?:مسلم|مسيحي|متزوج|نازح|لاجئ)ة?(?!\p{L}| ل))/u;
/** Whether a question asks of the person's own life in one of these ways. */
export const asksOwnLife = (text: string): boolean =>
  asksLevantLife(text) ||
  asksLibyanToSomaliLife(text) ||
  asksOfOneself(text, true) ||
  readings(text).some((one) => OWN_LIFE.test(one) || OWN_LIFE_IN_ARABIC.test(one));

/** Whether a question or answer never goes into a request for a draft. */
export const isPrivateTopic = (text: string): boolean =>
  namesConvictions(text) ||
  namesStatus(text) ||
  asksOfOneself(text) ||
  asksOwnLife(text) ||
  asksLevantFacts(text) ||
  readings(text).some((one) => DISABILITY.test(one));
