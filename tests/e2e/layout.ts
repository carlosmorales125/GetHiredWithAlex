import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Text that is cut off, spills out of the window, or sits on top of other text. */
export const layoutProblems = (page: Page) =>
  page.evaluate(() => {
    const problems: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) {
      problems.push(`page scrolls sideways: ${root.scrollWidth} > ${root.clientWidth}`);
    }
    // What scrolls inside the frame passes behind the bars, where it is out of sight.
    const scroller = document.querySelector('[data-scroller=content]');
    const boxes: { text: string; rect: DOMRect; scrolls: boolean }[] = [];
    if (scroller) {
      const area = scroller.getBoundingClientRect();
      for (const bar of document.querySelectorAll('[data-frame]')) {
        const { top, bottom } = bar.getBoundingClientRect();
        if (top < area.bottom - 1 && bottom > area.top + 1)
          problems.push('a bar covers the screen');
      }
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const element = walker.currentNode.parentElement!;
      const text = walker.currentNode.textContent!.trim();
      if (!text || element.closest('.sr-only') || !element.checkVisibility()) continue;
      // A wide table scrolls inside its own area, which the keyboard can reach and scroll.
      const wide = element.closest<HTMLElement>('[data-scroll-x]');
      if (wide) {
        if (wide.tabIndex < 0) problems.push(`a scroll area the keyboard can't reach: ${text}`);
        continue;
      }
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      const rect = range.getBoundingClientRect();
      if (rect.left < -1 || rect.right > root.clientWidth + 1) problems.push(`off screen: ${text}`);
      const style = getComputedStyle(element);
      if (style.overflow !== 'visible' && element.scrollWidth > element.clientWidth + 1) {
        problems.push(`clipped: ${text}`);
      }
      // Fonts report boxes much taller than their letters, so compare one text height per line.
      const size = parseFloat(style.fontSize);
      for (const line of range.getClientRects()) {
        const top = (line.top + line.bottom - size) / 2;
        boxes.push({
          text,
          rect: new DOMRect(line.left, top, line.width, size),
          scrolls: scroller?.contains(element) ?? false,
        });
      }
    }
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1)) {
        const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (a.scrolls === b.scrolls && a.text !== b.text && x > 2 && y > 2)
          problems.push(`overlap: "${a.text}" and "${b.text}"`);
      }
    });
    return problems;
  });

/** Switches the theme, and waits until the page has it. */
export async function showTheme(page: Page, theme: 'light' | 'dark') {
  await page.evaluate((value) => window.api.settings.set({ theme: value }), theme);
  await expect
    .poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
    .toBe(theme === 'dark');
}

/**
 * Colors still changing would count as bad contrast. A change of theme starts its transitions
 * on the next frames, so those come first; then each one jumps to its end, since waiting for
 * them can hang when a transition never gets its next frame.
 */
export async function settle(page: Page) {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) animation.finish();
  });
}

export async function violationsOn(page: Page) {
  await settle(page);
  // Electron can't open the blank page axe uses by default.
  return (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations;
}
