import { z } from 'zod';
import { claimSchema, type Letter, type TailoredResume } from './application';
import { SECTIONS, type SectionName } from './resume';

/** The parts of a resume that edits can name: its sections and the summary. */
export type ResumeSection = SectionName | 'summary';

/** The parts of each document a request may name, as the review reports its focus. */
export const RESUME_PARTS = ['summary', ...SECTIONS] as const satisfies readonly ResumeSection[];
export const LETTER_PARTS = ['greeting', 'paragraphs', 'closing'] as const;
export type LetterPart = (typeof LETTER_PARTS)[number];
export type DocumentPart = ResumeSection | LetterPart;

/**
 * Where an edit or a change is. For a resume: a section, the entry in it and, for entries with a
 * list (highlights, details, keywords, items), the line in that list. For a letter, `section` is
 * 'letter' and `item` is the paragraph, -1 for the greeting and -2 for the closing.
 */
export type DocumentPath = {
  section: ResumeSection | 'letter';
  item?: number | undefined;
  line?: number | undefined;
};

export type DocumentChange = {
  path: DocumentPath;
  change: 'changed' | 'added' | 'removed' | 'moved';
  before: string | null;
  after: string | null;
};

const SECTION_NAMES = ['summary', ...SECTIONS, 'letter'] as const;
const LETTER_GREETING = -1;
const LETTER_CLOSING = -2;

export const documentPathSchema = z.strictObject({
  section: z.enum(SECTION_NAMES),
  item: z.number().int().min(LETTER_CLOSING).max(1_000).optional(),
  line: z.number().int().min(0).max(1_000).optional(),
});

const text = z.string().max(5_000);

export const documentEditSchema = z.discriminatedUnion('op', [
  z.strictObject({
    op: z.literal('replace_text'),
    path: documentPathSchema,
    text,
    userStated: z.boolean().optional(),
  }),
  z.strictObject({
    op: z.literal('rewrite_bullet'),
    path: documentPathSchema,
    text,
    userStated: z.boolean().optional(),
  }),
  z.strictObject({
    op: z.literal('reorder'),
    section: z.enum([...SECTIONS, 'letter']),
    order: z.array(z.number().int().min(0).max(1_000)).max(200),
  }),
  z.strictObject({
    op: z.literal('move'),
    path: documentPathSchema,
    to: z.number().int().min(0).max(1_000),
  }),
  z.strictObject({ op: z.literal('remove'), path: documentPathSchema }),
  z.strictObject({
    op: z.literal('set_tone'),
    tone: z.enum(['more_formal', 'less_formal', 'warmer', 'more_direct']),
  }),
]);
export type DocumentEdit = z.infer<typeof documentEditSchema>;

export const documentKindSchema = z.enum(['resume', 'letter']);
export const documentPartSchema = z.enum([...RESUME_PARTS, ...LETTER_PARTS]);
export const documentChangesSchema = z.array(
  z.object({
    path: documentPathSchema,
    change: z.enum(['changed', 'added', 'removed', 'moved']),
    before: z.string().nullable(),
    after: z.string().nullable(),
  }),
);

/**
 * What an edit by request did, as its run keeps it: the version, never the changed texts (they
 * hold Your details' values again). Problems are as a model may read them (placeholders).
 */
export const editOutcomeSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), version: z.number(), stated: z.array(documentPathSchema) }),
  z.object({
    ok: z.literal(false),
    reason: z.enum(['busy', 'no_document', 'bad_edit', 'untrue', 'no_change']),
    problems: z.array(claimSchema).optional(),
  }),
]);
export type EditOutcome = z.infer<typeof editOutcomeSchema>;

/** What an edit did: a new version, or why there is none. */
export const editResultSchema = z.discriminatedUnion('ok', [
  z.object({
    ok: z.literal(true),
    version: z.number(),
    changes: documentChangesSchema,
    stated: z.array(documentPathSchema),
  }),
  z.object({
    ok: z.literal(false),
    reason: z.enum(['busy', 'no_document', 'bad_edit', 'untrue', 'no_change']),
    problems: z.array(claimSchema).optional(),
  }),
]);

