import type { ResumeForRun } from '@shared/application';
import type { PersonalData, PersonalItem, PersonalKind } from '@shared/personal';
import { isNeverKept } from '../harness/guards/private-details';
import { knownValues } from './known';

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
    return answer.trim() ? `Earlier answer to "${question.trim()}": ${answer.trim()}` : null;
  }
  return null;
}

/** Why a question can't be drafted, or null. It may not be saved yet, so it is checked here. */
export function draftRefusal(question: string): 'no_question' | 'forbidden' | null {
  if (!question.trim()) return 'no_question';
  return isNeverKept(question, question) ? 'forbidden' : null;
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
