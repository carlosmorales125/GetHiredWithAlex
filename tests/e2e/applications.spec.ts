import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { physicianJob } from '../fixtures/jobs/postings';
import { readPdfRuns } from '../fixtures/pdf-text';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { expect, resize, root, test } from './app';
import { layoutProblems, showTheme, violationsOn } from './layout';

const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);
const posting = [
  'Family Medicine Physician at Magnolia Family Clinic, Macon, GA.',
  'See patients of all ages in a busy outpatient clinic.',
  ...physicianJob.requirementsMust,
  'Nice to have: experience with electronic health records.',
].join('\n');
/** What the model says about the developer's resume and this job: nothing fits. */
const noFit = JSON.stringify({
  requirements: [1, 2, 3, 4].map((number) => ({
    number,
    met: 'no',
    evidence: '',
    hard: number < 4,
  })),
  transferable: ['Moved 14 services from virtual machines to Kubernetes with no downtime.'],
});

const letter = JSON.stringify({
  greeting: 'Dear Hiring Manager,',
  paragraphs: ['I would like to bring my experience to Magnolia Family Clinic.'],
  closing: 'Sincerely,',
});

/** A tailored resume with a number the developer's resume doesn't have. */
const madeUp = JSON.stringify({
  label: 'Backend Developer',
  summary: 'Backend developer with 25 years of experience.',
  work: [],
  projects: [],
  skills: [],
  changes: ['Wrote a summary for this job.'],
  gaps: ['Active, unrestricted Georgia medical license'],
});

let server: ModelServer;
test.beforeEach(async () => {
  server = await startModelServer();
  server.state.answers = [developer, JSON.stringify(physicianJob), noFit];
});
test.afterEach(() => server.close());

const local = (extra = {}) => ({ ALEX_OLLAMA_URL: server.url, ...extra });

/** A ready resume and a ready job, through the same paths the user takes. */
async function setUp(page: Page) {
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
}

