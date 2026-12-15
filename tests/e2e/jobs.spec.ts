import type { Page } from '@playwright/test';
import { boards } from '../fixtures/jobs/boards';
import { startJobSite, type JobSite } from '../fixtures/job-site';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { expect, resize, test } from './app';
import { layoutProblems, showTheme, violationsOn } from './layout';

const nurse = {
  company: 'Peachtree Valley Hospital',
  title: 'Night Nurse',
  location: 'Atlanta',
  employmentType: '',
  responsibilities: ['You care for patients on the night shift'],
  requirementsMust: ['Active RN license', 'Two years in emergency care', 'Fluent Klingon'],
  requirementsNice: [],
  keywords: ['RN license', 'emergency care'],
  questions: [],
  language: 'en',
};
const { answer: engineer, json: lever } = boards.lever;
const posting = `Backend Engineer\n${lever.description}\n${lever.lists.map((l) => l.content).join('\n')}`;

let server: ModelServer;
let site: JobSite;
test.beforeEach(async () => {
  server = await startModelServer();
  server.state.answers = [JSON.stringify(nurse)];
  site = await startJobSite();
});
test.afterEach(async () => {
  await server.close();
  await site.close();
});

const local = (extra = {}) => ({ ALEX_OLLAMA_URL: server.url, ALEX_PRIVATE_PAGES: '1', ...extra });
const useLocalModel = (page: Page) =>
  page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
const openJobs = (page: Page) =>
  page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
async function addLinks(page: Page, ...links: string[]) {
  await page.getByLabel('Links to job postings').fill(links.join('\n'));
  await page.getByRole('button', { name: 'Add jobs' }).click();
}
async function addText(page: Page, text: string) {
  await page.getByRole('tab', { name: 'Paste a posting' }).click();
  await page.getByLabel('Text of the job posting').fill(text);
  await page.getByRole('button', { name: 'Add this job' }).click();
}
const list = (page: Page) => page.getByRole('group', { name: 'Your jobs' });

