// A fact the person stated in their own words, offered to their base resume: where it goes there
// and what is added. Code finds the place (the entry with the same employer, title and dates); a
// fact with no single place is never placed by guess.

import type { Letter, TailoredResume } from './application';
import type { DocumentPath } from './document-path';
import { SECTIONS, type Resume, type SectionName } from './resume';

/** Where in the base resume: its summary, or one entry's list of lines. */
export type StatedPlace = { section: 'summary' } | { section: SectionName; item: number };

export type StatedAddition =
  | {
      ok: true;
      place: StatedPlace;
      /** What is added, as the tailored document says it. */
      text: string;
      /** The entry's name (an employer, a school, a project), or null for the summary. */
      entry: string | null;
    }
  | { ok: false; reason: 'no_place' | 'already' };

const LIST: Partial<Record<SectionName, string>> = {
  work: 'highlights',
  education: 'details',
  skills: 'keywords',
  projects: 'highlights',
  other: 'items',
};
const NAME_FIELD: Partial<Record<SectionName, string>> = {
  work: 'company',
  education: 'institution',
  skills: 'name',
  projects: 'name',
  other: 'title',
};

type Entry = Record<string, unknown>;
const own = (entry: Entry, section: SectionName) =>
  JSON.stringify(Object.entries(entry).filter(([name]) => name !== LIST[section]));

/** The sentences of a text, trimmed, in any language. */
export function sentencesOf(text: string): string[] {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'sentence' });
  return [...segmenter.segment(text)].map(({ segment }) => segment.trim()).filter(Boolean);
}

/**
 * What adding a stated change to the base resume would add, and where. `doc` is the tailored
 * version that holds the change at `path`; `before` is the text there before it.
 */
export function statedAddition(
  base: Resume,
  doc: TailoredResume | Letter,
  path: DocumentPath,
  before: string | null,
): StatedAddition {
  if ('paragraphs' in doc || path.section === 'letter') return { ok: false, reason: 'no_place' };
  if (path.section === 'summary') {
    const was = new Set(sentencesOf(before ?? ''));
    const added = sentencesOf(doc.summary).filter((sentence) => !was.has(sentence));
    if (added.length === 0) return { ok: false, reason: 'no_place' };
    const there = new Set(sentencesOf(base.basics.summary));
    const fresh = added.filter((sentence) => !there.has(sentence));
    if (fresh.length === 0) return { ok: false, reason: 'already' };
    return { ok: true, place: { section: 'summary' }, text: fresh.join(' '), entry: null };
  }
  const section = path.section;
  if (!(SECTIONS as readonly string[]).includes(section)) return { ok: false, reason: 'no_place' };
  const list = LIST[section];
  if (!list || path.item === undefined || path.line === undefined) {
    return { ok: false, reason: 'no_place' };
  }
  const entry = (doc[section] as Entry[])[path.item];
  const line = (entry?.[list] as string[] | undefined)?.[path.line];
  if (!entry || line === undefined || line.trim() === '') return { ok: false, reason: 'no_place' };
  // The tailored entry's own fields come from the base resume: the same ones are the same entry.
  const matches = (base[section] as Entry[]).flatMap((other, index) =>
    own(other, section) === own(entry, section) ? [index] : [],
  );
  if (matches.length !== 1) return { ok: false, reason: 'no_place' };
  const item = matches[0]!;
  const lines = (base[section] as Entry[])[item]![list] as string[];
  if (lines.includes(line.trim())) return { ok: false, reason: 'already' };
  const name = entry[NAME_FIELD[section] ?? ''];
  return {
    ok: true,
    place: { section, item },
    text: line.trim(),
    entry: typeof name === 'string' && name !== '' ? name : null,
  };
}

/** The base resume with the addition in its place. */
export function withAddition(base: Resume, place: StatedPlace, text: string): Resume {
  const copy = structuredClone(base);
  if (place.section === 'summary') {
    const summary = copy.basics.summary.trim();
    // Scripts that end a sentence with their own full stop put no space after it.
    const gap = summary === '' || /[\u3002\uff01\uff1f]$/.test(summary) ? '' : ' ';
    copy.basics.summary = `${summary}${gap}${text}`;
    return copy;
  }
  const list = LIST[place.section];
  if (!list) return copy;
  const entry = (copy[place.section] as Entry[])[place.item];
  if (entry) (entry[list] as string[]).push(text);
  return copy;
}
