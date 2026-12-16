import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { startModelServer } from '../fixtures/local-server';
import { expect, resize, root, test } from './app';
import { layoutProblems } from './layout';
import { withSampleData } from './sample';

test('reports a translation problem by email, from About and Settings', async ({ launch }) => {
  const { app, page } = await launch();
  await app.evaluate(({ shell }) => {
    const state = globalThis as unknown as { opened: string[] };
    state.opened = [];
    shell.openExternal = (url) => {
      state.opened.push(url);
      return Promise.resolve();
    };
  });
  const opened = () => app.evaluate(() => (globalThis as unknown as { opened: string[] }).opened);

  await page.getByRole('button', { name: 'About' }).click();
  await page.getByRole('link', { name: /Report a translation problem/ }).click();
  await expect.poll(opened).toHaveLength(1);
  const mail = new URL((await opened())[0]!);
  expect(mail.protocol).toBe('mailto:');
  expect(mail.pathname).toBe('carlos@quanhex.com');
  expect(mail.searchParams.get('subject')).toBe('Alex: a translation problem in English');
  expect(mail.searchParams.get('body')).toMatch(/^Language: English \(en\)\nAlex version: \d/);

  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('link', { name: /Report a translation problem/ }).click();
  await expect.poll(opened).toHaveLength(2);
});

/** Languages whose translation is finished: English, and those recorded in sources.json. */
const finished = [
  'en',
  ...Object.keys(
    JSON.parse(readFileSync(join(root, 'scripts/i18n/sources.json'), 'utf8')) as object,
  ),
];
/** Tall scripts, long words and right to left: screenshots at 200% for a look by eye. */
const LOOK = new Set(['de', 'ru', 'hi', 'te', 'bn', 'ur', 'ar', 'ja']);

const nav = (page: Page, index: number) =>
  page.getByRole('navigation').first().getByRole('button').nth(index);
const heading = (page: Page) => expect(page.getByRole('heading', { level: 1 })).toBeVisible();

/** Each screen, opened by position or by user content, so it works in any language. */
const SCREENS: [string, (page: Page) => Promise<void>][] = [
  ['home', (page) => nav(page, 0).click()],
  ['jobs', (page) => nav(page, 1).click()],
  ['history', (page) => nav(page, 2).click()],
  [
    'review',
    async (page) => {
      await nav(page, 2).click();
      await page.getByRole('button', { name: 'Family Medicine Physician', exact: true }).click();
    },
  ],
  [
    'ready to apply',
    async (page) => {
      await nav(page, 2).click();
      await page.getByRole('button', { name: 'Night Nurse', exact: true }).click();
    },
  ],
  ['resumes', (page) => nav(page, 3).click()],
  ...Array.from({ length: 10 }, (_, index): [string, (page: Page) => Promise<void>] => [
    `details ${index + 1}`,
    async (page) => {
      await nav(page, 4).click();
      await page.locator('main nav').getByRole('button').nth(index).click();
    },
  ]),
  ['settings', (page) => nav(page, 5).click()],
  ['about', (page) => nav(page, 6).click()],
];

test('every screen fits in every finished language, at 100% and 200% text size', async ({
  launch,
  userData,
}, info) => {
  test.setTimeout(30 * 60_000);
  const server = await startModelServer();
  try {
    const alex = await launch({ ALEX_OLLAMA_URL: server.url });
    await withSampleData(alex, server, userData);
    const { page } = alex;
    // The smallest window Alex allows, where text has the least room.
    await resize(alex.app, 960, 640);
    const problems: string[] = [];
    for (const language of finished) {
      for (const scale of [100, 200]) {
        await page.evaluate(
          ([ui_language, font_scale]) =>
            window.api.settings.set({ ui_language, font_scale } as never),
          [language, scale] as const,
        );
        await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe(language);
        for (const [name, open] of SCREENS) {
          await open(page);
          await heading(page);
          for (const problem of await layoutProblems(page)) {
            problems.push(`${language} ${scale}% ${name}: ${problem}`);
          }
          if (scale === 200 && LOOK.has(language)) {
            await page.screenshot({
              // The window only: Alex scrolls its own content area, which full-page shots repeat.
              path: info.outputPath(`${language}-${name.replaceAll(' ', '-')}.png`),
            });
          }
        }
      }
    }
    expect(problems).toEqual([]);
  } finally {
    await server.close();
  }
});
