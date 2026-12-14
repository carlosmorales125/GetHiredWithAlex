import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { GOOD_KEY, startOpenRouterStub, type OpenRouterStub } from '../fixtures/openrouter-server';
import { startRecordingProxy } from '../fixtures/recording-proxy';
import { expect, test } from './app';

let server: ModelServer;
let openRouter: OpenRouterStub;
let proxy: Awaited<ReturnType<typeof startRecordingProxy>>;
test.beforeEach(async () => {
  server = await startModelServer();
  openRouter = await startOpenRouterStub();
  proxy = await startRecordingProxy((path) =>
    path.includes('/chat/') ? server.url : openRouter.url,
  );
});
test.afterEach(async () => {
  await proxy.close();
  await server.close();
  await openRouter.close();
});

/** A made-up host, so its traffic has to go through the recording proxy. */
const cloud = () => ({ ...proxy.env, ALEX_OPENROUTER_URL: 'http://openrouter.invalid' });
const openSettings = (page: Page) => page.getByRole('button', { name: 'Settings' }).click();
const violationsOn = async (page: Page) =>
  (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations;

async function useLocalServer(page: Page, kind: string, address: string) {
  await openSettings(page);
  await page.getByRole('checkbox', { name: 'Use models on my computer' }).check();
  await page.getByRole('radio', { name: kind }).check();
  await page.getByLabel('Address').fill(address);
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
}
async function tryAlex(page: Page) {
  await page.getByLabel("Job you're looking for").fill('nurse');
  await page.getByRole('button', { name: 'Try it' }).click();
}

test('works with local models alone, and goes on after a restart', async ({ launch }, info) => {
  server.state.answers = ['{"sentence":"First."}', '{"sentence":"Second."}'];
  const first = await launch(cloud(), proxy.flags);
  const { page } = first;
  await useLocalServer(page, 'Ollama', server.url);
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  await expect(page.getByText(/Private mode/)).toBeVisible();
  // It has room for the text but not for this computer's memory, or the other way around.
  await expect(page.getByText('llama3.2').first()).toBeVisible();
  expect(await violationsOn(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath('local.png'), fullPage: true });

  await tryAlex(page);
  await expect(page.getByText('First.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Try Alex' })).toBeFocused();
  expect(first.consoleErrors).toEqual([]);
  await first.app.close();

  const second = await launch(cloud(), proxy.flags);
  await openSettings(second.page);
  await expect(second.page.getByText('First.')).toBeVisible();
  expect(server.chats).toHaveLength(1);
  await second.page.getByRole('button', { name: 'Write another' }).click();
  await expect(second.page.getByText('Second.')).toBeVisible();
  await second.page.getByRole('button', { name: 'Keep it' }).click();
  await expect(second.page.getByRole('main').getByText('Your model works.')).toBeVisible();

  expect([...proxy.hosts]).toEqual([]);
});

test('picks an OpenRouter model by price and contacts nobody else', async ({ launch }, info) => {
  const { page, consoleErrors } = await launch(cloud(), proxy.flags);
  await openSettings(page);
  await page.getByText('Paste an API key instead').click();
  await page.getByLabel('API key', { exact: true }).fill(GOOD_KEY);
  await page.getByRole('button', { name: 'Save key' }).click();
  await expect(page.getByText('Chosen by Alex').first()).toBeVisible();
  await expect(page.getByText(/you have 47 left today/)).toBeVisible();

  await page.getByRole('button', { name: 'Change the model for: Writing resumes' }).click();
  const dialog = page.getByRole('dialog', { name: 'Choose a model' });
  expect(await violationsOn(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath('picker.png') });
  await dialog.getByLabel('Search models').fill('deepseek');
  await expect(dialog.getByRole('status')).toHaveText('1 model');
  // 12,000 tokens in and 4,000 out, at the recorded prices.
  await expect(dialog.getByText('$0.0042 to $0.0084 each time')).toBeVisible();
  await dialog.getByRole('radio').check();
  await dialog.getByRole('button', { name: 'Use this model' }).click();
  await expect(
    page
      .getByRole('main')
      .getByText(/DeepSeek V4.1 Flash/)
      .first(),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: /Writing resumes/ })).toBeFocused();

  await tryAlex(page);
  await expect(page.getByText('Nurses like you keep people well.')).toBeVisible();
  expect(server.chats[0]!.body.model).toBe('deepseek/deepseek-v4.1-flash-1214');
  expect(server.chats[0]!.headers.authorization).toBe(`Bearer ${GOOD_KEY}`);

  await page.getByRole('button', { name: 'Let Alex choose free models' }).click();
  await expect(page.getByText('Chosen by Alex')).toHaveCount(3);

  // The proxy saw requests from main (the list) and from the worker (the chat), to one host only.
  expect([...proxy.hosts]).toEqual(['openrouter.invalid']);
  expect(consoleErrors).toEqual([]);
});

test('explains a failure and can continue from it', async ({ launch }) => {
  const { page } = await launch();
  await useLocalServer(page, 'Ollama', server.url);
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  server.state.failure = { status: 404, body: { error: 'model not found' } };
  await tryAlex(page);
  await expect(page.getByRole('main').getByText(/no longer available/)).toBeVisible();
  server.state.failure = null;
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Nurses like you keep people well.')).toBeVisible();
});

test('can stop a model that is slow to start', async ({ launch }) => {
  const { page } = await launch();
  server.state.hang = true;
  await useLocalServer(page, 'Ollama', server.url);
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  await tryAlex(page);
  await expect.poll(() => server.chats.length).toBe(1);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.getByRole('main').getByText(/interrupted before Alex finished/)).toBeVisible();
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByLabel("Job you're looking for")).toBeVisible();
});

