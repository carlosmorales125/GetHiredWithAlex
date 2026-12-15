import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import type { LetterStyle, LetterStyleSummary } from '@shared/letters';
import { useAppearance } from '@/lib/appearance';
import { isolate } from '@/lib/words';

/** A style's name, or "Style 2" until the user names it. */
export function useStyleName() {
  const { t } = useTranslation('letters');
  return (style: Pick<LetterStyleSummary, 'name'> | null, number: number) =>
    style === null ? t('builtIn.name') : style.name?.trim() || t('styles.unnamed', { number });
}

/** How a style reads, in plain words. */
export function StyleSummary({ style }: { style: LetterStyle }) {
  const { t } = useTranslation('letters');
  const { list } = createFormatters(useAppearance().language);
  return (
    <div className="mt-2 space-y-1">
      <p>
        {t('styles.summary', {
          tone: style.tone,
          words: style.words,
          paragraphs: style.paragraphs,
          opening: style.opening,
          body: style.body,
        })}
      </p>
      {style.greeting && <p>{t('styles.greeting', { text: isolate(style.greeting) })}</p>}
      {style.signOff && <p>{t('styles.signOff', { text: isolate(style.signOff) })}</p>}
      {style.phrases.length > 0 && (
        <p>
          {t('styles.phrases', {
            list: list(style.phrases.map((phrase) => `“${isolate(phrase)}”`)),
          })}
        </p>
      )}
    </div>
  );
}
