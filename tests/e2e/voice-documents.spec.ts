import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import type { TailoredResume } from '@shared/application';
import { startModelServer, type ChatRequest, type ModelServer } from '../fixtures/local-server';
import { startMockAts } from '../fixtures/mock-ats';
import { expect, root, test } from './app';
import { acmeJob, developer, fits, tailored, acmeLetter as letter } from './sample';

let models: ModelServer;
let site: Awaited<ReturnType<typeof startMockAts>>;
/** What the stand-in model answers a request to Alex, in turn. */
let commandAnswers: string[];
/** What it answers everything else, in turn; the last one repeats. */
let otherAnswers: string[];
const isCommand = (request: ChatRequest) => JSON.stringify(request.body).includes('<request>');

test.beforeEach(async () => {
  models = await startModelServer();
  site = await startMockAts();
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

const EMPLOYER = 'Lantern Freight Systems';
const SECOND = 'Moved 14 services from virtual machines to Kubernetes with no downtime.';

/** A resume, a job from the mock site, and its documents to review. */
async function reachReview(page: Page, writtenLetter = letter): Promise<string> {
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByLabel('Links to job postings').fill(`${site.url}/jobs/1`);
  await page.getByRole('button', { name: 'Add jobs' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  otherAnswers = [fits, tailored, writtenLetter];
  await page.getByRole('button', { name: 'Prepare documents Senior Engineer' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  return page.evaluate(async () => (await window.api.applications.list())[0]!.id);
}

/** The newest saved resume. */
async function savedResume(page: Page, id: string): Promise<TailoredResume> {
  const versions = await page.evaluate((one) => window.api.applications.documents(one), id);
  const resume = versions.findLast((version) => version.kind === 'resume');
  if (resume?.kind !== 'resume') throw new Error('No resume');
  return resume.content;
}

async function openPanel(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'Ask Alex' }).click();
  const panel = page.getByRole('complementary', { name: 'Ask Alex' });
  await expect(panel).toBeVisible();
  return panel;
}

async function ask(panel: Locator, text: string): Promise<void> {
  const box = panel.getByRole('textbox', { name: 'Ask Alex' });
  await box.fill(text);
  await box.press('Enter');
  await expect(box).toHaveValue('');
}

test('removes a bullet by request, shows what changed, and undoes it exactly', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
    ALEX_VOICE_UI: '1',
  });
  const id = await reachReview(page);
  const before = await savedResume(page, id);
  const lantern = before.work.find((job) => job.company === EMPLOYER)!;
  expect(lantern.highlights).toContain(SECOND);

  const panel = await openPanel(page);
  commandAnswers.push(
    JSON.stringify({
      command: { name: 'remove_item', args: { section: EMPLOYER, item: 2 } },
      confidence: 0.9,
    }),
  );
  await ask(panel, `remove the second bullet under ${EMPLOYER}`);
  // Names are set apart (U+2068 … U+2069), so they read right in either direction.
  const named = `1 bullet under \u2068${EMPLOYER}\u2069`;
  await expect(panel.getByText(`Done. Alex changed: ${named}`)).toBeVisible();
  const changed = page.getByRole('heading', { name: `Alex changed: ${named}` });
  await expect(changed).toBeVisible();
  await expect(page.getByRole('region', { name: /^Alex changed/ })).toContainText(SECOND);
  const after = await savedResume(page, id);
  expect(after.work.find((job) => job.company === EMPLOYER)!.highlights).not.toContain(SECOND);

  // "Show me what changed" moves the focus to the list.
  await ask(panel, 'show me what changed');
  await expect(panel.getByText("Here's what Alex changed.")).toBeVisible();
  await expect(changed).toBeFocused();

  // Undo, with no model: the text is back exactly.
  await ask(panel, 'undo');
  await expect(panel.getByText('Undone. The earlier text is back.')).toBeVisible();
  await expect(changed).toBeHidden();
  expect(await savedResume(page, id)).toEqual(before);

  // Nothing left: a plain reply, and nothing written.
  await ask(panel, 'undo');
  await expect(panel.getByText('There is nothing to undo.')).toBeVisible();
  expect(await savedResume(page, id)).toEqual(before);
  expect(models.chats.filter(isCommand)).toHaveLength(1);
});

test('"approve them" right after typing approves what was typed', async ({ launch }) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
    ALEX_VOICE_UI: '1',
  });
  const id = await reachReview(page);
  const panel = await openPanel(page);

  await ask(panel, 'approve them');
  await expect(panel.getByText(/Approve your resume and cover letter/)).toBeVisible();
  // Typed, and the yes given at once: the review's own save waits for a pause in typing.
  const typed = 'Backend developer who ships reliable APIs.';
  await page.getByLabel('Summary', { exact: true }).fill(typed);
  await page.evaluate(() => window.api.commands.send('yes'));
  await expect(
    panel.getByText('Approved. Alex is saving your resume and cover letter as files.'),
  ).toBeVisible();
  await expect(page.getByText('Your resume and cover letter are ready.')).toBeVisible();
  expect((await savedResume(page, id)).summary).toBe(typed);
  await expect
    .poll(async () => (await page.evaluate(() => window.api.applications.list()))[0]!.status)
    .toBe('documents_ready');

  // Right after approving, Undo has nothing to take back.
  await ask(panel, 'undo');
  await expect(panel.getByText('There is nothing to undo.')).toBeVisible();
  expect((await savedResume(page, id)).summary).toBe(typed);
  expect(models.chats.filter(isCommand)).toHaveLength(0);
});

