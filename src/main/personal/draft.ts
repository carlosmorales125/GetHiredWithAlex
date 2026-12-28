export { companyClaims } from './company-claims';
import type { ResumeForRun } from '@shared/application';
import type { CountryCode } from '@shared/countries/schema';
import type { PersonalData, PersonalItem, PersonalKind } from '@shared/personal';
import { FORM_LANGUAGE_CODES } from '@shared/languages';
import { asksPacificLife } from '../fill/pacific-questions';
import { asksPermitStatus, fieldKey, type FieldKey } from '../fill/field-labels';
import {
  isFormOfAddress,
  isNeverDrafted,
  isSensitiveLabel,
  namesReservation,
} from '../fill/yourself';
import { isNeverKept } from '../harness/guards/private-details';
import { knownValues } from './known';
import { asksOwnLife, isPrivateTopic, isWrittenText } from './private-topics';

type Of<K extends PersonalKind> = PersonalItem & { data: PersonalData<K> };
const is = <K extends PersonalKind>(item: PersonalItem, kind: K): item is Of<K> =>
  item.kind === kind;
const line = (...parts: (string | number | false | null | undefined)[]) =>
  parts
    .map((part) =>
      part === null || part === undefined || part === false ? '' : String(part).trim(),
    )
    .filter(Boolean)
    .join(', ');

/**
 * What Your details say about the person's work, as lines a model may read. Contact details,
 * addresses, supervisors, pay, work permits and demographic answers are left out: they stay on
 * this computer.
 */
function detailOf(item: PersonalItem): string | null {
  if (is(item, 'job')) {
    const { title, company, start, end, current, responsibilities, accomplishments } = item.data;
    return line(
      `Job: ${line(title, company)}`,
      start && `${start} to ${current ? 'now' : end || '?'}`,
      responsibilities,
      accomplishments,
    );
  }
  if (is(item, 'school')) {
    const { school, degree, field, graduation, coursework } = item.data;
    return line(`School: ${line(degree, field, school)}`, graduation, coursework);
  }
  if (is(item, 'certification')) {
    return line(`Certification: ${line(item.data.name, item.data.issuer)}`, item.data.issued);
  }
  if (is(item, 'skill')) {
    const { name, years } = item.data;
    return name.trim() ? line(`Skill: ${name}`, years !== null && `${years} years`) : null;
  }
  if (is(item, 'qualifications')) {
    const { managedTeam, teamSize, managementYears } = item.data;
    return managedTeam === 'yes'
      ? line(
          'Managed a team',
          teamSize && `of ${teamSize}`,
          managementYears && `for ${managementYears} years`,
        )
      : null;
  }
  if (is(item, 'answer') || is(item, 'custom')) {
    const { question, answer } = item.data;
    // An answer to a field such as Email or Gender, kept from a form: personal, never for a model.
    // Or to a sensitive question such as religion or a parent's name, of any country, or an
    // answer Alex never keeps, saved before these rules.
    if (
      knownField(question) ||
      isNeverDrafted(question) ||
      // Kept from a form of the Pacific, where it is the person's own: no other form's draft reads it.
      asksPacificLife(question) ||
      // Told in answer to another question.
      isPrivateTopic(answer) ||
      isNeverKept(question, answer) ||
      // "ID: 12345678" is a Kenyan ID or a certification: a request for a draft does without either.
      isNeverKept(question, answer, { countries: ['KE'] }) ||
      namesReservation(question, answer)
    )
      return null;
    return isWrittenText(answer)
      ? `Earlier answer to "${question.trim()}": ${answer.trim()}`
      : null;
  }
  return null;
}

/**
 * Why a question can't be drafted, or null. It may not be saved yet, so it is checked here. With no job's country
 * (a question of Your details), one that may ask about the person's own health is refused too.
 */
export function draftRefusal(
  question: string,
  jobCountry: CountryCode | null = null,
): 'no_question' | 'forbidden' | null {
  if (!question.trim()) return 'no_question';
  return isNeverKept(question, question) || isNeverDrafted(question, jobCountry)
    ? 'forbidden'
    : null;
}

/** The facts from Your details a draft may use, one per line. */
export function draftDetails(items: readonly PersonalItem[]): string[] {
  return items.map(detailOf).filter((detail): detail is string => Boolean(detail));
}

/** The input of a `draft_answer` run for one of the user's open questions, or null. */
export function draftInput(
  question: PersonalItem | undefined,
  items: readonly PersonalItem[],
  resume: ResumeForRun | null,
  language: string,
) {
  if (!question || !is(question, 'answer') || draftRefusal(question.data.question)) return null;
  return {
    question: question.data.question.trim(),
    company: null,
    language,
    resume,
    details: draftDetails(items.filter(({ id }) => id !== question.id)),
    known: knownValues(items),
  };
}

/** The field a form label asks for, in any language Alex speaks, or null. */
function knownField(label: string): FieldKey | null {
  for (const language of FORM_LANGUAGE_CODES) {
    const key = fieldKey(label, language);
    if (key) return key;
  }
  return null;
}

/** Answers that belong in their own part of Your details, never kept as the user's own question. */
const KEPT_ELSEWHERE: ReadonlySet<FieldKey> = new Set([
  'gender',
  'ethnicity',
  'disability',
  'veteran',
  'salary',
  'authorized',
  'sponsorship',
]);

