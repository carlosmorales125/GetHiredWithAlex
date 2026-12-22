import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import JSZip from 'jszip';
import type { TailoredResume } from '@shared/application';
import { startModelServer, type ChatRequest, type ModelServer } from '../fixtures/local-server';
import { startMockAts } from '../fixtures/mock-ats';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';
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

test('Stop in the panel stops an edit run, and nothing changes', async ({ launch }) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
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
  // The edit model never answers: the run waits until the person stops it.
  models.state.hangOn = '<instruction>';
  await ask(panel, 'make the summary shorter');
  await expect(panel.getByText(/^Working on it\. /)).toBeVisible();
  const stop = panel.getByRole('button', { name: 'Stop this change' });
  await stop.click();
  await expect(panel.getByText("Stopped. The documents weren't changed.")).toBeVisible();
  await expect(stop).toHaveCount(0);
  expect(await savedResume(page, id)).toEqual(before);
});

test("reads the letter's second paragraph, shown as text with Voice mode off, and again", async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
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

test('an edit that arrives while the person types keeps their typing, or puts it in Undo', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
  });
  const id = await reachReview(page);
  const summary = page.getByLabel('Summary', { exact: true });
  const point = page.getByRole('textbox', { name: 'Point 1', exact: true }).first();
  const edit = (text: string) =>
    page.evaluate(
      ({ one, text: said }) =>
        window.api.documents.edit({
          id: one,
          kind: 'resume',
          edits: [{ op: 'replace_text', path: { section: 'summary' }, text: said }],
          cause: 'make the summary shorter',
        }),
      { one: id, text },
    );

  // Typing in a bullet, not saved yet, when Alex changes the summary: both are kept.
  const bullet = 'Moved 14 services to Kubernetes with no downtime, typed.';
  await point.fill(bullet);
  expect((await edit('Developer.')).ok).toBe(true);
  await expect(summary).toHaveValue('Developer.');
  await expect(point).toHaveValue(bullet);
  await expect(page.getByText(/while you were typing there/)).toBeHidden();
  await expect
    .poll(async () =>
      (await savedResume(page, id)).work.some((job) => job.highlights[0] === bullet),
    )
    .toBe(true);
  expect((await savedResume(page, id)).summary).toBe('Developer.');

  // Typing in the summary when Alex changes it too: Alex's text, and the person is told.
  const typed = 'Backend developer, typed just now.';
  await summary.fill(typed);
  expect((await edit('Backend developer.')).ok).toBe(true);
  await expect(summary).toHaveValue('Backend developer.');
  await expect(
    // Shown under the changes (and said in the live region).
    page.locator('p', {
      hasText: 'Alex changed Summary while you were typing there; your text is in Undo.',
    }),
  ).toBeVisible();
  // Undo brings the typing back whole.
  await page.getByRole('button', { name: 'Undo in resume' }).click();
  await expect(summary).toHaveValue(typed);
  await expect(point).toHaveValue(bullet);
});

test('"add that I led a team of five" marks what the person said, and adds it to the base resume', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
  });
  const id = await reachReview(page);
  const before = await savedResume(page, id);
  const sentence = 'I led a team of five.';
  const panel = await openPanel(page);
  commandAnswers.push(
    JSON.stringify({
      command: {
        name: 'edit_document',
        args: { section: 'summary', instruction: 'Add that I led a team of five' },
      },
      confidence: 0.9,
    }),
  );
  otherAnswers = [
    JSON.stringify({
      edits: [
        {
          op: 'replace_text',
          path: { section: 'summary' },
          text: `${before.summary} ${sentence}`,
          userStated: true,
        },
      ],
    }),
  ];
  await ask(panel, 'Add that I led a team of five');
  await expect(
    panel.getByText(/You can add this to your base resume from the review\.$/),
  ).toBeVisible();
  const changes = page.getByRole('region', { name: /^Alex changed/ });
  await expect(changes.getByText('You said this')).toBeVisible();

  // The badge passes axe in light, dark and right to left.
  await page.getByRole('button', { name: 'Ask Alex' }).click();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'ar' }));
  await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe('rtl');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `${theme}, right to left`).toEqual([]);
  }
  await page.evaluate(() => window.api.settings.set({ ui_language: 'en' }));
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();

  // Confirm first: the base resume changes only after "Add it".
  const resumeId = await page.evaluate(async () => (await window.api.resumes.list())[0]!.id);
  const baseSummary = async () =>
    (await page.evaluate((one) => window.api.resumes.get(one), resumeId))!.resume!.basics.summary;
  const was = await baseSummary();
  await changes.getByRole('button', { name: /^Add to / }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText(sentence);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  expect(await baseSummary()).toBe(was);
  await changes.getByRole('button', { name: /^Add to / }).click();
  await dialog.getByRole('button', { name: 'Add it' }).click();
  await expect(changes.getByText(/^Added to /)).toBeVisible();
  expect(await baseSummary()).toContain(sentence);
});

