import { MicOff } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { LevelMeter } from './level-meter';
import { currentSystem, formatShortcut } from './shortcut';
import { useVoiceMode } from './use-voice-mode';
import { hearsInCloud, VoiceNotice } from './voice-notice';

/** The Voice mode shortcut, with this system's key names. */
export function useVoiceShortcut(): string {
  return formatShortcut(useAppearance().settings.voice_shortcut, currentSystem());
}

/**
 * The top bar's Voice mode toggle: "Voice mode: Off" with a crossed-out microphone, or a filled
 * "Voice mode: On" with the microphone's level. The first turn-on shows the notice first; the
 * microphone opens only after "Turn on Voice mode".
 */
export function VoiceModeButton() {
  const { t } = useTranslation('voice');
  const { on } = useVoiceMode();
  const { settings } = useAppearance();
  const shortcut = useVoiceShortcut();
  const [asking, setAsking] = useState(false);
  const [tip, setTip] = useState(false);
  const tipId = useId();

  // The shortcut before the notice was read: main brought Alex to the front to show it.
  useEffect(() => window.api.voice.onAskNotice(() => setAsking(true)), []);

  // A tooltip the pointer opened goes away with Escape too, wherever the focus is (WCAG 1.4.13).
  useEffect(() => {
    if (!tip) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTip(false);
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [tip]);

  const turn = (next: boolean) => void window.api.voice.set(next).catch(() => {});
  const toggle = () => {
    if (on) turn(false);
    else if (!settings.voice_notice_seen) setAsking(true);
    else turn(true);
  };
  const turnOnAfterNotice = async () => {
    setAsking(false);
    await window.api.settings.set({ voice_notice_seen: true }).catch(() => {});
    turn(true);
  };

  return (
    <div
      className="relative self-center"
      onPointerEnter={() => setTip(true)}
      onPointerLeave={() => setTip(false)}
    >
      <Button
        variant={on ? 'default' : 'outline'}
        aria-pressed={on}
        aria-describedby={tipId}
        onClick={toggle}
        onFocus={() => setTip(true)}
        onBlur={() => setTip(false)}
        onKeyDown={(event) => {
          // A tooltip goes away with Escape, without moving the focus (WCAG 1.4.13).
          if (event.key === 'Escape' && tip) {
            event.stopPropagation();
            setTip(false);
          }
        }}
        className="min-h-11 min-w-11 rounded-full"
      >
        {on ? <LevelMeter /> : <MicOff aria-hidden="true" className="size-5 shrink-0" />}
        {t(on ? 'mode.button.on' : 'mode.button.off')}
      </Button>
      <span
        id={tipId}
        role="tooltip"
        hidden={!tip}
        className="absolute end-0 top-full z-10 mt-1 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-sm text-foreground"
      >
        {t('mode.button.shortcut', { shortcut })}
      </span>
      {asking && (
        <VoiceNotice
          cloud={hearsInCloud(settings)}
          shortcut={shortcut}
          onTurnOn={() => void turnOnAfterNotice()}
          onClose={() => setAsking(false)}
        />
      )}
    </div>
  );
}
