import { join } from 'node:path';
import type { Page } from '@playwright/test';
import type { Settings } from '../../src/shared/settings';
import { startOpenRouterStub, type OpenRouterStub } from '../fixtures/openrouter-server';
import { startVoiceModelsServer } from '../fixtures/voice-models-server';
import { expect, resize, root, test } from './app';
import { layoutProblems, showTheme, violationsOn } from './layout';

let openRouter: OpenRouterStub;
test.beforeEach(async () => {
  openRouter = await startOpenRouterStub();
});
test.afterEach(async () => {
  await openRouter.close();
});

const openRouterEnv = () => ({ ALEX_OPENROUTER_URL: openRouter.url });

const openSettings = async (page: Page) => {
  await page
    .getByRole('navigation')
    .getByRole('button', { name: /Settings/ })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: /Settings/ })).toBeVisible();
};
const section = (page: Page) =>
  // The pseudo right-to-left texts come between direction marks.
  page.getByRole('region', { name: /^\W*Voice\W*$/ });
const setting = <K extends keyof Settings>(page: Page, key: K) =>
  page.evaluate(
    (name: string) =>
      window.api.settings.get().then((all) => (all.settings as Record<string, unknown>)[name]),
    key,
  ) as Promise<Settings[K]>;
const expectSaved = <K extends keyof Settings>(page: Page, key: K, value: Settings[K]) =>
  expect.poll(() => setting(page, key)).toEqual(value);

/** Words that would give a voice (or Alex) a gender (V-8). */
const GENDERED = /\b(male|female|man|woman|men|women|girl|boy|gentleman|lady)\b/i;

test('Voice settings show for everyone', async ({ launch }) => {
  const { page } = await launch(openRouterEnv());
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Nothing asked OpenRouter for speech models before Settings opened.
  expect(openRouter.requests.filter((request) => request.includes('/models'))).toEqual([]);
  await openSettings(page);
  await expect(page.getByRole('link', { name: 'Voice', exact: true })).toBeVisible();
  await expect(section(page)).toBeVisible();
});

