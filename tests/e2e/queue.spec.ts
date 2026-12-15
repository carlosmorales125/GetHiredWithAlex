import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { physicianJob } from '../fixtures/jobs/postings';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { expect, root, test } from './app';
import { showTheme, violationsOn } from './layout';

const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);
const CLINICS = ['Magnolia Family Clinic', 'Peach Grove Health', 'River Bend Medical'];
const postingAt = (company: string) =>
  [
    `Family Medicine Physician at ${company}, Macon, GA.`,
    'See patients of all ages in a busy outpatient clinic.',
    ...physicianJob.requirementsMust,
    'Nice to have: experience with electronic health records.',
  ].join('\n');
const jobAt = (company: string) => JSON.stringify({ ...physicianJob, company });
/** Nothing in the developer's resume fits a physician's job: Alex asks before writing. */
const noFit = JSON.stringify({
  requirements: [1, 2, 3, 4].map((number) => ({
    number,
    met: 'no',
    evidence: '',
    hard: number < 4,
  })),
  transferable: [],
});

let server: ModelServer;
test.beforeEach(async () => {
  server = await startModelServer();
});
test.afterEach(() => server.close());

/** Local models on the stand-in, and jobs that go as far as their documents. */
const env = (extra = {}) => ({
  ALEX_OLLAMA_URL: server.url,
  ALEX_QUEUE_BATCH: 'documents',
  ...extra,
});

async function addResume(page: Page) {
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('tab', { name: 'Paste a posting' }).click();
}

async function addPosting(page: Page, company: string) {
  await page.getByLabel('Text of the job posting').fill(postingAt(company));
  await page.getByRole('button', { name: 'Add this job' }).click();
  await expect(page.getByLabel('Text of the job posting')).toHaveValue('');
}

const queue = (page: Page) => page.getByRole('region', { name: 'Queue' });
const waitingFor = (page: Page) =>
  queue(page).getByRole('list').first().getByRole('heading', { level: 3 });

