import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startModelServer } from '../fixtures/local-server';
import { expect, root, test } from './app';
import { layoutProblems, showTheme, violationsOn } from './layout';

const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);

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
      await window.api.answers.save({ question: 'Why us?', answer: 'The mission.', company: null });
      await window.api.personal.add({
        kind: 'email',
        data: { address: 'maya@example.com', primary: true },
      });
      await window.api.personal.add({
        kind: 'job',
        data: { company: 'Peachtree', title: 'Nurse' } as never,
      });
      await window.api.personal.add({
        kind: 'answer',
        data: { question: 'Tell us about yourself.', answer: '' },
      });
    });
    // Your details, by place: in right to left its name is shown backwards.
    await page.getByRole('navigation').first().getByRole('button').nth(4).click();
    for (const category of [0, 1, 7, 8, 10]) {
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

test('takes details from a resume only once the user agrees', async ({ launch }) => {
  const server = await startModelServer();
  try {
    const { page } = await launch({ ALEX_OLLAMA_URL: server.url });
    await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
    server.state.answers = [developer];
    await page.evaluate(
      async (data) => window.api.resumes.import({ name: 'dev.docx', data: new Uint8Array(data) }),
      [...readFileSync(join(root, 'tests/fixtures/resumes/developer.docx'))],
    );
    await expect
      .poll(() => page.evaluate(async () => (await window.api.resumes.list())[0]?.ready))
      .toBe(true);

    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('button', { name: 'Your details' })
      .click();
    await page.getByText('Take details from a resume').click();
    const found = page.getByRole('group', { name: 'Found in \u2068dev\u2069' });
    await expect(
      found.getByRole('checkbox', {
        name: 'Job: \u2068Senior Software Engineer, Lantern Freight Systems\u2069',
      }),
    ).toBeChecked();
    await found.getByRole('checkbox', { name: 'Skill: \u2068Terraform\u2069' }).uncheck();
    await page.getByRole('button', { name: 'Add the chosen details' }).click();
    await expect(
      page.getByRole('status').filter({ hasText: /^Added \d+ details to Your details\.$/ }),
    ).toBeAttached();

    // What is left is only what the user didn't choose.
    await expect(found.getByRole('checkbox')).toHaveCount(1);
    await expect(
      found.getByRole('checkbox', { name: 'Skill: \u2068Terraform\u2069' }),
    ).not.toBeChecked();
    const kept = await page.evaluate(() => window.api.personal.list());
    expect(kept.filter((item) => item.kind === 'job')).toHaveLength(2);
    expect(
      kept.some(
        (item) => item.kind === 'skill' && (item.data as { name: string }).name === 'Terraform',
      ),
    ).toBe(false);
    await page.getByRole('button', { name: 'Employment history' }).click();
    await expect(page.getByText('From the resume \u2068dev\u2069').first()).toBeVisible();
  } finally {
    await server.close();
  }
});

test('keeps saved answers, found by search', async ({ launch }) => {
  const { page } = await launch();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Your details' })
    .click();
  await page.getByRole('button', { name: 'Saved answers' }).click();
  await expect(page.getByText('No saved answers yet.', { exact: false })).toBeVisible();

  const add = page.getByRole('region', { name: 'Add an answer' });
  await add.getByRole('textbox', { name: 'Question' }).fill('Why do you want to work here?');
  await add.getByRole('textbox', { name: 'Your answer' }).fill('The mission matters to me.');
  await add.getByRole('textbox', { name: /^Only for this company/ }).fill('Stripe');
  await add.getByRole('button', { name: 'Save the answer' }).click();
  await expect(add.getByRole('textbox', { name: 'Question' })).toHaveValue('');
  await add.getByRole('textbox', { name: 'Question' }).fill('Are you willing to travel?');
  await add.getByRole('textbox', { name: 'Your answer' }).fill('Up to a week each month.');
  await add.getByRole('button', { name: 'Save the answer' }).click();

  const saved = page.getByRole('region', { name: 'Your saved answers' });
  await expect(saved.getByRole('article')).toHaveCount(2);
  await page.getByRole('searchbox', { name: 'Search saved answers' }).fill('travel');
  await expect(saved.getByRole('article')).toHaveCount(1);
  await expect(
    page.getByRole('status').filter({ hasText: 'Showing 1 of 2 answers.' }),
  ).toBeAttached();

  // Changes save as the user types.
  const travel = saved.getByRole('article', { name: 'Are you willing to travel?' });
  await travel.getByRole('textbox', { name: 'Your answer' }).fill('Up to two weeks each month.');
  await expect
    .poll(async () =>
      (await page.evaluate(() => window.api.answers.list())).map((one) => one.answer).sort(),
    )
    .toEqual(['The mission matters to me.', 'Up to two weeks each month.']);
  expect(
    (await page.evaluate(() => window.api.answers.list())).find((one) => one.company)?.company,
  ).toBe('Stripe');

  await travel.getByRole('button', { name: /^Delete/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(add.getByRole('textbox', { name: 'Question' })).toBeFocused();
  await page.getByRole('searchbox', { name: 'Search saved answers' }).fill('');
  await expect(saved.getByRole('article')).toHaveCount(1);
});

test('refuses to save an answer with a password', async ({ launch }) => {
  const { page } = await launch();
  await page.getByRole('button', { name: 'Your details' }).click();
  await page.getByRole('button', { name: 'Saved answers' }).click();
  const add = page.getByRole('region', { name: 'Add an answer' });
  await add.getByRole('textbox', { name: 'Question' }).fill('Create a password');
  await add.getByRole('textbox', { name: 'Your answer' }).fill('hunter2');
  await add.getByRole('button', { name: 'Save the answer' }).click();
  await expect(page.getByRole('alert')).toContainText("Alex doesn't keep government ID numbers");
  expect(await page.evaluate(() => window.api.answers.list())).toEqual([]);
});

test('drafts an open-ended answer with Alex, used only once the user agrees', async ({
  launch,
}) => {
  const server = await startModelServer();
  try {
    const { page } = await launch({ ALEX_OLLAMA_URL: server.url });
    await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
    server.state.answers = [
      JSON.stringify({ answer: 'I like building tools that people rely on every day.' }),
    ];
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('button', { name: 'Your details' })
      .click();
    await page.getByRole('button', { name: 'Open-ended answers' }).click();
    await page.getByRole('button', { name: 'Add an answer' }).click();
    const card = page.getByRole('article').last();
    const draft = card.getByRole('button', { name: 'Draft with Alex' });
    await expect(draft).toBeDisabled();
    await card.getByRole('textbox', { name: 'Question' }).fill('Why do you enjoy your work?');
    await draft.click();

    const ready = card.getByRole('region', { name: "Alex's draft" });
    await expect(ready).toContainText('I like building tools that people rely on every day.');
    await expect(card.getByRole('textbox', { name: 'Your answer' })).toHaveValue('');
    for (const theme of ['light', 'dark'] as const) {
      await showTheme(page, theme);
      expect(await violationsOn(page), theme).toEqual([]);
    }
    await ready.getByRole('button', { name: 'Use this draft' }).click();
    const answer = card.getByRole('textbox', { name: 'Your answer' });
    await expect(answer).toHaveValue('I like building tools that people rely on every day.');
    await expect(answer).toBeFocused();
    await expect(ready).toBeHidden();
    await expect
      .poll(() =>
        page.evaluate(async () =>
          (await window.api.personal.list()).flatMap((item) =>
            item.kind === 'answer' ? [item.data] : [],
          ),
        ),
      )
      .toEqual([
        {
          question: 'Why do you enjoy your work?',
          answer: 'I like building tools that people rely on every day.',
        },
      ]);
    await expect
      .poll(() => page.evaluate(async () => (await window.api.harness.runs()).length))
      .toBe(0);
  } finally {
    await server.close();
  }
});
