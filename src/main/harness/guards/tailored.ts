import { z } from 'zod';
import type { RewrittenSection, TailoredResume } from '@shared/application';
import type { Job } from '@shared/job';
import { checkClaims, type Claim } from './claims';
import { notWrittenIn } from './script';
import { factsOf, textsIn } from './truth';

/** What the model answers. Only ids point to entries: it can't change what they say. */
export const tailoredAnswerSchema = z.object({
  label: z.string().max(300).default(''),
  summary: z.string().max(3_000).default(''),
  work: z
    .array(z.object({ id: z.string(), highlights: z.array(z.string().max(1_000)).max(20) }))
    .max(100)
    .default([]),
  projects: z
    .array(z.object({ id: z.string(), highlights: z.array(z.string().max(1_000)).max(20) }))
    .max(100)
    .default([]),
  skills: z
    .array(z.object({ id: z.string(), keywords: z.array(z.string().max(200)).max(100) }))
    .max(100)
    .default([]),
  /** What was changed, in a few words each, for the user. */
  changes: z.array(z.string().max(500)).max(20).default([]),
  /** What the job asks for that the resume doesn't show. */
  gaps: z.array(z.string().max(500)).max(20).default([]),
});
export type TailoredAnswer = z.infer<typeof tailoredAnswerSchema>;

/** The resume as the model sees it: entries it may rewrite have ids, the rest is for context. */
export function entriesOf(resume: TailoredResume) {
  const { work, projects, skills, ...rest } = resume;
  return {
    ...rest,
    work: work.map((entry, index) => ({ id: `w${index + 1}`, ...entry })),
    projects: projects.map((entry, index) => ({ id: `p${index + 1}`, ...entry })),
    skills: skills.map((entry, index) => ({ id: `s${index + 1}`, ...entry })),
  };
}

const indexOf = (id: string, prefix: string, length: number) => {
  const match = new RegExp(`^${prefix}(\\d+)$`).exec(id.trim());
  const index = match ? Number(match[1]) - 1 : -1;
  return index >= 0 && index < length ? index : null;
};

/**
 * Builds the tailored resume. Employers, titles, schools and dates are copied from the base
 * resume; only the summary, the headline, points and the order of skills come from the model.
 */
export function assemble(
  base: TailoredResume,
  answer: TailoredAnswer,
  only?: { previous: TailoredResume; section: RewrittenSection },
): { resume: TailoredResume; unknown: string[] } {
  const unknown: string[] = [];
  const { hasFact } = factsOf(textsIn(base).join('\n'));

  const rewrite = <T extends { highlights: string[] }>(
    entries: T[],
    given: { id: string; highlights: string[] }[],
    prefix: string,
  ) => {
    const result = entries.map((entry) => ({ ...entry }));
    for (const { id, highlights } of given) {
      const index = indexOf(id, prefix, entries.length);
      if (index === null) unknown.push(id);
      else if (highlights.some((line) => line.trim())) {
        result[index]!.highlights = highlights.map((line) => line.trim()).filter(Boolean);
      }
    }
    return result;
  };

  const skills: TailoredResume['skills'] = [];
  const used = new Set<number>();
  for (const { id, keywords } of answer.skills) {
    const index = indexOf(id, 's', base.skills.length);
    if (index === null) {
      unknown.push(id);
      continue;
    }
    if (used.has(index)) continue;
    used.add(index);
    // A skill the resume doesn't have is left out, never added.
    const kept = keywords.map((word) => word.trim()).filter((word) => word && hasFact(word));
    skills.push({
      ...base.skills[index]!,
      keywords: kept.length ? kept : base.skills[index]!.keywords,
    });
  }
  base.skills.forEach((group, index) => used.has(index) || skills.push(group));

  const label = answer.label.trim();
  const resume: TailoredResume = {
    ...base,
    label: label && hasFact(label) ? label : base.label,
    summary: answer.summary.trim() || base.summary,
    work: rewrite(base.work, answer.work, 'w'),
    projects: rewrite(base.projects, answer.projects, 'p'),
    skills,
  };
  if (!only) return { resume, unknown };
  const { previous, section } = only;
  const part =
    section === 'summary'
      ? { summary: resume.summary, label: resume.label }
      : { [section]: resume[section] };
  return { resume: { ...previous, ...part }, unknown };
}

/** What the rewritten parts claim that the base resume doesn't back up. */
export function checkTailored(
  resume: TailoredResume,
  base: TailoredResume,
  job: Job,
  language: string,
): Claim[] {
  const sources = {
    resume: textsIn(base).join('\n'),
    job: textsIn(job).join('\n'),
    keywords: job.keywords,
    notSkills: [job.company, job.title, job.location],
    language,
  };
  const written = [
    resume.summary,
    ...resume.work.flatMap(({ highlights }) => highlights),
    ...resume.projects.flatMap(({ highlights }) => highlights),
  ];
  const claims: Claim[] = [];
  for (const text of written) {
    for (const claim of checkClaims(text, sources)) {
      if (!claims.some((other) => other.kind === claim.kind && other.text === claim.text)) {
        claims.push(claim);
      }
    }
  }
  if (resumeNotIn(resume, base, language)) claims.push({ kind: 'language', text: language });
  return claims;
}

/** Whether the rewritten parts of a resume aren't in the language asked for. */
export function resumeNotIn(resume: TailoredResume, base: TailoredResume, language: string) {
  // Only what was written: parts left alone are copied from the base, in its language.
  const copied = new Set(textsIn(base));
  const written = [
    resume.label,
    resume.summary,
    ...resume.work.flatMap(({ highlights }) => highlights),
    ...resume.projects.flatMap(({ highlights }) => highlights),
  ].filter((text) => !copied.has(text));
  return notWrittenIn(written, language);
}
