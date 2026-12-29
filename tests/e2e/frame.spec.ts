import type { Page } from '@playwright/test';
import { expect, openSettings, resize, test } from './app';

/** Where the bars are, and whether the window itself scrolls. */
const look = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => {
      const { top, bottom } = document.querySelector(selector)!.getBoundingClientRect();
      return { top: Math.round(top), bottom: Math.round(bottom) };
    };
    return {
      header: box('header'),
      footer: box('footer'),
      window: innerHeight,
      page: document.documentElement.scrollHeight,
      scrolled: document.querySelector('[data-scroller=content]')!.scrollTop,
    };
  });
const open = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('button', { name, exact: true }).click();

for (const [direction, extra] of [
  ['left to right', {}],
  ['right to left', { ALEX_PSEUDO_RTL: '1' }],
] as const) {
  test(`the menu and the support link stay while the screen scrolls, ${direction}`, async ({
    launch,
  }) => {
    const { app, page } = await launch(extra);
    await resize(app, 1100, 720);
    await openSettings(page, 'voice');
    const before = await look(page);
    expect(before.header.top).toBe(0);
    expect(before.footer.bottom).toBe(before.window);
    expect(before.page).toBe(before.window);

    await page.locator('main').hover();
    await page.mouse.wheel(0, 600);
    await expect.poll(async () => (await look(page)).scrolled).toBeGreaterThan(300);
    const after = await look(page);
    expect([after.header, after.footer]).toEqual([before.header, before.footer]);

    // To the very end: nothing is hidden behind the bar at the bottom.
    await page.locator('[data-scroller=content]').evaluate((area) => area.scrollTo(0, 1e6));
    const end = await page
      .locator('main')
      .evaluate((main) => main.lastElementChild!.getBoundingClientRect().bottom);
    expect(end).toBeLessThanOrEqual(after.footer.top);
  });
}

test('the keyboard scrolls the screen wherever the focus is', async ({ launch }) => {
  const { app, page } = await launch();
  await resize(app, 960, 640);
  const scrolled = async () => (await look(page)).scrolled;
  /** Pressing a key scrolls smoothly; the next one comes once that is over, as a person's does. */
  const settled = async () => {
    let before = -1;
    await expect
      .poll(async () => {
        const last = before;
        before = await scrolled();
        return before === last;
      })
      .toBe(true);
    return before;
  };
  await openSettings(page, 'voice');
  // In the screen: the browser's own scrolling.
  await page.getByRole('heading', { level: 1 }).focus();
  await page.keyboard.press('PageDown');
  await expect.poll(scrolled).toBeGreaterThan(100);
  await settled();
  await page.keyboard.press('Home');
  await expect.poll(scrolled).toBe(0);

  // From the menu, and from nothing at all.
  await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).focus();
  await page.keyboard.press('PageDown');
  await expect.poll(scrolled).toBeGreaterThan(100);
  await settled();
  await page.keyboard.press('PageUp');
  await expect.poll(scrolled).toBe(0);
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press('End');
  await expect.poll(scrolled).toBeGreaterThan(1000);
});

test('a new screen starts at its top', async ({ launch }) => {
  const { app, page } = await launch();
  await resize(app, 960, 640);
  await openSettings(page, 'voice');
  await page.locator('[data-scroller=content]').evaluate((area) => area.scrollTo(0, 1e6));
  await open(page, 'About');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  expect((await look(page)).scrolled).toBe(0);
});

test('at large text in a small window everything scrolls as one, so the screen has room', async ({
  launch,
}) => {
  const { app, page } = await launch();
  await resize(app, 960, 640);
  await page.evaluate(() => window.api.settings.set({ font_scale: 200 }));
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
    .toBe('32px');
  await openSettings(page, 'voice');
  const header = async () => (await look(page)).header.bottom;
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  await expect.poll(header).toBeLessThanOrEqual(0);
});
