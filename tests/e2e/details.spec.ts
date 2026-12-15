import { expect, test } from './app';
import { layoutProblems, showTheme, violationsOn } from './layout';

test('keeps Your details as the user types, page by page', async ({ launch }) => {
  const { page } = await launch();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your details');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Personal information');

  await page.getByRole('textbox', { name: 'First name' }).fill('Maya');
  await page.getByRole('button', { name: 'Add an email address' }).click();
  await expect(page.getByRole('heading', { name: 'Email 1' })).toBeFocused();
  await page.getByRole('textbox', { name: 'Email address' }).fill('maya@example.com');
  await expect(page.getByRole('heading', { name: 'maya@example.com' })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.api.personal.list()))
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'person',
          data: expect.objectContaining({ firstName: 'Maya' }),
        }),
        expect.objectContaining({
          kind: 'email',
          source: 'typed',
          data: { address: 'maya@example.com', primary: true },
        }),
      ]),
    );

  // A job with its months.
  await page
    .getByRole('navigation', { name: 'Pages of Your details' })
    .getByRole('button', { name: 'Employment history' })
    .click();
  await expect(page.getByRole('heading', { level: 2 })).toBeFocused();
  await page.getByRole('button', { name: 'Add a job' }).click();
  await page.getByRole('textbox', { name: 'Company' }).fill('Peachtree Valley Medical Center');
  const started = page.getByRole('group', { name: 'Started' });
  await started.getByLabel('Year').fill('2020');
  await started.getByLabel('Month').selectOption({ label: 'June' });
  await page
    .getByRole('group', { name: 'May they contact this employer?' })
    .getByLabel('No', { exact: true })
    .check();
  await expect
    .poll(
      async () =>
        (await page.evaluate(() => window.api.personal.list())).find((item) => item.kind === 'job')
          ?.data,
    )
    .toMatchObject({
      company: 'Peachtree Valley Medical Center',
      start: '2020-06',
      mayContact: 'no',
    });

  // Deleting asks first.
  await page.getByRole('button', { name: /^Delete Peachtree Valley Medical Center/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { name: 'Peachtree Valley Medical Center' })).toHaveCount(
    0,
  );
  await expect(page.getByRole('button', { name: 'Add a job' })).toBeFocused();
});

test('starts every demographic answer at "Decline to self-identify"', async ({ launch }) => {
  const { page } = await launch();
  await page.getByRole('button', { name: 'Your details' }).click();
  await page.getByRole('button', { name: 'Demographic questions' }).click();
  for (const label of ['Gender', 'Race or ethnicity', 'Disability status', 'Veteran status']) {
    await expect(page.getByLabel(label).locator('option:checked')).toHaveText(
      'Decline to self-identify',
    );
  }
  await expect(page.getByText(/never sends them to any AI model/)).toBeVisible();
});

test('refuses to keep an ID number', async ({ launch }) => {
  const { page } = await launch();
  await page.getByRole('button', { name: 'Your details' }).click();
  await page.getByRole('button', { name: 'Your own questions' }).click();
  await page.getByRole('button', { name: 'Add a question' }).click();
  await page.getByLabel('Question', { exact: true }).fill('Social Security number');
  await page.getByLabel('Your answer').fill('123-45-6789');
  await expect(page.getByRole('alert')).toContainText("Alex doesn't keep government ID numbers");
  await expect
    .poll(
      async () =>
        (await page.evaluate(() => window.api.personal.list())).find(
          (item) => item.kind === 'custom',
        )?.data,
    )
    .toEqual({ question: '', answer: '' });
});

for (const [name, extra] of [
  ['left to right', {}],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`Your details is accessible in ${name}`, async ({ launch }, info) => {
    const { page } = await launch(extra);
    await page.evaluate(async () => {
      await window.api.personal.add({
        kind: 'email',
        data: { address: 'maya@example.com', primary: true },
      });
      await window.api.personal.add({
        kind: 'job',
        data: { company: 'Peachtree', title: 'Nurse' } as never,
      });
    });
    await page.getByRole('navigation').first().getByRole('button').nth(3).click();
    for (const category of [0, 1, 8]) {
      await page.getByRole('navigation').nth(1).getByRole('button').nth(category).click();
      for (const theme of ['light', 'dark'] as const) {
        await showTheme(page, theme);
        expect(await violationsOn(page), `${category} ${theme}`).toEqual([]);
      }
      await page.screenshot({ path: info.outputPath(`details-${category}.png`), fullPage: true });
    }
    await page.evaluate(() => window.api.settings.set({ font_scale: 200 }));
    for (const category of [0, 1, 5]) {
      await page.getByRole('navigation').nth(1).getByRole('button').nth(category).click();
      expect(await layoutProblems(page), String(category)).toEqual([]);
    }
  });
}
