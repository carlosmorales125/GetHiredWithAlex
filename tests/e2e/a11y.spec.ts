import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { startModelServer } from '../fixtures/local-server';
import { expect, test } from './app';
import { settle, showTheme, violationsOn } from './layout';
import { SCREENS, withSampleData } from './sample';

const STEPS = ['welcome', 'ai', 'resumes', 'letters', 'details', 'email', 'ready'] as const;

const named = (violations: Awaited<ReturnType<typeof violationsOn>>) =>
  violations.map(
    ({ id, nodes }) => `${id} ${nodes.map(({ target }) => target.join(' ')).join(', ')}`,
  );

/** Only contrast: the colors are all that change in high contrast and forced colors. */
async function contrastOn(page: Page) {
  await settle(page);
  return (await new AxeBuilder({ page }).setLegacyMode().withRules(['color-contrast']).analyze())
    .violations;
}

/**
 * With forced colors the system picks every color, so axe's contrast numbers don't apply (it
 * reads the page's own text color there). What can go wrong is Alex keeping its own colors, or
 * text drawn in the color behind it.
 */
const forcedColorProblems = async (page: Page) => {
  await settle(page);
  return page.evaluate(() => {
    const behind = (element: Element | null): string => {
      for (let at = element; at; at = at.parentElement) {
        const color = getComputedStyle(at).backgroundColor;
        if (color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') return color;
      }
      return 'rgb(255, 255, 255)';
    };
    const found: string[] = [];
    for (const element of document.querySelectorAll('body *')) {
      const style = getComputedStyle(element);
      if (style.forcedColorAdjust === 'none') found.push(`keeps its colors: ${element.tagName}`);
      const text = [...element.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim() !== '',
      );
      if (text && element.checkVisibility() && style.color === behind(element)) {
        found.push(
          `text in the color behind it: ${(element.textContent ?? '').trim().slice(0, 40)}`,
        );
      }
    }
    return found;
  });
};

/** Every rule in light and dark; contrast in Alex's high contrast; forced colors. */
async function everyLook(page: Page, where: string) {
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect.soft(named(await violationsOn(page)), `${where} ${theme}`).toEqual([]);
    await page.evaluate(() => window.api.settings.set({ high_contrast: true }));
    expect.soft(named(await contrastOn(page)), `${where} ${theme} high contrast`).toEqual([]);
    await page.evaluate(() => window.api.settings.set({ high_contrast: false }));
  }
  await page.emulateMedia({ forcedColors: 'active' });
  expect.soft(await forcedColorProblems(page), `${where} forced colors`).toEqual([]);
  await page.emulateMedia({ forcedColors: 'none' });
}

async function everyScreen(page: Page) {
  for (const [name, open] of SCREENS) {
    await open(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await everyLook(page, name);
  }
  for (const step of STEPS) {
    await page.evaluate((onboarding) => window.api.settings.set({ onboarding }), step);
    await expect(page.locator(`[data-step=${step}]`)).toBeVisible();
    await everyLook(page, `first setup ${step}`);
  }
  await page.evaluate(() => window.api.settings.set({ onboarding: 'done' }));
}

for (const [direction, language, extra] of [
  ['left to right', 'en', {}],
  ['Arabic', 'ar', {}],
  ['pseudo right to left', 'en', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`every screen passes axe in every look, ${direction}`, async ({ launch, userData }) => {
    test.setTimeout(20 * 60_000);
    const server = await startModelServer();
    try {
      // Sample data is added through the English screens, then the language changes.
      const setup = await launch({ ALEX_OLLAMA_URL: server.url });
      await withSampleData(setup, server, userData);
      let { page } = setup;
      if (Object.keys(extra).length > 0) {
        await setup.app.close();
        ({ page } = await launch({ ALEX_OLLAMA_URL: server.url, ...extra }));
      }
      await page.evaluate((ui_language) => window.api.settings.set({ ui_language }), language);
      if (direction !== 'left to right') {
        await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
      }
      await everyScreen(page);
    } finally {
      await server.close();
    }
  });
}
