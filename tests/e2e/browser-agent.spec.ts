import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { findBrowser } from '../../src/main/mcp/browsers';
import { fullProfile } from '../fixtures/forms/common-fields';
import { emptyJob } from '@shared/job';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { GOOD_KEY, startOpenRouterStub } from '../fixtures/openrouter-server';
import { startMockAts } from '../fixtures/mock-ats';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';

// Fills a real form in a real browser: Chrome or Edge as installed here.
test.skip(findBrowser() === null, 'Needs Chrome or Edge');
test.setTimeout(240_000);

const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);
/** What the model reads out of the mock site's posting. */
const acmeJob = JSON.stringify({
  ...emptyJob(),
  company: 'Acme',
  title: 'Senior Engineer',
  location: 'Atlanta',
  responsibilities: [
    'Design and run the services that plan freight routes for thousands of trucks every day.',
  ],
  requirementsMust: ['Five or more years of backend development in Python or Go.'],
  requirementsNice: ['Experience with Kubernetes, PostgreSQL and message queues.'],
  keywords: ['Python', 'Kubernetes'],
  language: 'en',
});
const fits = JSON.stringify({
  requirements: [1, 2].map((number) => ({ number, met: 'yes', evidence: '', hard: false })),
  transferable: [],
});
const tailored = JSON.stringify({
  label: 'Backend Developer',
  summary: 'Backend developer.',
  work: [],
  projects: [],
  skills: [],
  changes: [],
  gaps: [],
});
const letter = JSON.stringify({
  greeting: 'Dear Hiring Manager,',
  paragraphs: ['I would like to bring my experience to your team.'],
  closing: 'Sincerely,',
});
const draft = JSON.stringify({ answer: 'I want to build software that keeps freight moving.' });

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

/** Your details, a resume, a job from the mock site, and approved documents. */
async function readyToApply(page: Page, leaveOut: string[] = []) {
  await page.evaluate(
    async (items) => {
      await window.api.settings.set({ use_local: true, use_openrouter: false });
      for (const item of items) await window.api.personal.add(item);
    },
    fullProfile
      .filter(({ kind }) => !leaveOut.includes(kind))
      .map(({ kind, data }) => ({ kind, data })),
  );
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
  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByRole('region', { name: 'Apply' })).toContainText(
    'Alex never sends an application.',
  );
}

async function fillIt(page: Page) {
  const apply = page.getByRole('region', { name: 'Apply' });
  await apply.getByRole('button', { name: 'Apply for this job' }).click();
  await apply.getByRole('button', { name: 'Fill it for me' }).click();
  return apply;
}

test('fills every field, uploads both files and stops before Submit', async ({ launch }) => {
  const { page } = await launch(env());
  await readyToApply(page);
  models.state.answers = [draft];
  const before = models.chats.length;
  const apply = await fillIt(page);

  // The one open question without a saved answer: drafted, and typed only after review.
  const drafts = apply.getByRole('group', { name: "Check Alex's draft answers" });
  await expect(drafts).toBeVisible({ timeout: 120_000 });
  await expect(drafts.getByLabel('Why do you want to work at Acme?')).toHaveValue(
    'I want to build software that keeps freight moving.',
  );
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await drafts.getByRole('button', { name: 'Use these answers' }).click();

  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  const table = apply.getByRole('table');
  await expect(table).toContainText('maya.okafor@example.com');
  await expect(table).toContainText('Draft you checked');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }

  // Never submitted. Both steps before it were sent with Your details and both files.
  expect(site.state.submitted).toBe(false);
  expect(site.state.hits.filter((hit) => hit === 'POST /jobs/1/apply/3')).toEqual([]);
  const [first, second] = site.state.steps;
  expect(first).toMatchObject({
    first: 'Maya',
    last: 'Okafor',
    email: 'maya.okafor@example.com',
    city: 'Roswell',
    state: 'Georgia',
    country: 'United States',
  });
  expect(first!.resume).toMatch(/\.pdf$/);
  expect(first!.cover_letter).toMatch(/\.pdf$/);
  expect(second).toMatchObject({
    company: 'Lantern Freight Systems',
    authorized: 'Yes',
    sponsorship: 'No',
    why: 'I want to build software that keeps freight moving.',
  });

  // The only model request was the draft, and it held none of the contact details.
  const sent = JSON.stringify(models.chats.slice(before));
  expect(models.chats.length - before).toBe(1);
  for (const detail of ['maya.okafor@example.com', '555 0142', '18 Magnolia Lane', 'Okafor']) {
    expect(sent).not.toContain(detail);
  }

  await apply.getByRole('button', { name: 'Not now' }).click();
  await expect(apply.getByRole('button', { name: 'Apply for this job' })).toBeVisible();
});

