import {
  EMPTY_SCREEN_CONTEXT,
  MAX_SELECTED,
  type ScreenContext,
  type ScreenName,
} from '@shared/screen-context';

/** How long a change waits for the next one before it is sent to main. */
export const REPORT_DELAY_MS = 200;

export type Part = Partial<Omit<ScreenContext, 'screen'>>;

/**
 * Collects the parts and sends the merged report once changes stop for a moment. The Alex panel
 * reads the same report (`current`, `subscribe`).
 */
export function createReporter() {
  const parts = new Map<string, Part>();
  const listeners = new Set<() => void>();
  let screen: ScreenName = EMPTY_SCREEN_CONTEXT.screen;
  let current: ScreenContext = EMPTY_SCREEN_CONTEXT;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let sent: Promise<void> = Promise.resolve();
  const report = () => {
    timer = undefined;
    const merged: ScreenContext = { ...EMPTY_SCREEN_CONTEXT, screen };
    for (const part of parts.values()) Object.assign(merged, part);
    merged.selected = merged.selected.slice(0, MAX_SELECTED);
    current = merged;
    for (const listener of listeners) listener();
    sent = window.api.voice.reportContext(merged).catch(() => {});
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(report, REPORT_DELAY_MS);
  };
  return {
    current: () => current,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    setScreen(next: ScreenName) {
      screen = next;
      schedule();
    },
    contribute(key: string, part: Part | null) {
      if (part) parts.set(key, part);
      else parts.delete(key);
      schedule();
    },
    stop: () => clearTimeout(timer),
    /** Sends a waiting report now, so a request made at once knows what the screen shows. */
    flush: (): Promise<void> => {
      if (timer !== undefined) {
        clearTimeout(timer);
        report();
      }
      return sent;
    },
  };
}
export type Reporter = ReturnType<typeof createReporter>;
