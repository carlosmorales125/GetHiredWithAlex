import type { MenuItemConstructorOptions } from 'electron';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@shared/settings';
import { createMainI18n } from '../../src/main/i18n';
import { buildMenuTemplate, PASTE_PLAIN_ACCELERATOR, type MenuContext } from '../../src/main/menu';
import { isMenuAccelerator, normalizeAccelerator } from '../../src/main/voice/shortcuts';

async function build(overrides: Partial<MenuContext> = {}) {
  const i18n = await createMainI18n('en');
  return buildMenuTemplate({
    t: i18n.getFixedT(null, 'menu'),
    settings: () => DEFAULT_SETTINGS,
    languages: ['en', 'es'],
    platform: 'darwin',
    development: false,
    updateSettings: vi.fn(),
    openLink: vi.fn(),
    ...overrides,
  });
}

function flatten(items: MenuItemConstructorOptions[]): MenuItemConstructorOptions[] {
  return items.flatMap((item) => [
    item,
    ...(Array.isArray(item.submenu) ? flatten(item.submenu) : []),
  ]);
}

describe('application menu', () => {
  it.each(['darwin', 'win32', 'linux'] as const)(
    'has the editing commands on %s',
    async (platform) => {
      const roles = flatten(await build({ platform })).map((i) => i.role);
      expect(roles).toEqual(
        expect.arrayContaining(['undo', 'redo', 'cut', 'copy', 'paste', 'selectAll', 'quit']),
      );
    },
  );

  it('labels every item from the translation files', async () => {
    for (const item of flatten(await build())) {
      if (item.type === 'separator') continue;
      expect(item.label, JSON.stringify(item)).toBeTruthy();
      expect(item.label).not.toMatch(/^[a-z]+(\.[a-zA-Z]+)*$/);
    }
  });

  it('carries the Voice mode shortcut, and only turns it off during the first setup', async () => {
    expect(flatten(await build()).find((item) => item.id === 'voice-mode')).toBeUndefined();
    const toggle = vi.fn();
    const setup = (on: boolean) =>
      build({ voice: { on, toggle, setUp: false } }).then((menu) =>
        flatten(menu).find((entry) => entry.id === 'voice-mode')!,
      );
    expect(await setup(false)).toMatchObject({ enabled: false });
    expect(await setup(true)).toMatchObject({ enabled: true });
    const item = flatten(await build({ voice: { on: true, toggle, setUp: true } })).find(
      (entry) => entry.id === 'voice-mode',
    )!;
    expect(item).toMatchObject({
      label: 'Voice Mode',
      type: 'checkbox',
      checked: true,
      enabled: true,
      accelerator: 'CommandOrControl+Shift+V',
      registerAccelerator: true,
    });
    item.click?.(...([] as unknown as Parameters<NonNullable<typeof item.click>>));
    expect(toggle).toHaveBeenCalledTimes(1);
    // With the global shortcut, the system brings the key; the menu only shows it.
    const global = flatten(
      await build({
        voice: { on: false, toggle, setUp: true },
        settings: () => ({ ...DEFAULT_SETTINGS, global_shortcut_enabled: true }),
      }),
    ).find((entry) => entry.id === 'voice-mode')!;
    expect(global).toMatchObject({ checked: false, registerAccelerator: false });
  });

  it.each(['darwin', 'win32', 'linux'] as const)(
    'gives no other item the Voice mode shortcut on %s',
    async (platform) => {
      const voice = DEFAULT_SETTINGS.voice_shortcut;
      const same = (accelerator: string) =>
        normalizeAccelerator(accelerator, platform) === normalizeAccelerator(voice, platform);
      const items = flatten(
        await build({ platform, voice: { on: false, toggle: vi.fn(), setUp: true } }),
      );
      // Paste as plain text takes macOS's key everywhere, never Electron's Shift+CmdOrCtrl+V.
      const plain = items.find((item) => item.role === 'pasteAndMatchStyle')!;
      expect(plain.accelerator).toBe(PASTE_PLAIN_ACCELERATOR);
      expect(same('Shift+CmdOrCtrl+V')).toBe(true);
      for (const item of items) {
        if (item.id === 'voice-mode' || typeof item.accelerator !== 'string') continue;
        expect(same(item.accelerator), JSON.stringify(item)).toBe(false);
      }
      // Every accelerator the menu sets is one the Voice mode shortcut can't take.
      for (const item of items) {
        if (item.id === 'voice-mode' || typeof item.accelerator !== 'string') continue;
        expect(isMenuAccelerator(item.accelerator, platform), item.accelerator).toBe(true);
      }
      expect(isMenuAccelerator(voice, platform)).toBe(false);
    },
  );

  it('offers reload and developer tools only in development', async () => {
    const roles = async (development: boolean) =>
      flatten(await build({ development })).map((i) => i.role);
    expect(await roles(false)).not.toContain('toggleDevTools');
    expect(await roles(false)).not.toContain('reload');
    expect(await roles(true)).toContain('toggleDevTools');
  });

  it('changes the text size, not the page zoom', async () => {
    const updateSettings = vi.fn();
    const items = flatten(
      await build({ updateSettings, settings: () => ({ ...DEFAULT_SETTINGS, font_scale: 120 }) }),
    );
    const press = (accelerator: string) =>
      items.find((i) => i.accelerator === accelerator)!.click!({} as never, undefined, {});
    press('CmdOrCtrl+Plus');
    press('CmdOrCtrl+=');
    press('CmdOrCtrl+-');
    press('CmdOrCtrl+0');
    expect(updateSettings.mock.calls).toEqual([
      [{ font_scale: 130 }],
      [{ font_scale: 130 }],
      [{ font_scale: 110 }],
      [{ font_scale: 100 }],
    ]);
    expect(items.map((i) => i.role)).not.toContain('zoomIn');
  });

  it('counts every press, also before the menu is built again', async () => {
    let settings = DEFAULT_SETTINGS;
    const items = flatten(
      await build({
        settings: () => settings,
        updateSettings: (patch) => void (settings = { ...settings, ...patch }),
      }),
    );
    const larger = items.find((i) => i.accelerator === 'CmdOrCtrl+Plus')!;
    larger.click!({} as never, undefined, {});
    larger.click!({} as never, undefined, {});
    expect(settings.font_scale).toBe(120);
  });

  it('lists languages by their own name', async () => {
    const labels = flatten(await build()).map((i) => i.label);
    expect(labels).toContain('Español');
    expect(labels).not.toContain('Deutsch');
  });
});
