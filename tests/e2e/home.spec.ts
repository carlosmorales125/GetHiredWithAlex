import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, resize, test } from './app';

const version = (process.env.npm_package_version ??= '0.1.0');

/** Text that is cut off, spills out of the window, or sits on top of other text. */
const layoutProblems = (page: Page) =>
  page.evaluate(() => {
    const problems: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) {
      problems.push(`page scrolls sideways: ${root.scrollWidth} > ${root.clientWidth}`);
    }
    const boxes: { text: string; rect: DOMRect }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const element = walker.currentNode.parentElement!;
      const text = walker.currentNode.textContent!.trim();
      if (!text || element.closest('.sr-only') || !element.checkVisibility()) continue;
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      const rect = range.getBoundingClientRect();
      if (rect.left < -1 || rect.right > root.clientWidth + 1) problems.push(`off screen: ${text}`);
      const style = getComputedStyle(element);
      if (style.overflow !== 'visible' && element.scrollWidth > element.clientWidth + 1) {
        problems.push(`clipped: ${text}`);
      }
      // Fonts report boxes much taller than their letters, so compare one text height per line.
      const size = parseFloat(style.fontSize);
      for (const line of range.getClientRects()) {
        const top = (line.top + line.bottom - size) / 2;
        boxes.push({ text, rect: new DOMRect(line.left, top, line.width, size) });
      }
    }
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1)) {
        const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (a.text !== b.text && x > 2 && y > 2)
          problems.push(`overlap: "${a.text}" and "${b.text}"`);
      }
    });
    return problems;
  });

test('shows the version and the state of the database and the worker', async ({ launch }) => {
  const { page, consoleErrors } = await launch();
  await expect(page).toHaveTitle('Home – Alex');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex is set up');
  await expect(page.getByTestId('version')).toHaveText(version);
  await expect(page.getByText('Working', { exact: true })).toBeVisible();
  await expect(page.getByText('Running', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Test background work' }).click();
  await expect(page.getByRole('main').getByText(/answered in \d+ milliseconds?\./)).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(/answered in/);
  expect(consoleErrors).toEqual([]);
});

for (const theme of ['light', 'dark'] as const) {
  for (const direction of ['ltr', 'rtl'] as const) {
    test(`is accessible in ${theme} ${direction}`, async ({ launch }, info) => {
      const { page } = await launch(direction === 'rtl' ? { ALEX_PSEUDO_RTL: '1' } : {});
      await page.evaluate((value) => window.api.settings.set({ theme: value }), theme);
      await expect
        .poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
        .toBe(theme === 'dark');
      await expect(page.locator('html')).toHaveAttribute('dir', direction);
      await expect(page.locator('dl dd')).toHaveText([/\S/, /\S/, /\S/]);

      // Mirrored: the app name and the sheet's text start at the side where reading starts.
      const name = (await page.locator('header > span').boundingBox())!;
      const nav = (await page.getByRole('navigation').boundingBox())!;
      const label = (await page.locator('dl dt').first().boundingBox())!;
      const value = (await page.locator('dl dd').first().boundingBox())!;
      expect(name.x < nav.x).toBe(direction === 'ltr');
      expect(label.x < value.x).toBe(direction === 'ltr');

      for (const [index, screen] of ['home', 'settings', 'about'].entries()) {
        await page.locator('nav button').nth(index).click();
        await expect(page.locator('nav button').nth(index)).toHaveAttribute('aria-current', 'page');
        // Electron can't open the blank page axe uses by default.
        const { violations } = await new AxeBuilder({ page }).setLegacyMode().analyze();
        expect(violations).toEqual([]);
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
    const { violations } = await new AxeBuilder({ page }).setLegacyMode().analyze();
    expect(violations).toEqual([]);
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
      for (const index of [0, 1, 2]) {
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