test('two edits that land before the review reloads are both kept, with or without typing', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
  });
  const id = await reachReview(page);
  const before = await savedResume(page, id);
  const summary = page.getByLabel('Summary', { exact: true });
  /** Removes the first bullet of the first job, then changes the summary, in one go. */
  const twoEdits = (text: string) =>
    page.evaluate(
      async ({ one, said }) => {
        const first = await window.api.documents.edit({
          id: one,
          kind: 'resume',
          edits: [{ op: 'remove', path: { section: 'work', item: 0, line: 0 } }],
          cause: 'remove the first bullet',
        });
        const second = await window.api.documents.edit({
          id: one,
          kind: 'resume',
          edits: [{ op: 'replace_text', path: { section: 'summary' }, text: said }],
          cause: 'make the summary shorter',
        });
        return [first.ok, second.ok];
      },
      { one: id, said: text },
    );
  const authors = async () =>
    (await page.evaluate((one) => window.api.applications.documents(one), id))
      .filter((version) => version.kind === 'resume')
      .map((version) => version.author);

  // No typing: both edits, and no version of the person's.
  expect(await twoEdits('Developer.')).toEqual([true, true]);
  await expect(summary).toHaveValue('Developer.');
  const once = await savedResume(page, id);
  expect(once.work[0]!.highlights).toEqual(before.work[0]!.highlights.slice(1));
  expect(await authors()).not.toContain('you');

  // Typing in a project's bullet: both edits again, and the typing.
  const point = page.locator('#projects-0-highlights-0');
  const typed = 'Typed while Alex was editing.';
  await point.fill(typed);
  expect(await twoEdits('Backend developer.')).toEqual([true, true]);
  await expect(summary).toHaveValue('Backend developer.');
  await expect(point).toHaveValue(typed);
  await expect
    .poll(async () => {
      const now = await savedResume(page, id);
      return [now.summary, now.work[0]!.highlights, now.projects[0]!.highlights[0]];
    })
    .toEqual(['Backend developer.', before.work[0]!.highlights.slice(2), typed]);
});

/** The clip "Undo that." as 16 kHz mono samples, then a second of silence. */
function undoThat(): number[] {
  const wav = readFileSync(join(root, 'tests/fixtures/voice/undo-that.wav'));
  let offset = 12;
  while (wav.toString('ascii', offset, offset + 4) !== 'data') {
    offset += 8 + wav.readUInt32LE(offset + 4);
  }
  const length = wav.readUInt32LE(offset + 4) / 2;
  const speech = Array.from(
    { length },
    (_, index) => wav.readInt16LE(offset + 8 + index * 2) / 32_768,
  );
  // Voice activity ends the segment only after a pause.
  return [...speech, ...new Array<number>(16_000).fill(0)];
}

