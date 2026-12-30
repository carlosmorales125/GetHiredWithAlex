/**
 * Set phrases that hold a word for a person's past and can only mean something else: a kitchen brigade, the digital
 * revolution, a master/slave database, the return on an investment. They are taken out of a text before topics are
 * looked for, so whatever else the label holds still counts ("your kitchen brigade and your clan").
 *
 * A phrase belongs here only if no sentence about somebody's life could hold it. Where the words alone could be a life
 * ("the Modern Slavery Act", "host communities near our mine", "the repatriation of expatriates"), the phrase starts
 * with the work done on it, and nothing but listed words may stand inside one: "returnees after long exile" stays.
 * Every repetition is bounded and its words part at a space, so no text makes these patterns slow.
 *
 * Written as `foldedReadings` leaves a text: no accents, no hamzas. This file loads nothing, since the files that read it
 * load each other. Written by hand; no speaker of Arabic or French checked it.
 */
const any = (...patterns: readonly string[]): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${patterns.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

const IDENTITY =
  '(?:okta|saml|sso|oidc|oauth|ldap|scim|mfa|entra(?: id)?|azure ad|active directory|adfs|auth0|keycloak|onelogin|jumpcloud|cognito|google workspace|shibboleth)';
const LEAVE = '(?:(?:maternity|paternity|parental) leaves?|(?:a )?career breaks?)';
const MACHINE =
  '(?:databases?|replication|replicas?|architecture|configurations?|setups?|nodes?|process(?:es)?|clusters?|devices?|topology|servers?)';
const GAME = '(?:mobile|online|video|browser|multiplayer|board)';
const BUSINESS_CHANGE =
  '(?:merger|layoffs?|restructuring|reorgani[sz]ation|acquisition|downsizing|automation|outsourcing)';
const PHRASES = any(
  // Slavery as a law and a check on suppliers, and as a word for machines.
  '(?:(?:know|knowledge|understanding|awareness) (?:about|of)|familiar with|compl(?:y|ied|ying|iance) with|implement(?:ed|ing)?) (?:the )?(?:uk |australian )?modern slavery act(?: \\d{4})?',
  'modern slavery (?:statements?|audits?|auditing|compliance|polic(?:y|ies)|due diligence|risk assessments?|questionnaires?|in (?:global |complex )?supply chains)',
  '(?:suppliers?|supply chains?|vendors?|contractors?) (?:for|against|on) modern slavery',
  `master ?[/-] ?slave(?: ${MACHINE}){0,3}|master(?: |s? and | to )slaves?(?: ${MACHINE}){1,3}`,
  'slave (?:databases?|nodes?|process(?:es)?|replicas?|servers?|drives?|cylinders?|devices?|controllers?|clocks?)',
  '(?:replication|architecture|configuration|mode) maitres?[ /-]esclaves?|(?:bases?|noeuds?|serveurs?|cylindres?|replicas?|processus|horloges?) esclaves?',
  // Identity providers and development plans.
  `idps? (?:such as|like|including|e\\.?g\\.?|and|or|,|/|with|comme|tels? que|secure with|integrations? with) ${IDENTITY}(?:(?:,| and| or|/) ?${IDENTITY}){0,5}|${IDENTITY} (?:and |or |as an? |/ ?)?idps?`,
  `idps? (?:have you|did you|do you|has your team|did your team) (?:integrated?|configured?|used?|set up|connect(?:ed)?|deploy(?:ed)?|federated?|migrated?|manag(?:e|ed)|support(?:ed)?)(?: (?:with|via|through|over|using))? ${IDENTITY}`,
  'identity providers? \\(? ?idps? ?\\)?|idps? \\(? ?identity providers? ?\\)?|idps? (?:initiated (?:sso|login)|metadata|federation)',
  '(?:individual|personal|professional) (?:professional |learning )?development plans? \\(? ?idps? ?\\)?|idps? \\(? ?(?:individual|personal) development plans? ?\\)?',
  // Brigades of cooks and of firefighters.
  "(?:kitchen|cooks?'?|chefs?'?|restaurant|dining|fire|first aid) brigades?(?: system)?|brigades? (?:de |d'|des |of )(?:la |the )?(?:cuisine|cuisiniers?|cooks|chefs|restaurant|pompiers|sapeurs[- ]pompiers|\\d+ (?:cooks|chefs|cuisiniers|commis))|brigades? en cuisine",
  '(?:(?:what|which) )?brigades?(?: systems?)? (?:did|do|have) you (?:lead|led|run|ran|manage|managed|train|trained|head|headed|use|used) in (?:(?:the|an?|your) )?(?:hotel |restaurant )?(?:kitchen|restaurant|dining room)',
  '(?:quelle )?brigade avez[- ]vous (?:dirigee?|geree?|encadree?|formee?|menee?) en cuisine',
  'كتيبة (?:ال)?(?:طهاة|مطبخ|طباخين)',
  // Revolutions of an industry. Not a green or a quiet one, nor one "in your sector", which may be a quarter of a town.
  '(?:digital|industrial|technological|technology|tech|ai|artificial intelligence|data|mobile|information|cloud|e-?commerce|fintech) revolutions?',
  "revolutions? (?:(?:numerique|industrielle|technologique|digitale|informatique|scientifique|copernicienne)s?|(?:de |du |des |d')(?:l'|la )?(?:ia|intelligence artificielle|numerique|digital|donnees|industrie|cloud|e-?commerce|impression 3d))(?: \\d\\.\\d)?|revolutions? (?:de |des |dans )(?:vos|votre|nos|notre|leurs?) (?:process(?:us)?|methodes?|outils?|metiers?)|revolutions? in (?:your|the|our) (?:industry|profession)",
  '(?:[وفبلك]?(?:ال|ل)?ثورة|[وفبلك]?ثورات) (?:ال)?(?:رقمية|صناعية(?: (?:ال)?(?:اولي|ثانية|ثالثة|رابعة|خامسة|جديدة))?|تكنولوجية|تقنية|معلوماتية|معلومات|ذكاء (?:ال)?اصطناعي|بيانات)',
  // Going back to work, bringing people and money home, and what an investment gives.
  `returnees? (?:after|from|back from|following|coming back from) ${LEAVE}|returnees? to the (?:workplace|office)|returnee (?:program(?:me)?s?|internships?|schemes?) for (?:parents|mothers|women|professionals) (?:(?:after|on|from) ${LEAVE}|back at work)|(?:maternity|parental) leave returnees?|career break returnees?`,
  '(?:experience (?:with|in|of)|manag(?:e|ed|ing)|organi[sz](?:e|ed|ing)|coordinat(?:e|ed|ing)|handl(?:e|ed|ing)|plan(?:ned|ning)?) (?:the |an? )?(?:repatriation (?:of|for) (?:the |our |an? )?(?:expat(?:riate)?s?(?: (?:employees?|staff|assignees?))?|assignees?)|(?:expat(?:riate)?|assignee) repatriations?)',
  '(?:repatriation of (?:funds|profits|capital|dividends|earnings|cash)|(?:profit|cash|capital) repatriation)',
  "(?:gere|organise|coordonne|pilote|supervise|planifie|gestion|gerez[- ]vous|organisez[- ]vous) (?:du |le |les |des |un )?rapatriements? (?:sanitaires?|medica(?:l|ux)|(?:de |d'|des )(?:expatries?|salaries?|collaborateurs?))|rapatriements? (?:de |des |du )(?:fonds|capitaux|benefices|dividendes|devises|donnees)",
  // Not "عائد مالي", also a Malian who came back, nor "عائد من", but for the gain of an investment.
  '[وفبلك]?(?:ال|لل|ل)?(?:عايد|عوايد|عايدات) (?:(?:علي |من )?(?:ال)?(?:استثمار|استثمارات)|علي (?:ال)?(?:مبيعات|حملة|حملات|تسويق|اعلان|اعلانات|حقوق الملكية|اصول|راس المال|انفاق)|(?:ال)?(?:مادي|مادية|سنوي|سنوية|متوقع|متوقعة|استثماري|استثمارية))',
  // People moved by their company.
  `displaced (?:teams?|staff|workforce|workers|employees|colleagues|departments?) (?:after|during|by|following|because of) (?:(?:an?|the|your) )?(?:recent |major |big |company )?${BUSINESS_CHANGE}`,
  "(?:collaborateurs?|collaboratrices?|salariee?s?|employee?s?|equipes?|personnel) deplacee?s? (?:(?:apres|suite a|lors de?) ?(?:une |la |l'|d')?(?:une )?(?:fusion|restructuration|reorganisation)|en mission|sur (?:un |les |des )chantiers?)|ger(?:ez[- ]vous|er) (?:un |une |des |vos |les )(?:collaborateurs?|collaboratrices?|salariee?s?|employee?s?|equipes?) deplacee?s?",
  // Neighbors of a site, and groups in games and agile teams.
  '(?:support(?:ed|ing)?|engag(?:e|ed|ing) with|work(?:ed|ing)? with|consult(?:ed|ing)?(?: with)?|relations with) (?:the |our |your )?host communities (?:near|around|next to|close to|along) (?:(?:our|the|an?|your) )?(?:mines?|sites?|plants?|projects?|quarr(?:y|ies)|pipelines?|wells?|dams?|refiner(?:y|ies)|wind farms?|factor(?:y|ies))',
  '(?:squads?|chapters?|guilds?|guildes?)(?:(?:,| and| or| et| ou|/|&) ?(?:les |des |the )?(?:squads?|chapters?|chapitres?|guilds?|guildes?)){0,3}(?:,| and| or| et| ou|/| &) ?(?:les |des |the |vos |your )?(?:tribus?|tribes?)|(?:tribus?|tribes?)(?:,| and| or| et| ou|/| &) ?(?:les |des |the )?(?:squads?|chapters?|guilds?|guildes?)',
  '(?:agile|scrum|spotify|product|engineering|delivery|platform) tribes?|tribus? (?:agiles?|spotify|produits?|tech)',
  `clan[- ](?:features?|chat|leaderboards?|mechanics|tags?|based (?:rpg|game|gameplay|mmo)(?: design)?)|clans? in (?:our|an?|the|your) (?:${GAME} )?games?|(?:gaming|esports?) clans?|clans? you (?:managed|moderated|ran|built|led) in an? (?:${GAME} )?game`,
  // The organization, never an amnesty.
  '(?:work(?:ed|ing)?|do|role|learn(?:ed)?|volunteer(?:ed|ing)?|intern(?:ed|ing|ship)?) at amnesty(?=$| ?[?.!])|amnesty international',
);

/** A folded text without them. */
export const withoutOtherMeanings = (text: string): string => text.replace(PHRASES, ' ');
