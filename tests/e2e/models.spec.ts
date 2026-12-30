import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { GOOD_KEY, startOpenRouterStub, type OpenRouterStub } from '../fixtures/openrouter-server';
import { startRecordingProxy } from '../fixtures/recording-proxy';
import { expect, openSettings, root, test } from './app';
import { violationsOn } from './layout';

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
const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);
/** Reads a resume, which is the first thing the model for writing resumes does. */
const importResume = (page: Page) =>
  page.evaluate(
    (data) => window.api.resumes.import({ name: 'dev.docx', data: new Uint8Array(data) }),
    [...readFileSync(join(root, 'tests/fixtures/resumes/developer.docx'))],
  );
const openTab = (page: Page, tab: string) => page.locator(`[data-tab=${tab}]`).click();

async function useLocalServer(page: Page, kind: string, address: string) {
  await openSettings(page);
  await page.getByRole('checkbox', { name: 'Use models on my computer' }).check();
  await page.getByRole('radio', { name: kind }).check();
  await page.getByLabel('Address', { exact: true }).fill(address);
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
}
test('works with local models alone', async ({ launch }, info) => {
  const first = await launch(cloud(), proxy.flags);
  const { page } = first;
  await useLocalServer(page, 'Ollama', server.url);
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  await openTab(page, 'models');
  await expect(page.getByText(/Private mode/)).toBeVisible();
  // It has room for the text but not for this computer's memory, or the other way around.
  await expect(page.locator('#panel-models').getByText('llama3.2').first()).toBeVisible();
  expect(await violationsOn(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath('local.png'), fullPage: true });

  expect(first.consoleErrors).toEqual([]);

  // Reading a resume needs nobody but the server on this computer.
  server.state.answers = [developer];
  expect((await importResume(page)).ok).toBe(true);
  await expect.poll(() => server.chats.length).toBe(1);
  expect([...proxy.hosts]).toEqual([]);
});

test('picks an OpenRouter model by price and contacts nobody else', async ({ launch }, info) => {
  const { page, consoleErrors } = await launch(cloud(), proxy.flags);
  await openSettings(page);
  await page.getByText('Paste an API key instead').click();
  await page.getByLabel('API key', { exact: true }).fill(GOOD_KEY);
  await page.getByRole('button', { name: 'Save key' }).click();
  await openTab(page, 'models');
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
  // The other tasks keep their own: only one of the four was picked.
  await expect(page.getByText('Chosen by Alex', { exact: true })).toHaveCount(3);
  await expect(page.locator('#panel-models').getByText(/DeepSeek V4.1 Flash/)).toHaveCount(1);

  server.state.answers = [developer];
  expect((await importResume(page)).ok).toBe(true);
  await expect.poll(() => server.chats.length).toBe(1);
  expect(server.chats[0]!.body.model).toBe('deepseek/deepseek-v4.1-flash-1214');
  expect(server.chats[0]!.headers.authorization).toBe(`Bearer ${GOOD_KEY}`);

  await page.getByRole('button', { name: 'Let Alex choose free models' }).click();
  // Resume, cover letter, applying and voice requests.
  await expect(page.getByText('Chosen by Alex', { exact: true })).toHaveCount(4);

  // The proxy saw requests from main (the list) and from the worker (the chat), to one host only.
  expect([...proxy.hosts]).toEqual(['openrouter.invalid']);
  expect(consoleErrors).toEqual([]);
});

test('tests a model on an unknown server, and checks addresses', async ({ launch }) => {
  const { page } = await launch();
  server.state.answers = ['{"word":"ready"}'];
  await useLocalServer(page, 'Another program', 'http://ai.example.com/v1');
  await expect(page.getByRole('alert')).toContainText('must start with https://');

  await page.getByLabel('Address', { exact: true }).fill(`${server.url}/v1`);
  await page.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(page.getByText('Not tested yet').first()).toBeVisible();
  await page.getByRole('button', { name: /^Test (?!microphone)/ }).click();
  await expect(page.getByText('Not tested yet')).toHaveCount(0);
  // Such a program may pass the text on, so Alex doesn't promise anything.
  await openTab(page, 'models');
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
  await openSettings(page, 'models');
  await expect(page.getByRole('heading', { name: 'Filling in applications' })).toBeVisible();
  await openTab(page, 'agent');
  await page.getByRole('radio', { name: "Never. I'll apply myself" }).check();
  await openTab(page, 'models');
  await expect(page.getByRole('heading', { name: 'Writing resumes' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Filling in applications' })).toHaveCount(0);
});

test('changes the look at once, by keyboard, and keeps it', async ({ launch }) => {
  const first = await launch();
  await openSettings(first.page, 'appearance');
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
  await openSettings(second.page, 'appearance');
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
  await page.getByRole('button', { name: /^Test (?!microphone)/ }).click();
  await expect.poll(() => server.chats.length).toBe(1);
  await page.getByRole('button', { name: /^Stop test/ }).click();
  await expect(page.getByRole('button', { name: /^Test (?!microphone)/ })).toBeFocused();
  await expect(page.getByText(/couldn't be tested/)).toHaveCount(0);
  server.state.hang = false;
  server.state.answers = ['{"word":"ready"}'];
  await page.getByRole('button', { name: /^Test (?!microphone)/ }).click();
  await expect(page.getByText('Not tested yet')).toHaveCount(0);
});

test('shows a change made while the models were still loading', async ({ launch }) => {
  const extra = { ALEX_OPENROUTER_URL: openRouter.url };
  const first = await launch(extra);
  await openSettings(first.page);
  await first.page.getByText('Paste an API key instead').click();
  await first.page.getByLabel('API key', { exact: true }).fill(GOOD_KEY);
  await first.page.getByRole('button', { name: 'Save key' }).click();
  await openTab(first.page, 'models');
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
