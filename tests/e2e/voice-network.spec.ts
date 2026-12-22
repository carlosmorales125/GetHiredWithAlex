import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, root, test } from './app';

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

const isLoopback = (origin: string) =>
  ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(origin).hostname);

test('with local engines and bundled models, speaking sends nothing off this computer', async ({
  launch,
}) => {
  test.setTimeout(90_000);
  const { app, page, consoleErrors } = await launch({ ALEX_VOICE_UI: '1' });
  const settings = await page.evaluate(() => window.api.settings.get());
  expect(settings.settings).toMatchObject({ stt_engine: 'local', tts_engine: 'local' });

  // The logs see requests: Alex looks for a local model server on this computer.
  await page.evaluate(() => window.api.models.detectLocal());
  expect(await app.evaluate(() => globalThis.alexTest.network())).toContainEqual(
    expect.stringMatching(/^http:\/\/127\.0\.0\.1:9$/),
  );

  // Every phase the bar is told, so the test can tell that Alex spoke before listening again.
  await page.evaluate(() => {
    const phases: string[] = [];
    (window as unknown as { __alexPhases: string[] }).__alexPhases = phases;
    window.api.voice.onStatus((status) => phases.push(status.phase));
  });
  await page.evaluate(() => window.api.voice.set(true));
  await expect
    .poll(() => page.evaluate(() => window.api.voice.status().then((status) => status.phase)), {
      timeout: 30_000,
    })
    .toBe('listening');
  await page.evaluate(
    (values) =>
      (window as unknown as { __alexFeedAudio: (s: number[]) => Promise<number> }).__alexFeedAudio(
        values,
      ),
    spokenRequest(),
  );
  await expect
    .poll(() => page.evaluate(() => window.api.queue.get().then((queue) => queue.paused)), {
      timeout: 30_000,
    })
    .toBe(true);
  // Alex says the reply with the bundled voice ("speaking"), then listens again.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const phases = (window as unknown as { __alexPhases: string[] }).__alexPhases;
          const spoke = phases.lastIndexOf('speaking');
          return spoke >= 0 && phases.slice(spoke + 1).includes('listening');
        }),
      { timeout: 20_000 },
    )
    .toBe(true);
  expect(await page.evaluate(() => window.api.voice.status().then((status) => status.phase))).toBe(
    'listening',
  );
  await page.evaluate(() => window.api.voice.set(false));

  const main = await app.evaluate(() => globalThis.alexTest.network());
  const worker = await app.evaluate(() =>
    globalThis.alexTest.worker.call('test:network', undefined),
  );
  expect(main.filter((origin) => !isLoopback(origin))).toEqual([]);
  expect(worker.filter((origin) => !isLoopback(origin))).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