export type DocumentKind = 'resume' | 'letter';
export type EditResult<D> =
  | { ok: true; doc: D; stated: DocumentPath[] }
  | { ok: false; reason: 'bad_path' | 'not_permutation' | 'empty' };

/** The one list of text lines inside each kind of entry. */
export const LIST_FIELD = {
  work: 'highlights',
  education: 'details',
  skills: 'keywords',
  projects: 'highlights',
  other: 'items',
} as const;

type Entry = Record<string, unknown>;
type Failure = 'bad_path' | 'not_permutation';
class EditFailure extends Error {
  constructor(readonly reason: Failure) {
    super(reason);
  }
}
const fail = (reason: Failure = 'bad_path'): never => {
  throw new EditFailure(reason);
};

const isIndex = (n: unknown, length: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < length;

const isSectionName = (s: string): s is SectionName => (SECTIONS as readonly string[]).includes(s);
const hasList = (s: SectionName): s is keyof typeof LIST_FIELD => s in LIST_FIELD;

const moveWithin = <T>(items: T[], from: number, to: number): void => {
  if (!isIndex(to, items.length)) fail();
  const [one] = items.splice(from, 1);
  items.splice(to, 0, one as T);
};

/** The array an edit's path points into: a section's entries, or one entry's lines. */
function targetArray(
  doc: TailoredResume | Letter,
  kind: DocumentKind,
  path: DocumentPath,
): unknown[] {
  if (kind === 'letter') {
    if (path.section !== 'letter' || path.line !== undefined) return fail();
    return (doc as Letter).paragraphs;
  }
  if (path.section === 'letter' || path.section === 'summary' || !isSectionName(path.section)) {
    return fail();
  }
  const entries = (doc as TailoredResume)[path.section] as Entry[];
  if (path.line === undefined) return entries;
  if (!hasList(path.section) || !isIndex(path.item, entries.length)) return fail();
  return (entries[path.item] as Entry)[LIST_FIELD[path.section]] as unknown[];
}

/** Where a text edit writes: reads and sets one string. */
function setText(
  doc: TailoredResume | Letter,
  kind: DocumentKind,
  path: DocumentPath,
  value: string,
  bullet: boolean,
): void {
  if (kind === 'resume' && path.section === 'summary') {
    if (bullet || path.item !== undefined || path.line !== undefined) fail();
    (doc as TailoredResume).summary = value;
    return;
  }
  if (kind === 'letter') {
    if (bullet || path.section !== 'letter' || path.line !== undefined) fail();
    const letter = doc as Letter;
    if (path.item === LETTER_GREETING) letter.greeting = value;
    else if (path.item === LETTER_CLOSING) letter.closing = value;
    else if (isIndex(path.item, letter.paragraphs.length)) letter.paragraphs[path.item] = value;
    else fail();
    return;
  }
  // A resume line. Anything else would write an employer, title, school or date: never allowed.
  if (path.line === undefined || path.item === undefined) fail();
  const lines = targetArray(doc, kind, path);
  if (!isIndex(path.line, lines.length)) fail();
  lines[path.line as number] = value;
}

function applyOne(
  doc: TailoredResume | Letter,
  kind: DocumentKind,
  edit: DocumentEdit,
  stated: DocumentPath[],
): void {
  switch (edit.op) {
    case 'set_tone':
      return;
    case 'replace_text':
    case 'rewrite_bullet':
      setText(doc, kind, edit.path, edit.text, edit.op === 'rewrite_bullet');
      if (edit.userStated) stated.push(edit.path);
      return;
    case 'reorder': {
      if (kind === 'letter' ? edit.section !== 'letter' : edit.section === 'letter') fail();
      const items = targetArray(doc, kind, { section: edit.section });
      const sorted = [...edit.order].sort((a, b) => a - b);
      if (sorted.length !== items.length || sorted.some((n, i) => n !== i)) fail('not_permutation');
      const copy = [...items];
      edit.order.forEach((from, i) => {
        items[i] = copy[from];
      });
      return;
    }
    case 'move':
    case 'remove': {
      if (kind === 'letter' && (edit.path.item === undefined || edit.path.item < 0)) fail();
      const items = targetArray(doc, kind, edit.path);
      const at = edit.path.line ?? edit.path.item;
      if (!isIndex(at, items.length)) fail();
      if (edit.op === 'move') moveWithin(items, at as number, edit.to);
      else if (kind === 'letter' && items.length === 1) fail();
      else items.splice(at as number, 1);
      return;
    }
  }
}

/** Applies edits to a copy of the document. Employers, titles, schools and dates are never writable. */
export function applyEdits<D extends TailoredResume | Letter>(
  kind: DocumentKind,
  doc: D,
  edits: DocumentEdit[],
): EditResult<D> {
  if (edits.length === 0) return { ok: false, reason: 'empty' };
  const copy = structuredClone(doc);
  const stated: DocumentPath[] = [];
  try {
    for (const edit of edits) applyOne(copy, kind, edit, stated);
  } catch (error) {
    if (error instanceof EditFailure) return { ok: false, reason: error.reason };
    throw error;
  }
  return { ok: true, doc: copy, stated };
}

// ---- Diff ----

type Step = { kind: 'changed' | 'added' | 'removed' | 'moved'; bi: number; ai: number };

/**
 * Compares two lists by key. Equal keys are the same item (a different place is `moved`, found by
 * keeping the longest run that stayed in order); left over items at the same place are `changed`.
 */
function diffSequence(before: string[], after: string[]): Step[] {
  const used = new Set<number>();
  const pairs: { bi: number; ai: number }[] = [];
  after.forEach((key, ai) => {
    const bi = before.findIndex((k, i) => k === key && !used.has(i));
    if (bi >= 0) {
      used.add(bi);
      pairs.push({ bi, ai });
    }
  });

  // Longest increasing run of `bi` along `ai`: those stayed in order, the rest moved.
  const best: number[] = pairs.map(() => 1);
  const prev: number[] = pairs.map(() => -1);
  let top = -1;
  pairs.forEach((p, i) => {
    for (let j = 0; j < i; j++) {
      if (pairs[j]!.bi < p.bi && (best[j] ?? 0) + 1 > (best[i] ?? 0)) {
        best[i] = (best[j] ?? 0) + 1;
        prev[i] = j;
      }
    }
    if (top < 0 || (best[i] ?? 0) > (best[top] ?? 0)) top = i;
  });
  const stable = new Set<number>();
  for (let i = top; i >= 0; i = prev[i] ?? -1) stable.add(i);

  const steps: Step[] = [];
  pairs.forEach((p, i) => {
    if (!stable.has(i)) steps.push({ kind: 'moved', ...p });
  });
  const matchedAfter = new Set(pairs.map((p) => p.ai));
  const gone = before.map((_, bi) => bi).filter((bi) => !used.has(bi));
  const fresh = after.map((_, ai) => ai).filter((ai) => !matchedAfter.has(ai));
  const goneSet = new Set(gone);
  const freshSet = new Set(fresh);
  for (const bi of gone) {
    if (freshSet.has(bi)) {
      steps.push({ kind: 'changed', bi, ai: bi });
      freshSet.delete(bi);
      goneSet.delete(bi);
    }
  }
  for (const bi of goneSet) steps.push({ kind: 'removed', bi, ai: -1 });
  for (const ai of freshSet) steps.push({ kind: 'added', bi: -1, ai });
  return steps;
}

type Positioned = DocumentChange & { at: [number, number] };

function pushLines(
  out: Positioned[],
  section: ResumeSection | 'letter',
  item: number | undefined,
  before: string[],
  after: string[],
  atItem: number,
): void {
  for (const s of diffSequence(before, after)) {
    const line = s.ai >= 0 ? s.ai : s.bi;
    out.push({
      path: item === undefined ? { section, line } : { section, item, line },
      change: s.kind,
      before: s.bi >= 0 ? before[s.bi]! : null,
      after: s.ai >= 0 ? after[s.ai]! : null,
      at: [atItem, line],
    });
  }
}

const scalarsOf = (entry: Entry): string =>
  Object.values(entry)
    .filter((v): v is string => typeof v === 'string')
    .join(' | ');

function diffResume(before: TailoredResume, after: TailoredResume): DocumentChange[] {
  const out: Positioned[] = [];
  if (before.summary !== after.summary) {
    out.push({
      path: { section: 'summary' },
      change: 'changed',
      before: before.summary,
      after: after.summary,
      at: [-1, 0],
    });
  }
  SECTIONS.forEach((section, n) => {
    const was = before[section] as Entry[];
    const now = after[section] as Entry[];
    const field = hasList(section) ? LIST_FIELD[section] : null;
    // Entries are the same when everything but their list is the same.
    const keyOf = (e: Entry): string => scalarsOf(e);
    for (const s of diffSequence(was.map(keyOf), now.map(keyOf))) {
      const item = s.ai >= 0 ? s.ai : s.bi;
      const was1 = s.bi >= 0 ? (was[s.bi] as Entry) : undefined;
      const now1 = s.ai >= 0 ? (now[s.ai] as Entry) : undefined;
      out.push({
        path: { section, item },
        change: s.kind,
        before: was1 ? scalarsOf(was1) : null,
        after: now1 ? scalarsOf(now1) : null,
        at: [n * 10_000 + item, -1],
      });
    }
    // Lines of entries that are the same entry (equal fields), compared by text.
    if (field) {
      const nowKeys = now.map(keyOf);
      const taken = new Set<number>();
      was.forEach((entry) => {
        const ai = nowKeys.findIndex((k, i) => k === keyOf(entry) && !taken.has(i));
        if (ai < 0) return;
        taken.add(ai);
        pushLines(
          out,
          section,
          ai,
          entry[field] as string[],
          (now[ai] as Entry)[field] as string[],
          n * 10_000 + ai,
        );
      });
    }
  });
  const rank = (p: Positioned): number => (p.path.section === 'summary' ? -1 : p.at[0]);
  return out
    .sort((a, b) => rank(a) - rank(b) || a.at[1] - b.at[1])
    .map((p) => {
      const { at, ...change } = p;
      void at;
      return change;
    });
}

function diffLetter(before: Letter, after: Letter): DocumentChange[] {
  const out: DocumentChange[] = [];
  const part = (item: number, a: string, b: string): void => {
    if (a !== b)
      out.push({ path: { section: 'letter', item }, change: 'changed', before: a, after: b });
  };
  part(LETTER_GREETING, before.greeting, after.greeting);
  const paragraphs = diffSequence(before.paragraphs, after.paragraphs).map((s) => ({
    path: { section: 'letter' as const, item: s.ai >= 0 ? s.ai : s.bi },
    change: s.kind,
    before: s.bi >= 0 ? before.paragraphs[s.bi]! : null,
    after: s.ai >= 0 ? after.paragraphs[s.ai]! : null,
  }));
  out.push(...paragraphs.sort((a, b) => a.path.item - b.path.item));
  part(LETTER_CLOSING, before.closing, after.closing);
  return out;
}

/** What differs between two versions of a document, in the order the document reads. */
export function diffDocuments(
  kind: DocumentKind,
  before: TailoredResume | Letter,
  after: TailoredResume | Letter,
): DocumentChange[] {
  return kind === 'letter'
    ? diffLetter(before as Letter, after as Letter)
    : diffResume(before as TailoredResume, after as TailoredResume);
}
