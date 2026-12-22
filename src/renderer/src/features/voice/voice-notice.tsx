import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Settings } from '@shared/settings';
import { Button } from '@/components/ui/button';
import { VoiceQualityNote } from './voice-quality-note';

/** OpenRouter hears only when it is chosen with a model, as main's `VoiceSession` decides. */
export const hearsInCloud = (settings: Pick<Settings, 'stt_engine' | 'stt_model'>) =>
  settings.stt_engine === 'openrouter' && settings.stt_model !== null;

/**
 * The first-time notice, before the microphone ever opens: what Alex hears, that audio isn't
 * saved, where speech is turned into text, how to turn Voice mode off, and how well speech
 * recognition on this computer hears the language (`VoiceQualityNote`). A native dialog, as in
 * `components/confirm-dialog.tsx`: it keeps focus inside, closes with Escape ("Not now") and gives
 * focus back to the Voice mode button. Only "Turn on Voice mode" turns it on.
 */
export function VoiceNotice({
  cloud,
  shortcut,
  onTurnOn,
  onClose,
}: {
  cloud: boolean;
  shortcut: string;
  onTurnOn: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('voice');
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const turnOn = useRef(false);

  // Opened once; closing it is the only way out, and that unmounts it.
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onClose={() => (turnOn.current ? onTurnOn() : onClose())}
      className="m-auto max-w-lg border border-input bg-card p-6 text-foreground backdrop:bg-background/80 sm:p-8"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          turnOn.current = true;
          dialog.current?.close();
        }}
      >
        <h2 id={`${id}-title`} className="text-xl font-bold">
          {t('notice.title')}
        </h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 ps-6">
          <li>{t('notice.hears')}</li>
          <li>{t('notice.notSaved')}</li>
          <li>{t(cloud ? 'notice.cloud' : 'notice.local')}</li>
          <li>{t('notice.understand')}</li>
          <li>{t('notice.off', { shortcut })}</li>
        </ul>
        <VoiceQualityNote className="mt-3" />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => dialog.current?.close()}>
            {t('notice.notNow')}
          </Button>
          <Button type="submit">{t('notice.turnOn')}</Button>
        </div>
      </form>
    </dialog>
  );
}