test('asks before writing when no resume has what the job requires', async ({ launch }, info) => {
  const { page } = await launch(local());
  await setUp(page);
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Family Medicine Physician');
  await expect(page).toHaveTitle('Application for Family Medicine Physician – Alex');
  const question = page.getByRole('region', {
    name: 'None of your resumes has everything this job requires',
  });
  await expect(question).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(
    'Alex needs you for Family Medicine Physician.',
  );
  // The user's words are kept apart from the sentence, so they read right in any direction.
  await expect(question).toContainText(
    "\u2068Active, unrestricted Georgia medical license\u2069 (required, can't be learned on the job)",
  );
  await expect(question).toContainText('Could help: \u2068Moved 14 services');
  await expect(page.getByText('1 AI request, free.')).toBeVisible();
  await expect(question.getByRole('radio', { name: /^developer/ })).toBeChecked();
  await page.screenshot({ path: info.outputPath('fit-check.png'), fullPage: true });

  // Contact details never reach the model.
  const sent = JSON.stringify(server.chats.at(-1));
  expect(sent).toContain('Lantern Freight Systems');
  for (const detail of ['daniel.reyes@example.org', '555 0177', 'Daniel Reyes']) {
    expect(sent).not.toContain(detail);
  }

  await question.getByRole('button', { name: 'Not a match' }).click();
  await expect(page.getByText("You decided this job isn't a match.")).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How your resumes fit' })).toBeVisible();

  await page.getByRole('button', { name: 'All jobs' }).click();
  await expect(page.getByText("You decided this job isn't a match.")).toBeVisible();
  await page.getByRole('button', { name: 'Open application Family Medicine Physician' }).click();
  await page.getByRole('button', { name: 'Look again with my resumes' }).click();
  // The fit is checked at once; what comes after it is set once it has been.
  await expect(question.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
  server.state.answers = ['{}', letter];
  await question.getByRole('button', { name: 'Go on with this resume' }).click();
  // Written, and waiting for the user. No file exists before the user approves.
  await expect(page.getByText('Alex needs you.')).toBeVisible();
  await expect(page.getByText('4 AI requests, free.')).toBeVisible();
});

/** From a fresh start to the review, through the same paths the user takes. */
async function reachReview(page: Page) {
  await setUp(page);
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
  server.state.answers = [madeUp, madeUp, madeUp, letter];
  await page.getByRole('button', { name: 'Go on with this resume' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
}

test('the user reads, changes, has rewritten and approves the documents', async ({
  launch,
}, info) => {
  const { app, page } = await launch(local());
  await reachReview(page);
  // Alex tried three times, and shows what it still couldn't confirm.
  const problems = page.getByRole('region', { name: "Alex couldn't confirm these" });
  await expect(problems).toContainText('The number \u206825\u2069');
  await expect(page.getByRole('region', { name: 'What Alex changed' })).toContainText(
    'Wrote a summary for this job.',
  );
  await page.screenshot({ path: info.outputPath('review.png'), fullPage: true });
  await page.getByRole('heading', { name: 'Check your documents' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('review-top.png') });

  const summary = page.getByLabel('Summary', { exact: true });
  await expect(summary).toHaveValue('Backend developer with 25 years of experience.');
  await summary.fill('Backend developer who moves services without downtime.');
  await page
    .getByRole('textbox', { name: 'Paragraph 1', exact: true })
    .fill('I would like to join Magnolia Family Clinic.');

  // The letter is written again; the user's resume stays as they left it.
  server.state.answers = [
    JSON.stringify({ greeting: 'Hello,', paragraphs: ['Short and kind.'], closing: 'Thanks,' }),
  ];
  const letterForm = page.getByRole('form', { name: 'Ask Alex to write the cover letter again' });
  await letterForm.getByLabel('What should Alex change? (optional)').fill('Make it warmer');
  await letterForm.getByRole('button', { name: 'Write the letter again' }).click();
  await expect(page.getByRole('textbox', { name: 'Paragraph 1', exact: true })).toHaveValue(
    'Short and kind.',
  );
  expect(JSON.stringify(server.chats.at(-1)!.body)).toContain('Make it warmer');
  expect(JSON.stringify(server.chats.at(-1)!.body)).toContain(
    'I would like to join Magnolia Family Clinic.',
  );
  await expect(page.getByLabel('Summary', { exact: true })).toHaveValue(
    'Backend developer who moves services without downtime.',
  );
  await expect(problems).toBeHidden();

  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByText('Your resume and cover letter are ready.')).toBeVisible();

  // Written on this computer, with the contact details no model saw.
  const files = page.getByRole('region', { name: 'Your documents' });
  await expect(files.getByRole('listitem')).toHaveCount(4);
  await expect(files).toContainText('Daniel_Reyes_Soto_Resume_Magnolia_Family_Clinic.pdf');
  await expect(files).toContainText('Daniel_Reyes_Soto_Cover_letter_Magnolia_Family_Clinic.docx');
  const copy = info.outputPath('copy of resume.pdf');
  await app.evaluate(({ dialog }, path) => {
    dialog.showSaveDialog = () => Promise.resolve({ canceled: false, filePath: path });
  }, copy);
  await files.getByRole('button', { name: 'Save a copy Resume, PDF' }).click();
  await expect(page.getByRole('status')).toHaveText('The copy is saved.');
  const pdf = readFileSync(copy);
  const text = readPdfRuns(pdf).flat().join(' ');
  expect(text).toContain('Daniel Reyes Soto');
  expect(text).toContain('daniel.reyes@example.org');
  expect(text).toContain('Backend developer who moves services without downtime.');
  expect(pdf.toString('latin1')).not.toContain('/Subtype /Type3');
  for (const chat of server.chats) {
    expect(JSON.stringify(chat.body)).not.toContain('daniel.reyes@example.org');
  }

  await app.evaluate(({ shell }) => {
    shell.openPath = () => Promise.resolve('');
  });
  await files.getByRole('button', { name: 'Open Cover letter, Word' }).click();
  await expect(files.getByRole('alert')).toHaveCount(0);

  // Changing them later starts at the review, with what the user approved, and asks no model.
  const asked = server.chats.length;
  await files.getByRole('button', { name: 'Change the documents' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await expect(page.getByLabel('Summary', { exact: true })).toHaveValue(
    'Backend developer who moves services without downtime.',
  );
  await page.getByLabel('Summary', { exact: true }).fill('Backend developer.');
  await page.getByRole('button', { name: 'Approve documents' }).click();
  await expect(page.getByText('Your resume and cover letter are ready.')).toBeVisible();
  expect(server.chats).toHaveLength(asked);
  const id = await page.evaluate(async () => (await window.api.applications.list())[0]!.id);
  const versions = await page.evaluate((one) => window.api.applications.documents(one), id);
  expect(versions.map(({ kind, author }) => `${kind} ${author}`)).toEqual([
    'resume alex',
    'letter alex',
    'resume you',
    'letter you',
    'letter alex',
    // Changed after approving.
    'resume you',
  ]);
});

test('applies by hand, and only the user marks it as sent', async ({ launch }) => {
  const { app, page } = await launch(local());
  await app.evaluate(({ shell }) => {
    shell.openExternal = () => Promise.resolve();
  });
  await reachReview(page);
  await page.getByRole('button', { name: 'Approve documents' }).click();
  const apply = page.getByRole('region', { name: 'Apply' });
  await expect(apply).toContainText('Alex never sends an application.');

  // Alex asks how to apply. The browser agent isn't offered until it exists.
  await apply.getByRole('button', { name: 'Apply for this job' }).click();
  const choice = apply.getByRole('group', { name: 'How do you want to apply?' });
  await expect(choice.getByRole('button', { name: "I'll apply myself" })).toBeVisible();
  await expect(choice.getByRole('button', { name: 'Fill it for me' })).toHaveCount(0);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await choice.getByRole('button', { name: "I'll apply myself" }).click();
  await expect(apply).toContainText("Apply on the job's own site with the files above");
  await apply.getByRole('button', { name: 'Not now' }).click();
  await expect(apply.getByRole('button', { name: 'Apply for this job' })).toBeVisible();

  // With the browser agent off, Alex doesn't ask.
  await page.evaluate(() => window.api.settings.set({ browser_agent: 'off' }));
  await apply.getByRole('button', { name: 'Apply for this job' }).click();
  await expect(apply.getByRole('button', { name: 'I sent it' })).toBeVisible();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await apply.getByRole('button', { name: 'I sent it' }).click();
  await expect(apply).toContainText('You sent this application on');
  await expect(page.getByText('You sent this application.')).toBeVisible();
  await expect(apply.getByRole('button')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(async () => (await window.api.harness.runs()).length))
    .toBe(0);
});

test('puts an earlier version back, and writes both again in another language', async ({
  launch,
}) => {
  const { page } = await launch(local());
  await reachReview(page);
  const summary = page.getByLabel('Summary', { exact: true });
  await summary.fill('Backend developer.');
  // Saved as the user's own version a moment after typing.
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const [one] = await window.api.applications.list();
        return (await window.api.applications.documents(one!.id)).length;
      }),
    )
    .toBe(3);

  await page.getByText('Earlier versions').click();
  await page
    .getByRole('button', { name: /^Use this version Resume, version 1, written by Alex/ })
    .click();
  await expect(summary).toHaveValue('Backend developer with 25 years of experience.');
  await expect(page.getByRole('status')).toHaveText('Resume, version 1, is back in the form.');

  server.state.answers = [madeUp, madeUp, madeUp, letter];
  const again = page.getByRole('form', { name: /^Start again from another resume/ });
  await again.getByLabel('Language of the documents').selectOption('es');
  await again.getByRole('button', { name: 'Write both again' }).click();
  // Both are written again, and the model is told the new language.
  const inSpanish = (prompt: string) =>
    server.chats.filter((chat) => {
      const [system, user] = chat.body.messages as { content: string }[];
      return (
        system!.content.startsWith(prompt) &&
        (JSON.parse(user!.content) as { language: string }).language === 'es'
      );
    }).length;
  await expect.poll(() => inSpanish('You write a cover letter')).toBe(1);
  expect(inSpanish('You tailor a person')).toBe(3);
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await expect(page.getByLabel('Language of the documents')).toHaveValue('es');
});

test('explains a failure and can continue from it', async ({ launch }) => {
  const { page } = await launch(local());
  await setUp(page);
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
  server.state.failure = { status: 404, body: { error: 'model not found' } };
  await page.getByRole('button', { name: 'Go on with this resume' }).click();
  await expect(page.getByRole('main').getByText(/no longer available/)).toBeVisible();
  server.state.failure = null;
  server.state.answers = [madeUp, madeUp, madeUp, letter];
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
});

test('can stop a slow model without losing the focus, and go on later', async ({ launch }) => {
  const { page } = await launch(local());
  await setUp(page);
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  server.state.hangOn = 'You tailor a person';
  await page.getByRole('button', { name: 'Go on with this resume' }).click();
  const tailoring = () =>
    server.chats.filter((chat) => JSON.stringify(chat.body).includes('You tailor a person')).length;
  await expect.poll(tailoring).toBe(1);

  // Stopped from outside the page's own buttons, the focus stays where the user left it.
  const back = page.getByRole('button', { name: 'All jobs' });
  await back.focus();
  await page.evaluate(async () => {
    const [run] = await window.api.harness.runs();
    await window.api.harness.cancel(run!.id);
  });
  await expect(page.getByText('Alex stopped before this was finished.')).toBeVisible();
  await expect(back).toBeFocused();

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect.poll(tailoring).toBe(2);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.getByText('Alex stopped before this was finished.')).toBeVisible();

  server.state.hangOn = null;
  server.state.answers = [madeUp, madeUp, madeUp, letter];
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
});

