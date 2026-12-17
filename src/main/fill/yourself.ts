import { COUNTRY_PACKS, type CountryCode, type CountryPack } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { FIELD_LABELS, fieldKey, holds, normalizeLabel, YES_NO } from './field-labels';
import type { FormField } from './resolve';

/** Why Alex leaves a field to the person: an ID number, or a sensitive question. */
export type YourselfReason = 'id' | 'sensitive';

type Packs = Readonly<Record<CountryCode, CountryPack>>;
type Labelled = CountryPack['idFields'];

/** The US equal-opportunity questions, answered from the US answers on US forms only. */
const US_EQUAL_OPPORTUNITY = new Set(['gender', 'ethnicity', 'disability', 'veteran']);

/** Which exact labels count: all of them, or those an entry's id and language pass. */
type ExactRule = boolean | ((id: string, language: string) => boolean);

/**
 * Whether a label holds one of these labels, in any of their languages: whole words, or anywhere
 * in scripts without spaces. Exact labels must be the whole label, and count only as `exact` says.
 */
function names(label: string, fields: Labelled, exact: ExactRule = true): boolean {
  const text = normalizeLabel(label);
  if (!text) return false;
  return fields.some(
    ({ id, labels, exact: whole, words }) =>
      Object.values(labels).some((list) =>
        (list ?? []).some((one) => {
          const synonym = normalizeLabel(one);
          return synonym !== '' && holds(text, synonym);
        }),
      ) ||
      Object.entries(whole ?? {}).some(
        ([language, list]) =>
          (typeof exact === 'function' ? exact(id, language) : exact) &&
          (list ?? []).some((one) => normalizeLabel(one) === text),
      ) ||
      Object.values(words ?? {}).some((sets) =>
        (sets ?? []).some((set) => set.every((word) => holds(text, normalizeLabel(word)))),
      ),
  );
}

/** Whether a label asks for an ID number of any country Alex has a pack for, or only this one. */
export function isIdLabel(label: string, packs: Packs = COUNTRY_PACKS, id?: string): boolean {
  return Object.values(packs).some((pack) =>
    names(
      label,
      id === undefined ? pack.idFields : pack.idFields.filter((field) => field.id === id),
    ),
  );
}

/**
 * Exact labels that count on any form when filling: all but the English "Category", which is a
 * reservation category only on that country's forms ("Category" elsewhere is a job's), and the
 * English "Visa status", Japan's status of residence only on Japanese forms (elsewhere Alex leaves
 * it to the user's answer). Whole-label words in other languages, such as Urdu ذات or Marathi
 * जात, always count.
 */
const ANYWHERE: ExactRule = (id, language) =>
  !((id === 'category' || id === 'residence-status') && language === 'en');
/**
 * Exact labels that count on any form when keeping or drafting: all but the English "Category".
 * A bare "Visa status" is never kept or sent to a model, whatever the form's country.
 */
const KEEPING: ExactRule = (id, language) => !(id === 'category' && language === 'en');

/**
 * Whether a label holds one of the sensitive questions of any country Alex has a pack for, such
 * as India's religion or father's name, however long the label and in any language: a question
 * can hide inside an essay prompt ("Tell us about a time you faced bias. What religion are
 * you?"). A pack's whole-label words count too, except the English "Category", which counts only
 * on that country's forms, in `yourselfReason`. Used where the job's country doesn't matter: what
 * is kept and drafted (`'keep'`, the default), and what is filled (`'fill'`), where the English
 * "Visa status" also counts only on Japanese forms.
 */
export function isSensitiveLabel(
  label: string,
  packs: Packs = COUNTRY_PACKS,
  use: 'keep' | 'fill' = 'keep',
): boolean {
  const rule = use === 'fill' ? ANYWHERE : KEEPING;
  return Object.values(packs).some((pack) => names(label, pack.sensitiveQuestions, rule));
}

/** Scripts written without spaces, where a pack's label counts anywhere in a longer one. */
const UNSPACED =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
/**
 * What may follow a label in a script without spaces and make it something else: 年齢層 (an age
 * group) or 国籍別 (by nationality) is a breakdown, never the question itself.
 */
const BREAKDOWN = /^[層別]/u;
/** What a line's label may end with after the label itself: "Passport no", "パスポート番号". */
const NUMBER_SUFFIX = /\s*(?:no|nr|number|番号|号码|号)$/u;
/**
 * Pack labels that are no ID on a resume: a nurse's "License number: RN-12345" is a
 * professional license, not a driver's license. Forms still hand them over (`isIdLabel`).
 */
