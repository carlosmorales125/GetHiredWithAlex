import { z } from 'zod';
import type { Letter, TailoredResume } from './application';
import type { DocumentChange, DocumentPath } from './document-edits';
import { SECTIONS, type SectionName } from './resume';

type Doc = TailoredResume | Letter;
type Entry = Record<string, unknown>;

/** The field that names an entry of each kind, in the order they are tried. */
const NAME_FIELDS = ['company', 'institution', 'name', 'title', 'language', 'position'];

/** What an entry is called: its employer, school, name or title. Empty when it has none. */
export function entryNameOf(entry: unknown): string {
  if (!entry || typeof entry !== 'object') return '';
  for (const field of NAME_FIELDS) {
    const value = (entry as Entry)[field];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
  }
  return '';
}

function entryName(doc: Doc | undefined, path: DocumentPath, change: DocumentChange): string {
  const entries =
    doc && path.section in doc ? (doc as Record<string, unknown>)[path.section] : null;
  // Paths point into the document after the change, except for an entry that was removed.
  const inDoc = path.line !== undefined || change.change !== 'removed';
  const entry = Array.isArray(entries) && inDoc ? (entries[path.item ?? -1] as Entry) : undefined;
  const named = entryNameOf(entry);
  if (named || path.line !== undefined) return named;
  // An entry's own text, as the change gives it, names it too.
  return (change.after ?? change.before ?? '').split(' | ').find((part) => part.trim()) ?? '';
}

const sectionSchema = z.enum(SECTIONS);
const nameSchema = z.string().max(500);

/**
 * Where changes are, one per part of a document, in reading order: "Summary", "2 bullets under
 * Acme". Names only, no text of the documents beyond an entry's name. The review and Alex's
 * replies put them in words.
 */
export const changePartSchema = z.discriminatedUnion('part', [
  z.strictObject({ part: z.enum(['summary', 'greeting', 'closing']) }),
  z.strictObject({ part: z.literal('paragraph'), number: z.int().min(1) }),
  z.strictObject({ part: z.literal('paragraphs'), count: z.int().min(1) }),
  /** `entry` is empty when the entry has no name: the section names it. */
  z.strictObject({
    part: z.enum(['lines', 'keywords']),
    section: sectionSchema,
    entry: nameSchema,
    count: z.int().min(1),
  }),
  z.strictObject({ part: z.literal('entry'), section: sectionSchema, entry: nameSchema }),
  z.strictObject({ part: z.literal('section'), section: sectionSchema }),
]);
export type ChangePart = z.infer<typeof changePartSchema>;

/** Where one change is. */
export function changePartOf(change: DocumentChange, doc?: Doc): ChangePart {
  const { path } = change;
  if (path.section === 'summary') return { part: 'summary' };
  if (path.section === 'letter') {
    if (path.item === -1) return { part: 'greeting' };
    if (path.item === -2) return { part: 'closing' };
    return { part: 'paragraph', number: (path.item ?? 0) + 1 };
  }
  const entry = entryName(doc, path, change);
  return entry
    ? { part: 'entry', section: path.section, entry }
    : { part: 'section', section: path.section };
}

/** Changes in one place are counted together. */
export function changeParts(changes: DocumentChange[], doc?: Doc): ChangePart[] {
  const groups = new Map<string, DocumentChange[]>();
  for (const change of changes) {
    const { section: name, item, line } = change.path;
    const key =
      name === 'letter'
        ? item !== undefined && item >= 0
          ? 'letter:paragraphs'
          : `letter:${item}`
        : line !== undefined
          ? `${name}:${item}:lines`
          : `${name}:${item ?? ''}`;
    groups.set(key, [...(groups.get(key) ?? []), change]);
  }
  return [...groups.entries()].map(([key, group]) => {
    const [first] = group as [DocumentChange];
    if (key === 'letter:paragraphs' && group.length > 1) {
      return { part: 'paragraphs', count: group.length };
    }
    const { section } = first.path;
    if (key.endsWith(':lines') && section !== 'letter' && section !== 'summary') {
      return {
        part: section === 'skills' ? 'keywords' : 'lines',
        section,
        entry: entryName(doc, first.path, first),
        count: group.length,
      };
    }
    return changePartOf(first, doc);
  });
}

/** The words for each kind of part, so the review and Alex's replies say them alike. */
export interface ChangeWords {
  summary: string;
  greeting: string;
  closing: string;
  paragraph: (number: number) => string;
  paragraphs: (count: number) => string;
  section: (section: SectionName) => string;
  entry: (section: string, entry: string) => string;
  lines: (count: number, entry: string) => string;
  keywords: (count: number, entry: string) => string;
}

export function changePartText(part: ChangePart, words: ChangeWords): string {
  switch (part.part) {
    case 'summary':
    case 'greeting':
    case 'closing':
      return words[part.part];
    case 'paragraph':
      return words.paragraph(part.number);
    case 'paragraphs':
      return words.paragraphs(part.count);
    case 'section':
      return words.section(part.section);
    case 'entry':
      return words.entry(words.section(part.section), part.entry);
    case 'lines':
    case 'keywords':
      return words[part.part](part.count, part.entry || words.section(part.section));
  }
}