test('goes on from the cover letter after Alex was killed, without tailoring again', async ({
  launch,
}) => {
  const first = await launch(local());
  await setUp(first.page);
  await first.page
    .getByRole('button', { name: 'Prepare documents Family Medicine Physician' })
    .click();
  await expect(first.page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
  server.state.answers = ['{}', letter];
  server.state.hangOn = 'You write a cover letter';
  await first.page.getByRole('button', { name: 'Go on with this resume' }).click();
  const asked = (text: string) =>
    server.chats.filter((chat) => JSON.stringify(chat.body).includes(text)).length;
  await expect.poll(() => asked('You write a cover letter')).toBe(1);
  const child = first.app.process();
  child.kill('SIGKILL');
  await expect.poll(() => child.signalCode).toBe('SIGKILL');

  server.state.hangOn = null;
  const { page } = await launch(local());
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('button', { name: 'Open application Family Medicine Physician' }).click();
  // The queue goes on by itself after a restart.
  await expect(page.getByText('Alex needs you.')).toBeVisible();
  expect(asked('You tailor a person')).toBe(1);
  expect(asked('You write a cover letter')).toBe(2);
});

test('an application can be deleted, and the job stays', async ({ launch }) => {
  const { page } = await launch(local());
  await setUp(page);
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete application' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(
    page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.api.harness.runs())).toEqual([]);
});

