import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startModelServer } from '../fixtures/local-server';
import { expect, resize, root, test } from './app';
import { layoutProblems } from './layout';
import { SCREENS, withSampleData } from './sample';
import { askAlexToggle, listening, voiceToggle } from './voice-helpers';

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
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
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

test('the Ask Alex panel and the listening bar fit in every finished language, at 200% text', async ({
  launch,
}, info) => {
  test.setTimeout(10 * 60_000);
  const server = await startModelServer();
  try {
    const alex = await launch({ ALEX_OLLAMA_URL: server.url });
    const { page } = alex;
    await resize(alex.app, 960, 640);
    // Hold to talk, so the bar has everything it can show; a request in the panel's history.
    await page.evaluate(() =>
      window.api.settings.set({
        use_local: true,
        use_openrouter: false,
        voice_notice_seen: true,
        listen_mode: 'hold_to_talk',
      }),
    );
    await voiceToggle(page).click();
    await expect(page.getByTestId('listening-bar')).toBeVisible();
    await listening(page);
    await askAlexToggle(page).click();
    const box = page.locator('#alex-panel textarea');
    server.state.answers = [
      JSON.stringify({ command: { name: 'pause_queue', args: {} }, confidence: 0.9 }),
    ];
    await box.fill('please hold everything for now');
    await box.press('Enter');
    await expect
      .poll(() => page.evaluate(() => window.api.commands.list().then((all) => all[0]?.status)))
      .toBe('done');
    const problems: string[] = [];
    for (const language of finished) {
      await page.evaluate(
        (ui_language) => window.api.settings.set({ ui_language, font_scale: 200 } as never),
        language,
      );
      await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe(language);
      await expect(page.locator('#alex-panel ol > li')).toHaveCount(1);
      for (const problem of await layoutProblems(page)) problems.push(`${language}: ${problem}`);
      if (LOOK.has(language)) {
        await page.screenshot({ path: info.outputPath(`${language}-voice.png`) });
      }
    }
    expect(problems).toEqual([]);
  } finally {
    await server.close();
  }
});