test('each Voice setting saves', async ({ launch }) => {
  const { page, consoleErrors } = await launch(openRouterEnv());
  await openSettings(page);
  await page.getByRole('link', { name: 'Voice', exact: true }).click();
  const voice = section(page);
  await expect(voice).toBeVisible();

  // Voice mode: the same as the top bar's button, with the notice the first time.
  // The notice comes first, so the box isn't ticked by the click itself.
  await voice.getByRole('checkbox', { name: 'Voice mode', exact: true }).click();
  const notice = page.getByRole('dialog', { name: 'Before you turn on Voice mode' });
  await notice.getByRole('button', { name: 'Turn on Voice mode' }).click();
  await expect.poll(() => page.evaluate(() => window.api.voice.get().then((s) => s.on))).toBe(true);
  await voice.getByRole('checkbox', { name: 'Voice mode', exact: true }).uncheck();
  await expect
    .poll(() => page.evaluate(() => window.api.voice.get().then((s) => s.on)))
    .toBe(false);

  await voice.getByRole('checkbox', { name: 'Start Alex with Voice mode on' }).check();
  await expectSaved(page, 'voice_start_on', true);
  await voice.getByLabel('Turn off Voice mode after this much silence').selectOption('15');
  await expectSaved(page, 'voice_idle_timeout_min', 15);
  await expect(
    voice.getByLabel('Turn off Voice mode after this much silence').locator('option'),
  ).toHaveText(['5 minutes', '15 minutes', '30 minutes', '1 hour', 'Never']);
  await voice.getByLabel('Turn off Voice mode after this much silence').selectOption('Never');
  await expectSaved(page, 'voice_idle_timeout_min', null);
  await voice.getByRole('checkbox', { name: 'Only respond when I say “Alex” first' }).check();
  await expectSaved(page, 'voice_require_name', true);
  await voice.getByRole('checkbox', { name: /Play a sound/ }).uncheck();
  await expectSaved(page, 'voice_sounds', false);

  // The shortcut takes the next key press; one Alex's menu uses is refused.
  await voice.getByRole('button', { name: 'Change shortcut' }).click();
  await page.keyboard.press('Alt+Shift+K');
  await expectSaved(page, 'voice_shortcut', 'Alt+Shift+K');
  await voice.getByRole('button', { name: 'Change shortcut' }).click();
  await page.keyboard.press('ControlOrMeta+C');
  await expect(voice.getByText(/already uses .*C\. Choose another shortcut\./)).toBeVisible();
  await expectSaved(page, 'voice_shortcut', 'Alt+Shift+K');

  await voice.getByRole('checkbox', { name: /The shortcut works even when/ }).check();
  await expectSaved(page, 'global_shortcut_enabled', true);
  await voice.getByRole('checkbox', { name: /The shortcut works even when/ }).uncheck();
  await expectSaved(page, 'global_shortcut_enabled', false);

  await voice.getByRole('radio', { name: 'Hold to talk' }).check();
  await expectSaved(page, 'listen_mode', 'hold_to_talk');
  await voice.getByRole('button', { name: 'Change key' }).click();
  await page.keyboard.press('F8');
  await expectSaved(page, 'ptt_shortcut', 'F8');

  // English is heard well on this computer; Telugu isn't, and the note says so (voice-quality.ts).
  await expect(voice.getByTestId('voice-quality-note')).toHaveCount(0);
  await voice.getByLabel('Language you speak').selectOption('te');
  await expectSaved(page, 'stt_language', 'te');
  await expect(voice.getByTestId('voice-quality-note')).toContainText(
    'often mishears Telugu. Typing in Ask Alex works better',
  );
  // A screen reader hears the note with the choice it follows.
  await expect(voice.getByLabel('Language you speak')).toHaveAccessibleDescription(
    /often mishears Telugu/,
  );
  await voice.getByLabel('Language you speak').selectOption('de');
  await expectSaved(page, 'stt_language', 'de');
  await expect(voice.getByTestId('voice-quality-note')).toContainText('sometimes mishears German');

  await voice.getByRole('checkbox', { name: 'Speak replies aloud' }).uncheck();
  await expectSaved(page, 'voice_replies', false);
  await voice.getByRole('radio', { name: 'System voices' }).check();
  await expectSaved(page, 'tts_engine', 'system');
  await voice.getByLabel('Speaking speed').selectOption('1.5');
  await expectSaved(page, 'tts_rate', 1.5);
  await voice.getByRole('checkbox', { name: "Don't read personal details aloud" }).uncheck();
  await expectSaved(page, 'read_personal_details', true);

  // A voice on this computer: "Voice 1", and Preview speaks without asking.
  await voice.getByRole('radio', { name: 'This computer', exact: true }).check();
  await expectSaved(page, 'tts_engine', 'local');
  await expect(voice.getByLabel('Voice', { exact: true }).locator('option')).toHaveText([
    'Voice 1 (chosen by Alex)',
  ]);
  await voice.getByRole('button', { name: 'Preview' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  expect(consoleErrors).toEqual([]);
});

test('OpenRouter hears and speaks only after a yes, and voices are numbered, never gendered', async ({
  launch,
}) => {
  const { page } = await launch(openRouterEnv());
  await openSettings(page);
  const voice = section(page);
  const hearing = voice.getByRole('group', { name: 'Where your speech is turned into text' });

  // No to the notice keeps speech on this computer.
  await hearing.getByRole('radio', { name: 'OpenRouter (cloud)' }).click();
  const ask = page.getByRole('dialog', { name: 'Send what you say to OpenRouter?' });
  await expect(ask).toBeVisible();
  await expect(ask).toContainText('everything your microphone hears is sent to OpenRouter');
  await ask.getByRole('button', { name: 'Keep it on this computer' }).click();
  await expectSaved(page, 'stt_engine', 'local');
  await expect(
    hearing.getByRole('radio', { name: 'On this computer (private, free)' }),
  ).toBeChecked();

  await hearing.getByRole('radio', { name: 'OpenRouter (cloud)' }).click();
  await ask.getByRole('button', { name: 'Use OpenRouter' }).click();
  await expectSaved(page, 'stt_engine', 'openrouter');
  await expect(voice.getByText(/Until you choose a model, your speech/)).toBeVisible();
  // Live prices from the list: Deepgram's per-second price, per minute.
  const sttModel = voice.getByLabel('Speech recognition model');
  await expect(sttModel.locator('option', { hasText: 'Nova-3' })).toHaveText(
    /\$0\.0043 per minute/,
  );
  await sttModel.selectOption('deepgram/nova-3');
  await expectSaved(page, 'stt_model', 'deepgram/nova-3');

  // Alex's voice from OpenRouter asks first too: replies and read-aloud text would go there.
  const speaking = voice.getByRole('group', { name: "Where Alex's voice comes from" });
  await speaking.getByRole('radio', { name: 'OpenRouter (cloud)' }).click();
  const askVoice = page.getByRole('dialog', { name: "Let OpenRouter speak Alex's replies?" });
  await expect(askVoice).toContainText('are sent to OpenRouter to be spoken');
  await askVoice.getByRole('button', { name: 'Keep a voice on this computer' }).click();
  await expect(askVoice).toBeHidden();
  expect(await setting(page, 'tts_engine')).not.toBe('openrouter');
  await expect(speaking.getByRole('radio', { name: 'OpenRouter (cloud)' })).not.toBeChecked();

  // Yes: the model's voices are "Voice 1, Voice 2…".
  await speaking.getByRole('radio', { name: 'OpenRouter (cloud)' }).click();
  await askVoice.getByRole('button', { name: 'Use OpenRouter' }).click();
  await expectSaved(page, 'tts_engine', 'openrouter');
  await voice.getByLabel('Voice model', { exact: true }).selectOption('stepfun/stepaudio-3-tts');
  await expectSaved(page, 'tts_model', 'stepfun/stepaudio-3-tts');
  const picker = voice.getByLabel('Voice', { exact: true });
  const labels = await picker.locator('option').allTextContents();
  expect(labels).toEqual(['Voice 1 (chosen by Alex)', 'Voice 2', 'Voice 3', 'Voice 4']);
  expect(labels.filter((label) => GENDERED.test(label))).toEqual([]);
  expect(GENDERED.test(await voice.innerText())).toBe(false);
  await picker.selectOption('Voice 2');
  await expect.poll(() => setting(page, 'tts_voice')).not.toBeNull();

  // Preview with OpenRouter costs, so it asks; Cancel sends nothing.
  const before = openRouter.requests.length;
  await voice.getByRole('button', { name: 'Preview' }).click();
  const previewAsk = page.getByRole('dialog', { name: 'Preview with OpenRouter?' });
  await previewAsk.getByRole('button', { name: 'Cancel' }).click();
  await expect(previewAsk).toBeHidden();
  expect(openRouter.requests.slice(before).filter((r) => r.includes('/audio/'))).toEqual([]);
});

test('"Remove downloaded voice models" keeps only the bundled ones', async ({ launch }) => {
  const models = await startVoiceModelsServer();
  test.skip(!models.has('tts-piper-es'), 'Needs `pnpm voice:fetch --all`.');
  try {
    const { page } = await launch({ ...openRouterEnv(), ALEX_TEST_VOICE_MODELS_URL: models.url });
    await openSettings(page);
    const voice = section(page);
    const spanish = voice.getByTestId('voice-model').filter({ hasText: "Alex's voice: Spanish" });
    await expect(spanish).toContainText('Not downloaded');
    await spanish.getByRole('button', { name: 'Download' }).click();
    await expect(spanish).toContainText('Downloaded', { timeout: 60_000 });
    await expect(
      voice.getByTestId('voice-model').filter({ hasText: 'Comes with Alex' }),
    ).not.toHaveCount(0);

    await voice.getByRole('button', { name: 'Remove downloaded voice models' }).click();
    await page
      .getByRole('dialog', { name: 'Remove downloaded voice models?' })
      .getByRole('button', { name: 'Remove', exact: true })
      .click();
    await expect(spanish).toContainText('Not downloaded');
    const states = await page.evaluate(() =>
      window.api.voiceModels.list().then((list) => list.map((model) => model.state)),
    );
    expect(new Set(states)).toEqual(new Set(['bundled', 'missing']));
  } finally {
    await models.close();
  }
});

test('"Pause downloads" saves, and a model downloads and deletes on its own', async ({
  launch,
}) => {
  const models = await startVoiceModelsServer();
  test.skip(!models.has('tts-piper-es'), 'Needs `pnpm voice:fetch --all`.');
  try {
    const { page } = await launch({ ...openRouterEnv(), ALEX_TEST_VOICE_MODELS_URL: models.url });
    await openSettings(page);
    const voice = section(page);
    const pause = voice.getByRole('button', { name: 'Pause downloads' });
    await expect(pause).toHaveAttribute('aria-pressed', 'false');
    await pause.click();
    await expectSaved(page, 'voice_downloads_paused', true);
    await expect(pause).toHaveAttribute('aria-pressed', 'true');
    await pause.click();
    await expectSaved(page, 'voice_downloads_paused', false);
    await expect(pause).toHaveAttribute('aria-pressed', 'false');

    // Paused again, the person's own Download still goes (and ends the pause).
    await pause.click();
    await expectSaved(page, 'voice_downloads_paused', true);
    const spanish = voice.getByTestId('voice-model').filter({ hasText: "Alex's voice: Spanish" });
    const french = voice.getByTestId('voice-model').filter({ hasText: "Alex's voice: French" });
    await spanish.getByRole('button', { name: 'Download' }).click();
    await expect(spanish).toContainText('Downloaded', { timeout: 60_000 });
    await expectSaved(page, 'voice_downloads_paused', false);
    expect(models.requests.some((name) => name.startsWith('tts-piper-es__'))).toBe(true);
    expect(models.requests.some((name) => name.startsWith('tts-piper-fr__'))).toBe(false);
    await expect(french).toContainText('Not downloaded');

    await spanish.getByRole('button', { name: 'Delete' }).click();
    await expect(spanish).toContainText('Not downloaded');
    await expect(spanish.getByRole('button', { name: 'Delete' })).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        window.api.voiceModels
          .list()
          .then((list) => list.find((model) => model.id === 'tts-piper-es')?.state),
      ),
    ).toBe('missing');
  } finally {
    await models.close();
  }
});

