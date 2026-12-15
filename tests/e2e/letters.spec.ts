import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { physicianJob } from '../fixtures/jobs/postings';
import { casualLetter, formalLetter } from '../fixtures/letters/samples';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';

/** What the model says about each past letter. Plain code measures the rest. */
const formal = JSON.stringify({
  tone: 'formal',
  opening: 'the_role',
  body: 'achievements',
  phrases: ['I would value the opportunity'],
});
const lively = JSON.stringify({
  tone: 'lively',
  opening: 'why_company',
  body: 'story',
  phrases: [],
});

let server: ModelServer;
test.beforeEach(async () => {
  server = await startModelServer();
  server.state.answers = [formal, lively];
});
test.afterEach(() => server.close());

const local = (extra = {}) => ({ ALEX_OLLAMA_URL: server.url, ...extra });

async function useLocal(page: Page) {
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
}

/** Two past letters in different styles, added on the Settings screen. */
async function addLetters(page: Page, outputPath: (name: string) => string) {
  const files = [
    ['Hospital letter.txt', formalLetter],
    ['Clinic letter.txt', casualLetter],
  ].map(([name, text]) => {
    const path = outputPath(name!);
    writeFileSync(path, text!);
    return path;
  });
  await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).click();
  const section = page.getByRole('region', { name: 'Cover letters' });
  await section.locator('input[type=file]').setInputFiles(files);
  await expect(section.getByRole('heading', { level: 4 })).toHaveCount(2);
  return section;
}

test('learns two styles from past letters, which the user names', async ({ launch }, info) => {
  const { page } = await launch(local());
  await useLocal(page);
  const section = await addLetters(page, (name) => info.outputPath(name));

  await expect(
    section.getByText('Alex found 2 different styles in your letters.', { exact: false }),
  ).toBeVisible();
  await expect(section.getByText('Learned', { exact: true })).toHaveCount(2);
  const first = section.getByRole('article', { name: 'Style 1' });
  await expect(first).toContainText('Formal, about');
  await expect(first).toContainText('Opens by naming the job, and gives results.');
  await expect(first).toContainText('Signs off with “\u2068Yours sincerely,\u2069”');
  await expect(first).toContainText(
    'Phrases you like: “\u2068I would value the opportunity\u2069”',
  );
  await expect(first).toContainText('Used by default');

  // Names, companies and contact details never reach the model.
  const sent = JSON.stringify(server.chats);
  expect(sent).toContain('steadiness');
  for (const detail of [
    'Maria',
    'Santos',
    'example.com',
    '555',
    'Carter',
    'Grady',
    'Emory',
    'Sunny',
  ]) {
    expect(sent, detail).not.toContain(detail);
  }

  await first.getByLabel('Name of this style').fill('Hospitals');
  await expect(section.getByRole('article', { name: 'Hospitals' })).toBeVisible();
  const second = section.getByRole('article', { name: 'Style 2' });
  await second.getByRole('button', { name: 'Use by default Style 2' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Style 2 is used by default now.' }),
  ).toHaveCount(1);
  await expect(second).toContainText('Used by default');
  await second.getByLabel('Name of this style').fill('Startups');
  await expect(section.getByText(/Alex found 2 different styles/)).toHaveCount(0);

  await expect
    .poll(async () =>
      (await page.evaluate(() => window.api.letters.list())).styles.map(({ name, isDefault }) => [
        name,
        isDefault,
      ]),
    )
    .toEqual([
      ['Hospitals', false],
      ['Startups', true],
    ]);

  // A style goes with its letters.
  await section.getByRole('button', { name: 'Delete style Hospitals' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete style' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Hospitals was deleted.' })).toHaveCount(
    1,
  );
  await expect(section.getByRole('heading', { level: 4 })).toHaveCount(1);
  await expect(section.getByText('Hospital letter.txt')).toHaveCount(0);
});

for (const [name, extra] of [
  ['left to right', {}],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`the cover letter settings are accessible in ${name}`, async ({ launch }, info) => {
    const { page } = await launch(local(extra));
    await useLocal(page);
    await addLetters(page, (name) => info.outputPath(name));
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await page
      .locator('section[aria-labelledby=letters]')
      .screenshot({ path: info.outputPath('letters.png') });
  });
}

const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);
const noFit = JSON.stringify({
  requirements: [1, 2, 3, 4].map((number) => ({
    number,
    met: 'no',
    evidence: '',
    hard: number < 4,
  })),
  transferable: [],
});
const tailored = JSON.stringify({
  label: 'Backend Developer',
  summary: 'Backend developer who moves services without downtime.',
  work: [],
  projects: [],
  skills: [],
  changes: [],
  gaps: [],
});
const letter = JSON.stringify({
  greeting: 'Dear Hiring Manager,',
  paragraphs: ['I would like to bring my experience to Magnolia Family Clinic.'],
  closing: 'Sincerely,',
});
const posting = [
  'Family Medicine Physician at Magnolia Family Clinic, Macon, GA.',
  ...physicianJob.requirementsMust,
].join('\n');

test('asks which style to write in, and switches style at the review', async ({ launch }, info) => {
  const { page } = await launch(local());
  await useLocal(page);
  const section = await addLetters(page, (name) => info.outputPath(name));
  await section.getByRole('radio', { name: 'Ask me each time' }).check();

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

  server.state.answers = [noFit, tailored, letter];
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await page.getByRole('button', { name: 'Go on with this resume' }).click();

  const question = page.getByRole('region', { name: 'Which style for this letter?' });
  await expect(question).toBeVisible();
  await expect(
    question.getByRole('radio', { name: /^\u2068Style 1\u2069 \(used by default\)/ }),
  ).toBeChecked();
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), `question ${theme}`).toEqual([]);
  }
  await question.getByRole('radio', { name: /^Style 2/ }).check();
  await question.getByRole('button', { name: 'Write the letter' }).click();

  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await expect(page.getByText('The letter is written in ⁨Style 2⁩.')).toBeVisible();
  const styleOf = (index: number) =>
    (
      JSON.parse((server.chats.at(index)!.body.messages as { content: string }[])[1]!.content) as {
        style: { tone: string };
      }
    ).style.tone;
  expect(styleOf(-1)).toBe('lively');

  // Another style writes only the letter again.
  const asked = server.chats.length;
  server.state.answers = [letter];
  await page.getByLabel('Style', { exact: true }).selectOption({ label: 'Style 1' });
  await page.getByRole('button', { name: 'Write the letter in this style' }).click();
  await expect(page.getByText('The letter is written in ⁨Style 1⁩.')).toBeVisible();
  expect(server.chats).toHaveLength(asked + 1);
  expect(styleOf(-1)).toBe('formal');
});
