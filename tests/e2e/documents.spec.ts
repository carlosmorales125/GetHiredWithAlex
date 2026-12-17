import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { startMockAts } from '../fixtures/mock-ats';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';
import { acmeJob, developer, fits, tailored, acmeLetter as letter } from './sample';

let models: ModelServer;
let site: Awaited<ReturnType<typeof startMockAts>>;
test.beforeEach(async () => {
  models = await startModelServer();
  site = await startMockAts();
});
test.afterEach(async () => {
  await models.close();
  await site.close();
});

const env = () => ({ ALEX_OLLAMA_URL: models.url, ALEX_PRIVATE_PAGES: '1' });

/** A resume, a job from the mock site at the given address, and its documents to review. */
async function reachReview(page: Page, path: string, location: string) {
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  models.state.answers = [developer, JSON.stringify({ ...JSON.parse(acmeJob), location })];
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByLabel('Links to job postings').fill(`${site.url}${path}`);
  await page.getByRole('button', { name: 'Add jobs' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  models.state.answers = [fits, tailored, letter];
  await page.getByRole('button', { name: 'Prepare documents Senior Engineer' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
}

const NOTE =
  'Resumes there often include a photo and date of birth. Alex leaves these out; add them yourself if you want to.';

test('review notes Indian resume conventions', async ({ launch }) => {
  const { page } = await launch(env());
  await reachReview(page, '/in/jobs/1', 'Pune');
  const note = page.getByTestId('country-conventions');
  await expect(note).toContainText('Written for a job in India.');
  await expect(note).toContainText(NOTE);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  // Right to left, with the country named in the interface's language.
  await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await expect(note).toContainText('الهند');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
  }
});

test('a US job gets no note about resume conventions', async ({ launch }) => {
  const { page } = await launch(env());
  await reachReview(page, '/jobs/1', 'Atlanta, GA');
  await expect(page.getByTestId('country-conventions')).toHaveCount(0);
});
