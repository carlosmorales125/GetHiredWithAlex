import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { physicianJob } from '../fixtures/jobs/postings';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { GOOD_KEY, startOpenRouterStub, type OpenRouterStub } from '../fixtures/openrouter-server';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';

let server: ModelServer;
let stub: OpenRouterStub;
test.beforeEach(async () => {
  server = await startModelServer();
  stub = await startOpenRouterStub();
});
test.afterEach(async () => {
  await server.close();
  await stub.close();
});

const both = () => ({ ALEX_OLLAMA_URL: server.url, ALEX_OPENROUTER_URL: stub.url });
const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);
const posting = [
  'Family Medicine Physician at Magnolia Family Clinic, Macon, GA.',
  ...physicianJob.requirementsMust,
].join('\n');

/** A resume and a job, read by the model on this computer. */
async function addResumeAndJob(page: Page) {
  server.state.answers = [developer];
  await page.evaluate(
    async (data) => window.api.resumes.import({ name: 'dev.docx', data: new Uint8Array(data) }),
    [...readFileSync(join(root, 'tests/fixtures/resumes/developer.docx'))],
  );
  await expect
    .poll(() => page.evaluate(async () => (await window.api.resumes.list())[0]?.ready))
    .toBe(true);
  server.state.answers = [JSON.stringify(physicianJob)];
  await page.evaluate(
    (text) => window.api.jobs.addText({ text, again: false, batch: 'read' }),
    posting,
  );
  await expect
    .poll(() => page.evaluate(async () => (await window.api.jobs.list())[0]?.ready))
    .toBe(true);
}

const notice = (page: Page) => page.getByRole('region', { name: 'Your data and AI providers' });

test('says what leaves the computer, and asks before the first documents', async ({ launch }) => {
  const { page } = await launch(both());
  await page.evaluate((key) => window.api.openRouter.saveKey({ key, remember: true }), GOOD_KEY);
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: true }));
  await addResumeAndJob(page);

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(notice(page)).toContainText('Alex is using an AI provider outside your computer');
  await expect(notice(page)).toContainText('OpenRouter');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }

  // Writing on OpenRouter: asked once, before the documents.
  await page.evaluate(() =>
    window.api.settings.set({
      model_resume: { provider: 'openrouter', model: 'z-ai/glm-5.3:free' },
    }),
  );
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Jobs' })
    .click();
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Alex is using an AI provider outside your computer');
  await dialog.getByRole('button', { name: 'Not now' }).click();
  expect(await page.evaluate(() => window.api.applications.list())).toEqual([]);

  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await dialog.getByRole('button', { name: 'I understand, prepare documents' }).click();
  await expect.poll(() => page.evaluate(() => window.api.applications.list())).toHaveLength(1);
  const saved = await page.evaluate(() => window.api.settings.get());
  expect(saved.settings.provider_notice).toMatchObject({ version: 1, providers: 'openrouter' });

  // Not again for the same provider: the box is ticked.
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(notice(page).getByRole('checkbox', { name: 'I understand' })).toBeChecked();
});

test('says nothing leaves the computer when every task is local', async ({ launch }) => {
  const { page } = await launch(both());
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  await addResumeAndJob(page);
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByText('Private mode: nothing leaves your computer.')).toBeVisible();
  await expect(notice(page)).toHaveCount(0);

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Jobs' })
    .click();
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.api.applications.list())).toHaveLength(1);
});
