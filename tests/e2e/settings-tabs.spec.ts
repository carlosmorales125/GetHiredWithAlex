import { expect, openSettings, test } from './app';

for (const [direction, extra, forward] of [
  ['left to right', {}, 'ArrowRight'],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }, 'ArrowLeft'],
] as const) {
  test(`shows one section of Settings at a time, ${direction}`, async ({ launch }) => {
    const { page } = await launch(extra);
    await openSettings(page);
    const open = page.locator('[role=tabpanel]:visible');
    const tab = (id: string) => page.locator(`[data-tab=${id}]`);
    await expect(page.getByRole('tab')).toHaveCount(14);
    await expect(open).toHaveCount(1);
    await expect(open).toHaveAttribute('id', 'panel-providers');

    await tab('appearance').click();
    await expect(open).toHaveCount(1);
    await expect(open).toHaveAttribute('id', 'panel-appearance');
    await expect(tab('appearance')).toHaveAttribute('aria-selected', 'true');
    await expect(tab('providers')).toHaveAttribute('aria-selected', 'false');

    // By keyboard: one stop for all the tabs, and the arrows go through them.
    for (const [key, id] of [
      ['ArrowDown', 'language'],
      [forward, 'documents'],
      ['ArrowUp', 'language'],
      ['End', 'data'],
      ['ArrowDown', 'providers'],
      ['ArrowUp', 'data'],
      ['Home', 'providers'],
    ] as const) {
      await page.keyboard.press(key);
      await expect(tab(id)).toBeFocused();
      await expect(open).toHaveAttribute('id', `panel-${id}`);
    }
    await page.keyboard.press('Tab');
    await expect(page.locator('#panel-providers :focus')).toHaveCount(1);
  });
}

test('keeps what was typed in another section, and starts each at its top', async ({ launch }) => {
  const { page } = await launch();
  await openSettings(page, 'email');
  const email = page.getByRole('textbox', { name: 'Your email address' });
  await email.fill('ana@example.com');
  await page.locator('[data-tab=voice]').click();
  const area = page.locator('[data-scroller=content]');
  await area.evaluate((element) => element.scrollTo(0, 1e6));
  await page.locator('[data-tab=email]').click();
  await expect(email).toHaveValue('ana@example.com');
  expect(await area.evaluate((element) => element.scrollTop)).toBe(0);
});

test('a link to set up a model opens the AI providers, every time', async ({ launch }) => {
  const { page } = await launch({ ALEX_OLLAMA_URL: 'http://127.0.0.1:9' });
  for (const from of ['resumes', 'letters']) {
    await openSettings(page, from);
    await page.locator(`#panel-${from}`).getByRole('button', { name: 'Set up a model' }).click();
    await expect(page.locator('#panel-providers')).toBeVisible();
    await expect(page.locator('[data-tab=providers]')).toBeFocused();
  }
});