test('asks for a missing answer once, and not again after "Use and save"', async ({ launch }) => {
  const { page } = await launch(env());
  await readyToApply(page, ['email']);
  models.state.answers = [draft, draft];
  const apply = await fillIt(page);

  const ask = apply.getByRole('group', { name: 'Alex has no answer for this required field.' });
  await expect(ask).toBeVisible({ timeout: 120_000 });
  await ask.getByLabel('Email *').fill('maya@example.net');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await ask.getByRole('button', { name: 'Use and save for next time' }).click();
  await apply.getByRole('button', { name: 'Use these answers' }).click({ timeout: 120_000 });
  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  expect(site.state.steps[0]).toMatchObject({ email: 'maya@example.net' });
  await apply.getByRole('button', { name: 'Not now' }).click();

  // The next time, Alex knows it.
  site.state.steps = [];
  await fillIt(page);
  await apply.getByRole('button', { name: 'Use these answers' }).click({ timeout: 120_000 });
  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  await expect(ask).toHaveCount(0);
  expect(site.state.steps[0]).toMatchObject({ email: 'maya@example.net' });
  expect(site.state.submitted).toBe(false);
});

test('goes on after Alex is closed in the middle of a form', async ({ launch }) => {
  const first = await launch(env());
  await readyToApply(first.page);
  models.state.answers = [draft];
  const apply = await fillIt(first.page);
  await expect(apply.getByRole('button', { name: 'Use these answers' })).toBeVisible({
    timeout: 120_000,
  });
  await first.app.close();

  // The question waits for the user after a restart, and the form is filled from where it was.
  const { page } = await launch(env());
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('button', { name: /^Open application Senior Engineer/ }).click();
  const again = page.getByRole('region', { name: 'Apply' });
  await again.getByRole('button', { name: 'Use these answers' }).click({ timeout: 60_000 });
  await expect(again).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  expect(site.state.submitted).toBe(false);
  expect(site.state.steps[1]).toMatchObject({
    company: 'Lantern Freight Systems',
    why: 'I want to build software that keeps freight moving.',
  });
});

test('forgets browser sign-ins after filling was stopped, with the browser closed first', async ({
  launch,
}) => {
  const { app, page } = await launch(env());
  await readyToApply(page);
  models.state.answers = [draft];
  const apply = await fillIt(page);
  await expect(apply.getByRole('button', { name: 'Use these answers' })).toBeVisible({
    timeout: 120_000,
  });
  // Stopped at a question: the browser stays open for the user.
  await apply.getByRole('button', { name: 'Stop filling' }).click();
  await expect(apply.getByRole('button', { name: 'Apply for this job' })).toBeVisible();
  const profile = join(
    await app.evaluate(({ app: electron }) => electron.getPath('userData')),
    'browser-profile',
  );
  expect(existsSync(profile)).toBe(true);

  await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Forget browser sign-ins' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Forget browser sign-ins' }).click();
  await expect(page.getByText('Browser sign-ins forgotten.')).toBeAttached();
  expect(existsSync(profile)).toBe(false);
  // No browser is left using the profile, to write the sign-ins back.
  const left = execFileSync('ps', ['-axo', 'command'], { encoding: 'utf8' })
    .split('\n')
    .filter((line) => line.includes(profile));
  expect(left).toEqual([]);
});

test('offers models that fill forms for less than a paid one, from the live prices', async ({
  launch,
}) => {
  const openRouter = await startOpenRouterStub();
  try {
    const { page } = await launch({ ...env(), ALEX_OPENROUTER_URL: openRouter.url });
    await readyToApply(page);
    await page.evaluate(
      async ({ key }) => {
        await window.api.openRouter.saveKey({ key, remember: true });
        await window.api.settings.set({
          use_openrouter: true,
          browser_agent: 'ask',
          model_apply: { provider: 'openrouter', model: 'openai/gpt-6.3-astra' },
        });
      },
      { key: GOOD_KEY },
    );
    const apply = page.getByRole('region', { name: 'Apply' });
    await apply.getByRole('button', { name: 'Apply for this job' }).click();
    await apply.getByText('Fill it for less with another model').click();
    // The paid model in the list that costs less comes after the free ones, cheapest first.
    const offered = apply.getByRole('listitem');
    await expect(offered).toHaveCount(3);
    await expect(apply.getByRole('button', { name: 'Use for filling forms' })).toHaveCount(3);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page)).toEqual([]);
    }
    await offered.first().getByRole('button').click();
    await expect(page.getByRole('status')).toHaveText(/^Alex now fills forms with /);
    const chosen = await page.evaluate(() => window.api.settings.get());
    expect(chosen.settings.model_apply?.provider).toBe('openrouter');
    expect(chosen.settings.model_apply?.model).not.toBe('openai/gpt-6.3-astra');
  } finally {
    await openRouter.close();
  }
});
