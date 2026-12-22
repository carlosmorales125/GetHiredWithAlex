import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from './app';
import { addApplications, STATES } from './sample';
import { showTheme, violationsOn } from './layout';

const rowsOf = (page: Page) => page.getByRole('table').getByRole('row');

test('lists every application with how it went, and opens each with its files', async ({
  launch,
  userData,
}) => {
  const { app, page } = await launch();
  await addApplications(app, userData);
  await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'History' })).toBeVisible();
  const week = page.getByRole('heading', { name: 'This week' }).locator('..');
  // Nothing spent on voice: no line for it.
  await expect(week).toContainText('Sent4');
  await expect(week).not.toContainText('Voice mode and Ask Alex');

  // A header row and one row for each application, newest first.
  await expect(rowsOf(page)).toHaveCount(STATES.length + 1);
  await expect(rowsOf(page).nth(1)).toContainText('Night Nurse');
  await expect(rowsOf(page).nth(1)).toContainText('Documents ready');
  await expect(rowsOf(page).nth(4)).toContainText('Offer');
  await expect(rowsOf(page).nth(6)).toContainText('Not a match');
  await expect(rowsOf(page).nth(1)).toContainText('$0.01');

  // Totals: all six started this week; four sent.
  await expect(week).toContainText('Started6');
  await expect(week).toContainText('Sent4');
  await expect(week).toContainText('$0.21');

  // Voice requests, on a line of their own: not in any application's cost.
  await app.evaluate(
    (_, at) =>
      globalThis.alexTest.database!.exec(
        `insert into llm_usage (run_id, task, provider, model, prompt_version, cost, created_at)
          values ('command-run', 'voice', 'openrouter', 'm', 'v1', 0.03, ${at});`,
      ),
    Date.now(),
  );
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'History' }).click();
  await expect(week).toContainText('Voice mode and Ask Alex$0.03');
  await expect(week).toContainText('Cost$0.21');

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
