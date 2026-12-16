import type { OutgoingHttpHeaders } from 'node:http';
import type { UpdateStatus } from '@shared/updates';

/** What Alex uses of electron-updater's `autoUpdater`, so tests can stand in for it. */
export interface Updater {
  /** Sent with every request, after electron-updater's own headers, which it overrides. */
  requestHeaders: OutgoingHttpHeaders | null;
  autoDownload: boolean;
  autoInstallOnAppQuit: boolean;
  checkForUpdates(): Promise<unknown>;
  downloadUpdate(): Promise<unknown>;
  quitAndInstall(): void;
  on(
    event: 'update-available' | 'update-not-available',
    listener: (info: { version: string }) => void,
  ): unknown;
  on(event: 'download-progress', listener: (progress: { percent: number }) => void): unknown;
  on(event: 'update-downloaded', listener: (info: { version: string }) => void): unknown;
  on(event: 'error', listener: (error: Error) => void): unknown;
}

interface UpdateOptions {
  updater: Updater;
  /** This copy's version. */
  current: string;
  /** Only installed copies look for updates; one started from the source code doesn't. */
  installed: boolean;
  /** Whether Alex can put a new version in place itself (`canInstallUpdates`). */
  install: boolean;
  /** The user's setting: look for updates on start and once a day. */
  automatic: () => boolean;
  now: () => number;
  /** Runs `run` once a day; gives what stops it. */
  every: (run: () => Promise<void>) => () => void;
  onChange: (status: UpdateStatus) => void;
  log: (message: string) => void;
}

/**
 * electron-updater sends a random id kept in `<userData>/.updaterId` with every request, which
 * would let GitHub follow one copy of Alex. Alex sends this same id from every copy instead.
 */
export const SHARED_STAGING_ID = '00000000-0000-0000-0000-000000000000';

/**
 * Which updater to use. electron-updater picks one from `resources/package-type`, which the
 * AppImage can carry from the deb built beside it; an AppImage always replaces itself.
 */
export function updaterKind(options: {
  platform: NodeJS.Platform;
  appImage: string | undefined;
}): 'appimage' | 'default' {
  return options.platform === 'linux' && options.appImage ? 'appimage' : 'default';
}

/**
 * Whether Alex can install an update itself. macOS only accepts an update signed like the copy
 * that runs, so that needs a Developer ID. A Linux .deb belongs to the package manager, which
 * needs the administrator; an AppImage is one file Alex can replace.
 */
export function canInstallUpdates(options: {
  platform: NodeJS.Platform;
  macSigned: boolean;
  appImage: string | undefined;
}): boolean {
  if (options.platform === 'darwin') return options.macSigned;
  if (options.platform === 'linux') return Boolean(options.appImage);
  return options.platform === 'win32';
}

/**
 * Looks for a new version of Alex on its GitHub Releases page, the only server it asks. The user
 * can turn the automatic check off and still check by hand. Nothing installs until Alex
 * restarts or quits.
 */
export class UpdateService {
  private current: UpdateStatus;
  private checking: Promise<void> | null = null;
  private stopTimer: (() => void) | null = null;

  constructor(private readonly options: UpdateOptions) {
    const { updater, current } = options;
    this.current = options.installed
      ? { state: 'idle', current, checkedAt: null }
      : { state: 'not_installed', current };
    updater.requestHeaders = { 'x-user-staging-id': SHARED_STAGING_ID };
    // Alex downloads only what a check found, and says so first.
    updater.autoDownload = false;
    updater.autoInstallOnAppQuit = true;
    updater.on('update-available', ({ version }) =>
      this.set({ state: 'available', current, version, install: options.install }),
    );
    updater.on('update-not-available', () =>
      this.set({ state: 'latest', current, checkedAt: options.now() }),
    );
    updater.on('download-progress', ({ percent }) => {
      if (this.current.state !== 'available' && this.current.state !== 'downloading') return;
      const fraction = Math.min(1, Math.max(0, percent / 100));
      this.set({ state: 'downloading', current, version: this.current.version, fraction });
    });
    updater.on('update-downloaded', ({ version }) =>
      this.set({ state: 'ready', current, version }),
    );
    updater.on('error', (error) => this.failed(error));
  }

  status(): UpdateStatus {
    return this.current;
  }

  /** Checks now, if the user lets Alex check on its own, and then once a day. */
  async start(): Promise<void> {
    if (!this.options.installed) return;
    this.stopTimer = this.options.every(() => this.checkIfAllowed());
    await this.checkIfAllowed();
  }

  stop(): void {
    this.stopTimer?.();
    this.stopTimer = null;
  }

  /** Looks for a new version now; downloads it when Alex can install it. */
  check(): Promise<void> {
    if (!this.options.installed) return Promise.resolve();
    // One update at a time: once one downloads, a check would only find it again. A version
    // the user has to download can be followed by a newer one, so that one is looked for.
    const { state } = this.current;
    const installing =
      (state === 'available' && this.current.install) ||
      state === 'downloading' ||
      state === 'ready';
    if (installing) return Promise.resolve();
    this.checking ??= this.run().finally(() => {
      this.checking = null;
    });
    return this.checking;
  }

  /** Restarts into the downloaded version. */
  install(): void {
    if (this.current.state === 'ready') this.options.updater.quitAndInstall();
  }

  private checkIfAllowed(): Promise<void> {
    return this.options.automatic() ? this.check() : Promise.resolve();
  }

  private async run(): Promise<void> {
    const { updater, current } = this.options;
    this.set({ state: 'checking', current });
    try {
      await updater.checkForUpdates();
      if (this.current.state === 'available' && this.current.install)
        await updater.downloadUpdate();
    } catch (error) {
      this.failed(error);
    }
  }

  private failed(error: unknown): void {
    // electron-updater reports a failed check as an event and as a rejection.
    if (this.current.state === 'failed') return;
    // The first line names the problem; what follows is the server's whole answer.
    const message =
      error instanceof Error ? (error.message.split('\n')[0] ?? '').trim() : 'unknown';
    this.options.log(`update check failed: ${message}`);
    if (this.current.state === 'ready') return;
    this.set({ state: 'failed', current: this.options.current, checkedAt: this.options.now() });
  }

  private set(status: UpdateStatus): void {
    this.current = status;
    this.options.onChange(status);
  }
}
