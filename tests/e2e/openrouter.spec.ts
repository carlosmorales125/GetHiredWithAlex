import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GOOD_KEY, startOpenRouterStub, type OpenRouterStub } from '../fixtures/openrouter-server';
import { expect, test, type Alex } from './app';
import { violationsOn } from './layout';

let stub: OpenRouterStub;
test.beforeEach(async () => {
  stub = await startOpenRouterStub();
});
test.afterEach(() => stub.close());

/** Opens Settings, with the browser replaced by a list of the addresses it was asked to open. */
async function openSettings(launch: (extra?: Record<string, string>) => Promise<Alex>) {
  const alex = await launch({ ALEX_OPENROUTER_URL: stub.url });
  await alex.app.evaluate(({ shell }) => {
    const state = globalThis as unknown as { opened: string[] };
    state.opened = [];
    shell.openExternal = (url) => {
      state.opened.push(url);
      return Promise.resolve();
    };
  });
  await alex.page.getByRole('button', { name: 'Settings' }).click();
  const opened = () =>
    alex.app.evaluate(() => (globalThis as unknown as { opened: string[] }).opened);
  return { ...alex, opened };
}

const connected = /Connected with the key ending in beef/;

test('connects through the browser and stays connected', async ({ launch, userData }, info) => {
  const { app, page, opened, consoleErrors } = await openSettings(launch);
  await page.getByRole('button', { name: 'Connect with OpenRouter' }).click();
  await expect(page.getByText(/Your browser is open/)).toBeVisible();
  await expect.poll(opened).toHaveLength(1);

  const reply = await stub.approve((await opened())[0]!);
  expect(reply).toContain('Go back to Alex to finish');

  await expect(page.getByText(connected)).toBeVisible();
  await expect(page.getByText('47 of 50')).toBeVisible();
  await expect(page.getByText('$1.25')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'OpenRouter', exact: true })).toBeFocused();
  expect(await violationsOn(page)).toEqual([]);
  await page.screenshot({ path: info.outputPath('connected.png') });

  // The key is nowhere the interface can see, and not readable on disk.
  const visible = await page.evaluate(async () => {
    const replies = [await window.api.openRouter.status(), await window.api.openRouter.check()];
    return JSON.stringify(replies) + document.documentElement.outerHTML;
  });
  expect(visible).not.toContain(GOOD_KEY.slice(0, 20));
  expect(readFileSync(join(userData, 'secrets.bin')).includes(GOOD_KEY)).toBe(false);
  expect(consoleErrors).toEqual([]);
  await app.close();

  const again = await openSettings(launch);
  await expect(again.page.getByText(connected)).toBeVisible();
});

test('can cancel waiting for the browser', async ({ launch }) => {
  const { page } = await openSettings(launch);
  await page.getByRole('button', { name: 'Connect with OpenRouter' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('main').getByText('The sign-in was cancelled.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect with OpenRouter' })).toBeVisible();
});

test('explains a bad pasted key, accepts a good one, and removes it', async ({ launch }) => {
  const { page } = await openSettings(launch);
  await page.getByText('Paste an API key instead').click();
  const field = page.getByLabel('API key');
  await field.fill('sk-or-v1-wrong-wrong');
  await page.keyboard.press('Enter');
  await expect(field).toHaveAccessibleDescription(/didn't accept this key/);
  expect(await violationsOn(page)).toEqual([]);

  await field.fill(GOOD_KEY);
  await page.keyboard.press('Enter');
  await expect(page.getByText(connected)).toBeVisible();

  await page.getByRole('button', { name: 'Test key' }).click();
  await expect(page.getByRole('main').getByText('The key works.')).toBeVisible();

  const remove = page.getByRole('button', { name: 'Remove key' });
  await remove.click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Remove the key ending in beef?');
  await page.keyboard.press('Escape');
  await expect(remove).toBeFocused();
  await expect(page.getByText(connected)).toBeVisible();

  await remove.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Remove key' }).click();
  await expect(page.getByRole('button', { name: 'Connect with OpenRouter' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'OpenRouter', exact: true })).toBeFocused();
});

test('says so when OpenRouter cannot be reached', async ({ launch }) => {
  const { page } = await openSettings(launch);
  stub.state.failWith = 503;
  await page.getByText('Paste an API key instead').click();
  await page.getByLabel('API key').fill(GOOD_KEY);
  await page.getByRole('button', { name: 'Save key' }).click();
  await expect(page.getByRole('main').getByText(/OpenRouter has a problem/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Connect with OpenRouter' })).toBeVisible();
});

test('a new key clears what was wrong with the old one', async ({ launch }) => {
  const { page } = await launch({ ALEX_OPENROUTER_URL: stub.url });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByText('Paste an API key instead').click();
  await page.getByLabel('API key', { exact: true }).fill(GOOD_KEY);
  await page.getByRole('button', { name: 'Save key' }).click();
  await expect(page.getByText(/Connected/).first()).toBeVisible();

  const replacement = GOOD_KEY.replace('good', 'next');
  stub.state.keys = new Set([replacement]);
  const main = page.getByRole('main');
  await page.getByRole('button', { name: 'Test key' }).click();
  const problem = main.getByText(/didn't accept this key/);
  await expect(problem).toBeVisible();
  await page.getByText('Replace the key').click();
  await page.getByLabel('API key', { exact: true }).fill(replacement);
  await page.getByRole('button', { name: 'Save key' }).click();
  await expect(problem).toHaveCount(0);
});

test('shows what the key allows today on Home', async ({ launch }) => {
  const { page } = await openSettings(launch);
  await page.getByText('Paste an API key instead').click();
  await page.getByLabel('API key').fill(GOOD_KEY);
  await page.keyboard.press('Enter');
  await expect(page.getByText(connected)).toBeVisible();

  await page.getByRole('navigation').getByRole('button', { name: 'Home' }).click();
  const status = page.getByRole('region', { name: 'Status' });
  await expect(status.getByText('Free requests left today')).toBeVisible();
  await expect(status.getByText('47 of 50')).toBeVisible();
  await expect(status.getByText('$1.25')).toBeVisible();
  expect(await violationsOn(page)).toEqual([]);
});
