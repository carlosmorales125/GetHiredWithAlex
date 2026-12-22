import { app, BrowserWindow, screen, type WebContents } from 'electron';
import type { IpcEventPayload } from '@shared/ipc-contract';

/** The pill's size in rem: room for "Alex is listening", the state and Turn off. */
const SIZE_REM = { width: 22, height: 6 } as const;
/** Space between the pill and the screen's edge, in rem. */
const MARGIN_REM = 1;

/** Pixels for a size in rem at the user's text size (`font_scale`, a percent of 16 px). */
export const remToPx = (rem: number, fontScale: number) => Math.round(rem * 16 * (fontScale / 100));

export interface PillWindowOptions {
  /** `out/preload/pill.cjs`: exposes only `pill.onStatus` and `pill.turnOff`. */
  preloadFile: string;
  /** `app://alex/pill.html`, or the dev server's. */
  url: string;
  /** The pill's first title, before its page sets its own (`voice:pill.title`). */
  title: () => string;
  background: () => string;
  fontScale: () => number;
  /** What the pill shows; read again whenever its page loads. */
  status: () => IpcEventPayload<'pill:status'>;
  /** Whether Voice mode is on: while it is, the pill can't be closed. */
  voiceOn: () => boolean;
  /** Windows logs off or shuts down: Voice mode goes off, so the pill doesn't hold it up. */
  onSessionEnd: () => void;
}

/**
 * The small floating pill that shows Voice mode is on above every window (Chrome's too, while
 * Alex fills a form): "Alex is listening", the state, and Turn off (rule V-7). It shows exactly
 * while Voice mode is on, never takes the focus, and can be moved but not closed or hidden by
 * itself. Its page has the main window's security settings and its own two channels.
 */
export class PillWindow {
  private window: BrowserWindow | null = null;
  /** Where the person moved it, for this session only. */
  private position: { x: number; y: number } | null = null;

  constructor(private readonly options: PillWindowOptions) {}

  /** True only for the pill's own page: the one sender `pill:turnOff` accepts. */
  isPill(contents: WebContents | null | undefined): boolean {
    return (
      contents !== null &&
      contents !== undefined &&
      this.window !== null &&
      !this.window.isDestroyed() &&
      contents === this.window.webContents
    );
  }

  /** Shows the pill without taking the focus, or brings it up to date. */
  show(): void {
    if (this.window && !this.window.isDestroyed()) {
      this.update();
      return;
    }
    const { width, height } = this.size();
    const { x, y } = this.place(width, height);
    const window = new BrowserWindow({
      x,
      y,
      width,
      height,
      show: false,
      frame: false,
      resizable: false,
      movable: true,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      focusable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      hasShadow: true,
      title: this.options.title(),
      backgroundColor: this.options.background(),
      webPreferences: {
        preload: this.options.preloadFile,
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
        devTools: !app.isPackaged,
      },
    });
    // Above other apps' windows, but under the system's own (screen savers, alerts).
    if (process.platform === 'darwin') {
      window.setAlwaysOnTop(true, 'floating');
      window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    }
    // Only turning Voice mode off hides it (rule V-7).
    window.on('close', (event) => {
      if (this.options.voiceOn()) event.preventDefault();
    });
    window.on('session-end', () => this.options.onSessionEnd());
    window.on('moved', () => {
      if (window.isDestroyed()) return;
      const [left = x, top = y] = window.getPosition();
      this.position = { x: left, y: top };
    });
    window.once('closed', () => {
      if (this.window === window) this.window = null;
    });
    window.webContents.on('did-finish-load', () => this.update());
    window.once('ready-to-show', () => {
      if (!window.isDestroyed()) window.showInactive();
    });
    this.window = window;
    void window.loadURL(this.options.url).catch(() => {
      // Closed while loading: Voice mode went off again.
    });
  }

  /** Voice mode went off: the pill goes, remembering where it was. */
  hide(): void {
    const window = this.window;
    this.window = null;
    if (!window || window.isDestroyed()) return;
    window.destroy();
  }

  /** Sends the pill what it shows, and fits it to the text size. */
  update(): void {
    const window = this.window;
    if (!window || window.isDestroyed()) return;
    const { width, height } = this.size();
    const [currentWidth, currentHeight] = window.getSize();
    if (currentWidth !== width || currentHeight !== height) {
      window.setResizable(true);
      window.setSize(width, height);
      window.setResizable(false);
    }
    window.setBackgroundColor(this.options.background());
    if (!window.webContents.isLoading()) {
      window.webContents.send('pill:status', this.options.status());
    }
  }

  private size() {
    const scale = this.options.fontScale();
    return { width: remToPx(SIZE_REM.width, scale), height: remToPx(SIZE_REM.height, scale) };
  }

  /** Where it was moved to, if that is still on a screen; else the main screen's top end. */
  private place(width: number, height: number): { x: number; y: number } {
    const areas = screen.getAllDisplays().map((display) => display.workArea);
    const saved = this.position;
    if (
      saved &&
      areas.some(
        (area) =>
          saved.x >= area.x &&
          saved.y >= area.y &&
          saved.x + width <= area.x + area.width &&
          saved.y + height <= area.y + area.height,
      )
    ) {
      return saved;
    }
    const area = screen.getPrimaryDisplay().workArea;
    const margin = remToPx(MARGIN_REM, this.options.fontScale());
    return { x: area.x + area.width - width - margin, y: area.y + margin };
  }
}
