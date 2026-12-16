import { EventEmitter } from 'node:events';
import type { Updater } from './update-service';

/**
 * Stands in for electron-updater in end-to-end tests (`ALEX_FAKE_UPDATE`, ignored in packaged
 * apps): it always finds version 99.0.0, and "downloads" it in two steps.
 */
export class FakeUpdater extends EventEmitter implements Updater {
  autoDownload = false;
  autoInstallOnAppQuit = false;
  installed = false;

  checkForUpdates(): Promise<null> {
    this.emit('update-available', { version: '99.0.0' });
    return Promise.resolve(null);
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
