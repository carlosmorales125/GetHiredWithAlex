import {
  EMPTY_SCREEN_CONTEXT,
  MAX_SELECTED,
  type ScreenContext,
  type ScreenName,
} from '@shared/screen-context';

/** How long a change waits for the next one before it is sent to main. */
export const REPORT_DELAY_MS = 200;

export type Part = Partial<Omit<ScreenContext, 'screen'>>;

/** Collects the parts and sends the merged report once changes stop for a moment. */
export function createReporter() {
  const parts = new Map<string, Part>();
  let screen: ScreenName = EMPTY_SCREEN_CONTEXT.screen;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const merged: ScreenContext = { ...EMPTY_SCREEN_CONTEXT, screen };
      for (const part of parts.values()) Object.assign(merged, part);
      merged.selected = merged.selected.slice(0, MAX_SELECTED);
      void window.api.voice.reportContext(merged).catch(() => {});
    }, REPORT_DELAY_MS);
  };
  return {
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
  };
}
export type Reporter = ReturnType<typeof createReporter>;
