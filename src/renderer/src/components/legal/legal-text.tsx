import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { LEGAL, renderLegal, type LegalName } from '@shared/legal';

/** A date such as "2026-12-16", in the interface's language. */
export function useLegalDate(date: string): string {
  const { i18n } = useTranslation();
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year!, month! - 1, day)),
  );
}

/**
 * A legal document, as written in `legal/`. English is the binding version, so the text is shown
 * in English, marked as such for screen readers, with a note in the user's language.
 */
export function LegalText({ name }: { name: LegalName }) {
  const { t } = useTranslation('legal');
  const document = LEGAL[name];
  const html = useMemo(() => renderLegal(document.body), [document]);
  const date = useLegalDate(document.version);
  const article = useRef<HTMLElement>(null);

  // Links open in the user's browser or email app, and only those the documents hold.
  useEffect(() => {
    const element = article.current;
    if (!element) return;
    const open = (event: MouseEvent) => {
      const link = (event.target as Element).closest('a');
      if (!link) return;
      event.preventDefault();
      const url = link.getAttribute('href');
      if (url) void window.api.legal.openLink({ url });
    };
    element.addEventListener('click', open);
    return () => element.removeEventListener('click', open);
  }, []);

  return (
    <>
      <p className="mt-3">{t('binding')}</p>
      <p className="mt-1 text-muted-foreground">{t('version', { date })}</p>
      <article
        ref={article}
        lang="en"
        dir="ltr"
        className="legal mt-6 max-w-prose"
        // The documents come with Alex, and their Markdown can't hold HTML (`renderLegal`).
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}
