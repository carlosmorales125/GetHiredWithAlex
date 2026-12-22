import {
  createContext,
  use,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { EMPTY_SCREEN_CONTEXT, type ScreenContext, type ScreenName } from '@shared/screen-context';
import { createReporter, type Part, type Reporter } from './reporter';

const ReporterContext = createContext<Reporter | null>(null);

/**
 * Tells main what is open and focused, so a voice command knows what "this" means. Holds ids and
 * section names only, never text of a document. Wraps the screen; parts come from
 * `useReportContext`. Reports nothing while `active` is false (the first setup, where nothing of
 * voice is offered).
 */
export function ScreenContextProvider({
  screen,
  active,
  children,
}: {
  screen: ScreenName;
  active: boolean;
  children: ReactNode;
}) {
  const [reporter] = useState(createReporter);
  // A new screen is a report of its own; the parts of the screen before it leave with it.
  useEffect(() => {
    if (active) reporter.setScreen(screen);
  }, [reporter, screen, active]);
  useEffect(() => {
    if (active) return reporter.stop;
  }, [reporter, active]);
  return <ReporterContext value={active ? reporter : null}>{children}</ReporterContext>;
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

const none = () => () => {};
const empty = () => EMPTY_SCREEN_CONTEXT;

/** What the screen reported last, as main has it: the Alex panel's current application and screen. */
export function useScreenContext(): ScreenContext {
  const reporter = use(ReporterContext);
  return useSyncExternalStore(reporter?.subscribe ?? none, reporter?.current ?? empty);
}

/** Sends what the screen shows now, before a request that depends on it. */
export function useFlushScreenContext(): () => Promise<void> {
  const reporter = use(ReporterContext);
  return reporter?.flush ?? (() => Promise.resolve());
}
