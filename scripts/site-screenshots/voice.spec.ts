/**
 * The pictures of Voice mode on the site's `/voice` page and Home band, taken from the built app in
 * light and dark: Voice mode on, the listening bar, and the Ask Alex panel after a spoken request.
 * Stand-ins only (the bundled English models and the fast path; no model server, nothing sent).
 */
import { join } from 'node:path';
import { expect, resize, root, test } from '../../tests/e2e/app';
import { feed, listening, spokenRequest } from '../../tests/e2e/voice-helpers';

const out = join(root, 'site/src/assets/voice');

for (const theme of ['light', 'dark'] as const) {
  test(`Voice mode, ${theme}`, async ({ launch }) => {
    const { app, page } = await launch();
    await resize(app, 1120, 720);
    await page.evaluate((value) => window.api.settings.set({ theme: value }), theme);
    // Alex's spoken reply would wait for the window to play it; the picture needs only the text.
    await page.evaluate(() =>
      window.api.settings.set({ voice_replies: false, voice_notice_seen: true }),
    );
    await page.evaluate(() => window.api.voice.set(true));
    await listening(page);
    await feed(page, spokenRequest());
    await expect
      .poll(() => page.evaluate(() => window.api.queue.get().then((queue) => queue.paused)), {
        timeout: 30_000,
      })
      .toBe(true);
    await listening(page);
    await page.getByRole('button', { name: 'Ask Alex' }).click();
    const panel = page.getByRole('complementary', { name: 'Ask Alex' });
    await expect(panel.getByText('The queue is paused.')).toBeVisible();
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    // The site's build turns it into WebP; the PNG stays under 300 KB.
    await page.screenshot({ path: join(out, `voice-mode-${theme}.png`), animations: 'disabled' });
  });
}
