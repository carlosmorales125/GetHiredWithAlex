import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { casualLetter, formalLetter } from '../fixtures/letters/samples';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { startVoiceModelsServer } from '../fixtures/voice-models-server';
import { acceptTerms, expect, resize, root, test } from './app';
import { layoutProblems, showTheme, violationsOn } from './layout';

const fixture = (name: string) => join(root, 'tests/fixtures/resumes', name);
let server: ModelServer;
test.beforeEach(async () => {
  server = await startModelServer();
  const { answer } = JSON.parse(readFileSync(fixture('nurse.recorded.json'), 'utf8')) as {
    answer: unknown;
  };
  server.state.answers = [JSON.stringify(answer)];
});
test.afterEach(() => server.close());

const firstRun = () => ({ ALEX_SKIP_ONBOARDING: '0', ALEX_OLLAMA_URL: server.url });

test('leads a new user from the first start to a finished resume', async ({ launch }) => {
  const first = await launch(firstRun());
  const { page } = first;
  await acceptTerms(page);
  await expect(page).toHaveTitle('Set up Alex – Alex');
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
  await expect(page.getByText('Step 1 of 7')).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Choose your AI' })).toBeFocused();
  await page.getByRole('button', { name: 'Use Ollama' }).click();
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  await first.app.close();

  // Closed halfway: it goes on at the same step.
  const second = await launch(firstRun());
  const next = second.page;
  await expect(next.getByRole('heading', { name: 'Choose your AI' })).toBeVisible();
  await next.getByRole('button', { name: 'Continue' }).click();
  await expect(next.getByRole('heading', { name: 'Add your resumes' })).toBeFocused();
  await next.locator('input[type=file]').setInputFiles(fixture('nurse.pdf'));
  await expect(next.getByText('Ready', { exact: true })).toBeVisible();

  // Looking at the resume doesn't end the setup.
  await next.getByRole('button', { name: 'Edit nurse' }).click();
  await next.getByRole('button', { name: 'All resumes' }).click();
  await expect(next.getByRole('heading', { name: 'Add your resumes' })).toBeFocused();

  await next.getByRole('button', { name: 'Continue' }).click();
  await expect(
    next.getByRole('heading', { name: 'Add past cover letters (optional)' }),
  ).toBeFocused();
  await next.getByRole('button', { name: 'Continue' }).click();

  // What the resume says, kept only once the user agrees.
  await expect(next.getByRole('heading', { name: 'Add your details (optional)' })).toBeFocused();
  const found = next.getByRole('group', { name: 'Found in \u2068nurse\u2069' });
  const job = found.getByRole('checkbox', {
    name: /^Job: \u2068Charge Nurse, Emergency Department/,
  });
  await expect(job).toBeChecked();
  const certificate = found.getByRole('checkbox', {
    name: 'Certification: \u2068Registered Nurse\u2069',
  });
  await certificate.uncheck();
  expect(await next.evaluate(() => window.api.personal.list())).toEqual([]);
  await next.getByRole('button', { name: 'Add the chosen details' }).click();
  await expect(job).toHaveCount(0);
  await expect(certificate).not.toBeChecked();
  const kept = await next.evaluate(() => window.api.personal.list());
  expect(kept.some((item) => item.kind === 'job' && item.source.startsWith('resume:'))).toBe(true);
  expect(
    kept.some(
      (item) =>
        item.kind === 'certification' &&
        (item.data as { name: string }).name === 'Registered Nurse',
    ),
  ).toBe(false);

  await next.getByRole('button', { name: 'Continue' }).click();
  await expect(next.getByRole('heading', { name: 'Stay in touch (optional)' })).toBeFocused();
  await next.getByRole('button', { name: 'Continue' }).click();
  await expect(next.getByRole('heading', { name: 'Alex is ready' })).toBeFocused();
  await next.getByRole('button', { name: 'Finish' }).click();
  await expect(next.getByRole('heading', { level: 1, name: 'Resumes' })).toBeFocused();
  await expect(next.getByRole('navigation')).toBeVisible();
  await second.app.close();

  const third = await launch(firstRun());
  await expect(third.page.getByRole('navigation')).toBeVisible();
});

