import { createContext, use, useEffect, useId, useState, type ReactNode } from 'react';
import {
  EMPTY_SCREEN_CONTEXT,
  MAX_SELECTED,
  type ScreenContext,
  type ScreenName,
} from '@shared/screen-context';

/** How long a change waits for the next one before it is sent to main. */
export const REPORT_DELAY_MS = 200;

type Part = Partial<Omit<ScreenContext, 'screen'>>;

/** Collects the parts and sends the merged report once changes stop for a moment. */
function createReporter() {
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
type Reporter = ReturnType<typeof createReporter>;

const ReporterContext = createContext<Reporter | null>(null);

/**
 * Tells main what is open and focused, so a voice command knows what "this" means. Holds ids and
 * section names only, never text of a document. Wraps the screen; parts come from
 * `useReportContext`.
 */
export function ScreenContextProvider({
  screen,
  children,
}: {
  screen: ScreenName;
  children: ReactNode;
}) {
  const [reporter] = useState(createReporter);
  // A new screen is a report of its own; the parts of the screen before it leave with it.
  useEffect(() => reporter.setScreen(screen), [reporter, screen]);
  useEffect(() => reporter.stop, [reporter]);
  return <ReporterContext value={reporter}>{children}</ReporterContext>;
}

/** Adds what this part of the screen knows (the open application, the focused section). */
export function useReportContext(part: Part): void {
  const reporter = use(ReporterContext);
  const key = useId();
  const text = JSON.stringify(part);
  useEffect(() => {
    reporter?.contribute(key, JSON.parse(text) as Part);
    return () => reporter?.contribute(key, null);
  }, [reporter, key, text]);
}