test('reads a job from its link, and keeps what the user changes', async ({ launch }, info) => {
  const first = await launch(local());
  const { page } = first;
  await useLocalModel(page);
  await openJobs(page);
  await expect(page.getByText(/sorts the posting with llama3.2.*, on your computer/)).toBeVisible();
  await addLinks(page, `${site.url}/plain`);
  await expect(list(page).getByText('Ready', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Night Nurse is ready.');
  await expect(list(page)).toContainText('Peachtree Valley Hospital, Atlanta');
  await page.screenshot({ path: info.outputPath('jobs.png'), fullPage: true });

  await page.getByRole('button', { name: 'View and edit Night Nurse' }).click();
  await expect(page).toHaveTitle('Night Nurse – Alex');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByText('The posting is in English.')).toBeVisible();
  const needs = page.getByRole('group', { name: 'You need' });
  await expect(needs.getByRole('textbox')).toHaveCount(2);
  await expect(needs.getByRole('textbox', { name: 'Requirement 1' })).toHaveValue(
    'Active RN license',
  );
  await needs.getByRole('button', { name: 'Add a requirement' }).click();
  await page.keyboard.type('Weekend shifts');
  await page.screenshot({ path: info.outputPath('job.png'), fullPage: true });
  await page.getByRole('button', { name: 'All jobs' }).click();
  expect(first.consoleErrors).toEqual([]);
  await first.app.close();

  const { page: again } = await launch(local());
  await openJobs(again);
  await again.getByRole('button', { name: 'View and edit Night Nurse' }).click();
  await expect(again.getByRole('textbox', { name: 'Requirement 3' })).toHaveValue('Weekend shifts');
});

test('works through several links, and says which ones it did not add', async ({ launch }) => {
  const { page } = await launch(local());
  await useLocalModel(page);
  await openJobs(page);
  await addLinks(page, `${site.url}/plain`, 'nurse jobs', `${site.url}/data`);
  await expect(page.getByText("This isn't a web address.", { exact: false })).toBeVisible();
  await expect(page.getByLabel('Links to job postings')).toHaveValue('nurse jobs');
  await expect(list(page).getByText('Ready', { exact: true })).toHaveCount(2);
  await expect(list(page).getByText('This looks like another job in your list.')).toHaveCount(1);

  await addLinks(page, `${site.url}/plain?utm_source=mail`);
  await expect(page.getByText('This job is in your list already:')).toBeVisible();
  await page.getByRole('button', { name: 'Add anyway' }).click();
  await expect(list(page).getByRole('listitem')).toHaveCount(3);
  // The button is gone, so the focus needs a new place.
  await expect(page.getByLabel('Links to job postings')).toBeFocused();
});

test('offers to paste the text when a page cannot be read', async ({ launch }) => {
  const { page } = await launch(local());
  await useLocalModel(page);
  await openJobs(page);
  await addLinks(page, `${site.url}/robot`);
  await expect(list(page).getByText("doesn't let Alex read the page")).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(/^Alex couldn't read 127\.0\.0\.1/);
  expect(server.chats).toEqual([]);

  await list(page)
    .getByRole('button', { name: /^Paste the text/ })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Text of the job posting').fill(posting);
  server.state.answers = [JSON.stringify({ ...engineer, title: 'Backend Engineer' })];
  await dialog.getByRole('button', { name: 'Use this text' }).click();
  await expect(page.getByRole('button', { name: 'View and edit Backend Engineer' })).toBeVisible();
});

test('pasting works without opening any page', async ({ launch }) => {
  const { page } = await launch(local());
  await useLocalModel(page);
  await openJobs(page);
  server.state.answers = [JSON.stringify({ ...engineer, title: 'Backend Engineer' })];
  await addText(page, posting);
  await expect(page.getByRole('button', { name: 'View and edit Backend Engineer' })).toBeVisible();
  expect(site.hits).toEqual([]);
  await expect(page.getByLabel('Text of the job posting')).toHaveValue('');
  await addText(page, posting);
  await expect(page.getByText('This posting is in your list already.')).toBeVisible();
  await expect(list(page).getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Add anyway' }).click();
  await expect(list(page).getByRole('listitem')).toHaveCount(2);
  await expect(page.getByLabel('Text of the job posting')).toBeFocused();
});

test('without a model, the user can fill in a job and delete it', async ({ launch }) => {
  const { page } = await launch({ ALEX_PRIVATE_PAGES: '1' });
  await openJobs(page);
  await expect(page.getByText('No AI model is set up yet.', { exact: false })).toBeVisible();
  await addLinks(page, `${site.url}/data`);
  await expect(list(page).getByText('No model is set up for this task.')).toBeVisible();
  await page.getByRole('button', { name: 'Fill it in yourself Night Nurse' }).click();
  await expect(page.getByLabel('Company')).toHaveValue('Peachtree Valley Hospital');
  await page.getByLabel('Job title').fill('Head Nurse');
  await page.getByRole('button', { name: 'All jobs' }).click();
  await page.getByRole('button', { name: 'Delete Head Nurse' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No jobs yet.')).toBeVisible();
  await expect(list(page)).toBeFocused();
});

test('a job can be stopped while the page or the model is slow', async ({ launch }) => {
  const { page } = await launch(local());
  await useLocalModel(page);
  await openJobs(page);
  await addLinks(page, `${site.url}/slow`);
  await page.getByRole('button', { name: /^Stop/ }).click();
  await expect(list(page).getByText('Alex stopped before this job was finished.')).toBeVisible();
  await page.getByRole('button', { name: /^Fill it in yourself/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  // Alex didn't read it, so there is nothing to announce.
  await expect(page.getByRole('status')).not.toContainText('ready');
});

test('says what is wrong with an empty paste', async ({ launch }) => {
  const { page } = await launch(local());
  await openJobs(page);
  await addLinks(page, '   ');
  const links = page.getByLabel('Links to job postings');
  await expect(links).toHaveJSProperty('validationMessage', 'Type or paste at least one link.');
  await addText(page, ' \n ');
  await expect(page.getByLabel('Text of the job posting')).toHaveJSProperty(
    'validationMessage',
    'Paste the text of the posting.',
  );
  await expect(page.getByText('No jobs yet.')).toBeVisible();
});

for (const [name, extra] of [
  ['left to right', {}],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`the job screens are accessible and fit, ${name}`, async ({ launch }, info) => {
    const { app, page } = await launch(local(extra));
    await useLocalModel(page);
    await page.evaluate(
      async ([plain, robot]) => {
        await window.api.jobs.addLinks({ links: [plain!, robot!], again: false, batch: 'read' });
      },
      [`${site.url}/plain`, `${site.url}/robot`],
    );
    await expect
      .poll(() => page.evaluate(async () => (await window.api.jobs.list())[1]?.problem))
      .toBe('blocked');
    const [id] = await page.evaluate(async () => (await window.api.jobs.list()).map((j) => j.id));
    await page.locator('nav button').nth(1).click();
    const check = async (screen: string) => {
      for (const theme of ['light', 'dark'] as const) {
        await showTheme(page, theme);
        expect(await violationsOn(page), `${screen} ${theme}`).toEqual([]);
        await page.screenshot({ path: info.outputPath(`${screen}-${theme}.png`), fullPage: true });
      }
      for (const width of [1100, 480]) {
        await resize(app, width, 800);
        for (const font_scale of [100, 200]) {
          await page.evaluate(
            (scale) => window.api.settings.set({ font_scale: scale }),
            font_scale,
          );
          await expect
            .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
            .toBe(`${(16 * font_scale) / 100}px`);
          expect(await layoutProblems(page), `${screen} ${width} ${font_scale}`).toEqual([]);
        }
        await page.evaluate(() => window.api.settings.set({ font_scale: 100 }));
      }
    };
    const direction = name === 'left to right' ? 'ltr' : 'rtl';
    const directions = await page
      .locator('main form, main [role=tab], main h2, main li')
      .evaluateAll((all) => all.map((element) => getComputedStyle(element).direction));
    expect(new Set(directions)).toEqual(new Set([direction]));
    await check('list');
    await page.getByRole('tab').nth(1).click();
    await check('paste');
    await page.locator(`[data-job="${id}"] button`, { hasText: 'View and edit' }).click();
    await expect(page.locator('h1')).toHaveText('Night Nurse');
    await check('editor');
  });
}