test('"make the summary shorter" changes only the summary, through an edit run', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
    ALEX_VOICE_UI: '1',
  });
  const id = await reachReview(page);
  const before = await savedResume(page, id);
  const panel = await openPanel(page);
  commandAnswers.push(
    JSON.stringify({
      command: {
        name: 'edit_document',
        args: { section: 'summary', instruction: 'make the summary shorter' },
      },
      confidence: 0.9,
    }),
  );
  otherAnswers = [
    JSON.stringify({
      edits: [{ op: 'replace_text', path: { section: 'summary' }, text: 'Developer.' }],
    }),
  ];
  await ask(panel, 'make the summary shorter');
  await expect(panel.getByText(/^Done\. Alex changed: /)).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Alex changed: / })).toBeVisible();
  const after = await savedResume(page, id);
  expect(after).toEqual({ ...before, summary: 'Developer.' });
  // The edit model read the request in tags of its own, and no value from Your details.
  const edit = models.chats.find((chat) => JSON.stringify(chat.body).includes('<instruction>'));
  expect(JSON.stringify(edit?.body)).toContain('make the summary shorter');
});

test("reads the letter's second paragraph, shown as text with Voice mode off, and again", async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
    ALEX_VOICE_UI: '1',
  });
  const second = 'At Lantern Freight Systems I moved 14 services to Kubernetes.';
  await reachReview(
    page,
    JSON.stringify({
      greeting: 'Dear Hiring Manager,',
      paragraphs: ['I would like to bring my experience to your team.', second],
      closing: 'Sincerely,',
    }),
  );

  const panel = await openPanel(page);
  commandAnswers.push(
    JSON.stringify({
      command: {
        name: 'read_aloud',
        args: { document: 'letter', section: 'paragraphs', item: 2 },
      },
      confidence: 0.9,
    }),
  );
  await ask(panel, 'read me the second paragraph of my letter');
  const reply = panel.getByText(second, { exact: false });
  await expect(reply).toHaveCount(1);
  // "Read it again" needs no model, and reads the same paragraph.
  await ask(panel, 'read it again');
  await expect(panel.getByText(second, { exact: false })).toHaveCount(2);
  expect(models.chats.filter(isCommand)).toHaveLength(1);
});