test('works on one job at a time, and lists the jobs that need the user, oldest first', async ({
  launch,
}) => {
  server.state.answers = [developer, ...CLINICS.flatMap((clinic) => [jobAt(clinic), noFit])];
  const { app, page } = await launch(env());
  await addResume(page);
  for (const clinic of CLINICS) await addPosting(page, clinic);

  await expect(queue(page).getByRole('heading', { name: 'Waiting for you (3)' })).toBeVisible({
    timeout: 30_000,
  });
  await expect(waitingFor(page)).toHaveText(Array(3).fill('Family Medicine Physician'));
  await expect(queue(page).getByText('Check whether this job is a match.')).toHaveCount(3);
  // The app's icon shows how many jobs wait for the user (no number badge on Windows).
  if (process.platform !== 'win32') {
    expect(await app.evaluate(({ app: alex }) => alex.getBadgeCount())).toBe(3);
  }
  await expect(
    queue(page).getByText('Alex has nothing to do until you add jobs or answer a question.'),
  ).toBeVisible();
  // Each job is read, then checked against the resume, before the next job is read.
  const asked = server.chats.map((chat) => {
    const text = JSON.stringify(chat.body);
    return CLINICS.find((name) => text.includes(name)) ?? 'other';
  });
  expect(asked).toEqual(['other', ...CLINICS.flatMap((clinic) => [clinic, 'other'])]);

  // Opening one goes to its question.
  await queue(page).getByRole('button', { name: 'Open Family Medicine Physician' }).first().click();
  await expect(page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
});

test('goes on after Alex was closed in the middle, and the jobs that need the user still wait', async ({
  launch,
}) => {
  server.state.answers = [
    developer,
    jobAt(CLINICS[0]!),
    noFit,
    'cut off',
    jobAt(CLINICS[1]!),
    noFit,
  ];
  const first = await launch(env());
  await addResume(first.page);
  await addPosting(first.page, CLINICS[0]!);
  await expect(queue(first.page).getByRole('heading', { name: 'Waiting for you (1)' })).toBeVisible(
    {
      timeout: 30_000,
    },
  );
  server.state.hangOn = CLINICS[1]!;
  await addPosting(first.page, CLINICS[1]!);
  await expect.poll(() => server.chats.length).toBe(4);
  const child = first.app.process();
  child.kill('SIGKILL');
  await expect.poll(() => child.signalCode).toBe('SIGKILL');

  server.state.hangOn = null;
  const { page } = await launch(env());
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await expect(queue(page).getByRole('heading', { name: 'Waiting for you (2)' })).toBeVisible({
    timeout: 30_000,
  });
  // The second posting was read again; the first job's question was never asked twice.
  expect(server.chats).toHaveLength(6);
});

test('the queue can be paused, and reordered with the keyboard', async ({ launch }) => {
  const { page } = await launch(env({ ALEX_QUEUE_BATCH: 'read' }));
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await queue(page).getByRole('button', { name: 'Pause' }).click();
  await expect(queue(page).getByText(/^The queue is paused/)).toBeVisible();
  await page.getByRole('tab', { name: 'Paste a posting' }).click();
  for (const clinic of CLINICS) await addPosting(page, clinic);
  const upNext = queue(page).getByRole('list').last();
  await expect(upNext.getByRole('listitem')).toHaveCount(3);

  // Each pasted posting is untitled until it is read; tell them apart by their order.
  const ids = await upNext
    .getByRole('listitem')
    .evaluateAll((items) => items.map((item) => item.querySelector('p')!.id));
  const down = upNext.locator(`#${ids[0]!.replace('-name', '-down')}`);
  await down.focus();
  await page.keyboard.press('Enter');
  const order = () =>
    upNext
      .getByRole('listitem')
      .evaluateAll((items) => items.map((item) => item.querySelector('p')!.id));
  await expect.poll(order).toEqual([ids[1], ids[0], ids[2]]);
  await expect(upNext.locator(`#${ids[0]!.replace('-name', '-down')}`)).toBeFocused();
  await expect(page.getByRole('status')).toHaveText(/moved down\.$/);

  // Nothing was read while the queue was paused.
  expect(server.chats).toHaveLength(0);
  await queue(page).getByRole('button', { name: 'Resume' }).click();
  await expect(queue(page).getByRole('button', { name: 'Pause' })).toBeVisible();
});

for (const [name, extra] of [
  ['left to right', {}],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`the queue is accessible, ${name}`, async ({ launch }) => {
    server.state.answers = [developer, jobAt(CLINICS[0]!), noFit];
    const { page } = await launch(env(extra));
    await addResume(page);
    await addPosting(page, CLINICS[0]!);
    await expect(queue(page).getByRole('heading', { level: 3 }).first()).toBeVisible({
      timeout: 30_000,
    });
    await queue(page).getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('tab', { name: 'Paste a posting' }).click();
    await addPosting(page, CLINICS[1]!);
    await addPosting(page, CLINICS[2]!);
    await expect(queue(page).getByRole('button', { name: 'Move down' })).toHaveCount(1);
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page)).toEqual([]);
    }
    // And its settings.
    await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('heading', { name: 'Queue' })).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page)).toEqual([]);
    }
  });
}

test('the queue holds as many jobs as Settings say, and can wait for the user after a start', async ({
  launch,
}) => {
  const first = await launch(env({ ALEX_QUEUE_BATCH: 'read' }));
  const { page } = first;
  await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).click();
  const most = page.getByLabel('Most jobs in the queue');
  await most.fill('1');
  await page.getByRole('radio', { name: 'Wait until I resume it' }).check();
  await expect
    .poll(() => page.evaluate(() => window.api.settings.get()))
    .toMatchObject({
      settings: { queue_max: 1, queue_on_start: 'ask' },
    });

  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await queue(page).getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('tab', { name: 'Paste a posting' }).click();
  await addPosting(page, CLINICS[0]!);
  await page.getByLabel('Text of the job posting').fill(postingAt(CLINICS[1]!));
  await page.getByRole('button', { name: 'Add this job' }).click();
  await expect(page.getByRole('status')).toHaveText(
    /^This posting wasn't added, because the queue is full\. It holds 1 job;/,
  );

  // Resumed before quitting: on the next start, Alex waits for the user all the same.
  await queue(page).getByRole('button', { name: 'Resume' }).click();
  await first.app.close();
  const next = await launch(env({ ALEX_QUEUE_BATCH: 'read' }));
  await next.page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await expect(queue(next.page).getByText(/^The queue is paused/)).toBeVisible();
});
