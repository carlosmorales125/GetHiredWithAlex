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

/** Looks things up in a text. This is plain code, so a model can't talk its way past it. */
export function factsOf(source: string) {
  const known = simplify(source);
  const words = new Set(known.split(' '));

  /** Names, titles and dates have to be there exactly. */
  const hasFact = (text: string): boolean => {
    const value = simplify(text);
    return WITHOUT_SPACES.test(value)
      ? known.replaceAll(' ', '').includes(value.replaceAll(' ', ''))
      : !value || ` ${known} `.includes(` ${value} `);
  };
  const hasPassage = (text: string): boolean => {
    if (hasFact(text)) return true;
    const value = simplify(text);
    if (WITHOUT_SPACES.test(value)) return false;
    const parts = value.split(' ');
    const matching = parts.filter((word) => words.has(word)).length;
    const numbersMatch = parts.every((word) => !/\p{N}/u.test(word) || words.has(word));
    return numbersMatch && matching >= parts.length * WORDS_THAT_MUST_MATCH;
  };
  return { hasFact, hasPassage };
}

/** Finds facts in a resume that its source doesn't have. */
export function findUnsupported(
  resume: Sections & { label?: string; summary?: string },
  source: string,
): string[] {
  const { hasFact, hasPassage } = factsOf(source);
  const unsupported = new Set<string>();
  const fact = (text: string) => void (hasFact(text) || unsupported.add(text));
  const passage = (text: string) => void (hasPassage(text) || unsupported.add(text));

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

/** Every text in a value, however deep. */
export function textsIn(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  return value && typeof value === 'object' ? Object.values(value).flatMap(textsIn) : [];
}

const PLACEHOLDER = /\{\{\w+\}\}/g;

/**
 * Finds lines of the source that the resume leaves out. Small models skip things without saying
 * so. Headings don't count, and neither do lines with the contact details of other people.
 */
export function findMissing(resume: unknown, source: string): string[] {
  const everything = textsIn(resume).join(' \n ');
  const all = simplify(everything);
  const words = new Set(all.split(' '));
  const joined = all.replaceAll(' ', '');
  return source.split('\n').filter((line) => {
    if (/\{\{(?:email|phone)_/.test(line)) return false;
    // Taken out as a possible name. If it was a title, the model should have copied its mark.
    const marks = line.match(/\{\{name_\d+\}\}/g) ?? [];
    if (marks.some((mark) => !everything.includes(mark))) return true;
    const text = simplify(line.replace(PLACEHOLDER, ' '));
    const parts = text.split(' ').filter(Boolean);
    if (WITHOUT_SPACES.test(text)) {
      const isHeading = parts.length === 1 && text.length <= 6;
      return !isHeading && parts.filter((part) => joined.includes(part)).length < parts.length / 2;
    }
    const isHeading = parts.length <= 4 && !/[\p{N},]/u.test(line);
    return !isHeading && parts.filter((word) => words.has(word)).length < parts.length * 0.6;
  });
}

/** The heading of an introduction, in the languages of the app. */
const SUMMARY_HEADING =
  /^(?:(?:professional |career |executive )?(?:summary|profile)|about(?: me)?|objective|perfil(?: profesional| profissional)?|resumen(?: profesional)?|resumo(?: profissional)?|sobre (?:mí|mim)|profil(?: professionnel)?|à propos|kurzprofil|über mich|profil singkat|ringkasan|tentang saya|о себе|обо мне|个人简介|自我评价|自己pr|職務要約|نبذة(?: عني)?|الملخص|تعارف|خلاصہ|सारांश|परिचय|সারসংক্ষেপ|পরিচিতি|సారాంశం|giới thiệu|mục tiêu nghề nghiệp|tóm tắt)\s*[:：]?$/iu;

/** Models sometimes file the introduction under "other", because it has a heading of its own. */
export function placeSummary<T extends Sections & { summary: string }>(resume: T): T {
  const found = resume.other.find(({ title }) => SUMMARY_HEADING.test(title.trim()));
  if (!found || resume.summary.trim()) return resume;
  const summary = found.items.join('\n');
  return { ...resume, summary, other: resume.other.filter((section) => section !== found) };
}

const hasText = (value: unknown) => textsIn(value).some((text) => text.trim());

/** "Mercy Hospital, Macon" in Macon is "Mercy Hospital". */
function withoutPlace(company: string, location: string): string {
  const end = `, ${location}`;
  return location && company.length > end.length && company.endsWith(end)
    ? company.slice(0, -end.length)
    : company;
}

/** Removes empty entries, and what a model put under "other" although it is elsewhere already. */
export function tidy<T extends Sections>(resume: T): T {
  const { other, ...rest } = resume;
  const words = new Set(simplify(textsIn(rest).join(' \n ')).split(' '));
  const isExtra = (item: string) =>
    // People who give references didn't agree to be in here.
    !/\{\{(?:email|phone)_/.test(item) &&
    !simplify(item.replace(PLACEHOLDER, ' '))
      .split(' ')
      .every((word) => words.has(word));
  const clean = (texts: string[]) => texts.filter((text) => text.trim());
  return {
    ...resume,
    work: resume.work
      .map((job) => ({
        ...job,
        company: withoutPlace(job.company, job.location),
        highlights: clean(job.highlights),
      }))
      .filter(hasText),
    education: resume.education
      .map((school) => ({ ...school, details: clean(school.details) }))
      .filter(hasText),
    skills: resume.skills
      .map((group) => ({ ...group, keywords: clean(group.keywords) }))
      .filter(({ keywords }) => keywords.length > 0),
    projects: resume.projects
      .map((project) => ({ ...project, highlights: clean(project.highlights) }))
      .filter(hasText),
    certifications: resume.certifications.filter(hasText),
    awards: resume.awards.filter(hasText),
    languages: resume.languages.filter(hasText),
    other: other
      .map((section) => ({ ...section, items: clean(section.items).filter(isExtra) }))
      .filter(({ items }) => items.length > 0),
  };
}
