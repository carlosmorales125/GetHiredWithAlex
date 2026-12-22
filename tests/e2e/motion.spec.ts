import type { Page } from '@playwright/test';
import { startModelServer } from '../fixtures/local-server';
import { expect, test } from './app';
import { SCREENS, withSampleData } from './sample';
import { askAlexToggle, listening, voiceToggle } from './voice-helpers';

/** Elements whose animations or transitions last longer than 0.01 s. */
const moving = (page: Page) =>
  page.evaluate(() => {
    const seconds = (value: string) =>
      Math.max(
        ...value.split(',').map((part) => {
          const number = parseFloat(part);
          return part.trim().endsWith('ms') ? number / 1000 : number;
        }),
      );
    const found: string[] = [];
    for (const element of document.querySelectorAll('*')) {
      for (const pseudo of [null, '::before', '::after']) {
        const style = getComputedStyle(element, pseudo);
        const animated = style.animationName !== 'none' && seconds(style.animationDuration) > 0.01;
        const transitions = seconds(style.transitionDuration) > 0.01;
        if (animated || transitions) {
          found.push(`${element.tagName.toLowerCase()}${pseudo ?? ''}.${element.className}`);
        }
      }
    }
    return found;
  });

for (const [how, setUp] of [
  ['the system asks', (page: Page) => page.emulateMedia({ reducedMotion: 'reduce' })],
  [
    'the user turns it on in Settings',
    (page: Page) => page.evaluate(() => window.api.settings.set({ reduce_motion: true })),
  ],
] as const) {
  test(`nothing moves on any screen when ${how} for less motion`, async ({ launch, userData }) => {
    test.setTimeout(5 * 60_000);
    const server = await startModelServer();
    try {
      const alex = await launch({ ALEX_OLLAMA_URL: server.url });
      await withSampleData(alex, server, userData);
      await setUp(alex.page);
      for (const [name, open] of SCREENS) {
        await open(alex.page);
        await expect(alex.page.getByRole('heading', { level: 1 })).toBeVisible();
        expect.soft(await moving(alex.page), name).toEqual([]);
      }
    } finally {
      await server.close();
    }
  });
}

test('the level meter is a still microphone when motion is reduced, and moves otherwise', async ({
  launch,
}) => {
  const { page } = await launch();
  await page.evaluate(() => window.api.settings.set({ voice_notice_seen: true }));
  await voiceToggle(page).click();
  await expect(page.getByTestId('listening-bar')).toBeVisible();
  await listening(page);
  // With motion allowed, the button and the bar each show the moving meter.
  await expect(page.getByTestId('level-meter')).toHaveCount(2);
  for (const setUp of [
    () => page.emulateMedia({ reducedMotion: 'reduce' }),
    () => page.evaluate(() => window.api.settings.set({ reduce_motion: true })),
  ]) {
    await setUp();
    await expect(page.getByTestId('level-meter')).toHaveCount(0);
    await askAlexToggle(page).click();
    await expect(page.locator('#alex-panel')).toBeVisible();
    expect(await moving(page)).toEqual([]);
    await askAlexToggle(page).click();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => window.api.settings.set({ reduce_motion: false }));
    await expect(page.getByTestId('level-meter')).toHaveCount(2);
  }
});
