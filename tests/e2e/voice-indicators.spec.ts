import type { ElectronApplication, Page } from '@playwright/test';
import { expect, test } from './app';
import { showTheme, violationsOn } from './layout';

const voiceButton = (page: Page) => page.getByRole('button', { name: /^Voice mode: (On|Off)$/ });

/** What the tray shows (a test hook in main). */
const tray = (app: ElectronApplication) =>
  app.evaluate(() =>
    (
      globalThis as unknown as {
        alexTest: { tray: () => { shown: boolean; icon: string; items: string[] } };
      }
    ).alexTest.tray(),
  );

/** The main window's title as the system shows it (with " (listening)" while on). */
const mainTitle = (app: ElectronApplication) =>
  app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()
      .find((window) => window.webContents.getURL().endsWith('/index.html'))!
      .getTitle(),
  );

/** The pill window's state, from main. */
const pillWindow = (app: ElectronApplication) =>
  app.evaluate(({ BrowserWindow }) => {
    const pill = BrowserWindow.getAllWindows().find((window) =>
      window.webContents.getURL().endsWith('/pill.html'),
    );
    return pill
      ? {
          visible: pill.isVisible(),
          onTop: pill.isAlwaysOnTop(),
          focusable: pill.isFocusable(),
          resizable: pill.isResizable(),
        }
      : null;
  });

const voiceOn = (page: Page) => page.evaluate(() => window.api.voice.get().then((s) => s.on));

/** The Voice mode menu item, which carries the shortcut while Alex is in front. */
const pressShortcut = (app: ElectronApplication) =>
  app.evaluate(({ Menu, BrowserWindow }) => {
    const item = Menu.getApplicationMenu()!.getMenuItemById('voice-mode')!;
    (item.click as (...args: unknown[]) => void)(undefined, BrowserWindow.getAllWindows()[0]);
    return item.accelerator;
  });

async function openPill(app: ElectronApplication, page: Page): Promise<Page> {
  const opened = app.waitForEvent('window');
  await voiceButton(page).click();
  const pill = await opened;
  await expect(pill.getByRole('heading', { name: 'Alex is listening' })).toBeVisible();
  return pill;
}

test('Voice mode on shows the pill, the tray icon and "(listening)"; the pill turns it off', async ({
  launch,
}) => {
  const { app, page, consoleErrors } = await launch({ ALEX_VOICE_UI: '1' });
  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  expect((await tray(app)).icon).not.toBe('tray-listening.png');
  expect(await mainTitle(app)).not.toContain('(listening)');

  const pill = await openPill(app, page);
  await expect(pill).toHaveTitle('Alex is listening');
  await expect(pill.getByTestId('pill-state')).toHaveText(/Getting speech ready|Listening/);
  expect(await pillWindow(app)).toEqual({
    visible: true,
    onTop: true,
    focusable: false,
    resizable: false,
  });
  await expect
    .poll(() => tray(app))
    .toMatchObject({
      shown: true,
      icon: 'tray-listening.png',
      items: expect.arrayContaining(['Turn off Voice mode']) as unknown as string[],
    });
  await expect.poll(() => mainTitle(app)).toMatch(/\(listening\)$/);

  // It can't be closed by itself while Voice mode is on.
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()
      .find((window) => window.webContents.getURL().endsWith('/pill.html'))!
      .close(),
  );
  expect((await pillWindow(app))?.visible).toBe(true);
  expect(await voiceOn(page)).toBe(true);

  const closed = pill.waitForEvent('close');
  await pill.getByRole('button', { name: 'Turn off Voice mode' }).click();
  await closed;
  expect(await voiceOn(page)).toBe(false);
  expect(await pillWindow(app)).toBeNull();
  // macOS removes it; Windows and Linux go back to the usual tray, if the user keeps one.
  await expect.poll(async () => (await tray(app)).icon).not.toBe('tray-listening.png');
  if (process.platform === 'darwin') expect((await tray(app)).shown).toBe(false);
  await expect.poll(() => mainTitle(app)).not.toContain('(listening)');
  await expect(voiceButton(page)).toHaveText('Voice mode: Off');
  expect(consoleErrors).toEqual([]);
});

