import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { startJobSite } from '../fixtures/job-site';
import { expect, root, test, type Alex } from './app';

/**
 * Chromium's stand-in microphone plays this file. Not `--use-fake-ui-for-media-stream`: it grants
 * every page the microphone without asking Alex's permission handlers, which these tests check.
 */
const fakeMic = [
  '--use-fake-device-for-media-stream',
  `--use-file-for-fake-audio-capture=${join(root, 'tests/fixtures/voice/pause-the-queue.wav')}`,
];

const liveTracks = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __alexAudioTracks: () => number }).__alexAudioTracks(),
  );

/**
 * Counts the frames main hands the worker; with `sound`, only those that aren't silent (every E2E
 * launch has a stand-in microphone playing silence).
 */
async function countFrames(
  { app }: Alex,
  { sound = false }: { sound?: boolean } = {},
): Promise<() => Promise<number>> {
  await app.evaluate((_, onlySound) => {
    const worker = globalThis.alexTest.worker;
    const emit = worker.emit.bind(worker);
    const counter = { frames: 0 };
    Object.assign(globalThis, { counter });
    worker.emit = (event, payload) => {
      const samples = (payload as { samples?: Float32Array }).samples;
      if (!onlySound || samples?.some((value) => value !== 0)) counter.frames += 1;
      emit(event, payload);
    };
  }, sound);
  return () =>
    app.evaluate(() => (globalThis as unknown as { counter: { frames: number } }).counter.frames);
}

/**
 * What the main window gets from `getUserMedia`: `ok`, the error's name, or `timeout` when the
 * system never answers. On macOS Chromium's audio service still asks the system, which never
 * answers for a terminal without Microphone access (System Settings → Privacy & Security →
 * Microphone). Only that is a reason to skip; a refusal is a failure.
 */
const tryAudio = (page: Page) =>
  page.evaluate(() =>
    Promise.race([
      navigator.mediaDevices.getUserMedia({ audio: true }).then(
        (stream) => {
          stream.getTracks().forEach((track) => track.stop());
          return 'ok';
        },
        (error: Error) => error.name,
      ),
      new Promise<string>((done) => setTimeout(() => done('timeout'), 8_000)),
    ]),
  );

/** The fixture as 16 kHz mono samples (16-bit PCM WAV). */
function fixtureSamples(): number[] {
  const wav = readFileSync(join(root, 'tests/fixtures/voice/pause-the-queue.wav'));
  let offset = 12;
  while (wav.toString('ascii', offset, offset + 4) !== 'data') {
    offset += 8 + wav.readUInt32LE(offset + 4);
  }
  const length = wav.readUInt32LE(offset + 4) / 2;
  return Array.from({ length }, (_, index) => wav.readInt16LE(offset + 8 + index * 2) / 32_768);
}

test('opens the microphone only while Voice mode is on', async ({ launch }) => {
  const alex = await launch({}, fakeMic);
  const { page } = alex;
  const audio = await tryAudio(page);
  test.skip(
    audio === 'timeout',
    'No microphone audio here (on macOS, allow Microphone for the terminal running the tests)',
  );
  expect(audio).toBe('ok');
  const frames = await countFrames(alex);
  expect(await liveTracks(page)).toBe(0);

  await page.evaluate(() => window.api.voice.set(true));
  await expect.poll(() => liveTracks(page)).toBe(1);
  // About ten batches a second reach the worker.
  await expect.poll(frames, { timeout: 5_000 }).toBeGreaterThan(3);

  await page.evaluate(() => window.api.voice.set(false));
  await expect.poll(() => liveTracks(page)).toBe(0);
  const after = await frames();
  await page.waitForTimeout(500);
  expect(await frames()).toBe(after);

  // On again opens a new one; still only one.
  await page.evaluate(() => window.api.voice.set(true));
  await expect.poll(() => liveTracks(page)).toBe(1);
  await page.evaluate(() => window.api.voice.set(false));
  await expect.poll(() => liveTracks(page)).toBe(0);
  expect(alex.consoleErrors).toEqual([]);
});

test('never opens the microphone at start: Voice mode is off until the user turns it on', async ({
  launch,
}) => {
  const alex = await launch({}, fakeMic);
  const { page } = alex;
  const frames = await countFrames(alex);
  await page.waitForTimeout(1_000);
  expect((await page.evaluate(() => window.api.voice.get())).on).toBe(false);
  expect(await liveTracks(page)).toBe(0);
  expect(await frames()).toBe(0);
});

