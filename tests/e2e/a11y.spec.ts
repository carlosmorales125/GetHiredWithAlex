import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { findBrowser } from '../../src/main/mcp/browsers';
import { startModelServer } from '../fixtures/local-server';
import { expect, root, test } from './app';
import { settle, showTheme, violationsOn } from './layout';
import { SCREENS, withSampleData } from './sample';
import { askAlexToggle, feed, listening, spokenRequest, voiceToggle } from './voice-helpers';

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

/** Waits until a page (the main window or the pill) shows the contrast asked for. */
const showContrast = (page: Page, high: boolean) =>
  expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.contrast))
    .toBe(high ? 'high' : 'normal');

/**
 * Every rule in light and dark; contrast in Alex's high contrast; forced colors. `main` changes
 * the settings, when the page looked at (the pill) has no `window.api` of its own.
 */
async function everyLook(page: Page, where: string, main: Page = page) {
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(main, theme);
    await expect
      .poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
      .toBe(theme === 'dark');
    expect.soft(named(await violationsOn(page)), `${where} ${theme}`).toEqual([]);
    await main.evaluate(() => window.api.settings.set({ high_contrast: true }));
    await showContrast(page, true);
    expect.soft(named(await contrastOn(page)), `${where} ${theme} high contrast`).toEqual([]);
    await main.evaluate(() => window.api.settings.set({ high_contrast: false }));
    await showContrast(page, false);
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

/** A text of Alex's in a language, matched whole; the pseudo-locale wraps English in marks. */
function textOf(language: string, namespace: string, key: string): RegExp {
  const file = join(
    root,
    'src/renderer/src/locales',
    language === 'ar-XB' ? 'en' : language,
    `${namespace}.json`,
  );
  let value: unknown = JSON.parse(readFileSync(file, 'utf8'));
  for (const part of key.split('.')) value = (value as Record<string, unknown>)[part];
  const escaped = String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\W*${escaped}\\W*$`);
}

/** What the stand-in model answers "Add that I led a team of five": an edit the person stated. */
const teamOfFive = [
  JSON.stringify({
    command: {
      name: 'edit_document',
      args: { section: 'summary', instruction: 'Add that I led a team of five' },
    },
    confidence: 0.9,
  }),
  JSON.stringify({
    edits: [
      {
        op: 'replace_text',
        path: { section: 'summary' },
        text: 'Backend developer. I led a team of five.',
        userStated: true,
      },
    ],
  }),
];

/**
 * Voice mode's screens: the top bar's button, the listening bar (with hold to talk), the Ask Alex
 * panel with a request in its history, the review with "You said this", the pill window, Settings
 * with every Voice part, and the apply choice with "Let's fill it together".
 */
for (const [direction, language, extra] of [
  ['left to right', 'en', {}],
  ['Arabic', 'ar', {}],
  ['pseudo right to left', 'ar-XB', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`Voice mode's screens pass axe in every look, ${direction}`, async ({
    launch,
    userData,
  }) => {
    test.setTimeout(10 * 60_000);
    const server = await startModelServer();
    try {
      const setup = await launch({ ALEX_OLLAMA_URL: server.url });
      await withSampleData(setup, server, userData);
      let { app, page } = setup;
      if (Object.keys(extra).length > 0) {
        await setup.app.close();
        ({ app, page } = await launch({ ALEX_OLLAMA_URL: server.url, ...extra }));
      }
      await page.evaluate(
        (ui_language) =>
          window.api.settings.set({
            ui_language: ui_language === 'ar-XB' ? 'en' : (ui_language as 'en'),
            voice_notice_seen: true,
            listen_mode: 'hold_to_talk',
          }),
        language,
      );
      if (direction !== 'left to right') {
        await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
      }

      // The review, with a request in the panel and what the person said marked.
      const [, openReview] = SCREENS.find(([name]) => name === 'review')!;
      await openReview(page);
      const pillOpened = app.waitForEvent('window');
      await voiceToggle(page).click();
      const pill = await pillOpened;
      await expect(page.getByTestId('listening-bar')).toBeVisible();
      await listening(page);
      await askAlexToggle(page).click();
      const box = page.locator('#alex-panel textarea');
      await expect(box).toBeFocused();
      server.state.answers = [...teamOfFive];
      await box.fill('Add that I led a team of five');
      await box.press('Enter');
      await expect(
        page.getByText(textOf(language, 'applications', 'review.stated.badge')),
      ).toBeVisible({ timeout: 30_000 });
      // The tooltip with the shortcut shows while the button has the focus.
      await voiceToggle(page).focus();
      await expect(page.getByRole('tooltip')).toBeVisible();
      await everyLook(page, 'review, panel and bar');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('tooltip')).toBeHidden();

      // The pill: its own page, its looks set from the main window.
      await expect(pill.getByTestId('pill-state')).toBeVisible();
      await everyLook(pill, 'pill', page);

      // Settings, with Voice mode on and hold to talk.
      const [, openSettings] = SCREENS.find(([name]) => name === 'settings')!;
      await openSettings(page);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await everyLook(page, 'settings with Voice mode on');

      // The apply choice, with "Let's fill it together" (it needs Chrome or Edge).
      if (findBrowser() !== null) {
        // The agent fills only a job with a link (no page is opened here).
        await app.evaluate(() =>
          globalThis.alexTest.database!.exec(
            `update jobs set url = 'https://jobs.example.com/night-nurse'
              where structured_json like '%Night Nurse%'`,
          ),
        );
        const [, openApply] = SCREENS.find(([name]) => name === 'ready to apply')!;
        await openApply(page);
        await page
          .getByRole('button', { name: textOf(language, 'applications', 'apply.start') })
          .click();
        await expect(
          page.getByRole('button', { name: textOf(language, 'applications', 'apply.together') }),
        ).toBeVisible({ timeout: 60_000 });
        await everyLook(page, 'apply choice');
      }
    } finally {
      await server.close();
    }
  });
}

