import type { Page } from '@playwright/test';

/** Text that is cut off, spills out of the window, or sits on top of other text. */
export const layoutProblems = (page: Page) =>
  page.evaluate(() => {
    const problems: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) {
      problems.push(`page scrolls sideways: ${root.scrollWidth} > ${root.clientWidth}`);
    }
    const boxes: { text: string; rect: DOMRect }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const element = walker.currentNode.parentElement!;
      const text = walker.currentNode.textContent!.trim();
      if (!text || element.closest('.sr-only') || !element.checkVisibility()) continue;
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
        boxes.push({ text, rect: new DOMRect(line.left, top, line.width, size) });
      }
    }
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1)) {
        const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (a.text !== b.text && x > 2 && y > 2)
          problems.push(`overlap: "${a.text}" and "${b.text}"`);
      }
    });
    return problems;
  });
