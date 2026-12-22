import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '../../src/shared/settings';
import { createVoiceShortcuts, toggleVoiceMode } from '../../src/main/voice/shortcuts';
import { VoiceModeService } from '../../src/main/voice/voice-mode';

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

function setup(options: { taken?: string[]; shown?: boolean; settings?: Partial<Settings> } = {}) {
  const globalShortcut = fakeGlobalShortcut(options.taken);
  let settings: Settings = { ...DEFAULT_SETTINGS, ...options.settings };
  const toggle = vi.fn();
  const shortcuts = createVoiceShortcuts({
    globalShortcut,
    toggle,
    settings: () => settings,
    shown: () => options.shown ?? true,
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
  });

  it('registers nothing while the voice interface is hidden', () => {
    const { globalShortcut, shortcuts } = setup({
      shown: false,
      settings: { global_shortcut_enabled: true },
    });
    shortcuts.apply();
    expect(globalShortcut.register).not.toHaveBeenCalled();
  });

  it('lets go of the global shortcut on dispose', () => {
    const { globalShortcut, shortcuts } = setup({ settings: { global_shortcut_enabled: true } });
    shortcuts.apply();
    shortcuts.dispose();
    expect(globalShortcut.registered.size).toBe(0);
  });
});

describe('toggleVoiceMode', () => {
  it('turns Voice mode on and off as the user', () => {
    const voice = new VoiceModeService();
    const openNotice = vi.fn();
    toggleVoiceMode({ voice, noticeSeen: () => true, openNotice });
    expect(voice.get().on).toBe(true);
    toggleVoiceMode({ voice, noticeSeen: () => true, openNotice });
    expect(voice.get()).toMatchObject({ on: false, offReason: 'user' });
    expect(openNotice).not.toHaveBeenCalled();
  });

  it('opens the first-time notice instead of turning on before it was seen', () => {
    const voice = new VoiceModeService();
    const openNotice = vi.fn();
    toggleVoiceMode({ voice, noticeSeen: () => false, openNotice });
    expect(voice.get().on).toBe(false);
    expect(openNotice).toHaveBeenCalledTimes(1);
  });
});
