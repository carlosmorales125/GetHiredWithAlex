import { COUNTRY_PACKS, type CountryCode, type CountryPack } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { holds, labelKey, normalizeLabel, YES_NO } from './field-labels';
import type { FormField } from './resolve';

/** Why Alex leaves a field to the person: an ID number, or a sensitive question. */
export type YourselfReason = 'id' | 'sensitive';

type Packs = Readonly<Record<CountryCode, CountryPack>>;
type Labelled = CountryPack['idFields'];

/** The US equal-opportunity questions, answered from the US answers on US forms only. */
const US_EQUAL_OPPORTUNITY = new Set(['gender', 'ethnicity', 'disability', 'veteran']);

/**
 * Whether a label holds one of these labels, in any of their languages: whole words, or anywhere
 * in scripts without spaces. Exact labels must be the whole label.
 */
function names(label: string, fields: Labelled): boolean {
  const text = normalizeLabel(label);
  if (!text) return false;
  return fields.some(
    ({ labels, exact, words }) =>
      Object.values(labels).some((list) =>
        (list ?? []).some((one) => {
          const synonym = normalizeLabel(one);
          return synonym !== '' && holds(text, synonym);
        }),
      ) ||
      Object.values(exact ?? {}).some((list) =>
        (list ?? []).some((one) => normalizeLabel(one) === text),
      ) ||
      Object.values(words ?? {}).some((sets) =>
        (sets ?? []).some((set) => set.every((word) => holds(text, normalizeLabel(word)))),
      ),
  );
}

/** Whether a label asks for an ID number of any country Alex has a pack for. */
export function isIdLabel(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return Object.values(packs).some((pack) => names(label, pack.idFields));
}

/** How English essay prompts about experience open. */
const ESSAY_CUES = [
  'how have you',
  'how do you',
  'tell us about a time',
  'describe a time',
  'describe a situation',
  'give an example',
  'share an example',
  'what have you done',
  'what steps have you',
].map(normalizeLabel);
/** Words that ask for the person's own attribute, even in an essay prompt. */
const OWN = [
  'you follow',
  'you belong',
  'you practice',
  'you practise',
  'do you identify',
  'you identify',
].map(normalizeLabel);

/**
 * Whether a label is an English essay prompt about experience that only mentions a sensitive word
 * ("How have you supported gender diversity in your teams?"): it opens with an essay cue and never
 * asks for the person's own attribute ("your religion", "do you identify"). Labels in any other
 * language are never read as one, so they stay sensitive.
 */
function essayPrompt(label: string, packs: Packs): boolean {
  const text = normalizeLabel(label);
  if (!ESSAY_CUES.some((cue) => text.startsWith(`${cue} `))) return false;
  if (OWN.some((words) => holds(text, words))) return false;
  const terms = Object.values(packs).flatMap((pack) =>
    pack.sensitiveQuestions.flatMap(({ labels }) => labels.en ?? []),
  );
  return !terms.some((term) => holds(text, normalizeLabel(`your ${term}`)));
}

/**
 * Whether a label asks one of the sensitive questions of any country Alex has a pack for, such as
 * India's religion or father's name, however long the label. Only an English essay prompt about
 * experience that merely mentions the word is not one (`essayPrompt`). Used where the job's
 * country doesn't matter: what is kept, drafted, and filled again from saved answers.
 */
export function isSensitiveLabel(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return (
    Object.values(packs).some((pack) => names(label, pack.sensitiveQuestions)) &&
    !essayPrompt(label, packs)
  );
}

/** Whether a label asks for a date of birth, in any pack's words. Alex never keeps one. */
export function isBirthDateLabel(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return Object.values(packs).some((pack) =>
    names(
      label,
      pack.sensitiveQuestions.filter(({ id }) => id === 'date-of-birth'),
    ),
  );
}