test('shows each past letter it was given, chosen or dropped', async ({ launch }) => {
  server.state.answers = [
    JSON.stringify({ tone: 'formal', opening: 'the_role', body: 'achievements', phrases: [] }),
  ];
  const { page } = await launch(firstRun());
  await acceptTerms(page);
  await page.evaluate(() =>
    window.api.settings.set({ use_local: true, use_openrouter: false, onboarding: 'letters' }),
  );
  const step = page.locator('[data-step=letters]');
  await expect(step).toBeVisible();
  await expect(step.getByRole('heading', { name: 'Your past letters' })).toHaveCount(0);

  await step.locator('input[type=file]').setInputFiles({
    name: 'Hospital letter.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(formalLetter),
  });
  const letters = step.getByRole('listitem');
  await expect(step.getByRole('heading', { name: 'Your past letters' })).toBeVisible();
  await expect(letters.filter({ hasText: 'Hospital letter.txt' })).toContainText('Learned');

  const dropped = await page.evaluateHandle((text) => {
    const data = new DataTransfer();
    data.items.add(new File([text], 'Clinic letter.txt', { type: 'text/plain' }));
    return data;
  }, casualLetter);
  await step
    .getByText('You can also drop files on this box.')
    .dispatchEvent('drop', { dataTransfer: dropped });
  await expect(letters.filter({ hasText: 'Clinic letter.txt' })).toContainText('Learned');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }

  // One added by mistake can be deleted here.
  await letters
    .filter({ hasText: 'Clinic letter.txt' })
    .getByRole('button', { name: 'Delete' })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(letters).toHaveCount(1);
});

test('reads a past letter added before there was a model once one is set up', async ({
  launch,
}) => {
  server.state.answers = [
    JSON.stringify({ tone: 'formal', opening: 'the_role', body: 'achievements', phrases: [] }),
  ];
  const { page } = await launch(firstRun());
  await acceptTerms(page);
  await page.evaluate(() => window.api.settings.set({ onboarding: 'letters' }));
  const letter = page.locator('[data-step=letters]').getByRole('listitem');
  await page.locator('[data-step=letters] input[type=file]').setInputFiles({
    name: 'Hospital letter.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(formalLetter),
  });
  await expect(letter).toContainText('Waiting for its turn');
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  await expect(letter).toContainText('Learned', { timeout: 15_000 });
});

test('can be skipped, and can go back', async ({ launch }) => {
  const { page } = await launch(firstRun());
  await acceptTerms(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeFocused();
  await page.getByRole('button', { name: 'Skip setup' }).click();
  await expect(page.getByRole('navigation')).toBeVisible();
});

test('downloads no voice model before the first setup is done', async ({ launch }) => {
  const models = await startVoiceModelsServer();
  try {
    const { page } = await launch({ ...firstRun(), ALEX_TEST_VOICE_MODELS_URL: models.url });
    // A language whose speech models aren't bundled, picked before and after the agreement.
    await page.evaluate(() => window.api.settings.set({ ui_language: 'es' }));
    await page.getByRole('checkbox').check();
    await page.locator('main button').last().click();
    await expect(page.locator('[data-step=welcome]')).toBeVisible();
    await page.evaluate(() => window.api.settings.set({ ui_language: 'fr' }));
    await page.waitForTimeout(1_500);
    expect(models.requests).toEqual([]);
    // Setup done: the interface language's models come in the background.
    await page.evaluate(() => window.api.settings.set({ onboarding: 'done' }));
    await expect.poll(() => models.requests.length).toBeGreaterThan(0);
  } finally {
    await models.close();
  }
});

test('says what is missing when nothing was set up', async ({ launch }) => {
  const { page } = await launch({ ...firstRun(), ALEX_OLLAMA_URL: 'http://127.0.0.1:9' });
  await acceptTerms(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/doesn't seem to be running/)).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Set up a model' }).click();
  await expect(page.getByRole('heading', { name: 'Choose your AI' })).toBeFocused();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Add a resume first/)).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Almost ready' })).toBeVisible();
  await expect(page.getByText(/no AI model yet/)).toBeVisible();
  await expect(page.getByText(/no resume yet/)).toBeVisible();
});

for (const direction of ['ltr', 'rtl'] as const) {
  test(`every step is accessible and fits in ${direction}`, async ({ launch }, info) => {
    const { app, page } = await launch({
      ...firstRun(),
      ...(direction === 'rtl' ? { ALEX_PSEUDO_RTL: '1' } : {}),
    });
    await resize(app, 960, 640);
    // The User Agreement first, in whatever language the page is.
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page)).toEqual([]);
      await page.screenshot({ path: info.outputPath(`terms-${theme}.png`), fullPage: true });
    }
    await page.getByRole('checkbox').check();
    await page.locator('main button').last().click();
    for (const step of [
      'welcome',
      'ai',
      'resumes',
      'letters',
      'details',
      'email',
      'ready',
    ] as const) {
      await page.evaluate((onboarding) => window.api.settings.set({ onboarding }), step);
      await expect(page.locator(`[data-step=${step}]`)).toBeVisible();
      for (const theme of ['light', 'dark'] as const) {
        await showTheme(page, theme);
        expect(await violationsOn(page)).toEqual([]);
        await page.screenshot({ path: info.outputPath(`${step}-${theme}.png`), fullPage: true });
      }
      await page.evaluate(() => window.api.settings.set({ font_scale: 200 }));
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
        .toBe('32px');
      expect(await layoutProblems(page)).toEqual([]);
      await page.evaluate(() => window.api.settings.set({ font_scale: 100 }));
    }
  });
}
