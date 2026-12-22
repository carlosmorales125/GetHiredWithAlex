import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { findBrowser } from '../../src/main/mcp/browsers';
import { fullProfile } from '../fixtures/forms/common-fields';
import { startModelServer, type ChatRequest, type ModelServer } from '../fixtures/local-server';
import { startMockAts } from '../fixtures/mock-ats';
import { expect, root, test } from './app';
import { acmeJob, developer, fits, tailored, acmeLetter as letter } from './sample';

// Fills a real form in a real browser: Chrome or Edge as installed here.
test.skip(findBrowser() === null, 'Needs Chrome or Edge');
test.setTimeout(240_000);

let models: ModelServer;
let site: Awaited<ReturnType<typeof startMockAts>>;
/** What the stand-in model answers a request to Alex, in turn. */
let commandAnswers: string[];
/** What it answers everything else, in turn; the last one repeats. */
let otherAnswers: string[];
const isCommand = (request: ChatRequest) => JSON.stringify(request.body).includes('<request>');

test.beforeEach(async () => {
  models = await startModelServer();
  site = await startMockAts({ tallLastStep: true });
  commandAnswers = [];
  otherAnswers = [developer, acmeJob];
  models.state.answers = [
    (request) =>
      isCommand(request)
        ? (commandAnswers.shift() ?? '{}')
        : otherAnswers.length > 1
          ? otherAnswers.shift()!
          : otherAnswers[0]!,
  ];
});
test.afterEach(async () => {
  await models.close();
  await site.close();
});

/**
 * Your details (without the email, unless `withEmail`), a resume, a job from the mock site,
 * approved documents.
 */
async function readyToApply(page: Page, withEmail = false) {
  await page.evaluate(
    async (items) => {
      await window.api.settings.set({ use_local: true, use_openrouter: false });
      for (const item of items) await window.api.personal.add(item);
    },
    fullProfile
      .filter(({ kind }) => withEmail || kind !== 'email')
      .map(({ kind, data }) => ({ kind, data })),
  );
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByLabel('Links to job postings').fill(`${site.url}/jobs/1`);
  await page.getByRole('button', { name: 'Add jobs' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  otherAnswers = [fits, tailored, letter];
  await page.getByRole('button', { name: 'Prepare documents Senior Engineer' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByRole('region', { name: 'Apply' })).toContainText(
    'Alex never sends an application.',
  );
}

async function openPanel(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'Ask Alex' }).click();
  const panel = page.getByRole('complementary', { name: 'Ask Alex' });
  await expect(panel).toBeVisible();
  return panel;
}

/** Types a request, and waits for Alex's reply. */
async function ask(panel: Locator, text: string, reply: string): Promise<void> {
  const box = panel.getByRole('textbox', { name: 'Ask Alex' });
  await box.fill(text);
  await box.press('Enter');
  await expect(box).toHaveValue('');
  await expect(panel).toContainText(reply, { timeout: 30_000 });
}

test('tells Alex what to fill while it fills: a value, the optional questions, a pause', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
    ALEX_AGENT_HEADLESS: '1',
    ALEX_VOICE_UI: '1',
  });
  await readyToApply(page);
  const apply = page.getByRole('region', { name: 'Apply' });
  await apply.getByRole('button', { name: 'Apply for this job' }).click();
  await apply.getByRole('button', { name: 'Fill it for me' }).click();

  // The first step is filled from Your details, the phone too; the email is missing.
  const missing = apply.getByRole('group', {
    name: 'Alex has no answer for this required field.',
  });
  await expect(missing).toBeVisible({ timeout: 120_000 });

  const panel = await openPanel(page);
  await ask(
    panel,
    "Stop, I'll do this part",
    "Go ahead. I won't touch the page until you say “continue”.",
  );
  // The phone the person said: a placeholder for the model, the number only for the run.
  commandAnswers.push(
    JSON.stringify({
      command: {
        name: 'fill_field',
        args: { field: { label: 'Phone' }, value: '{{dictated.1}}' },
      },
      confidence: 0.9,
    }),
  );
  await ask(panel, 'use 555 0100 for the phone', "Okay. I'll put that in “\u2068Phone\u2069”.");
  await ask(
    panel,
    'skip the optional questions',
    "Okay. I'll leave out the questions that aren't required.",
  );
  expect(JSON.stringify(models.chats)).not.toContain('555 0100');

  // The email asked for, for this application only. Then the run reads what was said: a pause.
  await missing.getByLabel('Email *').fill('maya@example.net');
  await missing.getByRole('button', { name: 'Use for this application only' }).click();
  await expect(apply).toContainText('Alex paused', { timeout: 60_000 });
  // Nothing typed or sent while paused.
  await page.waitForTimeout(1_500);
  expect(site.state.steps).toEqual([]);

  // Paused on the form: "continue" goes on with the fill, logged as the person's.
  await ask(panel, 'continue', 'Okay. Going on with the form.');
  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });

  // The phone holds what was said, typed over what Your details gave; the optional questions on
  // the next step stayed empty. Never sent.
  const [first, second] = site.state.steps;
  expect(first).toMatchObject({ phone: '555 0100', email: 'maya@example.net', first: 'Maya' });
  expect(second).toMatchObject({ company: '', school: '', heard: '', why: '', project: '' });
  expect(site.state.submitted).toBe(false);

  // "Where is the submit button?" at the review: Alex brings it into view, and never presses it.
  await expect.poll(() => site.state.submitInView, { timeout: 30_000 }).toBe(false);
  await ask(
    panel,
    'where is the submit button',
    "The Submit button is at the bottom of the page. Click it yourself when you're ready.",
  );
  await expect.poll(() => site.state.submitInView, { timeout: 30_000 }).toBe(true);
  // Back at the review, the application still the person's to send.
  await expect(apply).toContainText('Alex stopped before sending.');
  await page.waitForTimeout(1_000);
  expect(site.state.submitted).toBe(false);
  expect(site.state.steps).toHaveLength(2);

  // The fill log keeps what was said, redacted, and what Alex did: never the number.
  await apply.getByRole('button', { name: 'Not now' }).click();
  const fillLog = () =>
    page.evaluate(async () => (await window.api.applications.list())[0]!.fillLog);
  await expect.poll(async () => (await fillLog()).length, { timeout: 30_000 }).toBeGreaterThan(0);
  const log = await fillLog();
  expect(log).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ label: 'Phone', did: 'value' }),
      expect.objectContaining({ label: null, did: 'take_over' }),
      expect.objectContaining({ label: null, did: 'skip_optional' }),
      expect.objectContaining({ label: null, did: 'resume' }),
    ]),
  );
  expect(JSON.stringify(log)).not.toContain('555 0100');
});