test('tests a model on an unknown server, and checks addresses', async ({ launch }) => {
  const { page } = await launch();
  server.state.answers = ['{"word":"ready"}'];
  await useLocalServer(page, 'Another program', 'http://ai.example.com/v1');
  await expect(page.getByRole('alert')).toContainText('must start with https://');

  await page.getByLabel('Address').fill(`${server.url}/v1`);
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(page.getByText('Not tested yet').first()).toBeVisible();
  await page.getByRole('button', { name: /^Test/ }).click();
  await expect(page.getByText('Not tested yet')).toHaveCount(0);
  // Such a program may pass the text on, so Alex doesn't promise anything.
  await expect(page.getByText('On the server you set up').first()).toBeVisible();
  await expect(page.getByText(/Private mode/)).toHaveCount(0);
});

test('downloads a suggested model after asking', async ({ launch }) => {
  const { page } = await launch();
  await useLocalServer(page, 'Ollama', server.url);
  const button = page.getByRole('button', { name: /^Download qwen3.5:4b/ });
  await button.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Not now' }).click();
  expect(server.requests).not.toContain('POST /api/pull');
  await button.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Download', exact: true }).click();
  await expect(page.getByText('Connected, with 3 models')).toBeVisible();
});

test('hides the applying model when the browser agent is off', async ({ launch }) => {
  const { page } = await launch();
  await openSettings(page);
  await expect(page.getByRole('heading', { name: 'Filling in applications' })).toBeVisible();
  await page.getByRole('radio', { name: "Never. I'll apply myself" }).check();
  await expect(page.getByRole('heading', { name: 'Filling in applications' })).toHaveCount(0);
});

test('changes the look at once, by keyboard, and keeps it', async ({ launch }) => {
  const first = await launch();
  await openSettings(first.page);
  await first.page.getByRole('radio', { name: 'Dark' }).focus();
  await first.page.keyboard.press('Space');
  await expect
    .poll(() => first.page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
    .toBe(true);
  const slider = first.page.getByRole('slider', { name: 'Text size' });
  await slider.focus();
  await slider.press('ArrowRight');
  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', '120%');
  await expect(first.page.locator('html')).toHaveAttribute('style', /font-size: 120%/);
  await first.app.close();

  const second = await launch();
  await openSettings(second.page);
  await expect(second.page.getByRole('slider')).toHaveValue('120');
  await expect(second.page.getByRole('radio', { name: 'Dark' })).toBeChecked();
});

test('asks for a key when the server wants one, and keeps the focus', async ({ launch }) => {
  const { page } = await launch();
  server.state.requiredKey = 'local-secret';
  await useLocalServer(page, 'Ollama', `${server.url}/`);
  await expect(page.getByText(/asks for an API key/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect', exact: true })).toBeFocused();
  await page.getByLabel(/^API key \(only/).fill('local-secret');
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  await page.getByRole('button', { name: /^Download qwen3.5:4b/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Download', exact: true }).click();
  await expect(page.getByText('Connected, with 3 models')).toBeVisible();
});

test('can stop a test, and then use Alex for something else', async ({ launch }) => {
  const { page } = await launch();
  server.state.hang = true;
  await useLocalServer(page, 'Another program', `${server.url}/v1`);
  await page.getByRole('button', { name: /^Test/ }).click();
  await expect.poll(() => server.chats.length).toBe(1);
  await page.getByRole('button', { name: /^Stop test/ }).click();
  await expect(page.getByRole('button', { name: /^Test/ })).toBeFocused();
  await expect(page.getByText(/couldn't be tested/)).toHaveCount(0);
  server.state.hang = false;
  server.state.answers = ['{"word":"ready"}'];
  await page.getByRole('button', { name: /^Test/ }).click();
  await expect(page.getByText('Not tested yet')).toHaveCount(0);
});

test("doesn't pull the focus away from another part of the page", async ({ launch }) => {
  const { page } = await launch();
  server.state.hang = true;
  await useLocalServer(page, 'Ollama', server.url);
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  await tryAlex(page);
  await expect.poll(() => server.chats.length).toBe(1);
  await page.getByLabel('Address').focus();
  // Ends the run from outside the page's own buttons.
  await page.evaluate(async () => {
    const [run] = await window.api.harness.runs();
    await window.api.harness.cancel(run!.id);
  });
  await expect(page.getByRole('main').getByText(/interrupted before Alex finished/)).toBeVisible();
  await expect(page.getByLabel('Address')).toBeFocused();
});

test('shows a change made while the models were still loading', async ({ launch }) => {
  const extra = { ALEX_OPENROUTER_URL: openRouter.url };
  const first = await launch(extra);
  await openSettings(first.page);
  await first.page.getByText('Paste an API key instead').click();
  await first.page.getByLabel('API key', { exact: true }).fill(GOOD_KEY);
  await first.page.getByRole('button', { name: 'Save key' }).click();
  await expect(first.page.getByText('Chosen by Alex').first()).toBeVisible();
  await first.app.close();

  const list = Promise.withResolvers<void>();
  openRouter.state.listReady = list.promise;
  openRouter.requests.length = 0;
  const { page } = await launch(extra);
  await openSettings(page);
  await expect.poll(() => openRouter.requests).toContain('GET /api/v1/models');
  await page.getByRole('checkbox', { name: 'Use models on my computer' }).check();
  list.resolve();
  await expect(page.getByText(/Nothing answers at this address/)).toBeVisible();
});
