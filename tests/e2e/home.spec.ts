import { expect, resize, test } from './app';
import { addApplications } from './sample';
import { layoutProblems, showTheme, violationsOn } from './layout';

const version = (process.env.npm_package_version ??= '0.1.0');

test('shows the version and the state of the database and the worker', async ({ launch }) => {
  const { page, consoleErrors } = await launch();
  await expect(page).toHaveTitle('Home – Alex');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex is set up');
  await expect(page.getByTestId('version')).toHaveText(version);
  await expect(page.getByText('Working, and encrypted on this computer')).toBeVisible();
  await expect(page.getByText('Running', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Test background work' }).click();
  await expect(page.getByRole('main').getByText(/answered in \d+ milliseconds?\./)).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(/answered in/);
  expect(consoleErrors).toEqual([]);
});

test('counts the applications sent, those waiting for an answer, and those turned down', async ({
  launch,
  userData,
}) => {
  const { app, page } = await launch();
  await expect(page.getByText('All you need is one yes.', { exact: false })).toBeVisible();
  await expect(page.getByTestId('count-applied')).toHaveText('0');

  // Sent, interviewing, an offer and a rejection: four sent, one still waiting, one turned down.
  await addApplications(app, userData);
  await page.reload();
  const counts = page.getByRole('region', { name: 'Your applications' });
  await expect(counts.getByRole('definition')).toHaveText(['4', '1', '1']);
  await expect(counts.getByRole('term')).toHaveText([
    'Applied',
    'Waiting for an answer',
    'Turned down',
  ]);
});

for (const theme of ['light', 'dark'] as const) {
  for (const direction of ['ltr', 'rtl'] as const) {
    test(`is accessible in ${theme} ${direction}`, async ({ launch }, info) => {
      const { page } = await launch(direction === 'rtl' ? { ALEX_PSEUDO_RTL: '1' } : {});
      await showTheme(page, theme);
      await expect(page.locator('html')).toHaveAttribute('dir', direction);
      const status = page.getByRole('region', { name: 'Status' });
      await expect(status.locator('dd')).toHaveText([/\S/, /\S/, /\S/]);

      // Mirrored: the app name and the sheet's text start at the side where reading starts.
      const name = (await page.locator('header > span').boundingBox())!;
      const nav = (await page.getByRole('navigation').boundingBox())!;
      const label = (await status.locator('dt').first().boundingBox())!;
      const value = (await status.locator('dd').first().boundingBox())!;
      expect(name.x < nav.x).toBe(direction === 'ltr');
      expect(label.x < value.x).toBe(direction === 'ltr');

      for (const [index, screen] of ['home', 'resumes', 'settings', 'about'].entries()) {
        await page.locator('nav button').nth(index).click();
        await expect(page.locator('nav button').nth(index)).toHaveAttribute('aria-current', 'page');
        expect(await violationsOn(page)).toEqual([]);
        await page.screenshot({ path: info.outputPath(`${screen}-${theme}-${direction}.png`) });
      }
    });
  }
}

test('is accessible in high contrast', async ({ launch }, info) => {
  const { page } = await launch();
  for (const theme of ['light', 'dark'] as const) {
    await page.evaluate(
      (value) => window.api.settings.set({ theme: value, high_contrast: true }),
      theme,
    );
    await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
    expect(await violationsOn(page)).toEqual([]);
    await page.screenshot({ path: info.outputPath(`contrast-${theme}.png`) });
  }
});

for (const [scale, width, height] of [
  [200, 1280, 800],
  [100, 960, 640],
  [200, 960, 640],
] as const) {
  test(`fits at ${scale}% text in ${width}×${height}`, async ({ launch }, info) => {
    for (const extra of [{}, { ALEX_PSEUDO_RTL: '1' }]) {
      const { app, page } = await launch(extra);
      await resize(app, width, height);
      await page.evaluate((value) => window.api.settings.set({ font_scale: value }), scale);
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
        .toBe(`${(16 * scale) / 100}px`);
      for (const index of [0, 1, 2, 3, 4]) {
        await page.locator('nav button').nth(index).click();
        expect(await layoutProblems(page)).toEqual([]);
        // Again with every collapsed part open.
        await page.evaluate(() => {
          for (const details of document.querySelectorAll('details')) details.open = true;
        });
        expect(await layoutProblems(page)).toEqual([]);
        await page.screenshot({
          path: info.outputPath(`${index}-${Object.keys(extra).length}.png`),
          fullPage: true,
        });
      }
      await app.close();
    }
  });
}

test('works with the keyboard alone', async ({ launch }) => {
  const { page } = await launch();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Test background work' })).toBeFocused();

  await page.getByRole('button', { name: 'About' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'About Alex' })).toBeFocused();
  await expect(page).toHaveTitle('About – Alex');
});
