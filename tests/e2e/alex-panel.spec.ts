import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { physicianJob } from '../fixtures/jobs/postings';
import { startModelServer, type ChatRequest, type ModelServer } from '../fixtures/local-server';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';
import { developer, letter, madeUp, noFit, posting } from './sample';

let server: ModelServer;
/** What the stand-in model answers a request to Alex, in turn. */
let commandAnswers: string[];
/** What it answers everything else, in turn; the last one repeats. */
let otherAnswers: string[];
const isCommand = (request: ChatRequest) => JSON.stringify(request.body).includes('<request>');

test.beforeEach(async () => {
  server = await startModelServer();
  commandAnswers = [];
  otherAnswers = [developer, JSON.stringify(physicianJob), noFit];
  server.state.answers = [
    (request) =>
      isCommand(request)
        ? (commandAnswers.shift() ?? '{}')
        : otherAnswers.length > 1
          ? otherAnswers.shift()!
          : otherAnswers[0]!,
  ];
});
test.afterEach(() => server.close());

const env = (extra: Record<string, string> = {}) => ({
  ALEX_OLLAMA_URL: server.url,
  ...extra,
});

const panelOf = (page: Page) => page.getByRole('complementary', { name: 'Ask Alex' });

async function openPanel(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'Ask Alex' }).click();
  const panel = panelOf(page);
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('textbox', { name: 'Ask Alex' })).toBeFocused();
  return panel;
}

async function ask(panel: Locator, text: string): Promise<void> {
  const box = panel.getByRole('textbox', { name: 'Ask Alex' });
  await box.fill(text);
  await box.press('Enter');
  await expect(box).toHaveValue('');
}

test('voice shows for everyone, and Voice mode is off at start', async ({ launch }) => {
  const { page } = await launch({ ALEX_OLLAMA_URL: server.url });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ask Alex' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Voice mode/ })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  expect((await page.evaluate(() => window.api.voice.get())).on).toBe(false);
  await expect(page.getByRole('complementary')).toHaveCount(0);
});

test('typed requests pause the queue and never send an application', async ({ launch }) => {
  const { page } = await launch(env());
  const panel = await openPanel(page);
  await expect(page.getByRole('button', { name: 'Ask Alex' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );

  await ask(panel, 'pause');
  await expect(panel.getByText('The queue is paused.')).toBeVisible();
  await expect(panel.getByTestId('alex-heard')).toContainText('pause');
  expect((await page.evaluate(() => window.api.queue.get())).paused).toBe(true);

  await ask(panel, 'submit my application');
  await expect(panel.getByText(/The Submit button is yours/)).toBeVisible();
  // Refused in code: no model was asked, and nothing was done.
  expect(server.chats).toHaveLength(0);

  // Shift+Enter starts a new line instead of sending.
  const box = panel.getByRole('textbox', { name: 'Ask Alex' });
  await box.fill('open');
  await box.press('Shift+Enter');
  await box.pressSequentially('settings');
  await expect(box).toHaveValue('open\nsettings');
  await box.fill('');

  await panel.getByRole('button', { name: 'What can I say?' }).click();
  await expect(panel.getByText('What needs me?')).toBeVisible();

  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  await expect(page.getByRole('complementary')).toBeVisible();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'en' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('ltr');

  // Escape while an input method composes cancels the candidate, not the panel.
  const typing = panel.getByRole('textbox', { name: 'Ask Alex' });
  await typing.fill('いま');
  await typing.dispatchEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true });
  await expect(panelOf(page)).toBeVisible();
  await expect(typing).toHaveValue('いま');
  await typing.fill('');

  // Escape closes the panel and gives focus back to its button.
  await panel.getByRole('textbox', { name: 'Ask Alex' }).focus();
  await page.keyboard.press('Escape');
  await expect(panelOf(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ask Alex' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Ask Alex' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});

test('answers the question Alex waits on, after a yes', async ({ launch }) => {
  const { page } = await launch(env());
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('tab', { name: 'Paste a posting' }).click();
  await page.getByLabel('Text of the job posting').fill(posting);
  await page.getByRole('button', { name: 'Add this job' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();

  const [resume] = await page.evaluate(() => window.api.resumes.list());
  commandAnswers.push(
    JSON.stringify({
      // The model sees resume names only; the guard turns the name into its id.
      command: { name: 'answer_pending', args: { optionId: 'continue', value: resume!.name } },
      confidence: 0.9,
    }),
    JSON.stringify({
      command: { name: 'answer_pending', args: { optionId: 'approve' } },
      confidence: 0.9,
    }),
  );
  otherAnswers = [madeUp, madeUp, madeUp, letter];

  const panel = await openPanel(page);
  await ask(panel, 'continue anyway');
  // Going on spends model requests: Alex reads it back and waits for a yes.
  const yes = panel.getByRole('button', { name: 'Yes' });
  await expect(yes).toBeVisible();
  await expect(panel.getByText(/How your resumes fit: Go on/)).toBeVisible();
  await yes.click();
  await expect(panel.getByText('Answered: Go on.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();

  await ask(panel, 'approve');
  const no = panel.getByRole('button', { name: 'No' });
  await expect(no).toBeVisible();
  await expect(panel.getByText(/Approve your resume and cover letter/)).toBeVisible();
  await no.click();
  await expect(panel.getByText('Cancelled. Nothing changed.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();

  await ask(panel, 'submit my application');
  await expect(panel.getByText(/The Submit button is yours/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  expect(server.chats.filter(isCommand)).toHaveLength(2);
});