test('acceptance: edit, undo, approve, edit the approved files, and undo by voice', async ({
  launch,
}) => {
  const { app, page, consoleErrors } = await launch({
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
  });
  const id = await reachReview(page);
  const before = await savedResume(page, id);
  const versions = async () =>
    (await page.evaluate((one) => window.api.applications.documents(one), id)).filter(
      (version) => version.kind === 'resume',
    ).length;
  const panel = await openPanel(page);
  /** The stand-in model reads the request as an edit, then shortens the summary to `text`. */
  const shorten = (text: string) => {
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
        edits: [{ op: 'replace_text', path: { section: 'summary' }, text }],
      }),
    ];
  };

  // At the review: only the summary changes, the truth check passes, and a new version is saved.
  const count = await versions();
  shorten('Developer.');
  await ask(panel, 'make the summary shorter');
  await expect(panel.getByText(/^Done\. Alex changed: /)).toBeVisible();
  expect(await savedResume(page, id)).toEqual({ ...before, summary: 'Developer.' });
  expect(await versions()).toBe(count + 1);
  const problems = (
    await page.evaluate((one) => window.api.applications.documents(one), id)
  ).findLast((version) => version.kind === 'resume')!.problems;
  expect(problems).toEqual([]);

  // "undo" brings the summary back exactly.
  await ask(panel, 'undo');
  await expect(panel.getByText('Undone. The earlier text is back.')).toBeVisible();
  expect(await savedResume(page, id)).toEqual(before);

  // Approve, with a yes: the PDF and Word files are written.
  await ask(panel, 'approve them');
  await expect(panel.getByText(/Approve your resume and cover letter/)).toBeVisible();
  await ask(panel, 'yes');
  await expect(
    panel.getByText('Approved. Alex is saving your resume and cover letter as files.'),
  ).toBeVisible();
  const userData = await app.evaluate(({ app: electron }) => electron.getPath('userData'));
  const files = join(userData, 'files');
  const listed = () => {
    const folder = existsSync(files) ? readdirSync(files)[0] : undefined;
    return folder ? readdirSync(join(files, folder)).map((file) => join(files, folder, file)) : [];
  };
  await expect.poll(() => listed().filter((file) => /\.(pdf|docx)$/.test(file))).toHaveLength(4);
  const resumeFile = (extension: string) =>
    listed().find((file) => !/Cover_letter/i.test(file) && file.endsWith(`.${extension}`))!;
  const docx = resumeFile('docx');
  const pdf = resumeFile('pdf');
  expect(docx, listed().join(', ')).toBeDefined();
  expect(pdf, listed().join(', ')).toBeDefined();
  const written = statSync(docx).mtimeMs;
  const resumeXml = async () =>
    (await JSZip.loadAsync(readFileSync(docx))).file('word/document.xml')!.async('string');
  expect(await resumeXml()).not.toContain('Backend developer who ships.');

  // After approval, the same request writes the files again with the new summary.
  const shorter = 'Backend developer who ships.';
  shorten(shorter);
  await ask(panel, 'make the summary shorter');
  await expect(panel.getByText(/^Done\. Alex changed: /)).toHaveCount(2);
  expect((await savedResume(page, id)).summary).toBe(shorter);
  await expect.poll(() => statSync(docx).mtimeMs).toBeGreaterThan(written);
  await expect.poll(resumeXml).toContain(shorter);
  expect(statSync(pdf).mtimeMs).toBeGreaterThan(written);

  // By voice: "Undo that." undoes it.
  await page.evaluate(() => window.api.voice.set(true));
  await expect
    .poll(() => page.evaluate(() => window.api.voice.status().then((status) => status.phase)), {
      timeout: 30_000,
    })
    .toBe('listening');
  await page.evaluate(
    (values) =>
      (window as unknown as { __alexFeedAudio: (s: number[]) => Promise<number> }).__alexFeedAudio(
        values,
      ),
    undoThat(),
  );
  await expect
    .poll(async () => (await savedResume(page, id)).summary, { timeout: 30_000 })
    .toBe(before.summary);
  const history = await page.evaluate(() => window.api.commands.list());
  const spoken = history.find((entry) => entry.inputKind === 'voice');
  expect(spoken).toMatchObject({ status: 'done' });
  expect(spoken!.text.toLowerCase()).toContain('undo that');
  await expect.poll(resumeXml).not.toContain(shorter);
  await page.evaluate(() => window.api.voice.set(false));
  expect(consoleErrors).toEqual([]);
});