for (const [name, extra] of [
  ['left to right', {}],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`the application screen is accessible and fits, ${name}`, async ({ launch }, info) => {
    const { app, page } = await launch(local(extra));
    await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
    const reply = await page.evaluate(
      async (data) => {
        const resume = await window.api.resumes.import({
          name: 'dev.docx',
          data: new Uint8Array(data),
        });
        return resume;
      },
      [...readFileSync(join(root, 'tests/fixtures/resumes/developer.docx'))],
    );
    expect(reply.ok).toBe(true);
    await page.evaluate(
      (text) => window.api.jobs.addText({ text, again: false, batch: 'read' }),
      posting,
    );
    await expect
      .poll(() => page.evaluate(async () => (await window.api.jobs.list())[0]?.ready))
      .toBe(true);
    const job = await page.evaluate(async () => (await window.api.jobs.list())[0]!.id);
    await expect
      .poll(() => page.evaluate(async (id) => (await window.api.applications.prepare(id)).ok, job))
      .toBe(true);
    await page.locator('nav button').nth(1).click();
    await page.locator('main li button').first().click();
    await expect(page.locator('input[type=radio]')).toHaveCount(1);
    const direction = name === 'left to right' ? 'ltr' : 'rtl';
    const directions = await page
      .locator('main h2, main li, main fieldset')
      .evaluateAll((all) => all.map((element) => getComputedStyle(element).direction));
    expect(new Set(directions)).toEqual(new Set([direction]));
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
      await page.screenshot({ path: info.outputPath(`application-${theme}.png`), fullPage: true });
    }
    // The review of the documents.
    server.state.answers = [madeUp, madeUp, madeUp, letter];
    await page.getByRole('button', { name: 'Go on with this resume' }).click();
    await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
    const headings = await page
      .locator('main h2, main h3')
      .evaluateAll((all) => all.map((element) => getComputedStyle(element).direction));
    expect(new Set(headings)).toEqual(new Set([direction]));
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `review ${theme}`).toEqual([]);
      await page.screenshot({ path: info.outputPath(`review-${theme}.png`), fullPage: true });
    }
    for (const width of [1100, 480]) {
      await resize(app, width, 800);
      for (const font_scale of [100, 200]) {
        await page.evaluate((scale) => window.api.settings.set({ font_scale: scale }), font_scale);
        await expect
          .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
          .toBe(`${(16 * font_scale) / 100}px`);
        expect(await layoutProblems(page), `${width} ${font_scale}`).toEqual([]);
      }
    }
    // Applying.
    await page.getByRole('button', { name: 'Approve documents' }).click();
    await page.getByRole('button', { name: 'Apply for this job' }).click();
    await expect(page.getByRole('group', { name: 'How do you want to apply?' })).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), `apply ${theme}`).toEqual([]);
    }
    expect(await layoutProblems(page), 'apply').toEqual([]);
  });
}
