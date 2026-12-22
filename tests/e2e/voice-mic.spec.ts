import { readdirSync } from 'node:fs';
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

/** Counts the frames main hands the worker. */
async function countFrames({ app }: Alex): Promise<() => Promise<number>> {
  await app.evaluate(() => {
    const worker = globalThis.alexTest.worker;
    const emit = worker.emit.bind(worker);
    const counter = { frames: 0 };
    Object.assign(globalThis, { counter });
    worker.emit = (event, payload) => {
      counter.frames += 1;
      emit(event, payload);
    };
  });
  return () =>
    app.evaluate(() => (globalThis as unknown as { counter: { frames: number } }).counter.frames);
}

/**
 * Whether this computer gives the test audio at all. On macOS Chromium's audio service still asks
 * the system, which never answers for a terminal without Microphone access (System Settings →
 * Privacy & Security → Microphone).
 */
const audioWorks = (page: Page) =>
  page.evaluate(() =>
    Promise.race([
      navigator.mediaDevices.getUserMedia({ audio: true }).then(
        (stream) => {
          stream.getTracks().forEach((track) => track.stop());
          return true;
        },
        () => false,
      ),
      new Promise<boolean>((done) => setTimeout(() => done(false), 8_000)),
    ]),
  );

test('opens the microphone only while Voice mode is on', async ({ launch }) => {
  const alex = await launch({ ALEX_VOICE_UI: '1' }, fakeMic);
  const { page } = alex;
  test.skip(
    !(await audioWorks(page)),
    'No microphone audio here (on macOS, allow Microphone for the terminal running the tests)',
  );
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

test('never opens the microphone while the voice interface is hidden', async ({ launch }) => {
  const alex = await launch({}, fakeMic);
  const { page } = alex;
  const frames = await countFrames(alex);
  await page.evaluate(() => window.api.voice.set(true));
  await page.waitForTimeout(1_000);
  expect(await liveTracks(page)).toBe(0);
  expect(await frames()).toBe(0);
  // Not even when the page asks itself.
  const asked = await page.evaluate(() =>
    navigator.mediaDevices.getUserMedia({ audio: true }).then(
      (stream) => {
        stream.getTracks().forEach((track) => track.stop());
        return 'granted';
      },
      (error: Error) => error.name,
    ),
  );
  expect(asked).toBe('NotAllowedError');
});

test('a job page never gets the microphone', async ({ launch }) => {
  const site = await startJobSite();
  try {
    const alex = await launch({ ALEX_VOICE_UI: '1', ALEX_PRIVATE_PAGES: '1' }, fakeMic);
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
  const { page, consoleErrors } = await launch({ ALEX_VOICE_UI: '1' });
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
