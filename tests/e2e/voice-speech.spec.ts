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
  // Voice activity ends the segment only after a pause.
  return [...speech, ...new Array<number>(16_000).fill(0)];
}

test('a spoken request runs the command graph and the panel shows it as said', async ({
  launch,
}) => {
  const { page, consoleErrors } = await launch({ ALEX_VOICE_UI: '1' });
  expect((await page.evaluate(() => window.api.queue.get())).paused).toBe(false);

  await page.evaluate(() => window.api.voice.set(true));
  // The bundled English models load in the worker.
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

  const history = await page.evaluate(() => window.api.commands.list());
  expect(history).toMatchObject([
    { inputKind: 'voice', status: 'done', reply: { key: 'reply.queue.paused' } },
  ]);
  expect(history[0]!.text.toLowerCase()).toContain('pause the queue');
  // Alex says the reply in its own voice, then listens again once the window played it.
  await expect
    .poll(() => page.evaluate(() => window.api.voice.status().then((status) => status.phase)), {
      timeout: 10_000,
    })
    .toBe('listening');

  await page.getByRole('button', { name: 'Ask Alex' }).click();
  const panel = page.getByRole('complementary', { name: 'Ask Alex' });
  await expect(panel.getByText('You said')).toBeVisible();
  await expect(panel.getByText('The queue is paused.')).toBeVisible();

  // Off: nothing more is heard.
  await page.evaluate(() => window.api.voice.set(false));
  await expect
    .poll(() => page.evaluate(() => window.api.voice.status().then((status) => status.phase)))
    .toBe('off');
  expect(consoleErrors).toEqual([]);
});