/**
 * A screen reader user (rule V-4): Alex's replies aren't spoken by default, and each reply reaches
 * the live region once, whether the Ask Alex panel (which reads it) is open or not.
 */
test('with a screen reader, replies are shown and announced once, never spoken', async ({
  launch,
}) => {
  test.setTimeout(3 * 60_000);
  const { app, page } = await launch();
  await app.evaluate(({ app: electron }) => electron.setAccessibilitySupportEnabled(true));
  expect(await page.evaluate(() => window.api.app.info().then((info) => info.screenReader))).toBe(
    true,
  );
  await page.evaluate(() => {
    const state = window as unknown as { said: string[]; played: number };
    state.said = [];
    state.played = 0;
    window.api.voice.onPlay(() => state.played++);
    window.api.voice.onSpeakSystem(() => state.played++);
    // What the polite live region says: each new message is a new child.
    const region = document.querySelector('[role=status]')!;
    new MutationObserver(() => state.said.push(region.textContent ?? '')).observe(region, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  const said = () => page.evaluate(() => (window as unknown as { said: string[] }).said);
  const played = () => page.evaluate(() => (window as unknown as { played: number }).played);
  const paused = () => page.evaluate(() => window.api.queue.get().then((queue) => queue.paused));

  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  await voiceToggle(page).click();
  await listening(page);
  for (const panelOpen of [false, true]) {
    if (panelOpen) {
      await askAlexToggle(page).click();
      await expect(page.locator('#alex-panel')).toBeVisible();
    }
    await feed(page, spokenRequest());
    await expect.poll(paused, { timeout: 30_000 }).toBe(true);
    const reply = page.getByTestId('voice-reply');
    await expect(reply).toContainText('The queue is paused.');
    // Long enough for a spoken reply to start.
    await page.waitForTimeout(3_000);
    expect(
      (await said()).filter((message) => message.includes('The queue is paused.')),
      panelOpen ? 'panel open' : 'panel closed',
    ).toHaveLength(1);
    await page.evaluate(() => (window as unknown as { said: string[] }).said.splice(0, Infinity));
    await page.evaluate(() => window.api.queue.resume());
  }
  expect(await played()).toBe(0);
  expect(await page.evaluate(() => window.api.voice.status().then((s) => s.phase))).toBe(
    'listening',
  );
});
