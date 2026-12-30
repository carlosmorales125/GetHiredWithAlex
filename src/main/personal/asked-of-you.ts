import { foldedReadings } from './levant-life';
import { spelled } from './ly-mr-so-life';
import { withoutOtherMeanings } from './other-meanings';

/**
 * Questions put to the person about who they are and what happened to them, read by their shape and not by a list of
 * peoples, illnesses or movements, which always misses some:
 *
 * - "Are you …?", "Were you …?", "Have you been …?", "Êtes-vous …?", "Avez-vous été …?", "هل أنت …؟": theirs whatever
 *   comes next, unless it begins as one of the closed lists of what a job asks (`AT_WORK`: able, available, certified,
 *   a teacher). So "Are you Mudulood?", "Êtes-vous insoumis ?" and "هل أنت من لمعلمين؟" need no word of their own.
 * - "Do you belong to …?", "Percevez-vous …?", "هل تنتمي إلى …؟": the same.
 * - A question about their family, and what is only asked of a life: arms, a home lost, an illness, a doctor.
 *
 * Every repeated group is bounded, and its words part only at a space or an apostrophe, so no text reads in many ways.
 *
 * A word missing from the lists for work leaves the question to the person, which costs them a yes or a no; no model has
 * anything to write there. Written by hand; no speaker of Arabic or French checked it.
 */
const START = '(?<![\\p{L}\\p{N}])';
const STOP = '(?![\\p{L}\\p{N}])';
const words = (...patterns: readonly string[]): RegExp =>
  new RegExp(`${START}(?:${patterns.map(spelled).join('|')})${STOP}`, 'iu');
const whole = (...patterns: readonly string[]): RegExp =>
  new RegExp(`^(?:${patterns.map(spelled).join('|')})$`, 'iu');

/* What a job asks somebody to be. */

const JOBS =
  'accountants?|actuar(?:y|ies)|actors?|administrators?|admin|advisers?|advisors?|agents?|agronomists?|analysts?|anthropologists?|apprentices?|appraisers?|architects?|archivists?|artists?|assistants?|attorneys?|auditors?|authors?|bakers?|bankers?|baristas?|bartenders?|beginners?|biologists?|bookkeepers?|brokers?|builders?|butchers?|buyers?|captains?|carpenters?|cashiers?|chaplains?|chefs?|chemists?|chief (?:engineer|officer|executive|accountant|cook|mate)|cleaners?|clerks?|clinicians?|coaches|coach|commuters?|communicators?|conductors?|consultants?|contractors?|contributors?|controllers?|cooks?|coordinators?|copywriters?|counsell?ors?|couriers?|curators?|dancers?|dentists?|designers?|developers?|directors?|dispatchers?|doctors?|drivers?|economists?|editors?|educators?|electricians?|employees?|engineers?|entrepreneurs?|estimators?|executives?|experts?|facilitators?|farmers?|finishers?|firefighters?|founders?|freelancers?|geologists?|graphic designers?|guards?|guides?|hairdressers?|handlers?|historians?|hygienists?|illustrators?|imams?|inspectors?|installers?|instructors?|interpreters?|investors?|journalists?|judges?|lab technicians?|lawyers?|leaders?|learners?|lecturers?|librarians?|linguists?|listeners?|machinists?|makers?|managers?|marketers?|masons?|mathematicians?|mechanics?|mediators?|merchandisers?|midwi(?:fe|ves)|moderators?|multi-?taskers?|musicians?|negotiators?|notar(?:y|ies)(?: public)?|nurses?|nutritionists?|officers?|operators?|opticians?|organi[sz]ers?|owners?|painters?|paralegals?|paramedics?|performers?|pharmacists?|philosophers?|photographers?|physicians?|physicists?|physiotherapists?|pilots?|planners?|players?|plumbers?|practitioners?|priests?|producers?|professionals?|professors?|programmers?|psychologists?|publishers?|realtors?|receptionists?|recruiters?|registrars?|reporters?|representatives?|reps?|researchers?|retailers?|sailors?|sales(?:man|woman|person|people)|scientists?|scrum masters?|secretar(?:y|ies)|self-?starters?|sellers?|servers?|singers?|social workers?|sociologists?|solicitors?|solvers?|speakers?|specialists?|statisticians?|stewards?|stewardess|strategists?|stylists?|supervisors?|suppliers?|surgeons?|surveyors?|tailors?|teachers?|teaching assistants?|team leads?|technicians?|technologists?|testers?|therapists?|thinkers?|tradespersons?|traders?|trainees?|trainers?|translators?|treasurers?|tutors?|typists?|underwriters?|users?|valuers?|vendors?|veterinarians?|vets?|videographers?|volunteers?|waiters?|waitress(?:es)?|welders?|workers?|writers?';
/** Who applies, named with what a school or a company says of them and nothing else: never "an orphan student". */
const APPLICANTS =
  "(?:(?:new|returning|returned|current|former|recent|previous|past|internal|external|experienced|full-? ?time|part-? ?time|first-? ?time|final-? ?year|(?:first|second|third)-? ?year|undergraduate|postgraduate|graduate|university|college|high ?school|phd|doctoral|master'?s|mba|law|medical|nursing|engineering|business|accounting|it|local|overseas|international|remote|freelance|registered|qualified|suitable|strong|good|prospective|successful|active|existing|professional|temporary|permanent|summer|the|right|perfect|ideal|vocational|online) ){0,8}(?:applicants?|candidates?|students?|graduates?|interns?|alumn(?:us|a|i)|hires?|customers?|clients?|subscribers?|school leavers?|adult|person|fit|match|founding member|member of (?:staff|our team|the team))";
const CREDENTIALS =
  'acca|aca|bcba|cams|cbap|cca|ccna|ccnp|cfa|cfp|chrp|cia|cima|cissp|cma|cna|cpa|cpr|cscs|csm|dba|emt|gia|hca|hse|jd|lcsw|lmft|lpn|lvn|md|mba|mcse|nebosh|np|osha|pa|phr|pmp|qa|rn|shrm|sap|six sigma(?: (?:black|green) belt)?';
/** "a professional association", "your team": what somebody belongs to at work. */
const BODY =
  '(?:(?:an?|the|any|your|our|its|which|what|one|or|more|relevant|recognized|recognised|local|national|international|other) ){0,8}(?:(?:professional|trade|industry|networking|engineering|medical|nursing|bar|alumni|scientific|academic|technical|business|developer|user|standards|editorial|advisory|security clearance|sales|project|product|marketing|design|agile|remote|cross-?functional|open-? ?source|online|coding|learning) ){1,8}(?:bod(?:y|ies)|associations?|organi[sz]ations?|societ(?:y|ies)|networks?|groups?|institutes?|institutions?|councils?|boards?|committees?|teams?|communit(?:y|ies)|clubs?|registers?|registr(?:y|ies)|projects?|department|unions? of engineers)(?:(?: or | and )(?:bod(?:y|ies)|associations?|organi[sz]ations?|societ(?:y|ies)|networks?|groups?|institutes?|institutions?|councils?|boards?|committees?|teams?|communit(?:y|ies)|clubs?|registers?|registr(?:y|ies)|projects?|department|unions? of engineers)){0,4}(?: (?:in|of|for|related|relevant|at|as|or|and) .*)?|(?:an?|the|any|your|our) (?:team|company|department|project|board of directors)(?: .*)?';
const ENGLISH_FILLER =
  '(?:(?:currently|presently|now|still|already|also|ever|fully|legally|physically|personally|generally|usually|always|really|truly|very|highly|most|more|equally|quite|both|either|yourself|not|previously|recently|formerly|professionally|duly|actively|sufficiently|otherwise|or have you been|or were you) ){0,8}';
