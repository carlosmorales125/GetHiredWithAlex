import type { MenuItemConstructorOptions } from 'electron';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@shared/settings';
import { createMainI18n } from '../../src/main/i18n';
import { buildMenuTemplate, type MenuContext } from '../../src/main/menu';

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
