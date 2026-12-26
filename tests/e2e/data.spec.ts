import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import JSZip from 'jszip';
import { expect, test } from './app';
import { showTheme, violationsOn } from './layout';

const saveAnswer = (page: Page) =>
  page.evaluate(() =>
    window.api.answers.save({
      question: 'Why do you want this job?',
      answer: 'I like it',
      company: null,
    }),
  );

test('exports all data to a file the user picks', async ({ launch, userData }) => {
  const { app, page } = await launch();
  await saveAnswer(page);
  mkdirSync(join(userData, 'files', 'Acme Nurse'), { recursive: true });
  writeFileSync(join(userData, 'files', 'Acme Nurse', 'Resume.pdf'), 'pdf');
  const path = join(userData, 'export.zip');
  await app.evaluate(({ dialog }, path) => {
    dialog.showSaveDialog = () => Promise.resolve({ canceled: false, filePath: path });
  }, path);

  await page.getByRole('button', { name: 'Settings' }).click();
  const section = page.getByRole('region', { name: 'Your data' });
  for (const theme of ['light', 'dark'] as const) {
    await section.scrollIntoViewIfNeeded();
    await showTheme(page, theme);
    expect(await violationsOn(page)).toEqual([]);
  }
  await section.getByRole('button', { name: 'Export all data' }).click();
  await expect(section.getByRole('status')).toHaveText(/Saved/);

  const zip = await JSZip.loadAsync(readFileSync(path));
  const data = JSON.parse(await zip.file('alex-data.json')!.async('string')) as {
    tables: { answer_bank: { answer: string }[] };
  };
  expect(data.tables.answer_bank.map(({ answer }) => answer)).toEqual(['I like it']);
  expect(await zip.file('files/Acme Nurse/Resume.pdf')!.async('string')).toBe('pdf');
});

test('deletes all data after the user confirms, and starts again empty', async ({
  launch,
  userData,
}) => {
  const first = await launch();
  await saveAnswer(first.page);
  writeFileSync(join(userData, '.updaterId'), 'f80ec196-94b1-5051-8fbf-89bca91d0a7f');
  mkdirSync(join(userData, 'files'), { recursive: true });
  writeFileSync(join(userData, 'files', 'Resume.pdf'), 'pdf');

  await first.page.getByRole('button', { name: 'Settings' }).click();
  const section = first.page.getByRole('region', { name: 'Your data' });
  await section.getByRole('button', { name: 'Delete all data…' }).click();
  const dialog = first.page.getByRole('dialog', { name: 'Delete all data?' });
  await expect(dialog).toContainText('This can’t be undone');
  expect(await violationsOn(first.page)).toEqual([]);
  await dialog.getByRole('checkbox', { name: /Also delete the documents/ }).check();
  const quit = new Promise((done) => first.app.process().once('exit', done));
  await dialog.getByRole('button', { name: 'Delete everything' }).click();
  await quit;

  const { page } = await launch();
  expect(await page.evaluate(() => window.api.answers.list())).toEqual([]);
  expect(existsSync(join(userData, '.updaterId'))).toBe(false);
  expect(existsSync(join(userData, 'files', 'Resume.pdf'))).toBe(false);
});

test('starts over when Alex can no longer read its key, keeping the old data aside', async ({
  launch,
  userData,
}) => {
  const first = await launch();
  // Made by the background worker, which can start after the window.
  await expect.poll(() => existsSync(join(userData, 'checkpoints.db'))).toBe(true);
  await first.app.close();
  writeFileSync(join(userData, 'secrets.bin'), 'not readable by the keychain');

  const locked = await launch();
  await expect(locked.page.getByRole('heading', { level: 1 })).toHaveText('Alex needs attention');
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(locked.page, theme);
    expect(await violationsOn(locked.page)).toEqual([]);
  }
  await locked.page.getByRole('button', { name: 'Start over…' }).click();
  const dialog = locked.page.getByRole('dialog', { name: 'Start over?' });
  const quit = new Promise((done) => locked.app.process().once('exit', done));
  await dialog.getByRole('button', { name: 'Start over' }).click();
  await quit;

  const { page } = await launch();
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Alex needs attention');
  const aside = readdirSync(userData).find((name) => name.startsWith('unreadable '));
  expect(readdirSync(join(userData, aside!))).toEqual(
    expect.arrayContaining(['alex.db', 'checkpoints.db', 'secrets.bin']),
  );
});

test('says so when it could not delete everything, and tries again', async ({
  launch,
  userData,
}) => {
  test.skip(process.platform === 'win32', 'Folder permissions work differently on Windows');
  const first = await launch();
  // Files that can't be removed, as when another program holds them.
  const held = join(userData, 'held');
  mkdirSync(held);
  writeFileSync(join(held, 'inside'), 'x');
  chmodSync(held, 0o500);
  try {
    await first.page.getByRole('button', { name: 'Settings' }).click();
    await first.page.getByRole('button', { name: 'Delete all data…' }).click();
    const quit = new Promise((done) => first.app.process().once('exit', done));
    await first.page
      .getByRole('dialog', { name: 'Delete all data?' })
      .getByRole('button', { name: 'Delete everything' })
      .click();
    await quit;

    const { page } = await launch();
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('region', { name: 'Your data' })).toContainText(
      "Alex couldn't delete everything",
    );
  } finally {
    // The test's folder must be removable afterwards.
    chmodSync(held, 0o755);
  }
});