test('outside Voice mode only "Test microphone" opens it; other windows, the camera and the screen never get one', async ({
  launch,
}) => {
  const alex = await launch({}, fakeMic);
  const { app, page } = alex;
  // Settings, with Voice mode off: no microphone until the test is asked for.
  await page
    .getByRole('navigation')
    .getByRole('button', { name: /Settings/ })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: /Settings/ })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await liveTracks(page)).toBe(0);
  // The main window asking for the camera or the screen is refused.
  const refused = await page.evaluate(() =>
    Promise.all(
      [
        navigator.mediaDevices.getUserMedia({ video: true }),
        navigator.mediaDevices.getUserMedia({ audio: true, video: true }),
        navigator.mediaDevices.getDisplayMedia({ video: true }),
      ].map((asked) =>
        asked.then(
          (stream) => {
            stream.getTracks().forEach((track) => track.stop());
            return 'granted';
          },
          (error: Error) => error.name,
        ),
      ),
    ),
  );
  expect(refused.filter((result) => result === 'granted')).toEqual([]);
  // Another window, even on Alex's own page, is refused the microphone.
  const other = await app.evaluate(async ({ BrowserWindow }) => {
    const main = BrowserWindow.getAllWindows()[0]!;
    const second = new BrowserWindow({ show: false });
    try {
      await second.loadURL(main.webContents.getURL());
      return (await second.webContents.executeJavaScript(
        `navigator.mediaDevices.getUserMedia({ audio: true }).then(
          (stream) => { stream.getTracks().forEach((t) => t.stop()); return 'granted'; },
          (error) => error.name,
        )`,
      )) as string;
    } finally {
      second.destroy();
    }
  });
  expect(other).toBe('NotAllowedError');
  expect(await liveTracks(page)).toBe(0);

  // "Test microphone" in Settings → Voice is the one way, and it closes again.
  const audio = await tryAudio(page);
  test.skip(audio === 'timeout', 'No microphone access for this terminal.');
  await page
    .getByRole('region', { name: /^\W*Voice\W*$/ })
    .getByRole('button', { name: 'Test microphone' })
    .click();
  await expect.poll(() => liveTracks(page)).toBe(1);
  await expect(page.getByText('Microphone test finished.')).toBeVisible({ timeout: 10_000 });
  await expect.poll(() => liveTracks(page)).toBe(0);
  expect((await page.evaluate(() => window.api.voice.get())).on).toBe(false);
});

test('a job page never gets the microphone', async ({ launch }) => {
  const site = await startJobSite();
  try {
    const alex = await launch({ ALEX_PRIVATE_PAGES: '1' }, fakeMic);
    await alex.page.evaluate(() => window.api.voice.set(true));
    const result = await alex.app.evaluate(
      (_, url) => globalThis.alexTest.hostServices['page:read']({ url }),
      `${site.url}/mic`,
    );
    expect(result.ok && result.page.text).toContain('mic:NotAllowedError');
  } finally {
    await site.close();
  }
});

test('the capture worklet loads under the security policy and sends 100 ms batches', async ({
  launch,
}) => {
  const { page, consoleErrors } = await launch();
  const file = readdirSync(join(root, 'out/renderer/assets')).find((name) =>
    name.startsWith('capture.worklet'),
  );
  expect(file).toBeDefined();
  const sizes = await page.evaluate(async (url) => {
    const context = new OfflineAudioContext({ length: 16_000, sampleRate: 16_000 });
    await context.audioWorklet.addModule(url);
    const node = new AudioWorkletNode(context, 'alex-capture', { numberOfOutputs: 0 });
    const seen: number[] = [];
    node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => seen.push(data.length);
    const tone = new OscillatorNode(context);
    tone.connect(node);
    tone.start();
    await context.startRendering();
    await new Promise((done) => setTimeout(done, 200));
    return seen;
  }, `app://alex/assets/${file}`);
  expect(sizes.length).toBeGreaterThanOrEqual(9);
  expect(new Set(sizes)).toEqual(new Set([1_600]));
  expect(consoleErrors).toEqual([]);
});

test("audio fed in test builds takes the microphone's path to the worker", async ({ launch }) => {
  const alex = await launch();
  const frames = await countFrames(alex, { sound: true });
  const samples = fixtureSamples();
  const feed = (input: number[]) =>
    alex.page.evaluate(
      (values) =>
        (
          window as unknown as { __alexFeedAudio: (s: number[]) => Promise<number> }
        ).__alexFeedAudio(values),
      input,
    );
  // Off: main drops every batch.
  await feed(samples.slice(0, 3_200));
  expect(await frames()).toBe(0);

  await alex.page.evaluate(() => window.api.voice.set(true));
  const sent = await feed(samples);
  expect(sent).toBe(Math.ceil(samples.length / 1_600));
  // Every batch with sound arrives, once: the stand-in microphone's silence never replaces one.
  const withSound = Array.from({ length: sent }, (_, index) =>
    samples.slice(index * 1_600, (index + 1) * 1_600),
  ).filter((batch) => batch.some((value) => value !== 0)).length;
  await expect.poll(frames).toBe(withSound);
});

test('no audio hooks without ALEX_TEST_HOOKS', async ({ launch }) => {
  const { page } = await launch({ ALEX_TEST_HOOKS: '0' });
  expect(
    await page.evaluate(() => [
      typeof (window as unknown as Record<string, unknown>).__alexFeedAudio,
      typeof (window as unknown as Record<string, unknown>).__alexAudioTracks,
    ]),
  ).toEqual(['undefined', 'undefined']);
});
