import { createContext, use, useEffect, useId, useState, type ReactNode } from 'react';
import type { ScreenName } from '@shared/screen-context';
import { createReporter, type Part, type Reporter } from './reporter';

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
