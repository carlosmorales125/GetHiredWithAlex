// Taking Alex's edit into a review where the person is typing: field by field, so typing in one
// place survives a change in another. Used by the review (renderer) and by main, which keeps the
// person's typing as its own version under Alex's.

import type { Letter, TailoredResume } from './application';
import { LETTER_CLOSING, LETTER_GREETING, type DocumentPath } from './document-path';
import { SECTIONS, type SectionName } from './resume';

type Doc = TailoredResume | Letter;
type Entry = Record<string, unknown>;

/** The one list of text lines inside each kind of entry (as in `document-edits.ts`). */
const LIST: Partial<Record<SectionName, string>> = {
  work: 'highlights',
  education: 'details',
  skills: 'keywords',
  projects: 'highlights',
  other: 'items',
};

const isLetter = (doc: Doc): doc is Letter => 'paragraphs' in doc;

/** An entry without its list: the fields that say which entry it is. */
const scalars = (entry: Entry | undefined, section: SectionName): Entry | undefined => {
  if (!entry) return undefined;
  const list = LIST[section];
  return Object.fromEntries(Object.entries(entry).filter(([name]) => name !== list));
};

const same = (one: unknown, other: unknown) => JSON.stringify(one) === JSON.stringify(other);

/**
 * A field's key. Resume: `label`, `summary`, `<section>` (its entries were added or removed),
 * `<section>.<entry>` (the entry's own fields), `<section>.<entry>.lines` (lines were added or
 * removed), `<section>.<entry>.<line>`. Letter: `greeting`, `closing`, `paragraphs` (added or
 * removed), `paragraphs.<n>`.
 */
type Key = string;

/** Where the person's typing differs from the version it started from. */
export function dirtyKeys(saved: Doc, local: Doc): Set<Key> {
  const keys = new Set<Key>();
  if (isLetter(saved) || isLetter(local)) {
    if (!isLetter(saved) || !isLetter(local)) return keys;
    if (saved.greeting !== local.greeting) keys.add('greeting');
    if (saved.closing !== local.closing) keys.add('closing');
    if (saved.paragraphs.length !== local.paragraphs.length) keys.add('paragraphs');
    else
      saved.paragraphs.forEach((text, n) => {
        if (text !== local.paragraphs[n]) keys.add(`paragraphs.${n}`);
      });
    return keys;
  }
  if (saved.label !== local.label) keys.add('label');
  if (saved.summary !== local.summary) keys.add('summary');
  for (const section of SECTIONS) {
    const was = saved[section] as Entry[];
    const now = local[section] as Entry[];
    if (was.length !== now.length) {
      keys.add(section);
      continue;
    }
    const list = LIST[section];
    was.forEach((entry, item) => {
      const other = now[item]!;
      if (!same(scalars(entry, section), scalars(other, section))) keys.add(`${section}.${item}`);
      if (!list) return;
      const lines = entry[list] as string[];
      const typed = other[list] as string[];
      if (lines.length !== typed.length) keys.add(`${section}.${item}.lines`);
      else
        lines.forEach((line, at) => {
          if (line !== typed[at]) keys.add(`${section}.${item}.${at}`);
        });
    });
  }
  return keys;
}

/** What a key names in a document, with what it hangs on, so a key means the same place in both. */
function at(doc: Doc, key: Key): unknown {
  if (isLetter(doc)) {
    if (key === 'greeting' || key === 'closing' || key === 'paragraphs') return doc[key];
    const [, n] = key.split('.');
    return [doc.paragraphs.length, doc.paragraphs[Number(n)]];
  }
  if (key === 'label' || key === 'summary') return doc[key];
  const [section, item, line] = key.split('.') as [SectionName, string?, string?];
  const entries = doc[section] as Entry[];
  if (item === undefined) return entries;
  const entry = entries[Number(item)];
  const own = scalars(entry, section);
  // An entry's place counts too: another entry there is another place.
  if (line === undefined) return [entries.length, own];
  const lines = (entry?.[LIST[section] ?? ''] ?? []) as string[];
  if (line === 'lines') return [entries.length, own, lines];
  return [entries.length, own, lines.length, lines[Number(line)]];
}

/** Writes the person's value at a key into a copy that has the same place (checked by `at`). */
function put(target: Doc, from: Doc, key: Key): void {
  if (isLetter(target) && isLetter(from)) {
    if (key === 'greeting' || key === 'closing') target[key] = from[key];
    else if (key === 'paragraphs') target.paragraphs = [...from.paragraphs];
    else {
      const n = Number(key.split('.')[1]);
      target.paragraphs[n] = from.paragraphs[n]!;
    }
    return;
  }
  if (isLetter(target) || isLetter(from)) return;
  if (key === 'label' || key === 'summary') {
    target[key] = from[key];
    return;
  }
  const [section, item, line] = key.split('.') as [SectionName, string?, string?];
  const entries = target[section] as Entry[];
  const source = from[section] as Entry[];
  if (item === undefined) {
    (target as Record<string, unknown>)[section] = structuredClone(source);
    return;
  }
  const n = Number(item);
  const list = LIST[section];
  if (line === undefined) {
    // The entry's own fields; its lines stay as the target has them.
    entries[n] = { ...structuredClone(source[n]!), ...(list ? { [list]: entries[n]![list] } : {}) };
    return;
  }
  if (!list) return;
  const lines = entries[n]![list] as string[];
  const typed = source[n]![list] as string[];
  if (line === 'lines') entries[n] = { ...entries[n]!, [list]: [...typed] };
  else lines[Number(line)] = typed[Number(line)]!;
}

/**
 * Alex's edit (`incoming`, made on `saved`) taken into what the person has (`local`): every place
 * Alex changed takes Alex's text; the person's typing elsewhere (`dirty`, as `dirtyKeys` finds it)
 * stays. A place both changed takes Alex's text, and its key is in `overwritten`.
 */
export function mergeIncoming<D extends Doc>(
  local: D,
  saved: D,
  incoming: D,
  dirty: Set<Key>,
): { doc: D; overwritten: Key[] } {
  const doc = structuredClone(incoming);
  const overwritten: Key[] = [];
  // Whole lists first, then entries, then lines, so a finer key writes into the right place.
  const order = [...dirty].sort((a, b) => a.split('.').length - b.split('.').length);
  for (const key of order) {
    if (same(at(saved, key), at(incoming, key))) put(doc, local, key);
    else overwritten.push(key);
  }
  return { doc, overwritten };
}

/** Where a key is, to name it as the review names changes. Null for the resume's headline. */
export function pathOfKey(key: Key): DocumentPath | null {
  if (key === 'label') return null;
  if (key === 'summary') return { section: 'summary' };
  if (key === 'greeting') return { section: 'letter', item: LETTER_GREETING };
  if (key === 'closing') return { section: 'letter', item: LETTER_CLOSING };
  const [first, second, third] = key.split('.');
  if (first === 'paragraphs') {
    return second === undefined
      ? { section: 'letter' }
      : { section: 'letter', item: Number(second) };
  }
  const section = first as SectionName;
  if (second === undefined) return { section };
  if (third === undefined || third === 'lines') return { section, item: Number(second) };
  return { section, item: Number(second), line: Number(third) };
}
