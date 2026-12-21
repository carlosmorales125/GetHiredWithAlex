import type { IpcMainInvokeEvent } from 'electron';
import {
  EMPTY_SCREEN_CONTEXT,
  screenContextSchema,
  type ScreenContext,
} from '@shared/screen-context';

/** The last report of what the main window shows. In memory only. */
export class ScreenContextStore {
  private current: ScreenContext = EMPTY_SCREEN_CONTEXT;

  latest(): ScreenContext {
    return this.current;
  }

  /** Keeps a valid report from the main window; anything else is ignored. */
  report(input: unknown, fromMainWindow: boolean): void {
    if (!fromMainWindow) return;
    const parsed = screenContextSchema.safeParse(input);
    if (parsed.success) this.current = parsed.data;
  }
}

/** The handler of `context:report`: only the main window's reports count. */
export function contextReportHandler(
  store: ScreenContextStore,
  isMainWindow: (event: IpcMainInvokeEvent) => boolean,
) {
  return (input: ScreenContext, event: IpcMainInvokeEvent): void =>
    store.report(input, isMainWindow(event));
}
