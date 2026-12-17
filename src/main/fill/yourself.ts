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
    ({ labels, exact }) =>
      Object.values(labels).some((list) =>
        (list ?? []).some((one) => {
          const synonym = normalizeLabel(one);
          return synonym !== '' && holds(text, synonym);
        }),
      ) ||
      Object.values(exact ?? {}).some((list) =>
        (list ?? []).some((one) => normalizeLabel(one) === text),
      ),
  );
}

/** Whether a label asks for an ID number of any country Alex has a pack for. */
export function isIdLabel(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return Object.values(packs).some((pack) => names(label, pack.idFields));
}

/** Scripts written without spaces, where a label's length is counted in characters. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/**
 * Whether a label is short enough to be a question about the person's own attribute ("Religion",
 * "Your caste", "What is your religion?"): at most 6 words, or 30 characters in scripts without
 * spaces. A longer label that only mentions the word ("How have you supported gender diversity
 * in your teams?") is an open question, which may be drafted and kept.
 */
function short(label: string): boolean {
  const text = normalizeLabel(label);
  if (UNSPACED.test(text)) return [...text.replace(/\s/g, '')].length <= 30;
  return text.split(' ').filter(Boolean).length <= 6;
}

/**
 * Whether a label asks one of the sensitive questions of any country Alex has a pack for, such as
 * India's religion or father's name, about the person: a short label that holds one (see
 * `short`). Used where the job's country doesn't matter: what is kept, and what reaches a model.
 */
export function isSensitiveLabel(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return short(label) && Object.values(packs).some((pack) => names(label, pack.sensitiveQuestions));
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

/**
 * A list or radio buttons that asks for an Indian reservation category, on any form: a choice
 * spells out a scheduled caste or tribe or other backward class ("SC - Scheduled Caste"), a
 * choice is just OBC or EWS, or two choices are just SC and ST. Choices that only hold the
 * letters ("Charleston, SC", "St. Louis, MO") and a list of US states never count.
 */
function asksReservation(field: Pick<FormField, 'type' | 'options'>): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const options = (field.options ?? []).map(normalizeLabel);
  if (options.some((option) => RESERVED.some((word) => holds(option, word)))) return true;
  const just = new Set(options);
  return just.has('obc') || just.has('ews') || (just.has('sc') && just.has('st'));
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
