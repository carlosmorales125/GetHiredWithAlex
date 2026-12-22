import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Letter, TailoredResume } from '@shared/application';
import {
  changePartOf,
  changeParts,
  changePartText,
  type ChangeWords,
} from '@shared/document-changes';
import type { DocumentChange } from '@shared/document-edits';
import { createFormatters } from '@shared/format';
import { useAppearance } from '@/lib/appearance';
import { isolate } from '@/lib/words';

type Doc = TailoredResume | Letter;

/** Names for where changes are: one per part of the document, in reading order. */
export function useChangeNames() {
  const { t } = useTranslation(['applications', 'resumes']);
  const words: ChangeWords = {
    summary: t('review.summary'),
    greeting: t('review.greeting'),
    closing: t('review.closing'),
    paragraph: (number) => t('review.paragraph', { number }),
    paragraphs: (count) => t('review.edits.paragraphs', { count }),
    section: (section) => t(`resumes:section.${section}`),
    entry: (section, entry) => t('review.edits.where', { section, entry: isolate(entry) }),
    lines: (count, entry) => t('review.edits.lines', { count, entry: isolate(entry) }),
    keywords: (count, entry) => t('review.edits.keywords', { count, entry: isolate(entry) }),
  };

  /** Where one change is, as a short label. */
  const where = (change: DocumentChange, doc?: Doc): string =>
    changePartText(changePartOf(change, doc), words);

  /** "Summary", "2 bullets under Acme": changes in one place are counted together. */
  const parts = (changes: DocumentChange[], doc?: Doc): string[] =>
    changeParts(changes, doc).map((part) => changePartText(part, words));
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
  focusable = false,
  aside,
}: {
  changes: DocumentChange[];
  /** The document after the changes, to name the entries they are in. */
  doc?: Doc | undefined;
  headingId?: string;
  /** The heading can take the focus, for "show me what changed". */
  focusable?: boolean;
  /** More about one change, below its text (what the person said, and where it may go). */
  aside?: (change: DocumentChange) => ReactNode;
}) {
  const { t } = useTranslation('applications');
  const ownId = useId();
  const id = headingId ?? ownId;
  const heading = useChangesHeading();
  const { where } = useChangeNames();
  if (changes.length === 0) return null;
  return (
    <section aria-labelledby={id} className="rounded-md border border-border p-4">
      <h3 id={id} tabIndex={focusable ? -1 : undefined} className="text-xl font-bold">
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
            {aside?.(change)}
          </li>
        ))}
      </ul>
    </section>
  );
}