test('the microphone test opens the microphone for a moment and sends nothing', async ({
  launch,
}) => {
  const { app, page } = await launch(openRouterEnv(), [
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-audio-capture=${join(root, 'tests/fixtures/voice/pause-the-queue.wav')}`,
  ]);
  // On macOS the system never answers a terminal without Microphone access: nothing to test.
  const audio = await page.evaluate(() =>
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
  test.skip(audio === 'timeout', 'No microphone access for this terminal.');
  await app.evaluate(() => {
    const worker = globalThis.alexTest.worker;
    const emit = worker.emit.bind(worker);
    Object.assign(globalThis, { framesSent: 0 });
    worker.emit = (event, payload) => {
      (globalThis as unknown as { framesSent: number }).framesSent += 1;
      emit(event, payload);
    };
  });
  await openSettings(page);
  const test1 = section(page).getByRole('button', { name: 'Test microphone' });
  await test1.click();
  await expect(test1).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('mic-test-level')).toBeVisible();
  await expect(page.getByText('Microphone test finished.')).toBeVisible({ timeout: 10_000 });
  await expect(test1).toHaveAttribute('aria-pressed', 'false');
  const tracks = () =>
    page.evaluate(() =>
      (window as unknown as { __alexAudioTracks: () => number }).__alexAudioTracks(),
    );
  await expect.poll(tracks).toBe(0);
  expect(
    await app.evaluate(() => (globalThis as unknown as { framesSent: number }).framesSent),
  ).toBe(0);
});

test('Voice settings pass axe in light, dark and right to left, and fit at 200% text', async ({
  launch,
}) => {
  for (const rtl of [false, true]) {
    const { app, page } = await launch({
      ...openRouterEnv(),
      ...(rtl && { ALEX_PSEUDO_RTL: '1' }),
    });
    // Every part shows: OpenRouter for both, hold to talk.
    await page.evaluate(() =>
      window.api.settings.set({
        stt_engine: 'openrouter',
        tts_engine: 'openrouter',
        listen_mode: 'hold_to_talk',
      }),
    );
    await openSettings(page);
    await expect(section(page)).toBeVisible();
    if (rtl) {
      await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
      expect(await violationsOn(page)).toEqual([]);
    } else {
      for (const theme of ['light', 'dark'] as const) {
        await showTheme(page, theme);
        expect(await violationsOn(page), theme).toEqual([]);
      }
      // The smallest window, at 200% text.
      await resize(app, 960, 640);
      await page.evaluate(() => window.api.settings.set({ font_scale: 200 }));
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
        .toBe('32px');
      await section(page).scrollIntoViewIfNeeded();
      expect(await layoutProblems(page)).toEqual([]);
    }
    await app.close();
  }
});
