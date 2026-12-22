import { useQuery } from '@tanstack/react-query';
import { MicOff } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { LevelMeter } from './level-meter';
import { currentSystem, formatShortcut } from './shortcut';
import { useVoiceMode } from './use-voice-mode';
import { hearsInCloud, VoiceNotice } from './voice-notice';

/**
 * One switch for every voice surface (`VOICE_UI_SHOWN` in the plan): the Ask Alex button and
 * panel, the Voice mode button and the listening bar. Main says yes only in test builds started
 * with ALEX_VOICE_UI=1, until V5 updates the Privacy Policy and shows voice to everyone.
 */
export function useVoiceUiShown(): boolean {
  const { data } = useQuery({
    queryKey: ['voice:uiShown'],
    queryFn: () => window.api.voice.uiShown(),
    staleTime: Infinity,
  });
  return data === true;
}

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
  const shown = useVoiceUiShown();
  const { on } = useVoiceMode();
  const { settings } = useAppearance();
  const shortcut = useVoiceShortcut();
  const [asking, setAsking] = useState(false);
  const [tip, setTip] = useState(false);
  const tipId = useId();

  // The shortcut before the notice was read: main brought Alex to the front to show it.
  useEffect(() => {
    if (!shown) return;
    return window.api.voice.onAskNotice(() => setAsking(true));
  }, [shown]);

  if (!shown) return null;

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
