import { resumeSectionsSchema, SECTIONS, type Resume, type SectionName } from '@shared/resume';

/** One job, school or other part of a section, for code that treats all sections alike. */
export type Entry = Record<string, string | string[]>;

export const insertAt = <T>(items: readonly T[], index: number, item: T): T[] => [
  ...items.slice(0, index),
  item,
  ...items.slice(index),
];
export const removeAt = <T>(items: readonly T[], index: number): T[] =>
  items.filter((_, position) => position !== index);
export const replaceAt = <T>(items: readonly T[], index: number, item: T): T[] =>
  items.map((old, position) => (position === index ? item : old));

export function moveItem<T>(items: readonly T[], index: number, step: 1 | -1): T[] {
  const target = index + step;
  if (target < 0 || target >= items.length) return [...items];
  return insertAt(removeAt(items, index), target, items[index]!);
}

export function newEntry<S extends SectionName>(section: S): Resume[S][number] {
  return resumeSectionsSchema.shape[section].parse([{}])[0] as Resume[S][number];
}

const withoutEmptyLines = (entry: Entry): Entry =>
  Object.fromEntries(
    Object.entries(entry).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.filter((line) => line.trim()) : value,
    ]),
  );
const hasText = (entry: Entry) =>
  Object.values(entry).some((value) => (Array.isArray(value) ? value.length > 0 : value.trim()));

/** The resume without the lines and entries that were added but not filled in. */
/** The sections without empty lines and entries, as they are saved. */
export function sectionsToSave<T extends Omit<Resume, 'basics'>>(resume: T): T {
  const sections = SECTIONS.map((section) => [
    section,
    (resume[section] as Entry[]).map(withoutEmptyLines).filter(hasText),
  ]);
  return { ...resume, ...(Object.fromEntries(sections) as Omit<Resume, 'basics'>) };
}

export function toSave(resume: Resume): Resume {
  return {
    ...sectionsToSave(resume),
    basics: withoutEmptyLines(resume.basics) as Resume['basics'],
  };
}
