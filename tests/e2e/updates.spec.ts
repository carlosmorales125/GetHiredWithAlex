import { expect, test } from './app';
import { showTheme, violationsOn } from './layout';

test('only an installed copy looks for updates, and the user can turn the check off', async ({
  launch,
}) => {
  const { page } = await launch();
  await page.getByRole('button', { name: 'Settings' }).click();
  const section = page.getByRole('region', { name: 'Updates' });
  await expect(section.getByRole('status')).toContainText('Only an installed copy');
  await expect(section.getByRole('button', { name: 'Check for updates' })).toHaveCount(0);
  const automatic = section.getByRole('checkbox', {
    name: 'Look for updates when Alex starts and once a day',
  });
  await expect(automatic).toBeChecked();
  await automatic.uncheck();
  await expect
    .poll(() => page.evaluate(async () => (await window.api.settings.get()).settings.update_check))
    .toBe(false);
});

test('downloads a version Alex can install, and restarts into it when asked', async ({
  launch,
}) => {
  const { app, page } = await launch({ ALEX_FAKE_UPDATE: 'install' });
  // Alex checked on start and downloaded the new version.
  const banner = page.getByRole('region', { name: 'New version: 99.0.0' });
  await expect(banner).toContainText('Restart Alex to use it');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page)).toEqual([]);
  }
  await banner.getByRole('button', { name: 'Restart Alex now' }).click();
  await expect
    .poll(() =>
      app.evaluate(
        () =>
          (globalThis as unknown as { alexTest: { updater: { installed: boolean } } }).alexTest
            .updater.installed,
      ),
    )
    .toBe(true);
});

test('sends the user to the download page for a version Alex cannot install', async ({
  launch,
}) => {
  const { page } = await launch({ ALEX_FAKE_UPDATE: 'download' });
  const banner = page.getByRole('region', { name: 'New version: 99.0.0' });
  await expect(banner).toContainText('Download it from the Alex download page');
  await expect(banner.getByRole('link', { name: /Open the Alex download page/ })).toBeVisible();
  // Screen readers hear about the note, which arrived on its own.
  await expect(page.locator('.sr-only[role="status"]')).toHaveText('New version: 99.0.0');
  await banner.getByRole('button', { name: 'Not now' }).click();
  await expect(banner).toHaveCount(0);
  await expect(page.locator('#content')).toBeFocused();

  await page.getByRole('button', { name: 'Settings' }).click();
  const section = page.getByRole('region', { name: 'Updates' });
  await expect(section.getByRole('status')).toContainText('Version 99.0.0 is out');
  expect(await violationsOn(page)).toEqual([]);
});

test('the update note and settings are accessible right to left', async ({ launch }) => {
  const { page } = await launch({ ALEX_FAKE_UPDATE: 'install', ALEX_PSEUDO_RTL: '1' });
  await expect(page.locator('section[aria-labelledby="update-banner"]')).toBeVisible();
  await page
    .getByRole('navigation')
    .getByRole('button', { name: /Settings/ })
    .click();
  await page.locator('#updates').scrollIntoViewIfNeeded();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page)).toEqual([]);
  }
});

test('keeps the focus on the check button while it checks', async ({ launch }) => {
  const { page } = await launch({ ALEX_FAKE_UPDATE: 'latest' });
  await page.getByRole('button', { name: 'Settings' }).click();
  const section = page.getByRole('region', { name: 'Updates' });
  await expect(section.getByRole('status')).toContainText('Alex is up to date');
  const check = section.getByRole('button', { name: 'Check for updates' });
  await check.focus();
  await page.keyboard.press('Enter');
  await expect(section.getByRole('status')).toContainText('Looking for a new version');
  await expect(check).toBeFocused();
  await expect(section.getByRole('status')).toContainText('Alex is up to date');
  await expect(check).toBeFocused();
});
