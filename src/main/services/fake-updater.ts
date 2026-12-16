import type { OutgoingHttpHeaders } from 'node:http';
import { EventEmitter } from 'node:events';
import type { Updater } from './update-service';

/**
 * Stands in for electron-updater in end-to-end tests (`ALEX_FAKE_UPDATE`, ignored in packaged
 * apps): it finds version 99.0.0 and "downloads" it in two steps, or, when `latest`, finds
 * nothing newer.
 */
export class FakeUpdater extends EventEmitter implements Updater {
  constructor(private readonly latest = false) {
    super();
  }

  requestHeaders: OutgoingHttpHeaders | null = null;
  autoDownload = false;
  autoInstallOnAppQuit = false;
  installed = false;

  /** Takes a moment, as a real check does, so the interface shows that it is checking. */
  async checkForUpdates(): Promise<null> {
    await new Promise((done) => setTimeout(done, 300));
    if (this.latest) this.emit('update-not-available', { version: '0.1.0' });
    else this.emit('update-available', { version: '99.0.0' });
    return null;
  }

  downloadUpdate(): Promise<string[]> {
    this.emit('download-progress', { percent: 40 });
    this.emit('update-downloaded', { version: '99.0.0' });
    return Promise.resolve([]);
  }

  quitAndInstall(): void {
    this.installed = true;
  }
}
