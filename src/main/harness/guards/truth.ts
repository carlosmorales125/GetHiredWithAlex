import type { z } from 'zod';
import type { resumeSectionsSchema } from '@shared/resume';

type Sections = z.infer<typeof resumeSectionsSchema>;

/** Longer texts may lose a word or two, for example where a line was broken. */
const WORDS_THAT_MUST_MATCH = 0.85;

const simplify = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
const WITHOUT_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/**
 * Finds facts in a resume that its source doesn't have. This is plain code, so a model can't talk
 * its way past it.
 */
export function findUnsupported(
  resume: Sections & { label?: string; summary?: string },
  source: string,
): string[] {
  const known = simplify(source);
  const words = new Set(known.split(' '));
  const unsupported = new Set<string>();

  /** Names, titles and dates have to be there exactly. */
  const fact = (text: string) => {
    const value = simplify(text);
    const found = WITHOUT_SPACES.test(value)
      ? known.replaceAll(' ', '').includes(value.replaceAll(' ', ''))
      : ` ${known} `.includes(` ${value} `);
    if (value && !found) unsupported.add(text);
  };
  const passage = (text: string) => {
    const value = simplify(text);
    if (!value || ` ${known} `.includes(` ${value} `)) return;
    if (WITHOUT_SPACES.test(value)) return fact(text);
    const parts = value.split(' ');
    const matching = parts.filter((word) => words.has(word)).length;
    const numbersMatch = parts.every((word) => !/\p{N}/u.test(word) || words.has(word));
    if (!numbersMatch || matching < parts.length * WORDS_THAT_MUST_MATCH) unsupported.add(text);
  };

  fact(resume.label ?? '');
  passage(resume.summary ?? '');
  for (const { highlights, ...job } of resume.work) {
    Object.values(job).forEach(fact);
    highlights.forEach(passage);
  }
  for (const { details, ...school } of resume.education) {
    Object.values(school).forEach(fact);
    details.forEach(passage);
  }
  for (const { highlights, ...project } of resume.projects) {
    Object.values(project).forEach(fact);
    highlights.forEach(passage);
  }
  for (const { name, keywords } of resume.skills) [name, ...keywords].forEach(fact);
  for (const entry of [...resume.certifications, ...resume.awards, ...resume.languages]) {
    Object.values(entry).forEach(fact);
  }
  for (const { title, items } of resume.other) {
    fact(title);
    items.forEach(passage);
  }
  return [...unsupported];
}
