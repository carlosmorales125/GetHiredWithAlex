/**
 * The only scripts Alex runs in a page besides its fixed reader (`DESCRIBE` in `client.ts`): they
 * scroll, and do nothing else. Written here, never by a model, and checked by a test that reads
 * each one and fails on anything but `scrollIntoView` and `scrollBy` (rule 4, V-1): no click, no
 * submit, no focus, no event, no key.
 */

/** Which way the page scrolls; `submit` brings the form's Submit control into view. */
export const SCROLL_DIRECTIONS = ['up', 'down', 'top', 'bottom'] as const;
export type ScrollDirection = (typeof SCROLL_DIRECTIONS)[number];

/** Brings one element (the snapshot's `ref`) into the middle of the window. */
export const SCROLL_TO_ELEMENT =
  "(element) => { element.scrollIntoView({ block: 'center', inline: 'nearest' }); return true; }";

/** Scrolls the page itself: most of a window up or down, or all the way to the top or bottom. */
export const SCROLL_PAGE: Readonly<Record<ScrollDirection, string>> = {
  up: '() => { window.scrollBy({ top: -0.8 * window.innerHeight }); return true; }',
  down: '() => { window.scrollBy({ top: 0.8 * window.innerHeight }); return true; }',
  top: '() => { window.scrollBy({ top: -document.documentElement.scrollHeight }); return true; }',
  bottom: '() => { window.scrollBy({ top: document.documentElement.scrollHeight }); return true; }',
};

/** Every scroll script, and nothing else: the only `browser_evaluate` text the client sends. */
export const SCROLL_SCRIPTS: ReadonlySet<string> = new Set([
  SCROLL_TO_ELEMENT,
  ...Object.values(SCROLL_PAGE),
]);
