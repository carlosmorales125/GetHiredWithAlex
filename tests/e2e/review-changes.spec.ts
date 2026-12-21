import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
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

/** A resume, a job from the mock site, and its documents to review. */
async function reachReview(page: Page) {
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  models.state.answers = [developer, acmeJob];
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByLabel('Links to job postings').fill(`${site.url}/jobs/1`);
  await page.getByRole('button', { name: 'Add jobs' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  models.state.answers = [fits, tailored, letter];
  await page.getByRole('button', { name: 'Prepare documents Senior Engineer' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
}

const SHORT = 'Developer.';
const LONG = 'Backend developer.';
const PLAIN = 'Developer who builds backends.';

test('the review shows what Alex changed, with Undo and Redo', async ({ launch }) => {
  const { page } = await launch({ ALEX_OLLAMA_URL: models.url, ALEX_PRIVATE_PAGES: '1' });
  await reachReview(page);
  const summary = page.getByLabel('Summary', { exact: true });
  await expect(summary).toHaveValue(LONG);
  const id = await page.evaluate(async () => (await window.api.applications.list())[0]!.id);

  // An edit made outside the form, as a voice command will make it.
  const result = await page.evaluate(
    ({ one, text }) =>
      window.api.documents.edit({
        id: one,
        kind: 'resume',
        edits: [{ op: 'replace_text', path: { section: 'summary' }, text }],
        cause: 'Shorten the summary',
      }),
    { one: id, text: SHORT },
  );
  expect(result.ok ? 'ok' : result.reason).toBe('ok');
  const changed = page.getByRole('heading', { name: 'Alex changed: Summary' });
  await expect(changed).toBeVisible();
  await expect(summary).toHaveValue(SHORT);
  const changes = page.getByRole('region', { name: 'Alex changed: Summary' });
  await expect(changes).toContainText(LONG);
  await expect(changes).toContainText(SHORT);
  await expect(page.getByRole('status')).toHaveText('Alex changed: Summary');

  // Why, in the list of versions.
  await page.getByText('Earlier versions').click();
  await expect(page.getByText('You asked: \u2068Shorten the summary\u2069')).toBeVisible();

  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }

  // The button.
  await page.getByRole('button', { name: 'Undo in resume', exact: true }).click();
  await expect(summary).toHaveValue(LONG);
  await expect(changed).toBeHidden();
  await page.getByRole('button', { name: 'Redo in resume', exact: true }).click();
  await expect(summary).toHaveValue(SHORT);
  await expect(changed).toBeVisible();

  // The keys, outside a text field.
  await page.getByRole('heading', { name: 'Check your documents' }).click();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(summary).toHaveValue(LONG);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(summary).toHaveValue(SHORT);
  // In a text field, the keys are the field's own.
  await summary.focus();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(summary).toHaveValue(SHORT);
  await expect(changed).toBeVisible();

  // Typing in the letter, not saved yet, when an edit to the resume arrives: both are kept.
  const typed = 'I would like to bring my backend experience to Acme.';
  await page.getByRole('textbox', { name: 'Paragraph 1', exact: true }).fill(typed);
  const again = await page.evaluate(
    ({ one, text }) =>
      window.api.documents.edit({
        id: one,
        kind: 'resume',
        edits: [{ op: 'replace_text', path: { section: 'summary' }, text }],
        cause: 'Say it plainly',
      }),
    { one: id, text: PLAIN },
  );
  expect(again.ok ? 'ok' : again.reason).toBe('ok');
  await expect(summary).toHaveValue(PLAIN);
  await expect(page.getByRole('textbox', { name: 'Paragraph 1', exact: true })).toHaveValue(typed);
  await expect
    .poll(async () => {
      const saved = await page.evaluate((one) => window.api.applications.documents(one), id);
      const newest = saved.findLast((version) => version.kind === 'letter');
      return newest?.kind === 'letter' ? `${newest.author}: ${newest.content.paragraphs[0]}` : '';
    })
    .toBe(`you: ${typed}`);

  // Right to left.
  await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'en' }));
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();

  // Approving keeps the edit: the form had taken it in.
  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByText('Your resume and cover letter are ready.')).toBeVisible();
  const versions = await page.evaluate((one) => window.api.applications.documents(one), id);
  const resume = versions.findLast((version) => version.kind === 'resume');
  expect(resume?.kind === 'resume' && resume.content.summary).toBe(PLAIN);
});

test('undoing an edit and approving at once approves the undone text', async ({ launch }, info) => {
  const { app, page } = await launch({ ALEX_OLLAMA_URL: models.url, ALEX_PRIVATE_PAGES: '1' });
  await reachReview(page);
  const summary = page.getByLabel('Summary', { exact: true });
  const id = await page.evaluate(async () => (await window.api.applications.list())[0]!.id);
  const result = await page.evaluate(
    ({ one, text }) =>
      window.api.documents.edit({
        id: one,
        kind: 'resume',
        edits: [{ op: 'replace_text', path: { section: 'summary' }, text }],
        cause: 'Shorten the summary',
      }),
    { one: id, text: SHORT },
  );
  expect(result.ok ? 'ok' : result.reason).toBe('ok');
  await expect(summary).toHaveValue(SHORT);

  // Undo and Approve with nothing in between.
  await page.getByRole('button', { name: 'Undo in resume', exact: true }).click();
  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByText('Your resume and cover letter are ready.')).toBeVisible();

  const versions = await page.evaluate((one) => window.api.applications.documents(one), id);
  const resume = versions.findLast((version) => version.kind === 'resume');
  expect(resume?.kind === 'resume' && resume.content.summary).toBe(LONG);

  // The file written from it says the same.
  const copy = info.outputPath('copy of resume.docx');
  await app.evaluate(({ dialog }, path) => {
    dialog.showSaveDialog = () => Promise.resolve({ canceled: false, filePath: path });
  }, copy);
  const files = page.getByRole('region', { name: 'Your documents' });
  await files.getByRole('button', { name: 'Save a copy Resume, Word' }).click();
  await expect(page.getByRole('status')).toHaveText('The copy is saved.');
  const docx = await JSZip.loadAsync(readFileSync(copy));
  const xml = await docx.file('word/document.xml')!.async('string');
  expect(xml).toContain(LONG);
  expect(xml).not.toContain(SHORT);
});
