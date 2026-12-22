import { useTranslation } from 'react-i18next';
import { intlLocale, PSEUDO_RTL, type LanguageCode } from '@shared/languages';
import { voiceQualityNote } from '@shared/voice-quality';
import { useAppearance } from '@/lib/appearance';
import { hearsInCloud } from './voice-notice';

/** The language Alex hears: the one chosen in Settings → Voice, else the interface's. */
export function useHeardLanguage(): LanguageCode {
  const { language, settings } = useAppearance();
  if (settings.stt_language !== 'auto') return settings.stt_language;
  return language === PSEUDO_RTL ? 'en' : language;
}

/**
 * An honest note where speech recognition on this computer often or sometimes mishears the
 * language Alex hears (`voice-quality.ts`), suggesting typing or OpenRouter. Nothing while
 * OpenRouter hears, or where the local models do well.
 */
export function VoiceQualityNote({ className }: { className?: string }) {
  const { t } = useTranslation('voice');
  const { language, settings } = useAppearance();
  const heard = useHeardLanguage();
  if (hearsInCloud(settings)) return null;
  const note = voiceQualityNote(heard, 'local');
  if (!note) return null;
  const name = new Intl.DisplayNames(intlLocale(language), { type: 'language' }).of(
    intlLocale(heard),
  );
  return (
    <p className={className} data-testid="voice-quality-note">
      {t(note === 'poor' ? 'quality.poor' : 'quality.fair', { language: name ?? heard })}
    </p>
  );
}
