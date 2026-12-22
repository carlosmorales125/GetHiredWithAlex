import type { Settings } from '@shared/settings';
import type { VoiceModeService } from './voice-mode';

/** Electron's `globalShortcut`, as far as Alex uses it. */
interface GlobalShortcut {
  register(accelerator: string, run: () => void): boolean;
  unregister(accelerator: string): void;
}

/** Each modifier's key on this system: `CmdOrCtrl` is Command on a Mac, Control elsewhere. */
const modifierKey = (name: string, platform: NodeJS.Platform): string => {
  const mac = platform === 'darwin';
  switch (name.toLowerCase()) {
    case 'commandorcontrol':
    case 'cmdorctrl':
      return mac ? 'command' : 'control';
    case 'command':
    case 'cmd':
    case 'super':
    case 'meta':
      return mac ? 'command' : 'super';
    case 'control':
    case 'ctrl':
      return 'control';
    case 'alt':
    case 'option':
      return 'alt';
    default:
      return name.toLowerCase();
  }
};

/**
 * The keys an accelerator stands for on this system, so "Shift+CmdOrCtrl+Z", "Control+Shift+Z"
 * on Windows and "Command+Shift+Z" on a Mac are the same.
 */
export function normalizeAccelerator(accelerator: string, platform: NodeJS.Platform): string {
  // Electron names "+" itself "Plus", so "+" only ever separates.
  const parts = accelerator.split('+');
  const key = parts.pop() ?? '';
  const modifiers = parts.map((part) => modifierKey(part, platform)).sort();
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
];

export const isMenuAccelerator = (accelerator: string, platform: NodeJS.Platform) =>
  MENU_ACCELERATORS.some(
    (taken) =>
      normalizeAccelerator(taken, platform) === normalizeAccelerator(accelerator, platform),
  );

export interface VoiceShortcutsOptions {
  globalShortcut: GlobalShortcut;
  /** The user's toggle (`toggleVoiceMode`). */
  toggle: () => void;
  settings: () => Settings;
  platform: NodeJS.Platform;
}

/**
 * The Voice mode shortcut (`voice_shortcut`). The app menu carries it while Alex is in front
 * (`menu.ts`); with `global_shortcut_enabled` it is also registered with the system, so it works
 * while Chrome is in front. A shortcut that can't be registered is refused before it is saved.
 */
export function createVoiceShortcuts(options: VoiceShortcutsOptions) {
  const { globalShortcut, toggle, settings, platform } = options;
  let registered: string | null = null;

  const wanted = (next: Settings) => (next.global_shortcut_enabled ? next.voice_shortcut : null);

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
      if (isMenuAccelerator(next.voice_shortcut, platform)) return false;
      return registerOnly(wanted(next));
    },
    /** Registers what the saved settings ask for (at start, after any change, after a failed save). */
    apply(): void {
      registerOnly(wanted(settings()));
    },
    /** Lets go of the global shortcut while Settings records a new one, and takes it back after. */
    suspend(suspended: boolean): void {
      registerOnly(suspended ? null : wanted(settings()));
    },
    dispose(): void {
      registerOnly(null);
    },
  };
}

/**
 * The shortcut's toggle: the user's own action, like the button (rule V-6). Before the first-time
 * notice was read, it opens the notice in Alex's window instead of turning Voice mode on. Turning
 * on needs Alex's window, where the microphone is: it opens first, and with none, nothing turns on.
 */
export async function toggleVoiceMode(options: {
  voice: Pick<VoiceModeService, 'get' | 'set'>;
  noticeSeen: () => boolean;
  openNotice: () => void;
  /** Opens Alex's window if it is closed; true once there is one. */
  openWindow: () => Promise<boolean>;
  /**
   * The first setup is done: before that, where nothing of voice shows, the shortcut and the menu
   * item only turn Voice mode off.
   */
  setUp?: () => boolean;
}): Promise<void> {
  const { voice } = options;
  if (voice.get().on) {
    voice.set(false, 'user');
    return;
  }
  if (options.setUp && !options.setUp()) return;
  if (!options.noticeSeen()) {
    options.openNotice();
    return;
  }
  if (!(await options.openWindow()) || voice.get().on) return;
  voice.set(true, 'user');
}

/** The window's events that end a recording: a reload (or a crash's reload) and closing. */
interface RecordingWindow {
  webContents: { on(event: 'did-start-loading', listener: () => void): unknown };
  once(event: 'closed', listener: () => void): unknown;
}

/**
 * Settings → Voice recording a new shortcut. While it records, the keys are for the field, not a
 * toggle, and the global shortcut is let go. A page that reloads or a window that closes can't
 * say it stopped, so either one ends the recording and takes the shortcut back.
 */
export function createShortcutRecording(shortcuts: { suspend(suspended: boolean): void }) {
  let recording = false;
  const set = (next: boolean) => {
    if (next === recording) return;
    recording = next;
    shortcuts.suspend(next);
  };
  return {
    active: () => recording,
    set,
    /** Ends the recording when this window reloads or closes. */
    watch(window: RecordingWindow): void {
      window.webContents.on('did-start-loading', () => set(false));
      window.once('closed', () => set(false));
    },
  };
}