const NOT_ON_A_RESUME = new Set(
  ['License number', 'Licence number', 'Número de licencia'].map(normalizeLabel),
);

/** A list mark: "a)", "(a)", "a.", "iv.", "क)", "ア）", "No 1", with or without a space after it. */
const LIST_MARK = /^(?:no\.?\s*\d+[.):]?|(?:\p{L}\p{M}*|[ivx]{1,4})\s*[.)\]）．])[^\p{L}]*/iu;

/**
 * The ways a line's label may be read: as it is after any leading numbers and marks ("- ", "• ",
 * "1. ", "1: ", "(1) ", "#1 "), and without a list mark ("(a)", "a)", "iv.", "क)", "ア）", "№1"),
 * each also without dots ("P.A.N."). Reading it every way, so a label that really starts with a
 * letter and a dot still counts as itself.
 */
function readings(head: string): string[] {
  const bare = head.normalize('NFKC').replace(/^[^\p{L}]*/u, '');
  const unmarked = bare.replace(LIST_MARK, '');
  return [...new Set([bare, unmarked, bare.replace(/\./g, ''), unmarked.replace(/\./g, '')])];
}

/** Whether a normalized label holds a label in a script without spaces, as more than a breakdown. */
function holdsUnspaced(text: string, label: string): boolean {
  for (let at = text.indexOf(label); at !== -1; at = text.indexOf(label, at + 1))
    if (!BREAKDOWN.test(text.slice(at + label.length))) return true;
  return false;
}

/**
 * Whether the label of a "label: value" line in a text names an ID number or a sensitive
 * question of any pack, read as forms' labels are (`normalizeLabel`: widths, apostrophes, case):
 * after any list mark, the whole label or any part of it between "/" or "-" (with or without "no"
 * or "number" after it), a label in a script without spaces anywhere in it (本籍 in
 * 本籍地都道府県 or 現在の在留資格, but never as a breakdown: 年齢層別売上), or a pack's set of
 * words ("father" and "name"). Used to take such lines out of text before a model reads it, so
 * when in doubt it counts.
 */
export function namesPackLabel(head: string, packs: Packs = COUNTRY_PACKS): boolean {
  return readings(head).some((reading) => namesPackLabelOnce(reading, packs));
}

function namesPackLabelOnce(head: string, packs: Packs): boolean {
  const text = normalizeLabel(head)
    .replace(/[\s/-]+$/u, '')
    .trim();
  if (!text) return false;
  const parts = [text, ...text.split(/\s*[/-]\s*|\s+-\s+/u)].map((part) => part.trim());
  const whole = new Set(
    parts.flatMap((part) => [part, part.replace(NUMBER_SUFFIX, '').trim()]).filter(Boolean),
  );
  const counts = (label: string, anywhere: boolean) => {
    const one = normalizeLabel(label);
    if (!one || NOT_ON_A_RESUME.has(one)) return false;
    return whole.has(one) || (anywhere && UNSPACED.test(one) && holdsUnspaced(text, one));
  };
  return Object.values(packs).some((pack) =>
    [...pack.idFields, ...pack.sensitiveQuestions].some(
      ({ labels, exact, words }) =>
        Object.values(labels).some((list) => (list ?? []).some((one) => counts(one, true))) ||
        Object.values(exact ?? {}).some((list) => (list ?? []).some((one) => counts(one, false))) ||
        Object.values(words ?? {}).some((sets) =>
          (sets ?? []).some((set) => set.every((word) => holds(text, normalizeLabel(word)))),
        ),
    ),
  );
}

/** Packs' sensitive questions that are the US equal-opportunity ones, answered on US forms. */
const EQUAL_OPPORTUNITY_IDS = new Set(['gender', 'ethnicity', 'race', 'disability', 'veteran']);

/**
 * Whether a label holds a sensitive question other than the US equal-opportunity ones
 * ("Gender / Religion"), so it is never answered from the US answers.
 */
