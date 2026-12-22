import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { findBrowser } from '../../src/main/mcp/browsers';
import { startModelServer } from '../fixtures/local-server';
import { startVoiceModelsServer } from '../fixtures/voice-models-server';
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
async function everyLook(
  page: Page,
  where: string,
  main: Page = page,
  ready: () => Promise<void> = async () => {},
) {
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(main, theme);
    await expect
      .poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
      .toBe(theme === 'dark');
    await ready();
    expect.soft(named(await violationsOn(page)), `${where} ${theme}`).toEqual([]);
    await main.evaluate(() => window.api.settings.set({ high_contrast: true }));
    await showContrast(page, true);
    await ready();
    expect.soft(named(await contrastOn(page)), `${where} ${theme} high contrast`).toEqual([]);
    await main.evaluate(() => window.api.settings.set({ high_contrast: false }));
    await showContrast(page, false);
  }
  await page.emulateMedia({ forcedColors: 'active' });
  await ready();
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
    // A release stand-in that sends the start of each file and then holds on: a model stays
    // downloading, so Settings shows its progress bar.
    let voiceModels: Awaited<ReturnType<typeof startVoiceModelsServer>> | null = null;
    try {
      voiceModels = await startVoiceModelsServer({ stallAfter: 1_000_000 });
      // Only the download row needs the Spanish voice's files (`pnpm voice:fetch --all`).
      const downloading = voiceModels.has('tts-piper-es');
      if (!downloading) {
        test.info().annotations.push({
          type: 'skipped step',
          description: 'The download row: no `pnpm voice:fetch --all` models to serve.',
        });
      }
      const env = { ALEX_OLLAMA_URL: server.url, ALEX_TEST_VOICE_MODELS_URL: voiceModels.url };
      const setup = await launch(env);
      await withSampleData(setup, server, userData);
      let { app, page } = setup;
      if (Object.keys(extra).length > 0) {
        await setup.app.close();
        ({ app, page } = await launch({ ...env, ...extra }));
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
      const tooltip = page.getByRole('tooltip');
      // Each look must still have the tooltip open, after the settings change re-renders.
      await everyLook(page, 'review, panel and bar', page, () => expect(tooltip).toBeVisible());
      await page.keyboard.press('Escape');
      await expect(page.getByRole('tooltip')).toBeHidden();

      // The pill: its own page, its looks set from the main window.
      await expect(pill.getByTestId('pill-state')).toBeVisible();
      await everyLook(pill, 'pill', page);

      // Settings, with Voice mode on, hold to talk and a model downloading.
      if (downloading) {
        await page.evaluate(() => window.api.voiceModels.download(['tts-piper-es']));
      }
      const [, openSettings] = SCREENS.find(([name]) => name === 'settings')!;
      await openSettings(page);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const progress = page.locator('progress');
      if (downloading) await expect(progress.first()).toBeVisible({ timeout: 30_000 });
      await everyLook(page, 'settings with Voice mode on', page, async () => {
        if (downloading) await expect(progress.first()).toBeVisible();
      });

      // The apply choice, with "Let's fill it together" (it needs Chrome or Edge).
      if (findBrowser() === null) {
        test.info().annotations.push({
          type: 'skipped step',
          description: 'The apply choice: no Chrome or Edge on this computer.',
        });
      } else {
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
      await voiceModels?.close();
    }
  });
}

/** Records what the polite live region says, Alex's speech, and the voice phases since now. */
async function watchVoice(page: Page) {
  await page.evaluate(() => {
    const state = window as unknown as { said: string[]; played: number; phases: string[] };
    state.said = [];
    state.played = 0;
    state.phases = [];
    window.api.voice.onPlay(() => state.played++);
    window.api.voice.onSpeakSystem(() => state.played++);
    window.api.voice.onStatus((status) => state.phases.push(status.phase));
    // The app has one polite live region, shared by the listening bar and the panel (`announcer.tsx`),
    // so watching it sees both. Each message is a new node: every one added is counted, so two
    // messages in the same task count as two.
    const region = document.querySelector('[role=status]')!;
    new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) state.said.push(node.textContent ?? '');
      }
    }).observe(region, { childList: true, subtree: true });
  });
  type Watched = { said: string[]; played: number; phases: string[] };
  return {
    said: () => page.evaluate(() => (window as unknown as Watched).said),
    played: () => page.evaluate(() => (window as unknown as Watched).played),
    phases: () => page.evaluate(() => (window as unknown as Watched).phases),
    clear: () =>
      page.evaluate(() => {
        const state = window as unknown as Watched;
        state.said = [];
        state.phases = [];
      }),
  };
}

/** Says "Please pause the queue." and waits until Alex is done with the turn and listens again. */
async function pauseByVoice(page: Page, watched: Awaited<ReturnType<typeof watchVoice>>) {
  await watched.clear();
  await feed(page, spokenRequest());
  await expect
    .poll(() => page.evaluate(() => window.api.queue.get().then((queue) => queue.paused)), {
      timeout: 30_000,
    })
    .toBe(true);
  await expect(page.getByTestId('voice-reply')).toContainText('The queue is paused.');
  // The turn ends when Alex listens again after thinking (and speaking, when it speaks).
  await expect
    .poll(
      async () => {
        const phases = await watched.phases();
        return phases.includes('thinking') && phases.at(-1) === 'listening';
      },
      { timeout: 30_000 },
    )
    .toBe(true);
}

/**
 * A screen reader user (rule V-4): Alex's replies aren't spoken by default, and each reply reaches
 * the live region once, whether the Ask Alex panel (which reads it) is open or not. Without a
 * screen reader the same turn is spoken, so the silence is Alex's choice, not a missed hook.
 */
test('with a screen reader, replies are shown and announced once, never spoken', async ({
  launch,
}) => {
  test.setTimeout(4 * 60_000);
  for (const screenReader of [false, true]) {
    const { app, page } = await launch();
    await app.evaluate(
      ({ app: electron }, on) => electron.setAccessibilitySupportEnabled(on),
      screenReader,
    );
    expect(await page.evaluate(() => window.api.app.info().then((info) => info.screenReader))).toBe(
      screenReader,
    );
    const watched = await watchVoice(page);
    await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
    await voiceToggle(page).click();
    await listening(page);

    if (!screenReader) {
      await pauseByVoice(page, watched);
      expect(await watched.phases()).toContain('speaking');
      expect(await watched.played()).toBeGreaterThan(0);
      // The next start shares this data: the queue is running again for it.
      await page.evaluate(() => window.api.queue.resume());
      await app.close();
      continue;
    }
    for (const panelOpen of [false, true]) {
      if (panelOpen) {
        await askAlexToggle(page).click();
        await expect(page.locator('#alex-panel')).toBeVisible();
      }
      await pauseByVoice(page, watched);
      expect(
        (await watched.said()).filter((message) => message.includes('The queue is paused.')),
        panelOpen ? 'panel open' : 'panel closed',
      ).toHaveLength(1);
      expect(await watched.phases()).not.toContain('speaking');
      await page.evaluate(() => window.api.queue.resume());
    }
    expect(await watched.played()).toBe(0);
  }
});