test('the shortcut toggles Voice mode, and asks first before the notice was read', async ({
  launch,
}) => {
  const { app, page } = await launch({ ALEX_VOICE_UI: '1' });
  // Not read yet: Alex comes to the front with the notice; Voice mode stays off.
  expect(await pressShortcut(app)).toBe('CommandOrControl+Shift+V');
  const notice = page.getByRole('dialog', { name: 'Before you turn on Voice mode' });
  await expect(notice).toBeVisible();
  expect(await voiceOn(page)).toBe(false);
  await notice.getByRole('button', { name: 'Not now' }).click();

  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  const opened = app.waitForEvent('window');
  await pressShortcut(app);
  await expect.poll(() => voiceOn(page)).toBe(true);
  const pill = await opened;
  await expect(voiceButton(page)).toHaveText('Voice mode: On');
  const closed = pill.waitForEvent('close');
  await pressShortcut(app);
  await closed;
  await expect.poll(() => voiceOn(page)).toBe(false);

  // A shortcut Alex's own menu uses is refused, and the old one stays.
  const refused = await page.evaluate(() =>
    window.api.settings.set({ voice_shortcut: 'CommandOrControl+C' }).then(
      () => 'saved',
      (error: Error) => error.message,
    ),
  );
  expect(refused).toBe('shortcut_taken');
  // The global shortcut registers with the system, and lets go when turned off.
  await page.evaluate(() => window.api.settings.set({ global_shortcut_enabled: true }));
  const registered = () =>
    app.evaluate(({ globalShortcut }) => globalShortcut.isRegistered('CommandOrControl+Shift+V'));
  expect(await registered()).toBe(true);
  await page.evaluate(() => window.api.settings.set({ global_shortcut_enabled: false }));
  expect(await registered()).toBe(false);
});

test('the pill passes axe in light, dark and right to left', async ({ launch }) => {
  for (const rtl of [false, true]) {
    const { app, page } = await launch({
      ALEX_VOICE_UI: '1',
      ...(rtl && { ALEX_PSEUDO_RTL: '1' }),
    });
    await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
    const opened = app.waitForEvent('window');
    await page.getByRole('button', { name: /Voice mode/ }).click();
    const pill = await opened;
    await expect(pill.getByRole('heading')).toBeVisible();
    if (rtl) {
      await expect.poll(() => pill.evaluate(() => document.documentElement.dir)).toBe('rtl');
      expect(await violationsOn(pill)).toEqual([]);
    } else {
      for (const theme of ['light', 'dark'] as const) {
        await showTheme(page, theme);
        await expect
          .poll(() => pill.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
          .toBe(theme === 'dark');
        expect(await violationsOn(pill), theme).toEqual([]);
      }
    }
    await app.close();
  }
});

test('without the voice interface nothing shows, even with the shortcut', async ({ launch }) => {
  const { app, page } = await launch();
  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  expect(
    await app.evaluate(({ Menu }) => Menu.getApplicationMenu()!.getMenuItemById('voice-mode')),
  ).toBeNull();
  expect((await tray(app)).icon).not.toBe('tray-listening.png');
  expect(app.windows()).toHaveLength(1);
});

test('the shortcut with the window closed opens it first, then turns on', async ({ launch }) => {
  test.skip(process.platform !== 'darwin', 'Only macOS keeps Alex running with no window');
  const { app, page } = await launch({ ALEX_VOICE_UI: '1' });
  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.close());
  await expect
    .poll(() => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length))
    .toBe(0);
  const reopened = app.waitForEvent('window');
  await pressShortcut(app);
  const main = await reopened;
  await expect.poll(() => voiceOn(main)).toBe(true);
  await expect.poll(() => mainTitle(app)).toMatch(/\(listening\)$/);
  await expect(voiceButton(main)).toHaveText('Voice mode: On');
});
