import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '../../src/shared/settings';
import {
  createShortcutRecording,
  createVoiceShortcuts,
  toggleVoiceMode,
} from '../../src/main/voice/shortcuts';
import { VoiceModeService, voiceSetHandler } from '../../src/main/voice/voice-mode';

function fakeGlobalShortcut(taken: string[] = []) {
  const registered = new Map<string, () => void>();
  return {
    registered,
    register: vi.fn((accelerator: string, run: () => void) => {
      if (taken.includes(accelerator) || registered.has(accelerator)) return false;
      registered.set(accelerator, run);
      return true;
    }),
    unregister: vi.fn((accelerator: string) => void registered.delete(accelerator)),
  };
}

function setup(
  options: {
    taken?: string[];
    settings?: Partial<Settings>;
    platform?: NodeJS.Platform;
  } = {},
) {
  const globalShortcut = fakeGlobalShortcut(options.taken);
  let settings: Settings = { ...DEFAULT_SETTINGS, ...options.settings };
  const toggle = vi.fn();
  const shortcuts = createVoiceShortcuts({
    globalShortcut,
    toggle,
    settings: () => settings,
    platform: options.platform ?? 'darwin',
  });
  const change = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    const ok = shortcuts.accept(next);
    if (ok) settings = next;
    return ok;
  };
  return { globalShortcut, shortcuts, toggle, change, settings: () => settings };
}

describe('voice shortcuts', () => {
  it('registers the global shortcut only while the setting is on', () => {
    const { globalShortcut, shortcuts, change, toggle } = setup();
    shortcuts.apply();
    expect(globalShortcut.registered.size).toBe(0);
    expect(change({ global_shortcut_enabled: true })).toBe(true);
    expect([...globalShortcut.registered.keys()]).toEqual(['CommandOrControl+Shift+V']);
    globalShortcut.registered.get('CommandOrControl+Shift+V')!();
    expect(toggle).toHaveBeenCalledTimes(1);
    expect(change({ global_shortcut_enabled: false })).toBe(true);
    expect(globalShortcut.registered.size).toBe(0);
  });

  it('lets go of the global shortcut while Settings records a new one', () => {
    const { globalShortcut, shortcuts } = setup({ settings: { global_shortcut_enabled: true } });
    shortcuts.apply();
    shortcuts.suspend(true);
    expect(globalShortcut.registered.size).toBe(0);
    shortcuts.suspend(false);
    expect([...globalShortcut.registered.keys()]).toEqual(['CommandOrControl+Shift+V']);
  });

  it('registers again when the shortcut changes', () => {
    const { globalShortcut, change } = setup({ settings: { global_shortcut_enabled: true } });
    expect(change({ voice_shortcut: 'Alt+Shift+M' })).toBe(true);
    expect([...globalShortcut.registered.keys()]).toEqual(['Alt+Shift+M']);
  });

  it('refuses a shortcut another app holds, and keeps the old one', () => {
    const { globalShortcut, change, settings } = setup({
      taken: ['Alt+Shift+M'],
      settings: { global_shortcut_enabled: true },
    });
    change({ voice_shortcut: 'CommandOrControl+Shift+V' });
    expect(change({ voice_shortcut: 'Alt+Shift+M' })).toBe(false);
    expect(settings().voice_shortcut).toBe('CommandOrControl+Shift+V');
    expect([...globalShortcut.registered.keys()]).toEqual(['CommandOrControl+Shift+V']);
  });

  it('refuses turning the global shortcut on when it is taken', () => {
    const { globalShortcut, change } = setup({ taken: ['CommandOrControl+Shift+V'] });
    expect(change({ global_shortcut_enabled: true })).toBe(false);
    expect(globalShortcut.registered.size).toBe(0);
  });

  it("refuses a shortcut Alex's own menu uses", () => {
    const { change } = setup();
    expect(change({ voice_shortcut: 'CommandOrControl+C' })).toBe(false);
    expect(change({ voice_shortcut: 'CmdOrCtrl+Plus' })).toBe(false);
    expect(change({ voice_shortcut: 'Shift+CommandOrControl+Z' })).toBe(false);
    expect(change({ voice_shortcut: 'Command+Q' })).toBe(false);
    // The same keys spelled for Windows and Linux.
    const pc = setup({ platform: 'win32' });
    expect(pc.change({ voice_shortcut: 'Control+C' })).toBe(false);
    expect(pc.change({ voice_shortcut: 'Ctrl+Shift+Z' })).toBe(false);
    expect(pc.change({ voice_shortcut: 'Ctrl+Shift+V' })).toBe(true);
    // Command+C is no menu key on Windows (it is the Windows key).
    expect(pc.change({ voice_shortcut: 'Command+C' })).toBe(true);
  });

  it('lets go of the global shortcut on dispose', () => {
    const { globalShortcut, shortcuts } = setup({ settings: { global_shortcut_enabled: true } });
    shortcuts.apply();
    shortcuts.dispose();
    expect(globalShortcut.registered.size).toBe(0);
  });
});

