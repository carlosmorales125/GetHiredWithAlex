import { expect, test } from './app';
import { showTheme, violationsOn } from './layout';

test('says so while the computer is offline, and when it is back', async ({ launch }) => {
  const { app, page } = await launch();
  await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();
  const note = page.getByRole('region', { name: "You're offline" });
  await expect(note).toHaveCount(0);

  await app.context().setOffline(true);
  await expect(note).toContainText('Models on your computer still work');
  await expect(page.locator('.sr-only[role="status"]')).toHaveText("You're offline");
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page)).toEqual([]);
  }

  await app.context().setOffline(false);
  await expect(note).toHaveCount(0);
  await expect(page.locator('.sr-only[role="status"]')).toHaveText("You're back online.");
});

test('reloads the window after its page crashed', async ({ launch }) => {
  const { app, page } = await launch();
  await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0]!.webContents.forcefullyCrashRenderer(),
  );
  await expect
    .poll(
      () =>
        app.evaluate(async ({ BrowserWindow }) => {
          const contents = BrowserWindow.getAllWindows()[0]!.webContents;
          if (contents.isCrashed() || contents.isLoading()) return '';
          const text: unknown = await contents
            .executeJavaScript('document.body.innerText')
            .catch(() => '');
          return String(text);
        }),
      { timeout: 15_000 },
    )
    .toContain('Settings');
});
