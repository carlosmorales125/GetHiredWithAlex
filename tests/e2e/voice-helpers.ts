import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, root } from './app';

/** The fixture ("Please pause the queue.") as 16 kHz mono samples, then a second of silence. */
export function spokenRequest(): number[] {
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
  // Voice activity ends the segment only after a pause.
  return [...speech, ...new Array<number>(16_000).fill(0)];
}

/** Feeds samples into the microphone's path (`ALEX_TEST_HOOKS` only). */
export const feed = (page: Page, samples: number[]) =>
  page.evaluate(
    (values) =>
      (window as unknown as { __alexFeedAudio: (s: number[]) => Promise<number> }).__alexFeedAudio(
        values,
      ),
    samples,
  );

/** Waits until the speech models are ready and Alex listens. */
export const listening = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => window.api.voice.status().then((status) => status.phase)), {
      timeout: 30_000,
    })
    .toBe('listening');

/** The top bar's Voice mode toggle, in any language. */
export const voiceToggle = (page: Page) => page.locator('header button[aria-pressed]');
/** The top bar's Ask Alex button, in any language. */
export const askAlexToggle = (page: Page) => page.locator('header button[aria-expanded]');