describe('toggleVoiceMode', () => {
  const opens = (open: boolean) => vi.fn(() => Promise.resolve(open));

  it('turns Voice mode on and off as the user', async () => {
    const voice = new VoiceModeService();
    const openNotice = vi.fn();
    const openWindow = opens(true);
    await toggleVoiceMode({ voice, noticeSeen: () => true, openNotice, openWindow });
    expect(voice.get().on).toBe(true);
    await toggleVoiceMode({ voice, noticeSeen: () => true, openNotice, openWindow });
    expect(voice.get()).toMatchObject({ on: false, offReason: 'user' });
    expect(openNotice).not.toHaveBeenCalled();
  });

  it('during the first setup only turns off: nothing turns it on, no notice opens', async () => {
    const voice = new VoiceModeService();
    const openNotice = vi.fn();
    const openWindow = opens(true);
    const setUp = () => false;
    await toggleVoiceMode({ voice, noticeSeen: () => true, openNotice, openWindow, setUp });
    await toggleVoiceMode({ voice, noticeSeen: () => false, openNotice, openWindow, setUp });
    expect(voice.get().on).toBe(false);
    expect(openNotice).not.toHaveBeenCalled();
    expect(openWindow).not.toHaveBeenCalled();
    voice.set(true, 'user');
    await toggleVoiceMode({ voice, noticeSeen: () => true, openNotice, openWindow, setUp });
    expect(voice.get()).toMatchObject({ on: false, offReason: 'user' });
  });

  it('opens the first-time notice instead of turning on before it was seen', async () => {
    const voice = new VoiceModeService();
    const openNotice = vi.fn();
    const openWindow = opens(true);
    await toggleVoiceMode({ voice, noticeSeen: () => false, openNotice, openWindow });
    expect(voice.get().on).toBe(false);
    expect(openNotice).toHaveBeenCalledTimes(1);
    expect(openWindow).not.toHaveBeenCalled();
  });

  it("opens Alex's window before turning on, and stays off without one", async () => {
    const voice = new VoiceModeService();
    const order: string[] = [];
    voice.onChange(() => order.push('on'));
    await toggleVoiceMode({
      voice,
      noticeSeen: () => true,
      openNotice: vi.fn(),
      openWindow: () => {
        order.push('window');
        return Promise.resolve(true);
      },
    });
    expect(order).toEqual(['window', 'on']);
    voice.set(false, 'user');
    await toggleVoiceMode({
      voice,
      noticeSeen: () => true,
      openNotice: vi.fn(),
      openWindow: opens(false),
    });
    expect(voice.get().on).toBe(false);
  });
});

describe('voice:set', () => {
  it('takes only the main window', () => {
    const voice = new VoiceModeService();
    const main = { id: 1 };
    const handler = voiceSetHandler(voice, (event: { id: number }) => event === main);
    expect(() => handler({ on: true }, { id: 2 })).toThrow('forbidden');
    expect(voice.get().on).toBe(false);
    expect(handler({ on: true }, main).on).toBe(true);
  });
});

describe('createShortcutRecording', () => {
  function fakeWindow() {
    const listeners = new Map<string, () => void>();
    return {
      emit: (event: string) => listeners.get(event)?.(),
      webContents: { on: (event: string, run: () => void) => void listeners.set(event, run) },
      once: (event: string, run: () => void) => void listeners.set(event, run),
    };
  }

  it('lets go of the shortcut while recording and takes it back after', () => {
    const suspend = vi.fn();
    const recording = createShortcutRecording({ suspend });
    recording.set(true);
    expect(recording.active()).toBe(true);
    recording.set(false);
    expect(recording.active()).toBe(false);
    expect(suspend.mock.calls).toEqual([[true], [false]]);
  });

  it('ends the recording when the window reloads', () => {
    const suspend = vi.fn();
    const recording = createShortcutRecording({ suspend });
    const window = fakeWindow();
    recording.watch(window);
    recording.set(true);
    window.emit('did-start-loading');
    expect(recording.active()).toBe(false);
    expect(suspend).toHaveBeenLastCalledWith(false);
  });

  it('ends the recording when the window closes', () => {
    const suspend = vi.fn();
    const recording = createShortcutRecording({ suspend });
    const window = fakeWindow();
    recording.watch(window);
    recording.set(true);
    window.emit('closed');
    expect(recording.active()).toBe(false);
    expect(suspend).toHaveBeenLastCalledWith(false);
  });

  it('does nothing on a reload while not recording', () => {
    const suspend = vi.fn();
    const recording = createShortcutRecording({ suspend });
    const window = fakeWindow();
    recording.watch(window);
    window.emit('did-start-loading');
    expect(suspend).not.toHaveBeenCalled();
  });
});
