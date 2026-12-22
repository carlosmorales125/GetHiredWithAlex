import { useTranslation } from 'react-i18next';
import { intlLocale, PSEUDO_RTL, type LanguageCode } from '@shared/languages';
import { voiceQualityNote } from '@shared/voice-quality';
import { useAppearance } from '@/lib/appearance';
import { hearsInCloud } from './voice-notice';

/** The language Alex speaks and, on `auto`, hears: the interface's (English for the test locale). */
export function useVoiceLanguage(): LanguageCode {
  const { language } = useAppearance();
  return language === PSEUDO_RTL ? 'en' : language;
}

/** The language Alex hears: the one chosen in Settings → Voice, else the interface's. */
export function useHeardLanguage(): LanguageCode {
  const { settings } = useAppearance();
  const voiceLanguage = useVoiceLanguage();
  return settings.stt_language === 'auto' ? voiceLanguage : settings.stt_language;
}

/** A spoken language's name: Chinese, not "Simplified Chinese" (a script isn't heard). */
const spokenTag = (code: LanguageCode) => (code === 'zh-Hans' ? 'zh' : intlLocale(code));

/**
 * An honest note where speech recognition on this computer often or sometimes mishears the
 * language Alex hears (`voice-quality.ts`), suggesting typing or OpenRouter; null while OpenRouter
 * hears, or where the local models do well.
 */
export function useVoiceQualityNote(): string | null {
  const { t } = useTranslation('voice');
  const { language, settings } = useAppearance();
  const heard = useHeardLanguage();
  if (hearsInCloud(settings)) return null;
  const note = voiceQualityNote(heard, 'local');
  if (!note) return null;
  const name = new Intl.DisplayNames(intlLocale(language), { type: 'language' }).of(
    spokenTag(heard),
  );
  return t(note === 'poor' ? 'quality.poor' : 'quality.fair', { language: name ?? heard });
}

/** The note as a paragraph; `id` lets the language select point to it (`aria-describedby`). */
export function VoiceQualityNote({ id, className }: { id?: string; className?: string }) {
  const note = useVoiceQualityNote();
  if (!note) return null;
  return (
    <p id={id} className={className} data-testid="voice-quality-note">
      {note}
    </p>
  );
}
