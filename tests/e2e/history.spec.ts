import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ElectronApplication, Page } from '@playwright/test';
import { expect, test } from './app';
import { showTheme, violationsOn } from './layout';

/** One application in each state the user can see, newest first. */
const STATES = [
  ['documents_ready', 'Magnolia Family Clinic', 'Night Nurse'],
  ['submitted', 'Peach Grove Health', 'Day Nurse'],
  ['interviewing', 'River Bend Medical', 'Charge Nurse'],
  ['offer', 'Oak Hill Hospital', 'Nurse Educator'],
  ['rejected', '=HYPERLINK("http://example.com")', 'School Nurse'],
  ['not_a_match', 'Pine Street Clinic', 'Surgeon'],
] as const;

const quote = (text: string) => `'${text.replaceAll("'", "''")}'`;

/** Puts the applications straight into Alex's database, as if Alex had made them. */
async function addApplications(app: ElectronApplication, userData: string) {
  const now = Date.now();
  const sql = STATES.map(([status, company, title], index) => {
    const job = crypto.randomUUID();
    const application = crypto.randomUUID();
    const time = now - index * 60_000;
    const files = JSON.stringify({
      folder: join(userData, 'files', title),
      files: [
        {
          kind: 'resume',
          format: 'pdf',
          path: join(userData, 'files', title, `${title} resume.pdf`),
        },
        {
          kind: 'letter',
          format: 'docx',
          path: join(userData, 'files', title, `${title} letter.docx`),
        },
      ],
    });
    const structured = JSON.stringify({
      company,
      title,
      location: 'Macon, GA',
      employmentType: '',
      responsibilities: [],
      requirementsMust: ['Active nursing license'],
      requirementsNice: [],
      keywords: [],
      questions: [],
      language: 'en',
    });
    const sent = ['submitted', 'interviewing', 'offer', 'rejected'].includes(status) ? time : null;
    return `
      insert into jobs (id, url, page_json, structured_json, problem, run_id, batch, created_at, updated_at)
        values (${quote(job)}, null, null, ${quote(structured)}, null, null, 'read', ${time}, ${time});
      insert into applications (id, job_id, status, language, files_json, submitted_at, created_at, updated_at)
        values (${quote(application)}, ${quote(job)}, ${quote(status)}, 'en',
          ${status === 'not_a_match' ? 'null' : quote(files)}, ${sent ?? 'null'}, ${time}, ${time});
      insert into llm_usage (run_id, task, provider, model, prompt_version, cost, created_at)
        values (${quote(application)}, 'resume', 'openrouter', 'm', 'v1', ${(index + 1) / 100}, ${time});`;
  }).join('\n');
  await app.evaluate((_, statements) => globalThis.alexTest.database!.exec(statements), sql);
  // The page shows what it was told before; it reads everything again on a reload.
  const page = await app.firstWindow();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

const rowsOf = (page: Page) => page.getByRole('table').getByRole('row');

test('lists every application with how it went, and opens each with its files', async ({
  launch,
  userData,
}) => {
  const { app, page } = await launch();
  await addApplications(app, userData);
  await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'History' })).toBeVisible();

  // A header row and one row for each application, newest first.
  await expect(rowsOf(page)).toHaveCount(STATES.length + 1);
  await expect(rowsOf(page).nth(1)).toContainText('Night Nurse');
  await expect(rowsOf(page).nth(1)).toContainText('Documents ready');
  await expect(rowsOf(page).nth(4)).toContainText('Offer');
  await expect(rowsOf(page).nth(6)).toContainText('Not a match');
  await expect(rowsOf(page).nth(1)).toContainText('$0.01');

  // Totals: all six started this week; four sent.
  const week = page.getByRole('heading', { name: 'This week' }).locator('..');
  await expect(week).toContainText('Started6');
  await expect(week).toContainText('Sent4');
  await expect(week).toContainText('$0.21');

  // Filter and search.
  await page.getByLabel('Show').selectOption({ label: 'Interviewing' });
  await expect(rowsOf(page)).toHaveCount(2);
  await expect(page.getByText('Showing 1 of 6')).toBeVisible();
  await page.getByLabel('Show').selectOption({ label: 'All applications' });
  await page.getByLabel('Search by job or company').fill('peach');
  await expect(rowsOf(page)).toHaveCount(2);
  await expect(rowsOf(page).nth(1)).toContainText('Day Nurse');
  await page.getByLabel('Search by job or company').fill('');

  // Each application that has files opens with them.
  for (const [status, , title] of STATES) {
    await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
    await page.getByRole('button', { name: title, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    if (status === 'not_a_match') continue;
    await expect(page.getByText(`${title} resume.pdf`)).toBeVisible();
    await expect(page.getByText(`${title} letter.docx`)).toBeVisible();
  }
});

test('the user sets how it went and keeps notes', async ({ launch, userData }) => {
  const { app, page } = await launch();
  await addApplications(app, userData);
  await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
  await page.getByRole('button', { name: 'Day Nurse', exact: true }).click();
  await page.getByLabel('Status').selectOption({ label: 'Interviewing' });
  await expect(page.getByRole('status')).toHaveText('Status changed to Interviewing.');
  await page.getByLabel('Notes').fill('Spoke with the nurse manager on Monday.');
  // Saved as the user types: still there after leaving and coming back.
  await page.getByRole('button', { name: 'All jobs' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
  await expect(rowsOf(page).nth(2)).toContainText('Interviewing');
  await page.getByRole('button', { name: 'Day Nurse', exact: true }).click();
  await expect(page.getByLabel('Notes')).toHaveValue('Spoke with the nurse manager on Monday.');
});

test('saves the list as a CSV that spreadsheets read safely', async ({ launch, userData }) => {
  const { app, page } = await launch();
  await addApplications(app, userData);
  const file = join(userData, 'list.csv');
  await app.evaluate(({ dialog }, path) => {
    dialog.showSaveDialog = () => Promise.resolve({ canceled: false, filePath: path });
  }, file);
  await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
  await page.getByRole('button', { name: 'Save as a spreadsheet (CSV)' }).click();
  await expect(page.getByRole('status')).toHaveText('The list is saved.');

  const bytes = readFileSync(file);
  expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  const lines = bytes.subarray(3).toString('utf8').split('\r\n');
  expect(lines[0]).toBe('"Job","Company","Status","Started","Sent","Cost (US dollars)","Notes"');
  expect(lines).toHaveLength(STATES.length + 2);
  // A company name can't become a formula in the user's spreadsheet.
  expect(lines.find((line) => line.startsWith('"School Nurse"'))).toContain(
    `"'=HYPERLINK(""http://example.com"")"`,
  );
});

for (const [name, extra] of [
  ['left to right', {}],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`History and the tracking of an application are accessible, ${name}`, async ({
    launch,
    userData,
  }) => {
    const { app, page } = await launch(extra);
    await addApplications(app, userData);
    await page
      .getByRole('navigation')
      .getByRole('button', { name: /History|yrotsiH/ })
      .click();
    await expect(page.getByRole('table')).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page)).toEqual([]);
    }
    await page.getByRole('table').getByRole('button').first().click();
    await expect(page.getByRole('combobox').first()).toBeVisible();
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page)).toEqual([]);
    }
  });
}
