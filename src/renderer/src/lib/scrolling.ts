import { useEffect } from 'react';

/** What scrolls now: the screen between the bars, or everything at large text in a small window. */
function scroller(): HTMLElement | null {
  const areas = [...document.querySelectorAll<HTMLElement>('[data-scroller]')];
  return areas.find((area) => getComputedStyle(area).overflowY === 'auto') ?? null;
}

export const scrollToTop = () => scroller()?.scrollTo(0, 0);

const LINE = 40;

/** How far a key scrolls, as in a browser window. */
function distance(event: KeyboardEvent, area: HTMLElement): number | null {
  const page = area.clientHeight * 0.875;
  switch (event.key) {
    case 'PageDown':
      return page;
    case 'PageUp':
      return -page;
    case ' ':
      return event.shiftKey ? -page : page;
    case 'ArrowDown':
      return LINE;
    case 'ArrowUp':
      return -LINE;
    case 'Home':
      return -area.scrollHeight;
    case 'End':
      return area.scrollHeight;
    default:
      return null;
  }
}

/**
 * The browser scrolls what holds the focus. With the focus on a bar, or nowhere, that is the
 * window, which never scrolls here, so those keys scroll the screen instead.
 */
export function useScrollKeys() {
  useEffect(() => {
    const listeners = new AbortController();
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        const focused = document.activeElement ?? document.body;
        const onBar = focused.closest('[data-frame]') !== null;
        if (focused !== document.body && !onBar) return;
        // Space presses the button that has the focus.
        if (onBar && event.key === ' ') return;
        const area = scroller();
        const by = area && distance(event, area);
        if (!area || by === null) return;
        event.preventDefault();
        area.scrollBy(0, by);
      },
      { signal: listeners.signal },
    );
    return () => listeners.abort();
  }, []);
}