const ENGLISH_AT_WORK = whole(
  // What somebody can or would do: anything may follow.
  '(?:able|unable|available|unavailable|willing|unwilling|ready|prepared|happy|comfortable|uncomfortable|confident|familiar|unfamiliar|experienced|inexperienced|certified|licen[sc]ed|accredited|qualified|unqualified|trained|proficient|fluent|skilled|competent|knowledgeable|interested|excited|enthusiastic|passionate|motivated|driven|inspired|organi[sz]ed|flexible|punctual|reliable|creative|curious|ambitious|proactive|autonomous|independent|mobile|remote|based|located|commuting|relocating|employed|self[- ]\\p{L}+|working|studying|enrolled (?!in an? .*(?:rehab|tuberculosis|treatment))|seeking|looking|searching|applying|considering|interviewing|managing|leading|running|using|coding|aware|eligible|authori[sz]ed|entitled|allowed|permitted|insured|bonded|accustomed|used to|proud of (?:your|the|any) (?:last |latest |previous |past )?(?:work|project|team|career|results?|achievements?)|responsible|accountable|satisfied|good|the (?:type|kind|sort) of (?:person|leader|manager|colleague|professional)|better|best|great|strong|new to|up for|up to date with (?:your |the )?(?:training|cpd|certifications?|industry|trends|news|regulations)|sure|informed|adaptable|resourceful|results?[- ]\\p{L}+|detail[- ]\\p{L}+|customer[- ]\\p{L}+|team[- ]\\p{L}+|hands[- ]on|analytical|disciplined|self-?motivated|methodical|calm|patient|honest|friendly|energetic|thorough|meticulous|decisive|assertive|persuasive|empathetic|diplomatic|resilient|competitive|articulate|focused|practical|innovative|courteous|approachable|dependable|hard-? ?working|late|absent from work|up to|active on|the lead|self-?motivated|patient with|single[- ]?handed(?:ly)?|open (?:to|for|about|with))(?: .*)?',
  '(?:selected|shortlisted|hired|offered|appointed|promoted|recogni[sz]ed|awarded|rewarded|recruited|referred|recommended|interviewed|nominated|asked|invited|tasked|assigned|entrusted|mentored|coached|published|audited|given|taught|told|contacted|approached|audited|paid|notified|made aware|introduced|sponsored by an employer|initiated into an? (?:honou?r|academic|professional) .*)(?: .*)?',
  '(?:over|under|above|at least|older than|aged?)? ?(?:the age of )?\\d+(?: .*)?|(?:of|over|above) (?:legal |the legal |the minimum |minimum )?(?:working )?age(?: .*)?|of legal .*',
  '(?:subject to|bound by|under|party to|a party to|in|covered by|working under) (?:(?:an?|any|the|your|current|existing|active|valid|other) ){0,8}(?:notice|contracts?|non[- ]?compete|non[- ]?competition|non[- ]?disclosure|non[- ]?solicitation|nda|confidentiality|restrictive|agreements?|employment contract|bond with an employer|written warning at work|exclusivity|union contract)(?: .*)?',
  'in (?:charge|agreement|a position to|possession of an? (?:valid )?(?:driv\\p{L}+|degree|certificate|diploma|licen[sc]e|passport|car|vehicle)|good standing with (?:your|an?|the) (?:professional|licensing|bar|board)|(?:an? )?(?:\\p{L}+ )?(?:leadership|management|supervisory|sales|similar|client-? ?facing|customer-? ?facing) (?:role|position|job)|touch|contact|the (?:area|industry|field|office))(?: .*)?',
  'on (?:call|linkedin|github|track|time|board with|notice|the job market|(?:an? |the |any )?(?:\\p{L}+ ){0,8}projects?(?: now)?|an? (?:\\p{L}+ )?team)(?: .*)?',
  `(?:involved|active|engaged|participating) (?:in|with) (?:hiring|recruit(?:ing|ment)|open[- ]source|volunteering|budgeting|planning|the (?:hiring|design|planning|development|launch|recruitment|delivery|decision)(?: .*)?|(?:legal )?case management|litigation support|(?:any )?litigation support|${BODY}|(?:any |other )?(?:business(?:es)?|projects?|start-? ?ups?|side projects?))(?: .*)?`,
  `(?:an? )?(?:(?:active|current|registered|founding|paid|full|associate|senior|chartered) )?(?:member|part|fellow|chair|secretary|treasurer) (?:of|in) (?:${BODY}|(?:an?|the|any) (?:\\p{L}+[- ]){0,3}(?:launch|migration|transformation|rollout|implementation|merger|acquisition|start-? ?up|programme?|release|redesign|turnaround|hackathon|audit)(?: .*)?)|(?:affiliated|registered|licensed) with (?:${BODY})`,
  `registered as an? (?:\\p{L}+ )?(?:${JOBS})(?: .*)?`,
  'conducting business with .*|(?:legally |removed )?(?:covered by|subject to) (?:an?|the|any) (?:\\p{L}+[- ]){0,4}(?:arrangement|agreement|clause)(?: .*)?|affected by (?:layoffs?|a (?:restructuring|merger))(?: .*)?',
  'separated from (?:employment|your (?:last |previous |former )?(?:job|employer))|a rebel at heart|an? (?:member|part) of (?:rsf|reporters without borders)(?: .*)?|a protected veteran',
  'involved in (?:(?:the|an?|any) )?(?:[\\p{L}-]+ ){0,3}projects?|involved in an? (?:conflict|dispute|disagreement) (?:with|between) (?:(?:an?|your|the) )?(?:customers?|clients?|colleagues?|co-?workers?|managers?|suppliers?|team|boss)(?: .*)?',
  'displaced (?:during|by|after|from) (?:(?:an?|the|your) ){0,8}(?:merger|layoffs?|restructuring|reorgani[sz]ation|workplace|job|acquisition)',
  'to (?:our|the|one of our|any of our) .*|through (?:an?|the) .*|exposed to (?:\\p{L}+ )?(?:customers?|clients?|agile|sales|new technolog\\p{L}+|different (?:industries|cultures)|leadership|production|software|tools?)(?: .*)?|from an? (?:\\p{L}+ ){0,8}(?:background|agency|industry|company|team|department)|from the \\p{L}+ (?:office|team|department|branch)',
  // What somebody is by trade.
  `(?:(?:an?|the|any|our) )?(?:[\\p{L}\\p{N}&'+#.-]+ ){0,4}(?:${JOBS})(?: (?:of|in|at|with|for|by|on|to|who|from|as|speciali[sz]\\p{L}+|working|looking|seeking|based|now|here|already|currently)(?: .*)?)?`,
  `(?:(?:an?|the|our|one of our) )?${APPLICANTS}(?: (?:of|in|at|with|for|by|on|to|who|from|here|looking|seeking)(?: .*)?)?`,
  '(?:an? )?(?:people|morning|night|details?|numbers|ideas|hands[- ]on|team|organi[sz]ed|early|quick|fast|visual)[- ](?:person|owl|bird|riser|study|learner)',
  '(?:(?:the|a|already|single|main|first|primary) ){0,8}point of contact(?: .*)?|(?:(?:an?|the) )?(?:degree|certificate|diploma|licen[sc]e|scholarship|patent|card) holder(?: .*)?|an? (?:big )?fan of .*',
  `(?:an? )?(?:${CREDENTIALS})(?: (?:certified|licensed|holder|qualified|trained|member|accredited|charterholder))?`,
  '(?:(?:fully |perfectly )?bilingual(?: in [\\p{L}]+ and [\\p{L}]+)?|an? self[- ]?starter|(?:currently )?enrolled in an? (?:(?:degree|college|university|training|graduate|undergraduate|certificate|accredited) ){0,3}(?:program(?:me)?|course|college|university)|(?:currently )?serving (?:an? |your )?notice(?: period)?)',
  "(?:an? )?(?:[\\p{L}\\p{N}&'+#.-]+ ){0,4}(?:certified|licen[sc]ed|accredited|chartered|qualified|trained|fluent|proficient|literate|savvy|oriented|focused|driven|vetted)",
);

/**
 * What a form elsewhere asks as a fact, whose short answer released forms keep: a citizenship, a conviction, an arrest,
 * a dismissal, service in the forces of the United States or the United Kingdom, a childhood in care. No model writes
 * about any of them.
 */
