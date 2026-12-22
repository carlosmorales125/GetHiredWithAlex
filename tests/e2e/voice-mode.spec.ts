import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';

/** The fixture ("Please pause the queue.") as 16 kHz mono samples, then a second of silence. */
function spokenRequest(): number[] {
  const wav = readFileSync(join(root, 'tests/fixtures/voice/pause-the-queue.wav'));
  let offset = 12;
  while (wav.toString('ascii', offset, offset + 4) !== 'data') {
    offset += 8 + wav.readUInt32LE(offset + 4);
  }
  const length = wav.readUInt32LE(offset + 4) / 2;
  const speech = Array.from(
    { length },
    (_, index) => wav.readInt16LE(offset + 8 + index * 2) / 32_768,
  );
  return [...speech, ...new Array<number>(16_000).fill(0)];
}

const liveTracks = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __alexAudioTracks: () => number }).__alexAudioTracks(),
  );

const feed = (page: Page, samples: number[]) =>
  page.evaluate(
    (values) =>
      (window as unknown as { __alexFeedAudio: (s: number[]) => Promise<number> }).__alexFeedAudio(
        values,
      ),
    samples,
  );

const goTo = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('button', { name, exact: true }).click();

const bar = (page: Page) => page.getByRole('region', { name: 'Voice mode' });
const voiceButton = (page: Page) => page.getByRole('button', { name: /^Voice mode: (On|Off)$/ });
const listening = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => window.api.voice.status().then((status) => status.phase)), {
      timeout: 30_000,
    })
    .toBe('listening');

test('the Voice mode button asks first, shows it is on everywhere, and turns it off', async ({
  launch,
}) => {
  const { page, consoleErrors } = await launch({ ALEX_VOICE_UI: '1' });
  const button = voiceButton(page);
  await expect(button).toHaveText('Voice mode: Off');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(bar(page)).toHaveCount(0);

  // The first time, the notice comes before anything listens; "Not now" leaves it off.
  await button.click();
  const notice = page.getByRole('dialog', { name: 'Before you turn on Voice mode' });
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("Alex doesn't save your audio");
  await expect(notice).toContainText('on this computer');
  await notice.getByRole('button', { name: 'Not now' }).click();
  await expect(notice).toBeHidden();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect((await page.evaluate(() => window.api.voice.get())).on).toBe(false);
  expect(await liveTracks(page)).toBe(0);
  expect((await page.evaluate(() => window.api.settings.get())).settings.voice_notice_seen).toBe(
    false,
  );

  await button.click();
  await notice.getByRole('button', { name: 'Turn on Voice mode' }).click();
  await expect(button).toHaveText('Voice mode: On');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('voice-alert')).toHaveText('Voice mode on. Alex is listening.');
  expect((await page.evaluate(() => window.api.settings.get())).settings.voice_notice_seen).toBe(
    true,
  );
  await expect(bar(page)).toContainText(
    'Alex is listening. Say "Stop listening" or click to turn off.',
  );
  for (const screen of ['Jobs', 'Resumes', 'Settings']) {
    await goTo(page, screen);
    await expect(bar(page)).toBeVisible();
  }

  await listening(page);
  await expect(bar(page)).toContainText('Listening');
  await feed(page, spokenRequest());
  const heard = bar(page).getByTestId('voice-heard');
  await expect(heard).toContainText('Alex heard:', { timeout: 30_000 });
  expect((await heard.textContent())!.toLowerCase()).toContain('pause the queue');
  await goTo(page, 'Jobs');
  await expect(
    page.getByText('The queue is paused. Alex starts nothing new until you resume it.'),
  ).toBeVisible({ timeout: 30_000 });

  // Turned on before: no notice again. Off with the bar's button.
  await bar(page).getByRole('button', { name: 'Turn off' }).click();
  await expect(page.getByTestId('voice-alert')).toHaveText('Voice mode off.');
  await expect(bar(page)).toHaveCount(0);
  await expect(button).toHaveText('Voice mode: Off');
  expect(await liveTracks(page)).toBe(0);
  await button.click();
  await expect(notice).toBeHidden();
  await expect(button).toHaveText('Voice mode: On');
  expect(consoleErrors).toEqual([]);
});

test('the listening bar passes axe in light and dark', async ({ launch }) => {
  const { page } = await launch({ ALEX_VOICE_UI: '1' });
  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  await voiceButton(page).click();
  await expect(bar(page)).toBeVisible();
  await listening(page);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  // The notice too.
  await voiceButton(page).click();
  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: false }));
  await voiceButton(page).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await violationsOn(page)).toEqual([]);
});

test('the listening bar works right to left', async ({ launch }) => {
  const { page } = await launch({ ALEX_VOICE_UI: '1', ALEX_PSEUDO_RTL: '1' });
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  await page.getByRole('button', { name: /Voice mode/ }).click();
  await expect(page.getByTestId('listening-bar')).toBeVisible();
  await listening(page);
  expect(await violationsOn(page)).toEqual([]);
});

test('without the voice interface there is no button and no bar', async ({ launch }) => {
  const { page } = await launch();
  await expect(page.getByRole('navigation')).toBeVisible();
  await expect(page.getByRole('button', { name: /Voice mode/ })).toHaveCount(0);
  await expect(page.getByTestId('listening-bar')).toHaveCount(0);
});
