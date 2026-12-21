import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Letter, TailoredResume } from '@shared/application';
import type { DocumentChange, DocumentPath } from '@shared/document-edits';
import { createFormatters } from '@shared/format';
import type { SectionName } from '@shared/resume';
import { useAppearance } from '@/lib/appearance';
import { isolate } from '@/lib/words';

type Doc = TailoredResume | Letter;
type Entry = Record<string, unknown>;

/** The field that names an entry of each kind, in the order they are tried. */
const NAME_FIELDS = ['company', 'institution', 'name', 'title', 'language', 'position'];

function entryName(doc: Doc | undefined, path: DocumentPath, change: DocumentChange): string {
  const entries =
    doc && path.section in doc ? (doc as Record<string, unknown>)[path.section] : null;
  // Paths point into the document after the change, except for an entry that was removed.
  const inDoc = path.line !== undefined || change.change !== 'removed';
  const entry = Array.isArray(entries) && inDoc ? (entries[path.item ?? -1] as Entry) : undefined;
  for (const field of NAME_FIELDS) {
    const value = entry?.[field];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
  }
  if (path.line !== undefined) return '';
  // An entry's own text, as the change gives it, names it too.
  return (change.after ?? change.before ?? '').split(' | ').find((part) => part.trim()) ?? '';
}

/** Names for where changes are: one per part of the document, in reading order. */
export function useChangeNames() {
  const { t } = useTranslation(['applications', 'resumes']);
  // Only for paths in a resume section: the summary and the letter have names of their own.
  const section = (path: DocumentPath): string =>
    t(`resumes:section.${path.section as SectionName}`);

  /** Where one change is, as a short label. */
  const where = (change: DocumentChange, doc?: Doc): string => {
    const { path } = change;
    if (path.section === 'summary') return t('review.summary');
    if (path.section === 'letter') {
      if (path.item === -1) return t('review.greeting');
      if (path.item === -2) return t('review.closing');
      return t('review.paragraph', { number: (path.item ?? 0) + 1 });
    }
    const entry = entryName(doc, path, change);
    return entry
      ? t('review.edits.where', { section: section(path), entry: isolate(entry) })
      : section(path);
  };

  /** "Summary", "2 bullets under Acme": changes in one place are counted together. */
  const parts = (changes: DocumentChange[], doc?: Doc): string[] => {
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
        return t('review.edits.paragraphs', { count: group.length });
      }
      if (key.endsWith(':lines')) {
        const entry = entryName(doc, first.path, first) || section(first.path);
        return t(first.path.section === 'skills' ? 'review.edits.keywords' : 'review.edits.lines', {
          count: group.length,
          entry: isolate(entry),
        });
      }
      return where(first, doc);
    });
  };
  return { where, parts };
}

/** "Alex changed: Summary and 2 bullets under Acme". */
export function useChangesHeading() {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const { parts } = useChangeNames();
  const format = createFormatters(language);
  return (changes: DocumentChange[], doc?: Doc) =>
    t('review.edits.heading', { parts: format.list(parts(changes, doc)) });
}

function Text({ label, text, removed }: { label: string; text: string; removed?: boolean }) {
  return (
    <p className="mt-1">
      <span className="me-2 font-semibold">{label}</span>
      {removed ? (
        <del dir="auto" className="text-muted-foreground">
          {text}
        </del>
      ) : (
        <span dir="auto">{text}</span>
      )}
    </p>
  );
}

/**
 * What Alex changed in a document, each change with the text before and after it. Removed text is
 * struck through and labeled, so its meaning never rests on its look alone.
 */
export function Changes({
  changes,
  doc,
  headingId,
}: {
  changes: DocumentChange[];
  /** The document after the changes, to name the entries they are in. */
  doc?: Doc | undefined;
  headingId?: string;
}) {
  const { t } = useTranslation('applications');
  const ownId = useId();
  const id = headingId ?? ownId;
  const heading = useChangesHeading();
  const { where } = useChangeNames();
  if (changes.length === 0) return null;
  return (
    <section aria-labelledby={id} className="rounded-md border border-border p-4">
      <h3 id={id} className="text-xl font-bold">
        {heading(changes, doc)}
      </h3>
      <ul className="mt-2 space-y-3">
        {changes.map((change, index) => (
          <li key={index}>
            <p className="font-semibold">{where(change, doc)}</p>
            {change.change === 'changed' && (
              <>
                <Text label={t('review.edits.before')} text={change.before ?? ''} removed />
                <Text label={t('review.edits.after')} text={change.after ?? ''} />
              </>
            )}
            {change.change === 'removed' && (
              <Text label={t('review.edits.removed')} text={change.before ?? ''} removed />
            )}
            {change.change === 'added' && (
              <Text label={t('review.edits.added')} text={change.after ?? ''} />
            )}
            {change.change === 'moved' && (
              <Text label={t('review.edits.moved')} text={change.after ?? ''} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
