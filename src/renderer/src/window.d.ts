import type { AlexApi } from '../../preload';
import type { PillApi } from '../../preload/pill';

declare global {
  interface Window {
    /** The main window's bridge (`src/preload/index.ts`). */
    api: AlexApi;
    /** The floating pill's bridge only (`src/preload/pill.ts`); absent in the main window. */
    pill: PillApi;
  }
}
