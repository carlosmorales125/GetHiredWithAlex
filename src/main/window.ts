import { join } from 'node:path';
import { app, BrowserWindow, nativeTheme, screen, session, type WebContents } from 'electron';
import type { Appearance } from '@shared/ipc-contract';
import { WINDOW_BACKGROUND } from '@shared/theme';
import { CrashReload } from './crash-reload';
import { installPermissionHandlers } from './voice/mic-permission';
import type { Environment } from './environment';
import { APP_URL, isAppUrl, isSafeExternalUrl } from './security';
import {
  MIN_SIZE,
  placeWindow,
  readWindowState,
  rememberWindow,
  wasMaximized,
} from './window-state';

export const background = () =>
  WINDOW_BACKGROUND[nativeTheme.shouldUseDarkColors ? 'dark' : 'light'];

const webPages = new WeakSet<WebContents>();
/** For the hidden window that reads job postings. It may move between web pages, and nowhere else. */
export const allowWebPages = (contents: WebContents) => void webPages.add(contents);

/** Rules for every page the app ever opens, whoever opens it. */
export function lockDownWebContents(devServerUrl: string | undefined): void {
  // Electron would hand over the first certificate, and with it who the user is.
  app.on('select-client-certificate', (event, _contents, _url, _certificates, choose) => {
    event.preventDefault();
    choose();
  });
  app.on('web-contents-created', (_event, contents: WebContents) => {
    contents.setWindowOpenHandler(() => ({ action: 'deny' }));
    const guard = (event: Electron.Event, url: string) => {
      const allowed = webPages.has(contents) ? isSafeExternalUrl(url) : isAppUrl(url, devServerUrl);
      if (!allowed) event.preventDefault();
    };
    contents.on('will-navigate', (event) => guard(event, event.url));
    contents.on('will-redirect', (event) => guard(event, event.url));
    contents.on('will-attach-webview', (event) => event.preventDefault());
  });
}

/**
 * The app needs no camera, location or similar, so nothing is granted but the microphone, to the
 * main window, while the voice interface shows (`mic-permission.ts`).
 */
export function guardPermissions(options: {
  isMainWindow: (contents: WebContents) => boolean;
  voiceUiShown: () => boolean;
  devServerUrl?: string | undefined;
}): void {
  installPermissionHandlers(session.defaultSession, options);
}

/** Opens the main window. `loaded` rejects when the interface can't be loaded. */
export function createWindow(
  environment: Environment,
  appearance: Appearance,
): { window: BrowserWindow; loaded: Promise<void> } {
  const saved = readWindowState(environment.windowStateFile);
  const areas = [screen.getPrimaryDisplay(), ...screen.getAllDisplays()].map((d) => d.workArea);

  const window = new BrowserWindow({
    ...placeWindow(saved, areas),
    minWidth: MIN_SIZE.width,
    minHeight: MIN_SIZE.height,
    show: false,
    backgroundColor: background(),
    title: 'Alex',
    // macOS and Windows show the app's own icon; Linux needs it on the window.
    ...(process.platform === 'linux' && { icon: join(environment.iconsFolder, 'window.png') }),
    webPreferences: {
      preload: environment.preloadFile,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      devTools: !app.isPackaged,
      // Lets the page start in the right language and size, with no flash.
      additionalArguments: [
        `--alex-appearance=${encodeURIComponent(JSON.stringify(appearance))}`,
        ...(environment.testHooks ? ['--alex-test-hooks'] : []),
      ],
    },
  });

  if (wasMaximized(saved)) window.maximize();
  rememberWindow(window, environment.windowStateFile);
  window.once('ready-to-show', () => window.show());

  // A crashed page would leave an empty window. Alex's work lives in main and the worker.
  const crashes = new CrashReload();
  window.webContents.on('render-process-gone', (_event, { reason }) => {
    console.error(`The window's page went away (${reason})`);
    if (!window.isDestroyed() && crashes.mayReload(reason)) window.webContents.reload();
  });

  const repaint = () => window.setBackgroundColor(background());
  nativeTheme.on('updated', repaint);
  window.once('closed', () => nativeTheme.off('updated', repaint));

  const loaded = window.loadURL(environment.devServerUrl ?? APP_URL).catch((error: unknown) => {
    // Closing the window while it loads is not a failure.
    if (!window.isDestroyed()) throw error;
  });
  return { window, loaded };
}

/** Shows the window if there is one, even when minimized. */
export function focusWindow(window: BrowserWindow): void {
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
}

/**
 * Keeps the window's title as its page sets it, passed through `decorate` (" (listening)" while
 * Voice mode is on). Returns what to call when `decorate` would give another answer.
 */
export function decorateTitle(window: BrowserWindow, decorate: (title: string) => string) {
  let title = window.getTitle();
  window.on('page-title-updated', (event, next) => {
    event.preventDefault();
    title = next;
    window.setTitle(decorate(title));
  });
  return () => {
    if (!window.isDestroyed()) window.setTitle(decorate(title));
  };
}