const KEPT = whole(
  '(?:an? )?(?:[\\p{L}./&-]+ ){0,5}(?:citizens?|nationals?|permanent residents?|belongers?)(?: .*)?',
  '(?:in \\p{L}+ )?(?:currently )?on (?:an? )?(?:\\p{L}+ ){0,2}(?:visa|permit|probation|parole)(?: .*)?',
  '(?:an? )?(?:(?:active|current) )?(?:member of (?:an? |any )?(?:trade |labou?r )?union|(?:trade )?union member)',
  '(?:criminally charged|prosecuted|accused|pardoned|cautioned|incarcerated|bound over|found guilty|known to the police|under investigation|the subject of|awaiting sentencing|declared (?:bankrupt|insolvent)|insolvent|an? undischarged bankrupt|blacklisted|involved in criminal|in trouble with|(?:formally |legally )?removed from|ordered removed|fined by|in custody|in debt|to court|taken to court|known by any other name|a politically exposed person|a pep|an unpaid carer|a primary carer|care experienced|(?:reconnue?|declaree?) coupable|placee? en garde a vue)(?: .*)?',
  '(?:an? )?(?:american|canadian|british|irish|english|scottish|welsh|australian|kiwi|indian|kenyan|ugandan|tanzanian|zambian|malawian|mauritian|liberian|sierra leonean|gambian|maltese|jamaican|bahamian|belizean|guyanese|trinidadian|tobagonian|barbadian|bajan|grenadian|vincentian|antiguan|barbudan|dominican|kittitian|nevisian|saint lucian|st\\.? lucian|nigerian|ghanaian|filipin[oa]|south african|namibian|sudanese|south sudanese|zimbabwean|mosotho|swazi|motswana|fijian|papua new guinean|solomon islander|samoan|tongan|tuvaluan|i-kiribati|nauruan|marshallese|micronesian|palauan|rwandan|burundian|german|french|spanish|italian|portuguese|mexican|brazilian|emirati|qatari|saudi|kuwaiti|bahraini|omani|yemeni)(?: (?:or|by) .*)?',
  '(?:convicted|charged|arrested|boarded|sentenced|dismissed|fired|terminated|suspended|discharged|bonded|bankrupt|disqualified|barred|debarred|excluded|deported|refused|denied|married|vaccinated|a veteran|a care leaver|in care|a carer|retired|related to|in the (?:armed forces|military|army|navy|air force))(?: .*)?',
  '(?:arretee?s?|condamnee?s?|licenciee?s?|mariee?s?|retraitee?s?|vaccinee?s?|poursuivie?s?|celibataires?|pacsee?s?|divorcee?s?|veufs?|veuves?|citoyen(?:ne)?s?|ressortissante?s?)(?: .*)?',
);

const FRENCH_JOBS =
  'accompagnat|achet|acteur|administrat|agent|agronome|aide[- ]soignant|analyste|animat|architecte|artisan|artiste|assistant|audit|avocat|barman|boulanger|cadre|caissier|carreleur|charpentier|chauff|chef|cherch|chirurgien|coach|coiff|commercial|commis|comptable|conducteur|conductrice|conseill|consultant|coordinat|correcteur|couturier|cuisinier|dentiste|designer|dessinat|developp|directeur|directrice|economiste|editeur|educat|electricien|enseignant|entrepreneur|expert|formateur|formatrice|geologue|gestionnaire|graphiste|guide|historien|informaticien|infirmier|ingenieur|installateur|interprete|journaliste|juriste|kinesitherapeute|livreur|macon|magasinier|manager|mecanicien|medecin|menuisier|monteur|moniteur|musicien|negociat|notaire|operat|ouvrier|peintre|pharmacien|photographe|pilote|plombier|porteur|preparat|professeur|programm|psychologue|realisat|receptionniste|recrut|redact|represent|responsable|sage[- ]femme|scientifique|secretaire|serveur|serveuse|soudeur|specialiste|superviseur|surveillant|technicien|traduct|vendeur|vendeuse|veterinaire|webmaster';
const FRENCH_FILLER =
  "(?:(?:actuellement|deja|aussi|toujours|encore|egalement|plutot|vraiment|bien|tres|legalement|pleinement|personnellement|physiquement|professionnellement|officiellement|dument|jamais|recemment|par ailleurs|vous[- ]meme|une personne|quelqu'un de) |quelqu'un d' ?){0,8}";
const FRENCH_BODY =
  "(?:(?:d'|de |a |au |du |dans |a l'|de l'|l')?(?:(?:une?|la|le|notre|votre|quel(?:le)?|des) |l' ?){0,4})(?:equipes?|entreprise|projet|association (?:professionnelle|sectorielle|d'ingenieurs|d'anciens eleves)|ordre (?:professionnel|des \\p{L}+)|organi(?:sation|sme) professionnel(?:le)?|reseau(?:x)? (?:professionnel(?:s)?|d'anciens|metier)|comite (?:de direction|de pilotage|d'entreprise)|conseil d'administration|jury|service|departement|corps professoral)(?: .*)?";
const FRENCH_AT_WORK = whole(
  "(?:pret(?:e|s)?|disponible|libre|mobile|motivee?|interessee?|disposee?|capable|apte (?:a|au)|en mesure|a l'aise|habituee?|familier|familiere|familiarisee?|autonome|organisee?|rigoureux|rigoureuse|ponctuel(?:le)?|polyvalente?|dynamique|creati(?:f|ve)|curieux|curieuse|flexible|adaptable|serieux|serieuse|majeure?|agee?|titulaire|detent(?:eur|rice)|diplomee?|certifiee?|formee?|qualifiee?|experimentee?|competente?|bilingue|trilingue|polyglotte|francophone|anglophone|a la recherche|en recherche|en poste|en activite|en emploi|salariee?|employee?|independante?|free-?lance|auto-?entrepreneu(?:r|se)|autorisee?|habilitee?|agreee?|assermentee?|en droit|en regle|vehiculee?|motorisee?|soumise? a (?:un|une|des|votre) (?:preavis|clause|obligations? de confidentialite|contrat|periode)|liee? (?:par|a un employeur)|sous contrat|en charge|chargee?|au courant|informee?|conscient|consciente|d'accord|sure?|certaine?|satisfaite?|passionnee?|attiree?|favorable|ouverte? (?:a|aux)|recommandee?|amenee?|confrontee? (?:a|aux)|impliquee? (?:dans|sur) (?:un|une|des|le|la|les) (?:projets?|gestion|recrutement|developpement|equipes?)|promue?|recrutee?|embauchee?|sollicitee?|contactee?|invitee?|nommee?|selectionnee?|retenue?|reconnue? pour|a votre compte|fier|fiere|en contact|en relation|proche de vos clients|douee?|bon(?:ne)?|fort(?:e)?|a meme|en capacite|la bonne personne|le bon candidat|geographiquement mobile|en (?:cdi|cdd|stage|alternance|formation|apprentissage))(?:[ ,].*)?",
  "(?:une? |des )?(?:(?:ancien(?:ne)?|jeune|nouveau|nouvelle|bon|bonne|futur|future) )?(?:etudiante?|stagiaire|alternante?|apprentie?|candidate?|collaborat(?:eur|rice)|cliente?|laureate?|diplomee?|eleve)(?: (?:en|a|au|de|d'|du|dans|chez|pour|ingenieur|interne|externe|libre|actuel).*)?",
  `(?:une? |le |la )?(?:(?:bon(?:ne)?|jeune|ancien(?:ne)?|futur|grand) )?(?:${FRENCH_JOBS})\\p{L}*(?: .*)?`,
  `(?:membre|adherente?|inscrite?|affiliee?|partie|implique[e]?) ${FRENCH_BODY}|inscrite? (?:a|au|dans) (?:l'universite|une? (?:universite|ecole|formation|programme|master|cours)|un cursus)(?: .*)?`,
  "(?:plus |moins )?(?:de |d')?\\d+ ans(?: .*)?|sur (?:un|le|les|plusieurs) projets?(?: .*)?|(?:une? )?personne (?:organisee|motivee|de terrain|rigoureuse|autonome|dynamique|creative|matinale)(?: .*)?|du matin|patiente?|resistante? au stress|methodique|calme|un leader|une leader|leader|joignable(?: .*)?|basee? (?:a|en|au|dans|sur) .*|situee? .*|proprietaire d'un (?:vehicule|permis)(?: .*)?|joueu(?:r|se) d'equipe|force de proposition",
);