test('fills a form together: nothing until asked, the contact details, then the rest', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
    ALEX_AGENT_HEADLESS: '1',
    ALEX_VOICE_UI: '1',
  });
  await readyToApply(page, true);
  const apply = page.getByRole('region', { name: 'Apply' });
  await apply.getByRole('button', { name: 'Apply for this job' }).click();

  // Both ways to have Alex fill, each with what it costs: nothing, with a model on this computer.
  const together = apply.getByRole('button', { name: "Let's fill it together" });
  await expect(together).toHaveAccessibleDescription(/Free with this model/);
  await expect(apply.getByRole('button', { name: 'Fill it for me' })).toHaveAccessibleDescription(
    'Free with this model',
  );
  await together.click();

  // The panel opens beside the form; Alex opens the form and fills nothing until told.
  const panel = page.getByRole('complementary', { name: 'Ask Alex' });
  await expect(panel).toBeVisible();
  await expect(apply).toContainText('Filling in together', { timeout: 120_000 });
  const left = apply.getByRole('list', { name: 'Still empty on this page' });
  for (const label of ['First Name *', 'Email *', 'Phone', 'City']) {
    await expect(left.getByText(label, { exact: true })).toBeVisible();
  }
  await page.waitForTimeout(1_000);
  expect(site.state.steps).toEqual([]);

  // "Fill in my contact info": Your details, by code, with no model asked.
  const asked = models.chats.length;
  await ask(
    panel,
    'fill in my contact info',
    "Okay. I'll fill in \u2068First Name *\u2069, \u2068Last Name *\u2069, \u2068Email *\u2069",
  );
  // Waiting again: not a contact detail, the link is still the person's to ask for.
  await expect(left.getByText('LinkedIn Profile', { exact: true })).toBeVisible({
    timeout: 60_000,
  });
  for (const label of ['First Name *', 'Email *', 'Phone', 'City']) {
    await expect(left.getByText(label, { exact: true })).toBeHidden();
  }
  expect(models.chats.length).toBe(asked);
  expect(site.state.steps).toEqual([]);

  // "Fill the rest": Alex goes on by itself, at the automatic pace, and stops before sending.
  await ask(
    panel,
    'skip the optional questions',
    "Okay. I'll leave out the questions that aren't required.",
  );
  // Once Alex took that in and waits again.
  await expect
    .poll(
      () =>
        page.evaluate(async () =>
          (await window.api.harness.runs()).some(
            (run) =>
              run.graph === 'apply' &&
              run.status === 'question' &&
              (run.question as { kind?: string } | null)?.kind === 'await_directive',
          ),
        ),
      { timeout: 60_000 },
    )
    .toBe(true);
  await ask(panel, 'fill the rest', 'Okay. Going on with the form.');
  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  expect(site.state.steps[0]).toMatchObject({
    first: 'Maya',
    last: 'Okafor',
    email: 'maya.okafor@example.com',
    phone: '+1 404 555 0142',
    city: 'Roswell',
    zip: '30075',
  });
  expect(site.state.submitted).toBe(false);
});
