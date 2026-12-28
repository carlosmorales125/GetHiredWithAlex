import type { CountryCode } from '../../shared/countries/schema';

/**
 * How personal questions are read on the forms of the eleven English-speaking countries of the Pacific
 * (`en-fj-pg-sb.ts`, `en-ws-to-tv-ki.ts`, `en-nr-mh-fm-pw.ts`): a personal word counts anywhere in a label, each
 * question of a label is read by itself, and only a label that clearly asks about work alone is let off.
 */
export const PACIFIC: ReadonlySet<CountryCode> = new Set([
  ...['FJ', 'PG', 'SB'],
  ...['WS', 'TO', 'TV', 'KI'],
  ...['NR', 'MH', 'FM', 'PW'],
]);
/** Their entries of bare words ("tuberculosis", "clan", "church"), ordinary on other countries' forms. */
export const PACIFIC_WORDS: ReadonlySet<string> = new Set([
  'melanesian-own-life',
  'pacific-personal-words',
  'north-pacific-words',
]);

/** As read here: plain apostrophes, a christian name only a first name, "100 TB" of data no illness. */
export const plain = (label: string): string =>
  label
    .normalize('NFKC')
    .replace(/[’‘`´]/gu, "'")
    .replace(/(?<!\p{L})christian (?=names?(?!\p{L}))/giu, 'first ')
    .replace(/(?<!\d)\d{1,3} ?TB(?!\p{L})|\((?:in )?TB\)/gu, ' ');
/** Words for a person's own health and injuries, which no draft is asked for while the job's country is unknown. */
const OWN_HEALTH =
  /(?<!\p{L})(?:illness(?:es)?|(?:un)?vaccinated|vaccination status|tuberculosis|tb|hepatitis|malaria|betel ?nuts?|buai|pregnan(?:t|cy)|work(?:er|men|man)s?(?:'s|')? comp(?:ensation)?|injury compensation)(?!\p{L})/iu;
/**
 * More of the person's own life, for all eleven: their three word lists don't hold the same words. Each counts
 * anywhere in a label on their forms, unless the label plainly asks about work.
 */
const OWN_LIFE = new RegExp(
  `(?<!\\p{L})(?:${[
    // Health and injuries.
    'injur(?:y|ies|ed)|diabet(?:es|ic)|surger(?:y|ies)|x-?rays?|gout|back (?:problems?|pain)|prescri(?:ption|bed)(?: medicines?| medications?)?|expecting a baby|jabbed|heart (?:disease|condition|problems?)|vaccines?|vaccinations?|acc (?:payments?|claims?)|nuclear tests?|(?:your|own) (?:own |general |physical |mental )?health',
    // Belief.
    'god|jesus|christ|testimony|bishop|assembl(?:y|ies) of god|efks|lds|congregational|christian (?:walk|life|faith)',
    // Courts, police and debts.
    '(?:domestic )?violence orders?|in custody|(?:been|gone|taken) to court|court (?:orders?|cases?|proceedings)|police (?:ever )?(?:questioned|arrested|charged)|outstanding fines|garnishments?|child support|defaulter|(?:have|owe) (?:a|any) loans?|(?:your|outstanding|student) loans?',
    // Where they and their family are from, and who they are.
    'clans?|(?:originally|family) (?:come|comes|are|is)?(?: from)?|call home|customary landowners?|fakaleiti|bougainville crisis',
    "fa'?afafine",
    '(?:your|of your) (?:spouse|parents?|partner|husband|wife|mother|father)',
  ].join('|')})(?!\\p{L})`,
  'iu',
);
/**
 * "How do you handle illness on your team?", "Describe a time you testified in court": one clause, of a job. Never
 * "Have you…" or "Can you…", which ask what happened to the person: "Have you been injured at your workplace?".
 */
const HOW_YOU_WORK =
  /^(?:please )?(?:how (?:would|do|did|can) you|what is your experience|describe (?:your (?:research|work|approach)|how you)|(?:tell us about|describe) a time you)(?!\p{L})[^?.!;:,\n]*[?.!]?$/iu;
/** A word that only a job gives such a question. */
const OF_A_JOB =
  /(?<!\p{L})(?:team|staff|crew|workers?|workplace|patients?|clients?|customers?|students?|pupils|cases?|screening|research|clinics?|wards?|campaigns?|data|databases?|storage|testified|reports?|sites?)(?!\p{L})/iu;
/** What makes it about the person after all: "How do you manage your diabetes?", "a time you had TB". */
const OF_THEIR_OWN =
  /(?<!\p{L})(?:my|own|yourself|while|when|during|despite|after|you (?:ever |previously |recently |personally |already |also |yourself )?(?:had|have|suffer\p{L}*|were|are|been|get|got|caught|contracted|sustained|received?|needed|took|taken|underwent|undergone|injured?|hurt|become|became|developed?|survived?|recover\p{L}*|owed?|claimed)(?!\p{L})|your (?!team|staff|crew|work(?!\p{L})|workplace|research|approach|experience|patients|clients|students|site|company|organi[sz]ation))/iu;
const asksHowTheyWork = (text: string): boolean =>
  HOW_YOU_WORK.test(text.trim()) && OF_A_JOB.test(text) && !OF_THEIR_OWN.test(text);
/** What each of the eleven leaves to the person, whichever of the three word lists its pack has. */
export const asksPacificLife = (label: string): boolean => {
  const text = plain(label);
  if (asksOnlyAboutWork(label)) return false;
  return OWN_HEALTH.test(text) || (OWN_LIFE.test(text) && !asksHowTheyWork(text));
};
/** A question put to the person of themselves, as a form with no known country may ask it. */
const OF_YOU =
  /^tell us about your |(?:^|[.?!:;\n] *)(?:are|do|did|have|has|were|was|is|which|what|who|where) (?:\p{L}+ ){0,2}(?:you|your)(?!\p{L})/iu;
/** An injury or an operation of the person's own, however the question starts. */
const OWN_INJURY =
  /(?<!\p{L})(?:you (?:ever |previously |recently |personally |already |also |yourself )?(?:(?:been|get|got|were|are) (?:\p{L}+ )?injured|injured?|hurt)|you (?:ever |previously |recently |personally |already |also |yourself )?(?:had|have|sustained|suffered|received) (?:an? |any )?(?:[\p{L}-]+ )?(?:injur(?:y|ies)|surger(?:y|ies))|can you [^?.!]*with an? (?:[\p{L}-]+ )?injury)(?!\p{L})/iu;
/** Whether a question with no known country may ask about the person's own health, or their own life outright. */
export const mayAskOwnHealth = (label: string): boolean => {
  const text = plain(label);
  if (asksOnlyAboutWork(label) || asksHowTheyWork(text)) return false;
  return (
    OWN_HEALTH.test(text) || OWN_INJURY.test(text) || (OF_YOU.test(text) && OUTRIGHT.test(text))
  );
};
/** The few of them that are never about work in a question put to the person. */
const OUTRIGHT =
  /(?<!\p{L})(?:diabetic|gout|back problems|expecting a baby|jabbed|heart disease|acc payments|your (?:own )?(?:physical |mental )?health|believe in god|clans? (?:does|do|are|is)|what clan|lds church|congregational christian church|in custody|garnishments?|child support|domestic violence order|doses of)(?!\p{L})/iu;

/** Work, said at the very start: "Describe your experience with…", "Do you have experience in…". */
const WORK_FRAME =
  /^(?:(?:please )?(?:describe|summari[sz]e|outline|tell us about) (?:your|any) experience|what is your experience|do you have (?:any )?experience|experience) (?:in|with|of|treating|teaching|handling|managing) (?<what>.+)$/iu;
/** Patients by their illness: "patients with diabetes", "patients who have been treated for cancer". */
const PATIENTS_BY_ILLNESS =
  /(?<!\p{L})(?<who>patients|clients) (?:with|who (?:have|had|are|were)(?: been)? (?:treated for|diagnosed with|living with)|living with)(?: (?!(?:you|your|yours|yourself|my|mine|our|own|the|a|same|personal|family|and|or|while|when)(?!\p{L}))[\p{L}\p{N}-]+){1,3}$/iu;
/** The same with words that can't be about the person's own care: a job, years of it, or a program they ran. */
const PLAINLY_WORK =
  /^(?:(?:please )?(?:describe|tell us about) your work (?:in|with|on)|(?:work |professional )?experience working (?:in|with|on)|(?:(?:please )?(?:describe|summari[sz]e|outline|tell us about) (?:your|any)|do you have (?:any )?) ?(?:experience (?:processing|handling|administering|managing)(?= (?:\p{L}+ ){1,3}claims$)|(?:work|professional) experience (?:in|with)|experience working (?:in|with|on))|(?:how many )?years of (?:(?:work|professional) )?experience(?: do you have)? (?:in|with)|have you (?:ever )?(?:worked (?:in|with|on|for)|represented|taught|(?:managed|run|led|coordinated)(?= an? ))) (?<what>.+)$/iu;
/** What the clause must end with: other people. A bare illness may be the person's own. */
const OTHERS_AT_THE_END =
  /(?<!\p{L})(?:patients|clients|customers|cases|people|migrants|workers|students|communities|organi[sz]ations|leaders|debt collection|bad debts|criminal law|campaigns|control program(?:me)?s|public health|records systems|software)$/iu;
/** Or a field of work, which may also be the person's own care ("diabetes care"), so only after `PLAINLY_WORK`. */
const FIELD_AT_THE_END =
  /(?<!\p{L})(?:care|screening|testing|prevention|control|education|research|nursing|safety|program(?:me)?s?|campaigns?|projects?|services|clinics?|schools?|groups|health|claims)$/iu;
/** What turns a question on the person after all, or starts a second one. */
const TURNS_ON_THE_PERSON =
  /[,;:.?!()[\]/\n\r\u2013\u2014]|(?<!\p{L})(?:you\p{L}*|i|my|me|mine|myself|we|us|our\p{L}*|own|others?|fellow|same|personal\p{L}*|family|relatives?|household|spouse|parents?|mother|father|and|or|but|nor|while|when\p{L}*|during|despite|because|since|after|before|until|as|if|with|from|under|without|against|due|is|are|was|were|be|been|being|has|have|had|having|got|living|suffer\p{L}*|surviv\p{L}*|recover\p{L}*|diagnos\p{L}*|treatment|treated|therapy|counsel\p{L}*|rehab\p{L}*|proceedings|detention|hospital|clinic|foster|prison|jail|history|status)(?!\p{L})/iu;

/**
 * Whether a label that holds a personal word ("tuberculosis", "clan", "deported") asks only about the person's work:
 * it starts with a clear work frame, holds one clause, ends with other people (or, after words that can only mean a
 * job, with a field of work), and nothing in it turns on the person. In doubt it doesn't, and the person answers. Takes the label as the form shows it.
 */
export function asksOnlyAboutWork(label: string): boolean {
  const text = label
    .normalize('NFKC')
    .replace(/[’‘`´]/gu, "'")
    .replace(/[ \t]+/gu, ' ')
    .trim()
    .replace(/ ?[.?!:*]*$/u, '');
  if (text.length > 200) return false;
  const plainly = PLAINLY_WORK.exec(text)?.groups?.['what'];
  const what = (plainly ?? WORK_FRAME.exec(text)?.groups?.['what'])?.replace(
    PATIENTS_BY_ILLNESS,
    '$<who>',
  );
  if (what === undefined || TURNS_ON_THE_PERSON.test(what)) return false;
  return OTHERS_AT_THE_END.test(what) || (plainly !== undefined && FIELD_AT_THE_END.test(what));
}

/**
 * The questions a label holds, each without what follows it: "Do you have TB? If yes, please explain (Yes/No)" is
 * "Do you have TB". A wording that counts only as a whole label is looked for in each of them too. Null when the
 * label is too long, or holds too many, to read them all quickly: it may ask anything then, so the person answers.
 */
export function questionsIn(label: string): string[] | null {
  if (label.length > 2_000) return null;
  const parts = label
    .normalize('NFKC')
    .split(
      /[.?!:;,()[\]\n\r]+|\s[-\u2013\u2014]+\s|(?<!\p{L})(?:if (?:yes|so|any|applicable)|please|yes ?\/ ?no)(?!\p{L})/iu,
    )
    .map((part) => part.trim())
    .filter((part) => part !== '' && part !== label.trim());
  const questions = [...new Set(parts)];
  return questions.length > 40 ? null : questions;
}