export function holdsOtherSensitive(label: string, packs: Packs = COUNTRY_PACKS): boolean {
  return Object.values(packs).some((pack) =>
    names(
      label,
      pack.sensitiveQuestions.filter(({ id }) => !EQUAL_OPPORTUNITY_IDS.has(id)),
      ANYWHERE,
    ),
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
 * The words of a text as reservation codes are spelled: split on anything but letters and digits,
 * with dotted or spaced single letters joined ("O.B.C.", "o b c", "S.C." read as obc and sc).
 */
function codeWords(text: string): string[] {
  const words: string[] = [];
  let joining = false;
  for (const piece of text
    .normalize('NFKC')
    .toLowerCase()
    .split(/[^\p{L}\p{N}.]+/u)) {
    const word = piece.replace(/\./g, '');
    if (!word) continue;
    const letter = [...word].length === 1 && /\p{L}/u.test(word);
    if (letter && joining) {
      words[words.length - 1] += word;
      continue;
    }
    words.push(word);
    joining = letter;
  }
  return words;
}

const CODES = new Set(['obc', 'sc', 'st', 'ews']);
/** Words a bare reservation answer may hold besides the codes ("OBC-NCL", "Scheduled Tribe"). */
const CODE_EXTRAS = new Set([
  'ncl',
  'non',
  'creamy',
  'layer',
  'scheduled',
  'caste',
  'castes',
  'tribe',
  'tribes',
  'other',
  'backward',
  'class',
  'classes',
  'economically',
  'weaker',
  'section',
  'sections',
  'obcs',
  'scs',
  'sts',
]);

/** Whether a whole answer is a reservation category and nothing else ("OBC", "O.B.C.", "ओबीसी"). */
function bareReservation(answer: string): boolean {
  const text = normalizeLabel(answer);
  if (RESERVATION_ANSWERS.includes(text)) return true;
  const words = codeWords(answer);
  return (
    words.length > 0 &&
    words.every((word) => CODES.has(word) || CODE_EXTRAS.has(word)) &&
    words.some(
      (word) => CODES.has(word) || ['scheduled', 'backward', 'obcs', 'scs', 'sts'].includes(word),
    )
  );
}

/** Labels that are a question for a state or region as a whole, in any language ("State *"). */
const REGION_LABELS = new Set(
  Object.values(FIELD_LABELS).flatMap((labels) => labels.region.map(normalizeLabel)),
);

/**
 * Whether an answer gives a reservation category: to a question about a category ("Job
 * category: OBC"), or as the whole answer to any question ("Which group?": "OBC"), except
 * exactly "SC" (or "S.C.") as the answer to a question that is only a state's, where it is South
 * Carolina. Such an answer is never kept.
 */
export function namesReservation(question: string, answer: string): boolean {
  const asked = normalizeLabel(question);
  const given = normalizeLabel(answer);
  if (
    CATEGORY_WORDS.some((word) => holds(asked, word)) &&
    RESERVATION_ANSWERS.some((word) => holds(given, word))
  )
    return true;
  const southCarolina =
    /^s\.?\s?c\.?$/iu.test(answer.trim()) && REGION_LABELS.has(normalizeLabel(question));
  return bareReservation(answer) && !southCarolina;
}

/** India's reservation categories, as a form's choices spell them out. */
const RESERVED = ['scheduled caste', 'scheduled tribe', 'other backward'];

/**
 * "Charleston, SC": a place, whose last two letters are a state code, not a category. "SC, ST"
 * is no place: the part before the comma is itself a code.
 */
function isPlace(option: string): boolean {
  const place = /^(.*),\s*[a-z]{2}\s*$/iu.exec(option);
  return place !== null && !codeWords(place[1]!).some((word) => CODES.has(word));
}

/**
 * A list or radio buttons that asks for an Indian reservation category, on any form, by the words
 * of its choices (`codeWords`): a choice spells out a scheduled caste or tribe or other backward
 * class, a choice holds the word OBC or EWS ("OBC-NCL", "OBC_NCL", "O.B.C."), a choice holds both
 * SC and ST ("SC/ST", "SC, ST") and is no place, or two choices are just SC and ST. Places
 * ("Charleston, SC", "St. Louis, MO") never count.
 */
function asksReservation(field: Pick<FormField, 'type' | 'options'>): boolean {
  if (field.type !== 'select' && field.type !== 'radio') return false;
  const options = field.options ?? [];
  if (options.some((option) => RESERVED.some((word) => holds(normalizeLabel(option), word))))
    return true;
  const words = options.map(codeWords);
  if (words.some((list) => list.includes('obc') || list.includes('ews'))) return true;
  if (
    options.some(
      (option, at) => !isPlace(option) && words[at]!.includes('sc') && words[at]!.includes('st'),
    )
  )
    return true;
  const just = new Set(words.filter((list) => list.length === 1).map((list) => list[0]));
  return just.has('sc') && just.has('st');
}

/** A list or radio buttons whose only choices are yes and no, in the form's language or English. */
export function onlyYesNo(
  field: Pick<FormField, 'type' | 'options'>,
  language: LanguageCode,
): boolean {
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
    const key = fieldKey(label, language);
    if (key && US_EQUAL_OPPORTUNITY.has(key)) return 'sensitive';
  }
  return null;
}