const ARABIC_FILLER =
  '(?:(?:حاليا|الآن|بالفعل|أيضا|فعلا|شخصيا|قانونيا|قانونا|رسميا|مهنيا|دائما|سابقا|من قبل|شخص|ممن) ){0,8}';
const ARABIC_JOBS =
  'مهندس|طبيب|ممرض|معلم|مدرس|أستاذ|محاسب|محامي?|مترجم|صحفي|صحافي|باحث|مدير|مشرف|منسق|سائق|فني|تقني|مبرمج|مصمم|مطور|طباخ|طاه|كاتب|موظف|عامل|متدرب|خريج|طالب|مسؤول|محلل|مستشار|مندوب|بائع|حارس|كهربائي|ميكانيكي|سباك|نجار|حداد|صيدلي|مصور|محرر|مدقق|خبير|اختصاصي|أخصائي|متخصص|رائد أعمال|قائد|متطوع|مرشح|عميل|زبون|مدرب|سكرتير|محاضر|مفتش|مراقب|ممثل';
const ARABIC_BODY =
  '(?:(?:أي|إحدى|أحد) )?(?:ال)?(?:فريق|فرق|جمعية (?:ال)?مهنية|جمعيات (?:ال)?مهنية|هيئة (?:ال)?مهنية|هيئات (?:ال)?مهنية|منظمة (?:ال)?مهنية|منظمات (?:ال)?مهنية|شبكة (?:ال)?مهنية|مجلس (?:ال)?إدارة|لجنة|نقابة (?:ال)?(?:مهندسين|أطباء|محامين|صحفيين|محاسبين|صيادلة|ممرضين|معلمين))(?: .*)?';
const ARABIC_ENDING = '(?:ا|ة|ه|ين|ون|ات|تان|ان|ي)?';
const ARABIC_AT_WORK = whole(
  `(?:متاح|متوفر|متفرغ|مستعد|جاهز|قادر|راغب|مهتم|ملم|مطلع|متمكن|مؤهل|معتمد|مرخص|حاصل|مصرح|مخول|مرتاح|معتاد|متحمس|شغوف|منظم|مرن|متعاون|موجود|متواجد|ملتزم|واثق|راض|معني|متأكد|موافق|مبدع|صبور|متمرس|دقيق|هادئ|مجتهد|أمين|متفان|طموح|منفتح|على رأس العمل|على استعداد|على دراية|على علم|على اطلاع|على معرفة|سريع التعلم|قيد العمل|مسلم للمهام|مؤمن ب(?:العمل|أهمية|رسالة))${ARABIC_ENDING}(?: .*)?`,
  `(?:حامل|تحمل|حاملا|حاملة) (?:ل)?(?:ال)?(?:شهادة|شهادات|رخصة|مؤهل|إجازة|دبلوم|بكالوريوس|ماجستير|لشهادة|لرخصة)(?: .*)?`,
  `(?:${ARABIC_JOBS})${ARABIC_ENDING}(?: .*)?`,
  '(?:تعمل|تعملين|تبحث|تبحثين|تستطيع|ترغب|تجيد|تتقن|تتحدث|تستخدم|تدير|تفضل|تملك|تمتلك|تود|تقبل|تعرف|تقود|تكتب|تدرس|تدرب|تشرف|تتولى|يمكنك|يحق لك|بإمكانك)(?: .*)?',
  `(?:من (?:ذوي|أصحاب) (?:ال)?(?:خبرة|خبرات|مهارات|كفاءات|كفاءة)|من (?:ال)?مهتمين|من (?:خريجي|موظفي|عملاء|زبائن|طلاب))(?: .*)?|عضوا? (?:في|ب) ${ARABIC_BODY}|جزءا? من (?:${ARABIC_BODY}|(?:ال)?مشروع .*)`,
  'عربي اللسان وتجيد .*',
  '(?:فوق|أكبر من|أقل من|فوق سن|بعمر|تبلغ) (?:ال|سن )?\\d+(?: .*)?|في (?:منصب|موقع|وضع يسمح)(?: .*)?|على (?:تواصل|اتصال)(?: .*)?',
);

/** Where a question about oneself starts, with what comes before it in a heading or a request. */
const SELF_ENGLISH = new RegExp(
  `^(?:.{0,60}?(?<!\\p{L})(?:whether|say if|state if|tell us if|indicate if|confirm if|and|or|if so|if yes) )?(?:(?:have|had|has) you (?:(?:ever|previously|already|recently|also|personally|since) ){0,8}been|(?:are|were) you(?: or (?:have you (?:ever )?been|were you(?: ever)?))?|(?:you|you're) are|do you (?:identify|describe yourself|see yourself) as|(?:do|would) you consider yourself(?: to be)?|(?:have you |were you )?ever been) (.+)$`,
  'iu',
);
const SELF_FRENCH =
  /^(?:.{0,60}?(?<!\p{L})(?:si|precisez si|indiquez si|et|ou) )?(?:(?:etes|etiez|seriez|fut|serez)[- ]vous|vous etes|vous etiez|avez[- ]vous (?:(?:deja|jamais|un jour|recemment|auparavant) ){0,8}ete|vous avez (?:deja )?ete|vous (?:considerez|identifiez)[- ]vous comme|est[- ]ce que vous (?:etes|etiez|avez (?:deja )?ete)) (.+)$/iu;
const SELF_ARABIC = new RegExp(
  spelled(
    '^(?:.{0,60}?(?:هل|أ|إذا|و|أو|حدد إن|اذكر إن|ما إذا) ?)?(?:هل )?(?:سبق (?:لك )?(?:و|أن) ?)?(?:أنت|انتي|أنتم|كنت|كنتم|كنتي|تعتبر نفسك|تعرف نفسك ك) (.+)$',
  ),
  'u',
);
/** Only a heading or an explanation goes before the question itself, so a clause of an essay isn't read as one. */
const ASKS_ARABIC = /(?:^| )(?:هل|حدد|اذكر|كنت|انت)(?: |$)/u;