/** Words for a category in the questions forms ask about it. */
const CATEGORY_WORDS = [
  'category',
  'श्रेणी',
  'वर्ग',
  'प्रवर्ग',
  'కేటగిరీ',
  'వర్గం',
  'শ্রেণি',
  'শ্রেণী',
  'ক্যাটাগরি',
  'زمرہ',
  'کیٹیگری',
].map(normalizeLabel);
/** India's reservation categories, as an answer names them. */
const RESERVATION_ANSWERS = [
  // English, with plurals and dotted forms ("O.B.C." reads as "o b c").
  'obc',
  'obcs',
  'o b c',
  'sc',
  'scs',
  's c',
  'st',
  'sts',
  's t',
  'ews',
  'e w s',
  'scheduled caste',
  'scheduled castes',
  'scheduled tribe',
  'scheduled tribes',
  'other backward class',
  'other backward classes',
  'economically weaker section',
  'economically weaker sections',
  // Hindi
  'ओबीसी',
  'एससी',
  'एसटी',
  'ईडब्ल्यूएस',
  'अनुसूचित जाति',
  'अनुसूचित जनजाति',
  'अन्य पिछड़ा वर्ग',
  'आर्थिक रूप से कमजोर वर्ग',
  // Marathi
  'इतर मागास वर्ग',
  'अनुसूचित जाती',
  'अनुसूचित जमाती',
  'आर्थिकदृष्ट्या दुर्बल घटक',
  // Telugu
  'ఓబీసీ',
  'ఎస్సీ',
  'ఎస్టీ',
  'బీసీ',
  'షెడ్యూల్డ్ కులం',
  'షెడ్యూల్డ్ కులాలు',
  'షెడ్యూల్డ్ తెగ',
  'షెడ్యూల్డ్ తెగలు',
  'వెనుకబడిన తరగతులు',
  // Bengali
  'ওবিসি',
  'এসসি',
  'এসটি',
  'তফসিলি জাতি',
  'তফসিলি উপজাতি',
  'অনগ্রসর শ্রেণি',
  'অনগ্রসর শ্রেণী',
  // Urdu
  'او بی سی',
  'ایس سی',
  'ایس ٹی',
  'درج فہرست ذات',
  'درج فہرست ذاتیں',
  'درج فہرست قبائل',
  'دیگر پسماندہ طبقات',
].map(normalizeLabel);

/**
 * Whether an answer gives a reservation category to a question about a category ("Job
 * category: OBC"). Such an answer is never kept, whatever the question's other words.
 */
export function namesReservation(question: string, answer: string): boolean {
  const asked = normalizeLabel(question);
  const given = normalizeLabel(answer);
  return (
    CATEGORY_WORDS.some((word) => holds(asked, word)) &&
    RESERVATION_ANSWERS.some((word) => holds(given, word))
  );
}

/** India's reservation categories, as a form's choices spell them out. */
const RESERVED = ['scheduled caste', 'scheduled tribe', 'other backward'];

/** "Charleston, SC": a place, whose last two letters are a state code, not a category. */
const PLACE = /,\s*[a-z]{2}\s*$/i;

/**
 * A list or radio buttons that asks for an Indian reservation category, on any form, by the words
 * of its choices (split on spaces, "/", "-", brackets and commas): a choice spells out a
 * scheduled caste or tribe or other backward class, a choice holds the word OBC or EWS
 * ("OBC-NCL", "OBC (Non-Creamy Layer)"), a choice holds both SC and ST ("SC/ST") and is no place,
 * or two choices are just SC and ST. Places ("Charleston, SC", "St. Louis, MO") never count.
 */
function asksReservation(field: Pick<FormField, 'type' | 'options'>): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const options = field.options ?? [];
  const normalized = options.map(normalizeLabel);
  if (normalized.some((option) => RESERVED.some((word) => holds(option, word)))) return true;
  const tokens = options.map((option) =>
    option
      .toLowerCase()
      .split(/[\s/()\-,]+/)
      .filter(Boolean),
  );
  if (tokens.some((words) => words.includes('obc') || words.includes('ews'))) return true;
  if (
    options.some(
      (option, at) =>
        !PLACE.test(option) && tokens[at]!.includes('sc') && tokens[at]!.includes('st'),
    )
  )
    return true;
  const just = new Set(normalized);
  return just.has('sc') && just.has('st');
}

/** A list or radio buttons whose only choices are yes and no, in the form's language or English. */
function onlyYesNo(field: Pick<FormField, 'type' | 'options'>, language: LanguageCode): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const options = field.options ?? [];
  const words = new Set(
    [YES_NO[language], YES_NO.en].flatMap(({ yes, no }) => [...yes, ...no]).map(normalizeLabel),
  );
  return options.length > 0 && options.every((option) => words.has(normalizeLabel(option)));
}

/**
 * Whether the person fills this field in themselves, and why. Alex never fills, plans or asks
 * for it: ID numbers of every country (unless the field's only choices are yes and no), the job country's sensitive questions, and the US
 * equal-opportunity questions on any form that is not for a US job. An unknown country
 * (`null`) is not the US.
 */
export function yourselfReason(
  label: string,
  language: LanguageCode,
  jobCountry: CountryCode | null,
  more: {
    /** The field's kind and choices: a yes or no choice asks no ID number. */
    field?: Pick<FormField, 'type' | 'options'>;
    packs?: Packs;
  } = {},
): YourselfReason | null {
  const packs = more.packs ?? COUNTRY_PACKS;
  const yesNo = more.field ? onlyYesNo(more.field, language) : false;
  if (!yesNo && isIdLabel(label, packs)) return 'id';
  if (more.field && asksReservation(more.field)) return 'sensitive';
  const pack = jobCountry !== null && Object.hasOwn(packs, jobCountry) ? packs[jobCountry] : null;
  if (pack && names(label, pack.sensitiveQuestions)) return 'sensitive';
  if (jobCountry !== 'US') {
    const key = labelKey(label, language);
    if (key && US_EQUAL_OPPORTUNITY.has(key)) return 'sensitive';
  }
  return null;
}
