import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppearance } from '@/lib/appearance';
import { currentSystem, matchesAccelerator, matchesAcceleratorKey } from './shortcut';
import { useVoiceMode } from './use-voice-mode';

type Source = 'key' | 'button';

/** Fields where a held key types: the hold-to-talk key never counts there. */
function isTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLInputElement &&
      !['button', 'checkbox', 'radio', 'submit', 'reset', 'range', 'color', 'file'].includes(
        target.type,
      ))
  );
}

/** Controls that Space and Enter press: those keys stay theirs. */
const isControl = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  target.closest('button, a[href], summary, input, [role="button"], [role="tab"]') !== null;

/**
 * Hold to talk (`listen_mode: 'hold_to_talk'`): Alex hears only while `ptt_shortcut` is held in
 * Alex's window (not in text fields, auto-repeat counted once) or the bar's button is pressed.
 * Main relays frames only while it was told so (`voice:ptt`). Voice mode and its indicators stay
 * on the whole time; only what is heard waits for the hold.
 */
export function useHoldToTalk() {
  const { on } = useVoiceMode();
  const { settings } = useAppearance();
  const active = on && settings.listen_mode === 'hold_to_talk';
  const shortcut = settings.ptt_shortcut;
  const [held, setHeld] = useState(false);
  const sources = useRef(new Set<Source>());
  const told = useRef(false);

  const press = useCallback((source: Source, down: boolean) => {
    if (down) sources.current.add(source);
    else sources.current.delete(source);
    const now = sources.current.size > 0;
    if (now === told.current) return;
    told.current = now;
    window.api.voice.ptt(now);
    setHeld(now);
  }, []);

  useEffect(() => {
    if (!active) return;
    const system = currentSystem();
    const down = (event: KeyboardEvent) => {
      if (event.repeat || isTextField(event.target)) return;
      if (!matchesAccelerator(shortcut, event, system)) return;
      if ((event.key === ' ' || event.key === 'Enter') && isControl(event.target)) return;
      event.preventDefault();
      press('key', true);
    };
    // Modifiers may come up first: the key alone ends the hold.
    const up = (event: KeyboardEvent) => {
      if (matchesAcceleratorKey(shortcut, event)) press('key', false);
    };
    const letGo = () => {
      press('key', false);
      press('button', false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', letGo);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', letGo);
      letGo();
    };
  }, [active, shortcut, press]);

  return { active, held: active && held, press };
}