/** "a teacher or an orphan": each choice by itself, since one of them may be the person's. */
const CHOICE = {
  en: / (?:or|and\/or) (?=(?:an?|from|of|living) )/iu,
  fr: / ou (?=(?:une?|de|d'|issue?|fils|fille) ?)/iu,
  ar: / (?:او|ام) /u,
} as const;
const atWork = (
  rest: string,
  [filler, work, choice]: readonly [filler: RegExp, work: RegExp, choice: RegExp],
  keeping: boolean,
): boolean =>
  rest.split(choice).every((part) => {
    const one = part.replace(filler, '').trim();
    return one === '' || work.test(one) || (keeping && KEPT.test(one));
  });
const ENGLISH = new RegExp(`^${ENGLISH_FILLER}`, 'iu');
const FRENCH = new RegExp(`^${FRENCH_FILLER}`, 'iu');
const ARABIC = new RegExp(`^${spelled(ARABIC_FILLER)}`, 'u');

/** Whether one question asks who the person is, or what was done to them, and doesn't begin as one for a job. */
const asksWhatOneIs = (question: string, keeping: boolean): boolean => {
  const english = SELF_ENGLISH.exec(question)?.[1];
  if (english) return !atWork(english, [ENGLISH, ENGLISH_AT_WORK, CHOICE.en], keeping);
  const french = SELF_FRENCH.exec(question)?.[1];
  if (french) return !atWork(french, [FRENCH, FRENCH_AT_WORK, CHOICE.fr], keeping);
  const arabic = ASKS_ARABIC.test(question) ? SELF_ARABIC.exec(question)?.[1] : undefined;
  if (arabic) return !atWork(arabic, [ARABIC, ARABIC_AT_WORK, CHOICE.ar], keeping);
  return false;
};

/* What somebody belongs to, gets and went through: theirs unless what follows is a job's. */

const GETS_AT_WORK =
  "(?:(?:une?|des|du|de|le|la|les|votre|vos|any|an?|the|your) |[ld]' ?){0,6}(?:salaires?|remuneration|primes?|bonus|commissions?|variable|vehicule de fonction|voiture de fonction|teletravail|preavis|formations?|certifications?|recommandations?|references?|experience|temps|commandes?|appels|retours?|feedback|clients?|mails?|demandes?|candidatures?|training|supervision|coaching|mentoring|notifications?)(?: .*)?";
const BELONGS: readonly (readonly [asked: RegExp, work: RegExp])[] = [
  [
    /(?:do|did) you (?:(?:originally|also) ){0,8}(?:come|descend|hail) from (.+)$/iu,
    whole(
      '(?:an?|the) (?:[\\p{L}-]+ ){0,8}(?:background|industry|sector|agency|field|discipline|company)(?: .*)?',
    ),
  ],
  [
    /(?:do|did|are) you (?:(?:currently|still|now) ){0,8}(?:live|living|stay|reside) with (.+)$/iu,
    whole(
      '(?:the )?(?:results?|consequences|decision|ambiguity|uncertainty|change|deadlines|pressure)(?: .*)?',
    ),
  ],
  [
    /(?:do|did|have|does) you (?:(?:ever|currently|still|also|now) ){0,8}(?:belong(?:ed)? to|adhered? to|pledged? \p{L}+ to|side(?:d)? with) (.+)$/iu,
    whole(
      BODY,
      '(?:an? ?)?(?:(?:tribe|squad)(?: or (?:tribe|squad))?)? ?(?:in|at) your (?:current |last |previous )?(?:agile )?(?:organi[sz]ation|company|team)',
    ),
  ],
  [
    /(?:have|did) you (?:(?:ever|recently|previously|also) ){0,8}(?:undergone|undergo|gone through|go through) (.+)$/iu,
    whole(
      '(?:(?:an?|any|the|your|formal|professional|technical|regular|extensive|specific|recent|specialized|previous|on-the-job|safety|sales|leadership|management) ){0,8}(?:trainings?|certifications?|courses?|appraisals?|performance reviews?|audits?|reorgani[sz]ations?|restructurings?|mergers?|transformations?|onboarding|vetting|background checks?|interviews?|apprenticeships?|inspections?|accreditations?|migrations?|changes?|career changes?|acquisition|internships?)(?: .*)?',
    ),
  ],
  [
    /(?:appartenez|apparteniez|adherez|adheriez|faites|faisiez)[- ]vous (?:(?:deja|toujours|aussi|encore) ){0,8}(?:partie )?((?:a|au|aux|de|d'|du|des) ?.+)$/iu,
    whole(FRENCH_BODY),
  ],
  [
    /(?:percevez|perceviez|touchez|touchiez|beneficiez|beneficiiez)[- ]vous (?:(?:deja|actuellement|encore|toujours) ){0,8}(.+)$/iu,
    whole(GETS_AT_WORK),
  ],
  [
    new RegExp(
      spelled(
        '(?:تنتمي|تنتمين|تنتمون|انتميت|انتميتم|انضممت|تنتسب|انتسبت)(?: (?:يوما|سابقا|حاليا|من قبل)){0,8} (?:إلى|ل|في) ?(.+)$',
      ),
      'u',
    ),
    whole(ARABIC_BODY),
  ],
];
const asksWhatOneBelongsTo = (question: string): boolean =>
  BELONGS.some(([asked, work]) => {
    const rest = asked.exec(question)?.[1]?.trim();
    // "Faites-vous les trois-huit ?" has no "partie", and asks of work.
    if (rest && /^(?:faites|faisiez)[- ]vous (?!.*partie)/iu.test(question)) return false;
    return rest !== undefined && !work.test(rest);
  });

/* What somebody went through: such a word in a question that begins "Did you …", unless it is one of their trade. */

const CONTEXT = words(
  "(?:the|a|any|civil|during|in|this|that|last) wars?|wartime|combat|battles?|battlefield|armed conflicts?|the conflict|the fighting|the enemy|shelling|bombing|smugglers?|traffickers?|(?:detention|deportation|reception|refugee) (?:centers?|centres?|camps?)|in detention|(?:in|sleep in|slept in|stayed? in) an? (?:homeless )?shelter|rough|homeless|on the streets?|in exile|tortured?|captivity|hostage|the (?:old |former |previous )?regime|uprising|insurrection|insurgency|rebellion|coup|dictatorship|revolution|occupation forces|militia|troops|massacre|genocide|famine|surrender(?:ed)?|limb|amputat\\p{L}+|(?:the|a|any|your|to|at|in) (?:mosque|church|synagogue|temple)(?=$| (?:on|in|every|each|regularly|often|weekly|for|or|and|with|before|as)(?!\\p{L}))|(?:friday |daily |night )?prayers|pilgrimage|hajj|umrah|spiritual (?:guide|leader|master|father)|martyr(?:'?s|s')?(?: pensions?| famil\\p{L}+)?|in-laws|breast-? ?feed(?:ing)?|menstrua\\p{L}+|miscarr\\p{L}+|given birth|gave birth|psychiatr(?:ist|ic)|psychologist|nervous breakdown|wheelchair|rehab|(?:unit|division|platoon|battalion|squadron) (?:fight|surrender|retreat)",
  "(?:la|une|de|pendant la|en) guerre|(?:les|des|aux|de) combats|le maquis|(?:la|sous la|de) torture|torturee?s?|en detention|(?:dans|a) la rue|sans[- ]abri|passeurs?|(?:le|du|au|sous l'|de l'|l'ancien) ?(?:ancien )?regime(?! (?:alimentaire|de travail|general|fiscal|indemnitaire|sans))|(?:la|une) (?:revolution|dictature|repression|rebellion|resistance)|insurrection|en exil|l'exil|(?:la|une|a la) mosquee|(?:l'|une )eglise|a la messe|le (?:culte|pelerinage|hadj|hajj|jeune)|la priere|psychiatre|psychologue|fauteuil roulant|belle[- ]famille|martyrs?|camps? de (?:refugies|deplaces|detention)|centre de (?:retention|detention)",
  '[وفبل]?(?:ال|لل)?(?:حرب|معركة|معارك|معتقل|معتقلات|سجن|تعذيب|نظام السابق|نظام البائد|مهرب|مهربين|مسجد|كنيسة|حج|عمرة|صلاة|انتفاضة|مخيم|شهيد|أسر|أسير|اختطاف|تهجير|نزوح|مشيمة|دورة الشهرية|إجهاض|طبيب (?:ال)?نفسي)|عذبت|جرحت|تعرضت (?:لل|ل)(?:تعذيب|عنف|اغتصاب|تمييز|اضطهاد|اعتقال|خطف|سجن)|(?:إلى )?أوروبا (?:ب|عن طريق|عبر)(?:ال)? ?\\p{L}+',
);
const ASKED_OF_A_PAST =
  /^(?:(?:and|so|also|please say|if so) )?(?:(?:how|why|when|where|what|with whom|who) )?(?:did|do|have|had|were|are|was|is|has) (?:you|your \p{L}+)(?!\p{L})|^(?:who|what|which \p{L}+) (?:is|was) your(?!\p{L})|^(?:(?:quand|comment|pourquoi|ou|combien de temps|si|et) )?(?:avez|aviez|allez|alliez|etes|etiez|vivez|viviez|dormez|faites|faisiez|frequentez|voyez|consultez|connaissez|recevez)[- ]vous(?!\p{L})|^vous (?:avez|etes|allez)(?!\p{L})/iu;
const ASKED_OF_A_PAST_IN_ARABIC = /^(?:و|ف)?(?:هل|متي|اين|لماذا|كيف|كم) /u;
/** The trade that has to do with such a thing: "Have you reported on the war?". */
const BY_TRADE = words(
  '(?:were|have|did) you (?:been )?involved in the (?:[\\p{L}-]+ ){0,4}project|(?:have|did|do|had) (?:you|your team) (?:(?:ever|previously|personally|also|already) ){0,8}(?:work(?:ed)?|report(?:ed)?|cover(?:ed)?|writ(?:e|ten)|wrote|publish(?:ed)?|teach|taught|research(?:ed)?|stud(?:y|ied)|design(?:ed)?|develop(?:ed)?|buil[dt]|manag(?:e|ed)|train(?:ed)?|document(?:ed)?|photograph(?:ed)?|film(?:ed)?|translat(?:e|ed)|coordinat(?:e|ed)|organi[sz]ed?|restored?|treat(?:ed)?|represent(?:ed)?|curated?|have (?:any )?(?:work |professional )?experience|know (?:about|of|how))',
  "(?:avez|aviez)[- ]vous (?:(?:deja|jamais|aussi) ){0,8}(?:travaille|couvert|redige|ecrit|publie|enseigne|etudie|realise|forme|gere|dirige|organise|coordonne|documente|traduit|photographie|filme|concu|developpe|restaure|soigne|represente|une experience|de l'experience)|connaissez[- ]vous",
  '(?:عملت|غطيت|كتبت|نشرت|درست|درست|بحثت|أدرت|نظمت|نسقت|وثقت|ترجمت|صورت|صممت|طورت|رممت|عالجت|مثلت|دربت|لديك (?:أي )?خبرة|لديك معرفة|تعرف|تتعامل|تعاملت|تدير|تنظم|تكتب|تغطي)',
);
const asksWhatOneWentThrough = (question: string): boolean =>
  (ASKED_OF_A_PAST.test(question) || ASKED_OF_A_PAST_IN_ARABIC.test(question)) &&
  CONTEXT.test(question) &&
  !BY_TRADE.test(question);

/* The family, and what only a life holds. */

const RELATIVES =
  "(?:(?:immediate |extended |own |late |biological )?(?:famil(?:y|ies)|parents?|father|mother|grand-?(?:father|mother|parents?)|ancestors|forefathers|forebears|husband|wife|spouse|brothers?|sisters?|siblings|sons?|daughters?|uncles?|aunts?|cousins?|relatives|children|household|in-laws)(?:'s)?)";
const RELATIVES_IN_FRENCH =
  '(?:famille|parents|pere|mere|grands?[- ](?:pere|mere|parents)s?|arriere[- ]grand[- ]\\p{L}+|ancetres|aieux|aieule?s?|mari|femme|epouse|epoux|conjointe?|freres?|soeurs?|fils|filles?|enfants?|oncles?|tantes?|cousine?s?|proches|belle[- ]famille)';
const ILLNESS =
  '(?:diabet(?:es|ic|e)|hepatitis(?: [abc])?|epilepsy|asthma|(?:\\p{L}+ )?cancer|tuberculosis|tb|hiv(?:/aids)?|aids|malaria|sickle[- ]cell(?: (?:disease|anaemia|anemia|trait))?|an(?:a)?emia|high blood pressure|hypertension|depression|heart (?:disease|condition|attack)|kidney (?:disease|failure|stones)|a stroke|allerg(?:y|ies)|leprosy|a hernia|migraines?|schizophrenia|bipolar disorder|ptsd|a miscarriage|an abortion|an? (?:health|medical|mental|psychiatric|physical|chronic|skin|breathing|heart) (?:problems?|conditions?|issues?|disorders?|illness(?:es)?)|(?:health|medical) (?:problems?|conditions?|issues?))';
const ILLNESS_IN_FRENCH =
  "(?:diabete|hepatites?(?: [abc])?|epilepsie|asthme|cancer|tuberculose|vih|sida|paludisme|drepanocytose|anemie|hypertension|tension|depression|insuffisance \\p{L}+|allergies?|lepre|hernie|migraines?|maladies?(?: \\p{L}+)?|(?:problemes?|soucis|ennuis) (?:de |d')(?:sante|coeur|dos|vue|audition|peau|reins)|troubles? (?:du |de la |de l'|de )?\\p{L}+|affections?(?: \\p{L}+)?|(?:traitement|suivi|probleme|antecedent)s? (?:medica(?:l|ux)|psychiatriques?|psychologiques?))";
const BENEFITS =
  '(?:unemployment|jobseekers?|disability|housing|child|family|sickness|welfare|state|social|government|old[- ]age|survivors?|martyrs?) (?:benefits?|allowances?|pensions?|grants?|aid|assistance|payments?|support)|zakat|sadaqah?|food (?:aid|rations?|stamps|vouchers|assistance)|cash (?:aid|assistance|transfers?)|a pension';
const LEADERS =
  '(?:(?:khalifa )?ha(?:f|ph)tar|(?:g|q|k)h?add?h?afi|(?:ben|bin) ali|bourguiba|bouteflika|tebboune|kais saied|ghannouchi|dbeibah?|dabaiba|dbeiba|sarraj|bashagha|siad barre|aidid|farma?ajo|ould (?:abdel aziz|taya|daddah|ghazouani)|muslim brotherhood|(?:the )?ikhwan|salafi(?:s|sts?)?|madkhalis?|islamic courts(?: union)?|libya dawn|fajr libya|operation dignity|karama|kataeb|kataib|jamahiriya|makhzen|(?:\\p{L}+ )?(?:unionists|rebels|thuwar)|(?:freres musulmans)|forces (?:armees )?(?:de haftar|du general \\p{L}+))';
const YOU =
  '(?:you|your (?:family|parents?|father|mother|relatives?))(?: (?:ever|also|personally|once|previously|really)){0,8}';
const LIFE = words(
  // The family, as whoever it is or whatever it did.
  `(?:is|are|was|were|did|do|does|has|have|had) (?:any(?:one| member)? (?:of|in) )?your ${RELATIVES}`,
  `(?:is|was|are|were|has|have|did) (?:any|a|some)?(?:one|body| member)s? (?:of|in|from) your ${RELATIVES}`,
  `(?:where|when|how|what|which \\p{L}+|who) (?:is|are|was|were|did|do|does) your ${RELATIVES}`,
  'your (?:ancestors|forefathers|forebears|ancestry|bloodline|lineage)|(?:which|what) lineage (?:are|is|do|does) (?:you|your)|lineage up to|name (?:all )?your lineage|descendants? of (?:an? )?(?:freed|slaves?|former|captives?|the prophet)',
  'your (?:\\p{L}+ )?(?:traditional|clan|tribal|lineage|family) (?:elders?|sultan|chief|sheikh|leader)|your (?:sultan|ugaas|garaad|sheikh|marabout|imam)',
  '(?:votre|vos) (?:propres? )?' +
    RELATIVES_IN_FRENCH +
    '(?: (?:est|sont|etait|etaient|a|ont|avait|avaient|vit|vivent|vivait|vient|viennent|fut|possede)(?!\\p{L})|[^.?!]{0,60}[- ](?:il|elle|ils|elles|t[- ](?:il|elle|on))(?!\\p{L}))',
  `(?:avez|aviez)[- ]vous (?:encore |toujours |aussi )?(?:de la famille(?=$| (?:dans|a|au|aux|en|chez|sur|qui|parmi|proche)(?!\\p{L}))|de la parente|des ${RELATIVES_IN_FRENCH}|une? (?:parent|proche|frere|soeur|membre de (?:votre|la) famille|oncle|cousin|fils|fille|pere|mere)e?)`,
  '(?:vos|votre) (?:ancetres|aieux|lignee|ascendance|arch|aarch|caste|confederation(?: tribale)?|fraction)|(?:quel(?:le)?s?|de quel(?:le)?|a quel(?:le)?) (?:est (?:votre|le nom de votre) )?(?:arch|aarch|confederation tribale|lignee|caste|ethnie|zaouia|zawiya|tariqa|confrerie|fraction)|confederation tribale',
  // Arms, a side and its leaders.
  `${YOU} (?:carry|carried|bear|borne|bore|take up|taken up|took up|use|used|own|fire|fired) (?:an? |any |your )?(?:weapons?|arms|guns?|rifles?|firearms?)(?=$| (?:in (?:\\d|the (?:war|revolution|uprising|conflict))|during the|against|for (?:an? |the )(?:group|militia|movement)))`,
  `${YOU} (?:fight|fought) (?:in|for|with|alongside|against|on|under) (?:(?:the|an?|any|your) ){0,8}(?:\\p{L}+ )?(?:war|army|forces?|groups?|militias?|rebels?|regime|front|revolution|uprising|side|\\d{4}|${LEADERS})`,
  `${YOU} (?:serve|served|enlist|enlisted|enrolled?|join|joined|defect|defected|desert|deserted)(?: (?:in|with|under|for|from|to))? (?:(?:the|an?|any|general) ){0,8}(?:${LEADERS}|(?:\\p{L}+ )?rebel \\p{L}+)`,
  `(?:did|do|have|were|are|was) ${YOU}(?: \\p{L}+){0,3} (?:defected?|deserted?) from`,
  `(?:did|do|have|were|are|would) ${YOU}(?: (?:a|an|the|supporters?|members?|fans?|part|of|in|with|under|for|to|loyal|support(?:ed)?|vote[d]?|follow(?:ed)?|work(?:ed)?|admire|side[d]?|close|linked|general)){0,8} ${LEADERS}`,
  `(?:avez|etes|etiez|aviez|soutenez|souteniez|suivez|votez)[- ]vous(?: (?:deja|ete|soutenu|servi|vote|combattu|suivi|travaille|rejoint|pour|avec|sous|chez|de|du|des|les?|la|general|proches?|partisane?|membres?|contre|regime)){0,8} ${LEADERS}`,
  "avez[- ]vous (?:(?:deja|jamais|un jour|vous[- ]meme) ){0,8}(?:(?:participe|pris part|contribue|assiste) a (?:la|une) (?:revolution|guerre|insurrection|rebellion|revolte|soulevement)|porte (?:les|des|une) armes?|pris les armes|fait (?:la guerre|la revolution|le maquis|de la resistance)|combattu|milite|deserte|servi (?:dans|sous|avec|pour) (?:l'armee|les forces|la garde|la police|les drapeaux|la gendarmerie|les far|l'anp|un regime|le regime))",
  '(?:have|did) you (?:(?:ever|once) )?(?:desert|deserted|defect|defected|surrender|surrendered|mutiny)$',
  // Leaving and crossing.
  `${YOU} (?:leave|left|lose|lost|abandon|abandoned|evacuate|evacuated) your (?:home|house|homeland|village|land|hometown|country|town)(?=$| (?:because|due|during|after|when|in|to|for|as|behind|by|at)(?!\\p{L}))`,
  `${YOU} (?:cross|crossed) (?:the )?(?:mediterranean|sea|desert|sahara|border|red sea)|(?:come|came|arrive|arrived|travel|travell?ed|cross|crossed|get|got) (?:\\p{L}+ ){0,4}by (?:boat|smugglers?|raft)|${YOU} (?:emigrated?|immigrated?|seek|sought|apply for|applied for|granted) (?:asylum|illegally|irregularly|clandestinely|as an? )`,
  'avez[- ]vous (?:(?:deja|jamais|un jour|vous[- ]meme|du) ){0,8}(?:emigre|immigre|migre (?!vers|de|des|un|une|la|le)|fui|quitte (?:votre|le|la|vos) (?:maison|foyer|pays|region|ville|village|domicile|terre|terres|famille)|perdu (?:votre|vos|un|une|des) (?:maison|foyer|logement|domicile|terres?|biens|papiers|proche|parent|enfant)s?|traverse (?:la (?:mediterranee|mer|frontiere)|le (?:desert|sahara)|les frontieres))',
  '(?:which|what) (?:\\p{L}+ )?(?:people|famil(?:y|ies)|nation|house) (?:are|do|were|did) you (?:descend|descended|come|born|belong|from)|(?:descendez|descendiez)[- ]vous',
  'how did you (?:ever )?(?:enter|reach|get (?:in)?to|come to|arrive in|cross into) (?:europe|italy|spain|malta|greece|france|germany|the (?:country|uk|eu|us|united (?:states|kingdom)))',
  // Health.
  'is your (?:hearing|eyesight|sight|blood pressure|weight|height|skin|heart|period)',
  `(?:do|did|have|are|were|has|had) ${YOU} (?:(?:got|had|suffering from|suffer from|suffered from|living with|treated for|tested for|diagnosed with|carry|carrying|any|other|known|have|a history of|history of) ){1,8}${ILLNESS}(?=$| (?:or|and|which|that|at|now|in|requiring|we|if))`,
  '(?:do|did|have|are) you (?:(?:ever|currently|regularly|still|also|habitually) ){0,8}(?:chew(?:ed)?|smok(?:e|ed|ing)|drink|drinking|us(?:e|ed|ing)|tak(?:e|ing)|taken|consum(?:e|ed|ing)|on) (?:(?:any|some|regular|prescribed|prescription|daily|illegal|recreational|a lot of|chewing) ){0,8}(?:khat|qat|miraa|jaad|tobacco|cigarettes?|shisha|alcohol|drugs|cannabis|hashish|tramadol|medications?|medicines?|insulin|antidepressants|contracepti\\p{L}+)(?=$| (?:or|and|for|daily|regularly|now))|do you (?:smoke|drink)(?=$| (?:or|and|regularly)(?!\\p{L}))',
  `${YOU} (?:had|have|need|needed|undergone?) (?:an? |any |major |recent ){0,8}(?:surgery|surgeries|operations?|transplants?|c-section)(?=$| (?:in the (?:last|past)|recently|or|and|before))|(?:undergone|had|have|been through|subjected to|experienced) (?:female )?(?:fgm|genital (?:mutilation|cutting)|excision|circumcision|infibulation)`,
  `(?:avez|aviez|souffrez|souffriez)[- ]vous (?:(?:deja|jamais|eu|souffert|actuellement) ){0,4}(?:(?:une?|des|du|de|le|la|les|autres?) |[ld]' ?){0,6}${ILLNESS_IN_FRENCH}(?=$| (?:en cours|ou|et|connue?s?|chroniques?|particuli\\p{L}+|a signaler|necessitant|qui))`,
  "(?:suivez|prenez|suiviez|preniez)[- ]vous (?:(?:actuellement|un|une|des|regulierement|encore|du) ){0,8}(?:traitements?|medicaments?|therapie|insuline|contraception)|avez[- ]vous (?:(?:deja|jamais) ){0,8}subi (?:(?:une?|des) |l' ?){0,3}(?:excision|operation|intervention chirurgicale|chirurgie|greffe|circoncision|torture|violences?|discriminations?|sevices|viol|avortement)|votre etat de sante|(?:souffrez|souffriez)[- ]vous|(?:mangez|consommez|machez|buvez)[- ]vous (?:(?:du|des|le|la|de) |l' ?){0,4}(?:khat|qat|alcool|tabac|drogues?|cannabis|chicha)",
  '(?:khat|qat|drug|drinking|smoking|gambling) habits?|(?:fumez|buvez|priez|jeunez)[- ]vous(?=$| (?:du|de|la|le|regulierement|souvent|encore|ou|et)(?!\\p{L}))',
  // What is spoken at home tells a people; what somebody speaks doesn't.
  "(?:speak|spoken|language|languages|parlez[- ]vous|parlee?s?|langues?)(?: [\\p{L}/'-]+){0,4} (?:at home|in your (?:home|family|household)|with your (?:family|parents|children)|a la maison|en famille|chez vous|avec votre famille|dans votre (?:famille|foyer))",
  '(?:is|was) (?:amazigh|tamazight|berber|kabyle|tachelhit|tarifit|hassaniya|somali|maay|af-maay|tebu|tuareg|pulaar|soninke|wolof) your (?:native|mother|first|home) (?:language|tongue)',
  '(?:card|passport|papers?|documents?) of the (?:sahrawi|saharawi) (?:arab democratic )?republic|carte (?:de la |du )?(?:rasd|republique sahraouie)',
  // Coming back, and an office held under a regime.
  `(?:when|why|how|where) (?:did|do) you (?:return|come back|came back|flee|leave) (?:home )?(?:from|to) (?:the )?(?:diaspora|exile|abroad as|refuge|asylum)|${YOU} (?:hold|held|have|had|occupy|occupied|take|took|accept|accepted) (?:an? |any |the )?(?:post|office|position|rank|role|job) (?:under|in|with) (?:(?:the|general|colonel) ){0,8}(?:former |old |previous )?(?:regime|${LEADERS})`,
  // Faith, as what somebody follows.
  '(?:which|what) (?:\\p{L}+ )?(?:sufi|religious|spiritual|islamic)(?: \\p{L}+){0,3} (?:do|are|is|did) (?:you|your)|(?:which|what) (?:madhh?ab|tariqa|school of (?:law|jurisprudence|thought in islam)|imam|marabout|saint) (?:do|are|is|did) (?:you|your)|(?:your|follow an?|follow any) (?:madhh?ab|tariqa|sufi (?:order|brotherhood|path|sheikh))',
  '(?:suivez|pratiquez|frequentez)[- ]vous (?:(?:une?|la|le|les|quel(?:le)?) ){0,8}(?:confrerie|tariqa|zaouia|marabout|religion|islam|mosquee|eglise|rite|jeune|culte)|(?:quel(?:le)?) (?:confrerie|tariqa|marabout|cheikh|zaouia) (?:suivez|frequentez)',
  // Public help.
  `(?:do|did|have|are) you (?:(?:currently|ever|still|also|been|on|now|any) ){0,8}(?:(?:receiv(?:e|ed|ing)|get|getting|draw(?:ing)?|claim(?:ed|ing)?|collect(?:ing)?|live on|living on|rely on|depend on) )?(?:(?:any|an?|the|monthly|regular) ){0,8}(?:${BENEFITS})(?=$| (?:or|and|from|of|for|in|at|now|under|because)(?!\\p{L}))`,
  "(?:recevez|receviez|vivez|dependez)[- ]vous (?:(?:actuellement|deja|encore|une?|des|de|du|les?|la) |[ld]' ?){0,6}(?:allocations?|pensions?|aides? (?:sociales?|de l'etat|alimentaires?|financieres?)|bourse(?: sociale)?|indemnites? (?:de |d'|journalieres)\\p{L}*|minimum vieillesse|rsa|ramed|amo|tadamon|zakat|retraite)",
);
const FAMILY_IN_ARABIC =
  '(?:عائلت|أسرت|والد|والدت|والدي|والدا|أبو|أبي|أم|أجداد|جد|جدت|أسلاف|زوج|زوجت|أخو|أخت|إخوت|أقارب|أقربائ|أولاد|أبنائ|أبناؤ|أبناء|عم|خال|ذوي)(?:ك|كم)';
const LEADERS_IN_ARABIC =
  '(?:(?:ال)?(?:مشير )?حفتر|(?:ال)?قذافي|بن علي|بورقيبة|بوتفليقة|تبون|قيس سعيد|(?:ال)?غنوشي|(?:ال)?دبيبة|(?:ال)?سراج|سياد بري|ولد (?:عبد العزيز|الطايع|داداه|الغزواني)|(?:ال)?إخوان(?: (?:ال)?مسلمين)?|فجر ليبيا|عملية (?:ال)?كرامة|(?:ال)?محاكم (?:ال)?إسلامية|(?:ال)?سلفيين|(?:ال)?سلفية|(?:ال)?مداخلة|(?:ال)?مخزن|(?:ال)?ثوار|(?:ال)?متمردين)';
const LIFE_IN_ARABIC = words(
  // "Your father", "your family", in a question.
  `[وفبل]?${FAMILY_IN_ARABIC}`,
  '(?:هل|لماذا|متى|لمن) (?:انتخبت|صوتت)|لهجتك|(?:تنحدر|تنحدرين|ينحدر|أصلك|أصولك|نسبك|سلالتك|جذورك|سلفك|عرقك|لونك|طبقتك|طريقتك الصوفية)',
  '(?:أي|ما|ما هو|ما هي|من أي|إلى أي) (?:ال)?(?:عرش|فخذ|بطن|سلالة|طريقة صوفية|زاوية|مذهب|طائفة|عرق|إثنية)',
  `(?:خدمت|قاتلت|حاربت|ناضلت|عملت|كنت|تقاتل|تخدم|شاركت)(?: (?:يوما|من قبل))? (?:مع|في|ضمن|لدى|تحت|إلى جانب|ضد) (?:(?:ال)?قوات|(?:ال)?كتائب|(?:ال)?ميليشيات|(?:ال)?جبهات?|(?:ال)?حرب|(?:ال)?معارك|${LEADERS_IN_ARABIC})`,
  `(?:هل|علاقتك|رأيك|تدعم|دعمت|أيدت|تؤيد|تناصر|ناصرت|صوتت|تتبع)(?: \\p{L}+){0,3} [بل]?${LEADERS_IN_ARABIC}`,
  '(?:هاجرت|هاجرتم|لجأت|عبرت (?:ال)?(?:بحر|صحراء|حدود|متوسط)|ركبت (?:ال)?(?:قارب|بحر)|(?:فقدت|خسرت|تركت|غادرت|هجرت)(?: من)? (?:بيتك|منزلك|دارك|أرضك|بلدك|قريتك|مدينتك|وطنك|منازلكم|أحد|أفراد|قريبا?|أهلك|موطنك)|هجرت قسرا|هجرت من)',
  '(?:أجريت|أجريتم|خضعت|خضعتم|ستجري)(?: (?:ل|أي|لأي|لعملية|سابقا|من قبل)){0,8} ?(?:عملية|عمليات|جراحة|(?:ل)?ختان|زراعة (?:كلى|كبد|قلب))(?=$| (?:جراحية|قلب|ختان|خلال|في (?:ال)?(?:قلب|عين|ظهر)|مؤخرا))',
  '(?:تتناول|تأخذ|تتعاطى|تستعمل)(?: (?:أي|حاليا|بانتظام)){0,8} (?:ال)?(?:دواء|أدوية|علاج|علاجا|مخدرات|حبوب|كحول|مسكرات|أنسولين)|(?:تمضغ|تخزن|تتعاطى|تستهلك) (?:ال)?قات|(?:هل )(?:تدخن|تدخنين|تشرب (?:ال)?(?:خمر|كحول))',
  '(?:لديك|عندك|تعاني|تعانين|تشكو|أصبت)(?: (?:من|أي|ب|حاليا|سابقا)){0,8} [ب]?(?:ال)?(?:سكري|سكر|سرطان|ربو|صرع|سل|ضغط (?:ال)?دم|(?:التهاب )?(?:ال)?كبد(?: (?:ال)?وبائي)?|فقر (?:ال)?دم|قلب|كلى|حساسية|اكتئاب|إيدز|ملاريا|مشاكل? صحية|مشكلة صحية|حالة صحية)|(?:حالتك|وضعك) الصحية?|صحتك(?! المهنية)',
  '(?:تتقاضى|تستفيد|استفدت|تتلقى|تلقيت|تحصل|حصلت|تستلم|تقبض)(?: (?:على|من|حاليا|أي)){0,8} (?:ال)?(?:منحة|معاش|إعانة|إعانات|مساعدات?|بطالة|تقاعد|دعم (?:ال)?(?:اجتماعي|حكومي)|زكاة|راتب (?:ال)?(?:تقاعدي|شهيد))(?! (?:دراسية|بحثية|تدريبية|لمشروع))',
);

/** Longer than any question a form asks. What is longer is the person's, and never reaches the patterns above. */
const LONGEST_QUESTION = 600;
/** Where one question of a label ends; a comma may also part the choices of one, and each is read by itself. */
const ENDS = /[?!;:؟؛()[\],،|"«»\n]+|\.(?!\d)|\s[\u2013\u2014-]+\s/u;
/** "marié(e)", "sahraoui·e": an ending, not a second question. */
const ENDING = /(?<=\p{L}{2})[·•.(]-?(?:e|ne|es|s|te|se|le|ve|rice|trice|euse)\)?(?!\p{L})/giu;

/**
 * Whether a label asks who the person is, or of their family, health or past, however it names it: no model writes an
 * answer. With `keeping`, only what is never kept for the next form either (`KEPT` is).
 */
export const asksOfOneself = (text: string, keeping = false): boolean => {
  const readings = new Set(
    foldedReadings(
      text
        .normalize('NFKC')
        .replace(ENDING, '')
        .replace(/[\n\r]+/gu, ' ; '),
    ).map(spelled),
  );
  for (const reading of readings)
    for (const part of withoutOtherMeanings(reading).split(ENDS)) {
      const question = part.replace(/\s+/gu, ' ').trim();
      if (question.length < 4) continue;
      if (question.length > LONGEST_QUESTION) return true;
      if (
        asksWhatOneIs(question, keeping) ||
        asksWhatOneBelongsTo(question) ||
        asksWhatOneWentThrough(question) ||
        LIFE.test(question) ||
        LIFE_IN_ARABIC.test(question)
      )
        return true;
    }
  return false;
};
