import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { expect, resize, root, test } from './app';
import { layoutProblems } from './layout';

const fixture = (name: string) => join(root, 'tests/fixtures/resumes', name);
const answerIn = (name: string) =>
  (JSON.parse(readFileSync(fixture(name), 'utf8')) as { answer: { work: unknown[] } }).answer;
const recorded = answerIn('nurse.recorded.json');
const nurse = JSON.stringify(recorded);

let server: ModelServer;
test.beforeEach(async () => {
  server = await startModelServer();
  server.state.answers = [nurse];
});
test.afterEach(() => server.close());

const local = () => ({ ALEX_OLLAMA_URL: server.url });
const violationsOn = async (page: Page) =>
  (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations;
const useLocalModel = (page: Page) =>
  page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
const openResumes = (page: Page) =>
  page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
const choose = (page: Page, ...names: string[]) =>
  page.locator('input[type=file]').setInputFiles(names.map(fixture));
/** Two finished resumes: "nurse" is the default, "developer" isn't. */
async function withTwoResumes(page: Page) {
  server.state.answers = [nurse, JSON.stringify(answerIn('developer.json'))];
  await useLocalModel(page);
  await openResumes(page);
  await choose(page, 'nurse.pdf', 'developer.docx');
  await expect(page.getByText(/^Ready/)).toHaveCount(2);
}

test('reads a resume, and keeps what the user changes', async ({ launch }, info) => {
  const first = await launch(local());
  const { page } = first;
  await useLocalModel(page);
  await openResumes(page);
  await expect(page.getByText(/reads them with llama3.2.*, on your computer/)).toBeVisible();
  await choose(page, 'nurse.pdf');
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('nurse is ready.');
  await page.screenshot({ path: info.outputPath('list.png'), fullPage: true });

  // The model never saw who this is.
  const sent = JSON.stringify(server.chats);
  expect(sent).toContain('Peachtree Valley');
  const { basics } = await page.evaluate(async () => {
    const [resume] = await window.api.resumes.list();
    return (await window.api.resumes.get(resume!.id))!.resume!;
  });
  for (const detail of [basics.name, basics.email, basics.phone]) {
    expect(detail).not.toBe('');
    expect(sent).not.toContain(detail);
  }

  await page.getByRole('button', { name: 'Edit nurse' }).click();
  await expect(page).toHaveTitle('nurse – Alex');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByLabel('Full name')).toHaveValue(basics.name);
  await page.getByLabel('Professional title').fill('Senior nurse');

  const job = page.getByRole('group', { name: 'Job 1' });
  await job.getByRole('button', { name: 'Add a point' }).click();
  await expect(job.getByRole('textbox', { name: 'Point 4' })).toBeFocused();
  await page.keyboard.type('Wrote the night shift handbook.');
  await job.getByRole('button', { name: 'Move up Point 4' }).click();
  await expect(job.getByRole('button', { name: 'Move up Point 3' })).toBeFocused();
  await expect(job.getByRole('textbox', { name: 'Point 3' })).toHaveValue(
    'Wrote the night shift handbook.',
  );

  await job.getByRole('button', { name: 'Remove Point 1' }).click();
  await expect(job.getByRole('button', { name: 'Undo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(job.getByRole('textbox', { name: 'Point 1' })).toBeFocused();
  await expect(job.getByRole('textbox', { name: 'Point 1' })).toHaveValue(/Lead a team of 9/);
  await page.getByRole('button', { name: 'Remove Job 2' }).click();
  await page.screenshot({ path: info.outputPath('editor.png'), fullPage: true });
  // Closing right after a change must not lose it.
  await page.getByLabel('Location').first().fill('Macon');
  await page.getByRole('button', { name: 'All resumes' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Resumes');
  expect(first.consoleErrors).toEqual([]);
  await first.app.close();

  const second = await launch(local());
  await openResumes(second.page);
  await second.page.getByRole('button', { name: 'Edit nurse' }).click();
  await expect(second.page.getByLabel('Professional title')).toHaveValue('Senior nurse');
  await expect(second.page.getByLabel('Location').first()).toHaveValue('Macon');
  await expect(second.page.getByRole('textbox', { name: 'Point 3' }).first()).toHaveValue(
    /night shift handbook/,
  );
  await expect(second.page.getByRole('group', { name: 'Job 2' })).toHaveCount(0);
});

test('saves the last change when the window closes', async ({ launch }) => {
  const first = await launch(local());
  await useLocalModel(first.page);
  await openResumes(first.page);
  await choose(first.page, 'nurse.pdf');
  await first.page.getByRole('button', { name: 'Edit nurse' }).click();
  await first.page.getByLabel('Professional title').fill('Last words');
  await first.app.close();

  const { page } = await launch(local());
  await openResumes(page);
  await page.getByRole('button', { name: 'Edit nurse' }).click();
  await expect(page.getByLabel('Professional title')).toHaveValue('Last words');
});

test('renames, duplicates, deletes, and asks for a new default', async ({ launch }) => {
  const { page } = await launch(local());
  await withTwoResumes(page);

  await page.getByRole('button', { name: 'Rename developer' }).click();
  const rename = page.getByRole('dialog', { name: 'Rename this resume' });
  await expect(rename.getByLabel('Name')).toBeFocused();
  await rename.getByLabel('Name').fill('Backend jobs');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Backend jobs' })).toBeVisible();

  await page.getByRole('button', { name: 'Duplicate nurse' }).click();
  await expect(page.getByRole('heading', { name: 'nurse (2)' })).toBeVisible();
  // Let go of the copy again, which asks for nothing else.
  await page.getByRole('button', { name: 'Delete nurse (2)' }).click();
  const deleteCopy = page.getByRole('dialog', { name: 'Delete “nurse (2)”?' });
  await expect(deleteCopy.getByRole('combobox')).toHaveCount(0);
  await deleteCopy.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { name: 'nurse (2)' })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Your resumes' })).toBeFocused();

  // The same list is in Settings.
  await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: /^Delete nurse/ }).click();
  const deleteDefault = page.getByRole('dialog', { name: 'Delete “nurse”?' });
  await expect(deleteDefault.getByLabel('Resume to use as the default instead')).toHaveValue(/.+/);
  await deleteDefault.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { name: 'nurse', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Make default' })).toHaveCount(0);
  await expect(page.getByText('Default', { exact: true })).toBeVisible();
});

test('without a model, the user can fill in a resume by hand', async ({ launch }) => {
  const { page } = await launch();
  await openResumes(page);
  await expect(page.getByText(/No AI model is set up yet/)).toBeVisible();
  await choose(page, 'teacher-es.txt');
  await expect(page.getByText(/No model is set up for this task/)).toBeVisible();
  await page.getByRole('button', { name: 'Fill it in yourself teacher-es' }).click();
  await expect(page.getByLabel('Full name')).not.toHaveValue('');
  await page.getByRole('button', { name: 'Add a school' }).click();
  await expect(page.getByLabel('School', { exact: true })).toBeFocused();
});

test('can be stopped, and tried again', async ({ launch }) => {
  server.state.hang = true;
  const { page } = await launch(local());
  await useLocalModel(page);
  await openResumes(page);
  await choose(page, 'nurse.pdf');
  await page.getByRole('button', { name: 'Stop nurse' }).click();
  await expect(page.getByText('Alex stopped before this resume was finished.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'nurse' })).toBeFocused();
  server.state.hang = false;
  await page.getByRole('button', { name: 'Try again nurse' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
});

test('says which files it could not open, and takes dropped files', async ({ launch }) => {
  const { page } = await launch(local());
  await useLocalModel(page);
  await openResumes(page);
  const drop = async (name: string, content: string) => {
    const files = await page.evaluateHandle(
      ([fileName, text]) => {
        const transfer = new DataTransfer();
        transfer.items.add(new File([text!], fileName!));
        return transfer;
      },
      [name, content],
    );
    await page.dispatchEvent('body', 'drop', { dataTransfer: files });
  };
  await drop('holiday.png', 'not a picture');
  await expect(
    page.getByText(/holiday.png: Alex can't open this kind of file/).first(),
  ).toBeVisible();
  await drop('cv.txt', readFileSync(fixture('teacher-es.txt'), 'utf8'));
  await expect(page.getByRole('heading', { name: 'cv' })).toBeVisible();
  await expect(page.getByText(/holiday.png/)).toHaveCount(0);
});

test('shows what to compare with the original', async ({ launch }) => {
  const answer = structuredClone(recorded);
  answer.work.pop();
  server.state.answers = [JSON.stringify(answer)];
  const { page } = await launch(local());
  await useLocalModel(page);
  await openResumes(page);
  await choose(page, 'nurse.pdf');
  await expect(page.getByText(/Ready, with \d+ things to check/)).toBeVisible();
  await page.getByRole('button', { name: 'Edit nurse' }).click();
  const checks = page.getByRole('region', { name: 'Please check' });
  await expect(checks.getByText(/Riverbend Community Hospital/)).toBeVisible();
  await checks.getByRole('button', { name: "I've checked these" }).click();
  await expect(checks).toHaveCount(0);
  await page.getByRole('button', { name: 'All resumes' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
});

for (const direction of ['ltr', 'rtl'] as const) {
  test(`is accessible and fits in ${direction}`, async ({ launch }, info) => {
    const { app, page } = await launch({
      ...local(),
      ...(direction === 'rtl' ? { ALEX_PSEUDO_RTL: '1' } : {}),
    });
    server.state.answers = [nurse];
    await useLocalModel(page);
    await page.locator('nav button').nth(1).click();
    await choose(page, 'nurse.pdf');
    const edit = page.locator('main li button').first();
    await expect(page.locator('main li .text-success')).toBeVisible();

    for (const place of ['list', 'editor']) {
      if (place === 'editor') await edit.click();
      await expect(page.locator('h2').first()).toBeVisible();
      for (const theme of ['light', 'dark'] as const) {
        await page.evaluate((value) => window.api.settings.set({ theme: value }), theme);
        await expect
          .poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
          .toBe(theme === 'dark');
        expect(await violationsOn(page)).toEqual([]);
        await page.screenshot({
          path: info.outputPath(`${place}-${theme}.png`),
          fullPage: true,
        });
      }
      await resize(app, 960, 640);
      await page.evaluate(() => window.api.settings.set({ font_scale: 200 }));
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
        .toBe('32px');
      expect(await layoutProblems(page)).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${place}-200.png`), fullPage: true });
      await page.evaluate(() => window.api.settings.set({ font_scale: 100 }));
    }
  });
}
