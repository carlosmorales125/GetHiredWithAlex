import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { findBrowser } from '../../src/main/mcp/browsers';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { startMockAts } from '../fixtures/mock-ats';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';
import { acmeJob, developer, fits, tailored, acmeLetter as letter } from './sample';

// Fills a real form in a real browser: Chrome or Edge as installed here.
test.skip(findBrowser() === null, 'Needs Chrome or Edge');
test.setTimeout(240_000);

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

const env = () => ({
  ALEX_OLLAMA_URL: models.url,
  ALEX_PRIVATE_PAGES: '1',
  ALEX_AGENT_HEADLESS: '1',
});

/** Someone in Bengaluru, who once saved US equal-opportunity answers. */
const indianProfile = [
  { kind: 'person', data: { firstName: 'Priya', lastName: 'Raman' } },
  { kind: 'email', data: { address: 'priya.raman@example.com', primary: true } },
  { kind: 'phone', data: { number: '+91 98450 12345', primary: true } },
  {
    kind: 'address',
    data: {
      street: '14 Residency Road',
      area: 'Shanthala Nagar',
      city: 'Bengaluru',
      region: 'Karnataka',
      postalCode: '560001',
      country: 'IN',
    },
  },
  { kind: 'availability', data: { noticePeriod: '30 days', salaryAmount: 2400000 } },
  { kind: 'eeo', data: { gender: 'female', ethnicity: 'asian' } },
];

const indianJob = JSON.stringify({
  ...JSON.parse(acmeJob),
  company: 'Acme India',
  location: 'Pune',
});

async function readyToApply(page: Page) {
  await page.evaluate(async (items) => {
    await window.api.settings.set({ use_local: true, use_openrouter: false });
    for (const item of items) await window.api.personal.add(item as never);
  }, indianProfile);
  models.state.answers = [developer, indianJob];
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByLabel('Links to job postings').fill(`${site.url}/in/jobs/1`);
  await page.getByRole('button', { name: 'Add jobs' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  models.state.answers = [fits, tailored, letter];
  await page.getByRole('button', { name: 'Prepare documents Senior Engineer' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByRole('region', { name: 'Apply' })).toContainText(
    'Alex never sends an application.',
  );
}

test('fills an Indian form and leaves ID and sensitive fields', async ({ launch }) => {
  const { page } = await launch(env());
  await readyToApply(page);
  const before = models.chats.length;
  const apply = page.getByRole('region', { name: 'Apply' });
  await apply.getByRole('button', { name: 'Apply for this job' }).click();
  await apply.getByRole('button', { name: 'Fill it for me' }).click();

  // Current CTC is asked, never filled with the pay the person wants.
  const ask = apply.getByRole('group', { name: 'Alex has no answer for this required field.' });
  await expect(ask).toBeVisible({ timeout: 120_000 });
  await ask.getByLabel('Current CTC *').fill('18 LPA');
  await ask.getByRole('button', { name: 'Use for this application only' }).click();

  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  const table = apply.getByRole('table');
  for (const value of ['560001', 'Karnataka', '30 days', '18 LPA']) {
    await expect(table).toContainText(value);
  }
  const yourself = apply.getByRole('list', { name: 'Fill these in yourself before you send' });
  await expect(yourself.getByRole('listitem')).toHaveText([
    'Aadhaar number',
    'PAN',
    'Category',
    "Father's name",
    'Date of birth',
    'Gender',
  ]);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  // The list names the fields as the form does.
  await expect(
    page.getByRole('main').getByRole('listitem').filter({ hasText: 'Aadhaar number' }),
  ).toBeVisible();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
  }

  // What the form in the browser holds: the usual fields filled, the person's own left empty.
  await expect.poll(() => site.state.indian.pin).toBe('560001');
  expect(site.state.indian).toMatchObject({
    state: 'Karnataka',
    notice: '30 days',
    ctc: '18 LPA',
    aadhaar: '',
    pan: '',
    category: '',
    father: '',
    dob: '',
    gender: '',
  });
  expect(site.state.indian.mobile?.replace(/\D/g, '')).toContain('9845012345');
  expect(site.state.submitted).toBe(false);
  // Nothing was drafted, so no model saw the form.
  expect(models.chats.length - before).toBe(0);
});