/** A date written with numbers: 01.01.1990, 1990-01-01, 15/03/1988. */
const DATE = /(?<!\d)(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}[./-]\d{1,2}[./-]\d{1,2})(?!\d)/;
/** Seven digits or more in a row, or letters and six digits or more in one code (AB1234567). */
const ID_LIKE = /\d{7,}|(?<![\p{L}\p{N}])\p{L}{1,3}\d{6,}(?![\p{L}\p{N}])/u;
/** A year and nothing else but a word for "year": 1990, 1990 г., 1990 года, 1990 жылы. */
const BARE_YEAR =
  /^\s*(?:19|20)\d{2}\s*(?:г\.?|год[ау]?|гг\.?|ж\.?|жыл\p{L}*|гад[ауы]?|годзе)?\s*$/iu;
/**
 * Beginnings of month names, in Russian, Kazakh, Kyrgyz (also the old names) and Belarusian:
 * with a number beside them they are a date (15 января 1990, 1990 жылғы 15 қаңтар).
 */
const MONTHS = [
  'январ',
  'феврал',
  'март',
  'апрел',
  'мая',
  'май',
  'июн',
  'июл',
  'август',
  'сентябр',
  'октябр',
  'ноябр',
  'декабр',
  'қаңтар',
  'ақпан',
  'наурыз',
  'сәуір',
  'мамыр',
  'маусым',
  'шілде',
  'тамыз',
  'қыркүйек',
  'қазан',
  'қараша',
  'желтоқсан',
  'үчтүн айы',
  'бирдин айы',
  'жалган куран',
  'чын куран',
  'бугу',
  'кулжа',
  'теке',
  'баш оона',
  'аяк оона',
  'тогуздун айы',
  'жетинин айы',
  'бештин айы',
  'студзен',
  'люты',
  'лютага',
  'сакавік',
  'красавік',
  'травен',
  'траўн',
  'чэрвен',

  'ліпен',
  'ліпн',
  'жнівен',
  'жніўн',
  'верасен',
  'верасн',
  'кастрычнік',
  'лістапад',
  'снежан',
  'снежн',
];
const MONTH = new RegExp(`(?<![\\p{L}])(?:${MONTHS.join('|')})`, 'iu');

/**
 * A safety net for forms in a language Alex reads as another, such as Kazakh, Kyrgyz or
 * Belarusian read as Russian: under a Cyrillic label Alex doesn't know, an answer that looks like a
 * date (also a bare year, or a number beside a month's name) or an ID number is never kept, since
 * it may be a date of birth or a document's number in words Alex has no list for. Only Cyrillic
 * labels: a start date under "When can you start?" is still kept. The cost: such an answer to a
 * Russian question ("Когда готовы приступить?" = 01.02.2027) is asked again the next time.
 */
function unknownCyrillicDateOrId(label: string, answer: string): boolean {
  if (!/\p{Script=Cyrillic}/u.test(label)) return false;
  const value = answer.replace(/[\s-](?=\d)/g, '');
  return (
    DATE.test(answer) ||
    ID_LIKE.test(value) ||
    BARE_YEAR.test(answer) ||
    (/\d/.test(answer) && MONTH.test(answer))
  );
}

/** Letters Kazakh, Kyrgyz or Belarusian use and Russian doesn't. */
const NOT_RUSSIAN = /[әғқңөұүһў]/iu;
/**
 * Whether a label is written in Kazakh, Kyrgyz or Belarusian, by their letters: one Russian
 * doesn't use, or the і that Belarusian and Kazakh use, without what marks Ukrainian (и, ї, є,
 * ґ beside it). Alex has lists only for their ID and sensitive questions, and their words take
 * endings no list can hold, so an answer to a label Alex doesn't know in them is never kept:
 * Alex still asks, and the answer isn't saved for later.
 */
function inUnlistedCyrillic(label: string): boolean {
  return NOT_RUSSIAN.test(label) || (/і/iu.test(label) && !/[иїєґ]/iu.test(label));
}

/**
 * Whether the answer to a form field may be kept as one of the user's own questions. Demographic
 * answers, pay and work permits (citizenship, residency and work pass status too) are kept only in
 * their own part of Your details; any country's
 * sensitive questions (religion, caste, a parent's name) and reservation categories given as an
 * answer are never kept.
 */
/** A line for someone else's name on the address ("c/o", "Care of", "zu Händen", "z. Hd."). */
const CARE_OF = /(?<![\p{L}])(?:c\s*\/\s*o|care of|zu händen|z\.\s*hd\.?)(?![\p{L}])/iu;

export function mayKeep(label: string, answer?: string): boolean {
  const key = knownField(label);
  return (
    !CARE_OF.test(label) &&
    // A form of address is the gender by another name ("Title": "Mrs.").
    !(answer !== undefined && isFormOfAddress(answer)) &&
    !(key && KEPT_ELSEWHERE.has(key)) &&
    !(key === null && inUnlistedCyrillic(label)) &&
    !(answer !== undefined && key === null && unknownCyrillicDateOrId(label, answer)) &&
    !asksPermitStatus(label) &&
    !asksOwnLife(label) &&
    !isNeverKept(label, label) &&
    !isSensitiveLabel(label) &&
    !(answer !== undefined && namesReservation(label, answer))
  );
}
