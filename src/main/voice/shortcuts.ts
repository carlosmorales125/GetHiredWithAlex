import type { Settings } from '@shared/settings';
import type { VoiceModeService } from './voice-mode';

/** Electron's `globalShortcut`, as far as Alex uses it. */
interface GlobalShortcut {
  register(accelerator: string, run: () => void): boolean;
  unregister(accelerator: string): void;
}

const MODIFIER_NAMES: Record<string, string> = {
  commandorcontrol: 'cmdorctrl',
  cmdorctrl: 'cmdorctrl',
  command: 'command',
  cmd: 'command',
  control: 'control',
  ctrl: 'control',
  alt: 'alt',
  option: 'alt',
  altgr: 'altgr',
  shift: 'shift',
  super: 'super',
  meta: 'super',
};

/** One spelling for an accelerator, so "Shift+CmdOrCtrl+Z" and "CommandOrControl+Shift+Z" match. */
export function normalizeAccelerator(accelerator: string): string {
  // Electron names "+" itself "Plus", so "+" only ever separates.
  const parts = accelerator.split('+');
  const key = parts.pop() ?? '';
  const modifiers = parts
    .map((part) => MODIFIER_NAMES[part.toLowerCase()] ?? part.toLowerCase())
    .sort();
  return [...modifiers, key.toLowerCase()].join('+');
}

/**
 * Keys Alex's own menu and the system's editing roles already use (`menu.ts`): the Voice mode
 * shortcut can't take one, or copying or quitting would turn Voice mode on instead.
 */
const MENU_ACCELERATORS = [
  'CmdOrCtrl+Plus',
  'CmdOrCtrl+=',
  'CmdOrCtrl+-',
  'CmdOrCtrl+0',
  'CmdOrCtrl+Z',
  'Shift+CmdOrCtrl+Z',
  'CmdOrCtrl+Y',
  'CmdOrCtrl+X',
  'CmdOrCtrl+C',
  'CmdOrCtrl+V',
  'Alt+Shift+CmdOrCtrl+V',
  'CmdOrCtrl+A',
  'CmdOrCtrl+Q',
  'CmdOrCtrl+W',
  'CmdOrCtrl+M',
  'CmdOrCtrl+H',
  'Alt+CmdOrCtrl+H',
  'Control+Command+F',
  'F11',
].map(normalizeAccelerator);

export const isMenuAccelerator = (accelerator: string) =>
  MENU_ACCELERATORS.includes(normalizeAccelerator(accelerator));

export interface VoiceShortcutsOptions {
  globalShortcut: GlobalShortcut;
  /** The user's toggle (`toggleVoiceMode`). */
  toggle: () => void;
  settings: () => Settings;
  /** Until V5, only test builds show voice; with it hidden nothing is registered. */
  shown: () => boolean;
}

/**
 * The Voice mode shortcut (`voice_shortcut`). The app menu carries it while Alex is in front
 * (`menu.ts`); with `global_shortcut_enabled` it is also registered with the system, so it works
 * while Chrome is in front. A shortcut that can't be registered is refused before it is saved.
 */
export function createVoiceShortcuts(options: VoiceShortcutsOptions) {
  const { globalShortcut, toggle, settings, shown } = options;
  let registered: string | null = null;

  const wanted = (next: Settings) =>
    shown() && next.global_shortcut_enabled ? next.voice_shortcut : null;

  /** Registers `accelerator` in place of the current one; false, with the old one kept, if taken. */
  const registerOnly = (accelerator: string | null): boolean => {
    if (accelerator === registered) return true;
    const previous = registered;
    if (previous) globalShortcut.unregister(previous);
    registered = null;
    if (accelerator === null) return true;
    let ok = false;
    try {
      ok = globalShortcut.register(accelerator, toggle);
    } catch {
      // Electron throws on an accelerator it can't read.
      ok = false;
    }
    if (ok) {
      registered = accelerator;
      return true;
    }
    if (previous && globalShortcut.register(previous, toggle)) registered = previous;
    return false;
  };

  return {
    /**
     * Whether settings with this shortcut can be saved: not one of the menu's keys and, for a
     * global shortcut, one the system let Alex register (which it now is).
     */
    accept(next: Settings): boolean {
      if (isMenuAccelerator(next.voice_shortcut)) return false;
      return registerOnly(wanted(next));
    },
    /** Registers what the saved settings ask for (at start). */
    apply(): void {
      registerOnly(wanted(settings()));
    },
    dispose(): void {
      registerOnly(null);
    },
  };
}

/**
 * The shortcut's toggle: the user's own action, like the button (rule V-6). Before the first-time
 * notice was read, it opens the notice in Alex's window instead of turning Voice mode on.
 */
export function toggleVoiceMode(options: {
  voice: Pick<VoiceModeService, 'get' | 'set'>;
  noticeSeen: () => boolean;
  openNotice: () => void;
}): void {
  const { voice } = options;
  if (voice.get().on) voice.set(false, 'user');
  else if (!options.noticeSeen()) options.openNotice();
  else voice.set(true, 'user');
}
