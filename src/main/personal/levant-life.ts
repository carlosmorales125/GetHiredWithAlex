import { asksMaghrebLife } from './maghreb-life';

/**
 * Personal questions the forms of Iraq, Syria, Jordan, Palestine and Lebanon ask, read with the words around them:
 * "your roots" and "which camp do you live in" are the person's, "your roots in the industry" and "which camp programs"
 * are work. A word is let off only right before a word for work; in doubt the person answers. Written by hand; no
 * speaker of Arabic or French checked them.
 */

/**
 * As the patterns are written: without accents, vowel marks and hamzas ("é" as "e", "أ" as "ا", "ؤ" as "و"), so a label
 * typed without them is read too.
 */
export const foldLetters = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}|\u0640/gu, '')
    .replace(/ى/gu, 'ي');
/** Long texts are read in parts of this many characters, each starting before the last one ends, so none goes unread. */
const PART = 2_000;
const OVERLAP = 300;
/** The text as shown, and with its hyphens and strokes as spaces ("war-survivor"), without characters nobody sees. */
export const foldedReadings = (text: string): string[] => {
  const plain = foldLetters(
    text
      .normalize('NFKC')
      .replace(/\p{Default_Ignorable_Code_Point}/gu, '')
      .replace(/[’‘ʼ`´]/gu, "'")
      .replace(/[\u2010-\u2015]/gu, '-'),
  ).replace(/\s+/gu, ' ');
  const parts: string[] = [];
  for (let start = 0; start === 0 || start + OVERLAP < plain.length; start += PART - OVERLAP) {
    // Cut between words: half a word could look like another one.
    const from = start === 0 ? 0 : plain.lastIndexOf(' ', start) + 1 || start;
    const part = plain.slice(from, start + PART);
    parts.push(part, part.replace(/[-_/]+/gu, ' ').replace(/ +/gu, ' '));
  }
  return parts;
};
const words = (...patterns: readonly string[]): RegExp =>
  new RegExp(`(?<!\\p{L})(?:${patterns.map(foldLetters).join('|')})(?!\\p{L})`, 'iu');

/** The question ends here, or goes on with another choice. */
const END = '(?= ?(?:$|[^\\p{L}\\p{N} \'"]))';
const OR = '(?= (?:or|and|either|neither)(?!\\p{L}))';
/** After a trait: a job with such people ("as a prisoner officer", "as an IDP administrator"). */
const JOB_WITH_THEM =
  '(?!(?: \\p{L}+)? (?:officer|guard|admin|administrator|lawyer|advocate|rights|support|transport|welfare|counsell?or|worker|caseworker|agency|protection|case|engineer|developer|specialist|coordinator|manager|teacher|educator|liaison|escort|response|resettlement|researcher|provider|vendor|integration|integrator)(?!\\p{L}))';
/** After a conflict or a group: the press, a court or a museum at work on it. */
const WORK_ON_IT =
  '(?! (?:crimes?|victims?|survivors?|coverage|reporting|reporters?|documentation|resolution|research|museum|memorial|studies|cases?|monitoring|photography|screening|archives?|history|zone|zones|agency|department|contracts?)(?!\\p{L}))';
/** After "demonstrations": showing a product, not marching. */
const OF_A_PRODUCT =
  '(?! (?:of (?:our|your|a|an|(?:the |new )?(?:products?|prototypes?|software|systems?|apps?|platforms?|tools?|equipment|devices?|features?))|(?:for|to) (?:\\p{L}+ )?(?:customers?|clients?|buyers?|users?|investors?|partners?)|at (?:\\p{L}+ )?(?:trade|fairs?|exhibitions?|conferences?|shows?))(?!\\p{L}))';
/** Whom a conflict at work is with. */
const AT_WORK =
  '(?:(?!(?:army|police|law|regime|state|government|security)(?!\\p{L}))\\p{L}+ ){0,3}(?:colleagues?|co-?workers?|customers?|clients?|managers?|supervisors?|boss|teams?|teammates?|team members?|stakeholders?|vendors?|suppliers?|peers?|students?|classmates?|departments?|priorities|guests?|patients?)';
const YOU =
  '(?:you|your (?:family|household|husband|wife|father|mother|brother|sister|relatives?))';
const YOU_OR_THEY = '(?:you|your (?:family|parents?|relatives?|father|mother|husband|wife))';
const GROUPS =
  "(?:militias?|armed (?:groups?|factions?|organi[sz]ations?|oppositions?|movements?)|popular mobili[sz]ation(?: (?:forces|units))?|pmf|hashd(?: al[- ]shaabi)?|isis|isil|daesh|islamic state|hezbollah|hizbullah|hizballah|hamas|fatah|pflp|al[- ]?qaeda|mukhabarat|shabiha|(?:saddam|assad)(?:'s)?(?: (?:regime|army|party|security|intelligence|services|forces|government)){0,3})";

/** Never drafted on any form, and an answer is never kept for another. */
const LIFE = words(
  // Refugees, displacement and war.
  `${YOU} (?:(?:ever|also|first|really|currently|have to|had to|need to|needed to|forced to|made to) )*(?:flee|fled)(?! (?:a|an|the) (?!(?:war|country|conflict|bomb\\p{L}*|region|village|city|town|fight\\p{L}*|violence|regime|army|militia)(?!\\p{L})))`,
  '(?:forced|made|compelled|obliged|had) to (?:leave|flee|abandon|evacuate) (?:your|my) (?:\\p{L}+ )?(?:home|house|village|town|city|country|homeland|land|region)',
  '(?:your|my) (?:family )?(?:house|home|village|apartment|property)(?: (?:was|is|been|being|get|got|has|have|completely|partly|partially|ever)){0,4} (?:destroyed|damaged|bombed|bombarded|demolished|shelled|looted|burned|burnt)',
  `(?:are|were) you (?:(?:a|an|the|also) )*(?:(?!(?:support|help)(?!\\p{L}))\\p{L}+ )?(?:survivors?|victims?)(?! (?:support|advoca\\p{L}*|services?|liaison|care|outreach|assistance)(?!\\p{L}))`,
  `${YOU}(?: \\p{L}+){0,4} been (?:an? )?(?:survivors?|victims?)`,
  `${YOU} (?:\\p{L}+ )?surviv(?:e|ed) (?:the |a |an |any )?(?:\\p{L}+ )?(?:war|bombing|siege|massacre|explosion|blast|genocide|chemical|attack|conflict|detention)`,
  `(?:are|is|was|were|do|does|did) ${YOU}(?: (?:currently|still|now|ever|live|living|reside|residing|from|a|resident|of|house|home|located))+ (?:in |from )?area [abc]`,
  '(?:child|children|son|daughter)s? of gaza',
  `are you an? [\\p{L}\\p{N} /-]{0,40}refugee(?!s?(?: \\p{L}+)? (?:officer|lawyer|advocate|agency|worker|caseworker|protection|support|response|resettlement|rights|law|specialist|coordinator|counsell?or|teacher|expert)(?!\\p{L}))`,
  `${YOU}(?: \\p{L}+){0,2} (?:live|living|lived|reside|residing|resided|stay|stayed|born|raised|grow up|grew up|from)(?: (?:in|inside|outside|near|or|a|an|the|any|of|currently|one))+ (?:refugee |idp |displacement |palestinian )+camps?`,
  `(?:which|what) (?:\\p{L}+ )?camp (?:(?:are|were|do|did|have|is|does) )?${YOU_OR_THEY}(?! (?:\\p{L}+ )?(?:enjoy|lead|led|run|ran|manag|direct|organi|work|design|teach|taught|coach|prefer|recommend|choose|chosen|volunteer|staff|attend|like|serve|visit|support)\\p{L}*)`,
  `(?:which|what) (?:refugee )?(?:camp|faction|church|parish)${END}`,
  `as an? (?:(?:former|registered|palestinian|syrian|iraqi|political|young|war) )*(?:refugee|displaced person|idp|returnee|prisoner|detainee)${JOB_WITH_THEM}`,
  `${YOU}(?: \\p{L}+){0,2} (?:receive|receiving|received|get|getting|entitled to|benefit from|depend on|dependent on|rely on|eligible for)(?: (?:any|regular|cash|food|financial|monthly|aid|assistance|help|support|services|from|the))* (?:unrwa|unhcr)`,
  "your (?:family'?s? )?original (?:village|town|city|home|hometown|homeland|country|nationality|citizenship|governorate|place|region|family|neighbou?rhood|residence|religion|faith|sect|tribe|camp|identity|surname|name)",
  'your (?:\\p{L}+ )?roots(?! music| in (?:\\p{L}+ ){0,4}(?:industry|source|field|sector|profession|trade|business|software|engineering|design|music|journalism|marketing|teaching|science|research|technology|tech|coding|programming|sales|finance|retail|hospitality|agile|craft|theat(?:re|er))(?!\\p{L}))',
  'your statelessness',
  '(?:have|hold|holding|got|need|needing|carry|your|an?|the) (?:a |an |your )?(?:blue|green)(?: or (?:a )?(?:blue|green))? id(?! (?:program|scheme|project|system|design|badge))',
  // Detention, forces and parties.
  `${YOU}(?: (?:ever|previously|been|was|were|also|once))* (?:held|kept|locked up|taken|detained)(?: \\p{L}+)? (?:in|at|by|to)(?: (?:a|an|the|any|israeli|syrian|iraqi|jordanian|lebanese|turkish|military|secret|political|security))* (?:prisons?|jails?|detention|captivity|checkpoint|security (?:branch|forces|services))`,
  '(?:been|were you|you ever) (?:ever )?arrested by (?:any |the |an? )?(?:\\p{L}+ )?(?:security|intelligence|army|militia|occupation|military|regime|mukhabarat|faction|party)(?: \\p{L}+)?',
  "(?:are|were|is|was) (?:you|your (?:family|household|spouse|father|mother))(?: \\p{L}+){0,4} of (?:an? |the |any )?(?:martyr|prisoner|detainee|missing person|disappeared)s?(?!'? (?:support|affairs|rights|welfare|charity))",
  `(?:${YOU}|relatives?)(?: \\p{L}+){0,4} (?:members?|part|fighters?|affiliated|affiliation|serve|served|serving|fight|fought|join|joined|belong|belonged|support|supported|loyal|volunteer|volunteered|links?|ties|contacts?|relations?|relationship|connections?|connected|sympathi[sz]e|sympathi[sz]er|worked|work|employed|paid|recruited)(?: (?:of|in|with|to|for|by|the|a|an|any|ever|from|its|or|and|under|on))* ${GROUPS}${WORK_ON_IT}`,
  `(?:are|were) you (?:\\p{L}+ )?(?:${GROUPS})(?: (?:member|fighter|supporter))${END}`,
  `(?:live|lived|living|resided?|residing|stay|stayed|been|was|were)(?: \\p{L}+){0,5} (?:isis|isil|daesh|regime|hezbollah|hamas|houthi|opposition|militia|rebel)(?:'s)?[- ](?:control|controlled|rule|held|occupation)`,
  `(?:did|have|had|has|were|was|do) ${YOU}(?: \\p{L}+){0,2} (?:work for|worked for|employed by|employee of|serve in|served in|serve under|served under|part of|member of|official of|official in|support|supported|loyal to)(?: (?:the|any|a))? (?:former|previous|old|ousted) government(?! (?:clients?|digital|websites?|software|projects?|systems?|data)(?!\\p{L}))${WORK_ON_IT}`,
  `(?:the|a|any|by|of|under|with|in|for|to) (?:former|previous|ousted|fallen) regime(?! (?:of|sites?|changes?|files?|archives?|crimes?)(?!\\p{L}))`,
  `(?:support|supporting|supported|loyal to|affiliated with|affiliated to|belong to|belonged to|sympathi[sz]e with|active in|vote for|voted for)(?: (?:any|a|an|which|the|one))? (?:(?:political|armed|religious|islamist|local|particular|specific) )*(?:party|parties|factions?|movements?)(?:${END}|${OR})`,
  `(?:are|were) you (?:\\p{L}+ ){0,5}political (?:party|parties|movements?|factions?)`,
  `(?:did|do|have) you (?:(?:ever|been|previously|currently|also) )*(?:join|joined|support|supported|belong|belonged|represent|represented|a|an|in|active|member|members|of|to|any)(?: (?:to|a|an|any|the|in|of|for|member|active))* political (?:party|parties|movements?|factions?)`,
  `(?:which|what) (?:(?:political|armed|palestinian) )?faction (?:(?:are|were|do|did|have|is) )?${YOU_OR_THEY}(?! (?:prioriti|interview|design|research)\\p{L}*)`,
  'your (?:own |personal )?political(?!(?: \\p{L}+){0,2} (?:science|scientist|journalism|journalist|consult\\p{L}*|report\\p{L}*|writing|research|thesis|dissertation|studies|analys[ie]s|analyst|economy|degree|communications?|risk|marketing|cartoons?|photography|coverage|philosophy|fundraising|advertising|podcast|newsletter)(?!\\p{L}))',
  `${YOU}(?: \\p{L}+){0,3} (?:participate|participated|participating|take part|taken part|took part|taking part|join|joined|been|gone|went)(?: (?:in|to|at|on|any|a|an|the|political|public|popular|student|street|peaceful|anti-government|or|and|demonstrations?|protests?))*? (?:demonstrations?|protests?|uprisings?|the revolution|sit-ins?)${WORK_ON_IT}${OF_A_PRODUCT}`,
  `(?:part|participat(?:e|ed|ing|ion)) in (?:(?:any|the|political|public|popular) )*(?:demonstrations?|protests?)${WORK_ON_IT}${OF_A_PRODUCT}`,
  `involved in (?:the |any |an? )?(?:armed )?(?:war|conflict|fighting|hostilities)(?! (?:crimes?|coverage|reporting|documentation|resolution|management|research|museum|memorial|studies|photography|mapping|games?|between ${AT_WORK}|with ${AT_WORK}|of interest|at work|at the workplace|(?:in|on) (?:your|the|a) (?:\\p{L}+ )?(?:team|work|workplace|office|project|job|role|company))(?!\\p{L}))`,
  '(?:clearance|approval|permission|vetting|vetted)(?: \\p{L}+){0,3} (?:mukhabarat|(?:political|state|general) security|general intelligence|military intelligence)',
  // Faith and the civil register.
  'your (?:(?:own|local|home) )?(?:church|parish|denomination)(?!(?: \\p{L}+){0,2} (?:council|outreach|music|architecture|design|restoration|renovation|fundraising|project|programme|program|job|role|client|clients|website)(?!\\p{L}))',
  '(?:which|what) (?:church|parish|mosque) (?:are|were|do|did|have|is|does) (?:you|your (?:family|parents?|father|mother|husband|wife))(?! (?:\\p{L}+ )?(?:design|build|built|restore|renovate|lead|led|work|manage|photograph|visit|paint)\\p{L}*)',
  '(?:religious community|confession|sect|rite|parish|church) (?:are|is|were) (?:you|your family)',
  `your (?:civil |family )?(?:record|register|registry) (?:number|no)(?:${END}|${OR})`,
  "(?:your|your family's|place of|number of|number and place of|place and number of|extract of(?: the)?|registered (?:in|at|with)(?: the| a)?) (?:civil|family) (?:record|registry|registration|register)(?! (?:systems?|software|data|databases?|project|reform|experience|work|audit)(?!\\p{L}))",
  '(?:entry )?permit (?:to|for|into) (?:enter )?israel',
  '(?:civil|family) (?:record|registry|registration|register)[^\\p{L}\\p{N}]{1,3}(?:number|no|place|town|village|extract|entry|details)',
  "(?:your (?:\\p{L}+ )?|name of (?:the |your )?(?:\\p{L}+ )?|the (?:village|local|neighbou?rhood) )mukhtar(?:'s name)?",
  // Public help, lists and borders.
  `${YOU}(?: \\p{L}+)? (?:receive|receiving|get|getting|draw|claim|collect|depend on|on)(?: (?:any|a|the|monthly|government))* (?:social (?:welfare|protection|assistance|benefits?|aid)|welfare|state benefits)(?! (?:data|reports?|training|referrals?|cases?|calls?|tickets|requests|policy|programs?|inspections?)(?!\\p{L}))`,
  '(?:are|is|was|were|been) (?:(?:you|your (?:name|family)|ever|currently|also|listed|named|placed|included) )*(?:on|in|under|subject to)(?: (?:any|a|an|the|international|un|us|eu|uk|ofac|terrorism|terrorist|terror|or|security|government))* (?:sanctions?(?: lists?)?|watch ?-?lists?|wanted lists?|terror(?:ist|ism)? lists?)(?! (?:lists? )?(?:screening|team|compliance|project|desk|policy)(?!\\p{L}))',
  `(?:did|have|has|had) ${YOU} (?:ever |previously )?(?:cross|crossed|enter|entered|leave|left|come|came|travel|travell?ed|live|lived|stay|stayed|work|worked)(?: \\p{L}+){0,4} (?:illegally|irregularly|clandestinely)`,
  // French.
  "(?:inscrit|enregistre)(?:\\(?e\\)?)?s? (?:a l'|aupres de l'|aupres du |au |a )(?:unrwa|hcr|unhcr)",
  '(?:recevez|touchez|beneficiez)[- ]vous [^?.!]{0,40}(?:unrwa|hcr|aide sociale|aides sociales)',
  "vous (?:\\p{L}+ )?originaire|vous d'origine \\p{L}+|est originaire votre famille|votre famille est(?:[- ]elle)? originaire",
  'perdu (?:un|une|des|votre|vos|quelques?) (?:\\p{L}+ )?(?:proches?|parents?|membres? de (?:votre|la) famille|enfants?|pere|mere|frere|soeur|maison)',
  "vous (?:(?:ete|deja|un|une|la) ){0,3}(?:victimes?|survivante?s?|rescapee?s?) (?:de|du|des|d'\\p{L}+)",
  'vous (?:(?:deja|du) )*(?:fui|fuir)|(?:forcee?|obligee?|contrainte?|du)(?: \\p{L}+){0,2} (?:quitter|fuir) (?:votre|le pays)',
  'votre (?:maison|logement|domicile|village|appartement|immeuble)(?:[ -]\\p{L}+){0,5} (?:detruit|bombarde|endommage|demoli)\\p{L}*',
  `(?:soutenez|appartenez|adherez|militez|votez|sympathisez)[- ]vous (?:\\p{L}+ ){0,3}(?:partis?|mouvement politique)(?! pris)`,
  `quel parti(?! (?:pris|prendre|prenez))(?![^?.!]* tir(?:er|ez|es?|iez|eriez|ons)(?!\\p{L}))|est votre parti(?! pris)|votre parti(?:${END}| politique)`,
  "(?:membre|adherente?|militante?|sympathisante?|partisane?) (?:d'un|du|dans un|actif d'un) (?:parti|mouvement politique)",
  "(?:vous (?:\\p{L}+ ){0,3}(?:membres?|partisane?s?|combattu|servi|rejoint|soutenu|appartenu|combattante?)|(?:soutenez|appartenez|sympathisez|financez)[- ]vous)(?: |(?:de|d|du|des|avec|dans|au|aux|une|un|la|le|les|l|a|pour|chez)[ ']){1,5}(?:milices?|hezbollah|hamas|daech|daesh|etat islamique|groupes? armes?)",
  "(?:avez|a)[- ]vous (?:des|un|une) (?:proches?|parents?|membres? de votre famille)(?: \\p{L}+){0,2} dans (?:l'armee|la police|les forces|le gouvernement|les services|la securite)",
  '(?:participez-vous|participe|pris part|prenez-vous part|defile)(?: \\p{L}+){0,2}? (?:a|aux|lors)(?: (?:des|une|la|les))? manifestations?(?! (?:culturel|sporti|commercia|professionnel|scientifi|artisti|festi)\\p{L}*)',
  '(?:etes|vous|nom)[- ](?:\\p{L}+[- ]){0,3}sur (?:une|la|les|des) listes? (?:\\p{L}+ )?(?:de sanctions?|noires?|de surveillance|de terroris\\p{L}+)',
  'vous (?:\\p{L}+ ){0,2}(?:traverse|franchi|passe|entree?)(?: \\p{L}+){0,4} (?:illegalement|clandestinement|irregulierement)',
  '(?:communaute|paroisse|eglise|confession)(?: \\p{L}+)? (?:etes[- ]vous|appartenez[- ]vous|est votre famille)',
  `quel camp (?:de refugies )?(?:vivez|habitez|residez|logez|etes|venez|avez-vous (?:vecu|habite|grandi|reside|loge))|quel camp(?:${END}|[^?.!]* (?:vit|vivait|vivent|habite|habitait|ne|nee|grandi)(?!\\p{L}))|votre camp(?:${END}| de refugies| palestinien)`,
  `(?:votre |la )?vie dans (?:un|le) camp${END}`,
  "(?:votre|la) vie dans (?:un|le) camp(?! (?:de vacances|de jeunes|scout|d'ete|de base|militaire))",
  `votre exil(?! (?:creati|artisti|litterair)\\p{L}*)`,
  "vos origines(?! (?:d'inspiration|creati\\p{L}*|artisti\\p{L}*|professionnel\\p{L}*))",
  '(?:votre|numero de|numero du|copie du|avez-vous un) livret de famille',
);

/** Never drafted; an answer may be kept, since other countries' forms ask the same. */
const ASKED_ELSEWHERE = words(
  '(?:you|i) (?:(?:ever|currently|also) )?(?:have|had|suffer from|suffering from|suffered from)(?: (?:a|an|any|some|other|known))* (?:(?:chronic|serious|contagious|infectious|hereditary|communicable|long[- ]term|genetic|mental) )+(?:diseases?|illness(?:es)?|conditions?)(?! (?:research|management|programs?|registry))',
  '(?:have|hold|obtain|get|got|need|your) (?:an? |any )?(?:(?:valid|current|permanent|temporary|legal|lebanese|syrian|jordanian|iraqi|palestinian|annual|clean|recent) )+(?:residency|residence (?:permit|card)|judicial records?)(?! (?:in|programs?|rotation|training))',
  '(?:have|hold|need|obtain|your|require) (?:an? |any |your )?(?:(?:valid|current) )?entry permit|entry permit (?:expiry|expiration|number|status|validity|type)',
  '(?:complete|completed|finish|finished|postpone|postponed|perform|performed|did|do) your (?:(?:military|national|compulsory|mandatory|reserve) )?service(?! (?:training|calls?|levels?|desk|tickets?|requests?|records?|orders?|reports?|contracts?|goals?|checks?|reviews?|visits?|appointments?|routes?|design|project)(?!\\p{L}))',
  `combien d'enfants avez-vous(?:${END}|(?: a charge))|nombre d'enfants que vous avez(?:${END})|avez-vous des enfants`,
  "(?:avez|souffrez)[- ]vous (?:(?:deja|eu|une|des|de|la|d'une|d'autres) )*maladies?",
  '(?:votre|fait (?:le|un)|accompli (?:le|un)|effectue (?:le|un)) service national',
  "votre (?:famille|femme)(?! (?:de (?:produits?|logiciels?|polices?|gammes?|marques?|services?|solutions?|modeles?)|d'affaires))",
  "(?:votre|vos) pays d'origine|(?:votre|avez-vous des|nombre de|combien de) personnes a charge|combien de personnes (?:sont|avez-vous) a (?:votre )?charge|votre groupe sanguin",
);

/** After a word for the person: the question ends, or gives another choice. */
const ARABIC_END = '(?= ?(?:$|[^\\p{L}\\p{N} ]|(?:أم|أو) ))';
/** The same in Arabic, where "your", "in" and "the" are written on to the word. */
const LIFE_IN_ARABIC = words(
  // "صف خبرتك مع الميليشيات", "كيف تعاملت مع القصف".
  '(?:خبر(?:ا)?تك|تعاملت) (?:في|مع) (?:ال)?(?:ميليشيا|ميليشيات|مليشيا|مليشيات|فصيل|فصائل|قصف|حرب|حشد|بيشمركة)',
  `(?:أنت|أنتي|أنتم|كنت|نفسك|أنا) مؤمنا?ة?(?:${ARABIC_END}| (?:بالله|بدين))`,
  `(?:المدينة الأصلية|البلد الأصلي)(?:${ARABIC_END}| (?:لك|للعائلة|لعائلتك|للأسرة|لأسرتك))`,
  `(?:عملت|خدمت|كنت|تعمل) (?:في|مع|لدى) الأمن(?:${ARABIC_END}| (?:العام|العسكري|السياسي|الوطني|القومي|الداخلي|الوقائي|السوري|العراقي|الأردني|اللبناني|الفلسطيني|سابقا|من قبل|قبل))`,
  '(?:تتلقى|تستلم|تستلمون|تحصل|تتقاضى|تستفيد|تأخذ)(?: \\p{L}+){0,3} (?:الأونروا|وكالة الغوث|المفوضية|الرعاية الاجتماعية|الحماية الاجتماعية)',
  '(?:منزلك|بيتك|بيتكم|منزلكم|دارك)(?: \\p{L}+){0,3} (?:للقصف|للتدمير|للهدم|للدمار)|(?:دمر|قصف|هدم|تهدم|احترق|تضرر)(?: \\p{L}+){0,2} (?:بيتك|منزلك|بيتكم|منزلكم|دارك)',
  '(?:اضطررت|أجبرت|اضطررتم)(?: \\p{L}+){0,2} (?:ترك|مغادرة|الفرار|الهرب|الرحيل|لترك|لمغادرة)(?: من)? (?:بيتك|منزلك|بلدك|قريتك|مدينتك|منطقتك|وطنك|سوريا|سورية|العراق)',
  '(?:أنت|كنت|عائلتك) (?:ناج|ناجي|ناجيا|ناجية|من الناجين|من الناجيات|ضحية|من ضحايا)(?! (?:المشاريع|العمل))',
  'أصبت (?:في|خلال|أثناء|ب) ?(?:ال)?(?:حرب|قصف|انفجار|معركة|معارك|تفجير|نزاع|اشتباكات)',
  '(?:كيف|متى|لماذا|أين|هل) (?:نزحت|اعتقلت|سجنت|هجرت|لجأت|أسرت|خطفت|هربت)م?',
  '(?:في|مع|لدى) (?:ال)?(?:أجهزة|جهاز) (?:ال)?أمن(?:ية)?',
  '(?:مسجلة?|مشتركة?) (?:في|لدى) الضمان',
  `(?:خبرتك|تجربتك) (?:في|مع) (?:ال)?(?:سجون|سجن|معتقلات|معتقل|اعتقال|نزوح|لجوء)(?:${ARABIC_END}| (?:النظام|الاحتلال|الإسرائيلية|السورية|العراقية))`,
  '(?:كرت|بطاقة|كارت) (?:ال)?مؤنة?',
  '(?:درجتك|رتبتك|عضويتك|انتماؤك|انتماءك|انتمائك|ميولك) الحزبية?',
  '[وبل]?اجتثاث(?: البعث)?',
  '(?:ال)?بدل (?:ال)?(?:عسكري|خدمة العسكرية|عسكرية)|خدمة (?:ال)?احتياط(?:ية)?',
  '(?:انضممت|انضم|سكنت|عشت|أقمت|بايعت|انتميت|عملت|علاقة|صلة|تعيش|تسكن)(?: \\p{L}+){0,5} [لب]?(?:داعش|تنظيم الدولة)(?! الإعلامي)',
  '(?:عضو|عضوا|عضوة|منتسب|منتسبا|مقاتل|مقاتلا|انتميت|انضممت|خدمت|قاتلت|تنتمي|تؤيد)(?: \\p{L}+){0,2} [لب]?(?:ال)?(?:مي?ليشيات?|فصيل|فصائل|جماعة مسلحة|جماعات مسلحة|حماس|حزب|أحزاب)',
  'تؤيد(?:ين|ون)? (?:الثورة|النظام|المعارضة|الحكومة|الاحتلال|الانتفاضة)',
  '(?:شاركت|شاركتم|تشارك|تشاركين|خرجت|مشاركتك)(?: \\p{L}+){0,2} [ب]?(?:ال)?(?:مظاهرات|تظاهرات|احتجاجات|مظاهرة|انتفاضة)(?! الرياضية)',
  '(?:اسمك|أنت|كنت)(?: \\p{L}+){0,3} (?:قائمة|قوائم|لائحة|لوائح) (?:ال)?(?:عقوبات|إرهاب|مطلوبين|منع|سوداء)',
  'اسم (?:ال)?مختار|من هو (?:ال)?مختار|مختار (?:المحلة|القرية|الحي|المنطقة|منطقتك|قريتك|محلتك)|مختارك',
  '(?:عبرت|دخلت|غادرت)(?: \\p{L}+){0,3} (?:الحدود )?(?:بطريقة غير (?:شرعية|قانونية|نظامية)|بشكل غير (?:شرعي|قانوني)|تهريبا)',
  'رقمك? (?:ال)?(?:سجلك|قيدك|خانتك)',
);
const ILLNESS_IN_ARABIC = words(
  '(?:تعاني|تشكو|لديك|عندك)(?: (?:من|أي|حاليا|أية))* (?:مرض|أمراض)(?! (?:النبات|الحيوان))',
);

/** Whether a question asks of the person's life in one of these ways: never drafted, and no answer is kept. */
export const asksLevantLife = (text: string): boolean => {
  if (asksMaghrebLife(text)) return true;
  return foldedReadings(text).some((label) => LIFE.test(label) || LIFE_IN_ARABIC.test(label));
};
/** Whether a question asks what forms elsewhere ask too (an illness, a residency, children): never drafted. */
export const asksLevantFacts = (text: string): boolean => {
  return foldedReadings(text).some(
    (label) => ASKED_ELSEWHERE.test(label) || ILLNESS_IN_ARABIC.test(label),
  );
};
