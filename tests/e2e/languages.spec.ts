import { expect, test } from './app';

test('reports a translation problem by email, from About and Settings', async ({ launch }) => {
  const { app, page } = await launch();
  await app.evaluate(({ shell }) => {
    const state = globalThis as unknown as { opened: string[] };
    state.opened = [];
    shell.openExternal = (url) => {
      state.opened.push(url);
      return Promise.resolve();
    };
  });
  const opened = () => app.evaluate(() => (globalThis as unknown as { opened: string[] }).opened);

  await page.getByRole('button', { name: 'About' }).click();
  await page.getByRole('link', { name: /Report a translation problem/ }).click();
  await expect.poll(opened).toHaveLength(1);
  const mail = new URL((await opened())[0]!);
  expect(mail.protocol).toBe('mailto:');
  expect(mail.pathname).toBe('carlos@quanhex.com');
  expect(mail.searchParams.get('subject')).toBe('Alex: a translation problem in English');
  expect(mail.searchParams.get('body')).toMatch(/^Language: English \(en\)\nAlex version: \d/);

  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('link', { name: /Report a translation problem/ }).click();
  await expect.poll(opened).toHaveLength(2);
});
