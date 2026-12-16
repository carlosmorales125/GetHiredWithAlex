import type { OutgoingHttpHeaders } from 'node:http';
import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import {
  canInstallUpdates,
  UpdateService,
  updaterKind,
  type Updater,
} from '../../src/main/services/update-service';
import type { UpdateStatus } from '../../src/shared/updates';

class FakeUpdater extends EventEmitter implements Updater {
  requestHeaders: OutgoingHttpHeaders | null = null;
  autoDownload = true;
  autoInstallOnAppQuit = false;
  checks = 0;
  downloads = 0;
  installs = 0;
  next: 'newer' | 'same' | 'fail' = 'newer';
  checkForUpdates() {
    this.checks++;
    if (this.next === 'fail') {
      this.emit('error', new Error('net::ERR_INTERNET_DISCONNECTED'));
      return Promise.reject(new Error('net::ERR_INTERNET_DISCONNECTED'));
    }
    if (this.next === 'same') this.emit('update-not-available', { version: '1.0.0' });
    else this.emit('update-available', { version: '1.1.0' });
    return Promise.resolve(null);
  }
  downloadUpdate() {
    this.downloads++;
    this.emit('download-progress', { percent: 50 });
    this.emit('update-downloaded', { version: '1.1.0' });
    return Promise.resolve([]);
  }
  quitAndInstall() {
    this.installs++;
  }
}

function setup(options: { automatic?: boolean; install?: boolean; installed?: boolean } = {}) {
  const updater = new FakeUpdater();
  const statuses: UpdateStatus[] = [];
  let automatic = options.automatic ?? true;
  const timers: (() => Promise<void>)[] = [];
  const service = new UpdateService({
    updater,
    current: '1.0.0',
    installed: options.installed ?? true,
    install: options.install ?? true,
    automatic: () => automatic,
    now: () => 1000,
    every: (run) => {
      timers.push(run);
      return () => void timers.splice(timers.indexOf(run), 1);
    },
    onChange: (status) => void statuses.push(status),
    log: () => {},
  });
  return {
    updater,
    service,
    statuses,
    timers,
    setAutomatic: (on: boolean) => (automatic = on),
  };
}

describe('UpdateService', () => {
  it('never downloads or installs on its own terms: it downloads only what it found', () => {
    const { updater } = setup();
    expect(updater.autoDownload).toBe(false);
    expect(updater.autoInstallOnAppQuit).toBe(true);
  });

  it('checks on start and once a day when the user lets it', async () => {
    const { service, updater, timers } = setup();
    updater.next = 'same';
    await service.start();
    expect(updater.checks).toBe(1);
    expect(timers).toHaveLength(1);
    await timers[0]!();
    expect(updater.checks).toBe(2);
  });

  it('checks nothing on its own when the user turned the check off', async () => {
    const { service, updater, timers } = setup({ automatic: false });
    await service.start();
    expect(updater.checks).toBe(0);
    // The daily timer stays, and asks the setting each time.
    await timers[0]?.();
    expect(updater.checks).toBe(0);
    expect(service.status()).toEqual({ state: 'idle', current: '1.0.0', checkedAt: null });
  });

  it('still checks when the user asks, with the automatic check off', async () => {
    const { service, updater } = setup({ automatic: false });
    await service.check();
    expect(updater.checks).toBe(1);
  });

  it('downloads a newer version it can install, then waits for a restart', async () => {
    const { service, updater, statuses } = setup();
    await service.check();
    expect(updater.downloads).toBe(1);
    expect(statuses.map((status) => status.state)).toEqual([
      'checking',
      'available',
      'downloading',
      'ready',
    ]);
    expect(statuses[2]).toMatchObject({ fraction: 0.5 });
    expect(service.status()).toEqual({ state: 'ready', current: '1.0.0', version: '1.1.0' });
    service.install();
    expect(updater.installs).toBe(1);
  });

  it('sends the same staging id as every other copy, so GitHub cannot tell copies apart', () => {
    const { updater } = setup();
    expect(updater.requestHeaders).toEqual({
      'x-user-staging-id': '00000000-0000-0000-0000-000000000000',
    });
  });

  it('keeps looking for newer versions when it can only tell about them', async () => {
    const { service, updater } = setup({ install: false });
    await service.check();
    await service.check();
    expect(updater.checks).toBe(2);
  });

  it('only tells about a version it can not install, and downloads nothing', async () => {
    const { service, updater } = setup({ install: false });
    await service.check();
    expect(updater.downloads).toBe(0);
    expect(service.status()).toEqual({
      state: 'available',
      current: '1.0.0',
      version: '1.1.0',
      install: false,
    });
    service.install();
    expect(updater.installs).toBe(0);
  });

  it('says when Alex is up to date, and when the check failed', async () => {
    const { service, updater } = setup();
    updater.next = 'same';
    await service.check();
    expect(service.status()).toEqual({ state: 'latest', current: '1.0.0', checkedAt: 1000 });
    updater.next = 'fail';
    await service.check();
    expect(service.status()).toEqual({ state: 'failed', current: '1.0.0', checkedAt: 1000 });
  });

  it('does nothing in a copy of Alex that was not installed', async () => {
    const { service, updater, timers } = setup({ installed: false });
    await service.start();
    await service.check();
    expect(updater.checks).toBe(0);
    expect(timers).toHaveLength(0);
    expect(service.status()).toEqual({ state: 'not_installed', current: '1.0.0' });
  });

  it('checks once at a time, and not again once an update is waiting', async () => {
    const { service, updater } = setup();
    await Promise.all([service.check(), service.check()]);
    expect(updater.checks).toBe(1);
    await service.check();
    expect(updater.checks).toBe(1);
  });

  it('stops its timer', async () => {
    const { service, timers } = setup();
    await service.start();
    service.stop();
    expect(timers).toHaveLength(0);
  });
});

describe('updaterKind', () => {
  it('uses the AppImage updater for an AppImage, whatever package type it carries', () => {
    expect(updaterKind({ platform: 'linux', appImage: '/home/a/Alex.AppImage' })).toBe('appimage');
    expect(updaterKind({ platform: 'linux', appImage: undefined })).toBe('default');
    expect(updaterKind({ platform: 'win32', appImage: '/x' })).toBe('default');
  });
});

describe('canInstallUpdates', () => {
  it('installs on Windows, and on Linux only from an AppImage', () => {
    expect(canInstallUpdates({ platform: 'win32', macSigned: false, appImage: undefined })).toBe(
      true,
    );
    expect(
      canInstallUpdates({ platform: 'linux', macSigned: false, appImage: '/a/Alex.AppImage' }),
    ).toBe(true);
    // A .deb belongs to the system's package manager, which needs the administrator password.
    expect(canInstallUpdates({ platform: 'linux', macSigned: false, appImage: undefined })).toBe(
      false,
    );
  });

  it('installs on macOS only in a build signed with a Developer ID', () => {
    expect(canInstallUpdates({ platform: 'darwin', macSigned: true, appImage: undefined })).toBe(
      true,
    );
    expect(canInstallUpdates({ platform: 'darwin', macSigned: false, appImage: undefined })).toBe(
      false,
    );
  });
});

vi.mock('electron', () => ({}));

describe('UpdateService logging', () => {
  it('logs one failure once, though the updater reports it twice', async () => {
    const updater = new FakeUpdater();
    updater.next = 'fail';
    const logged: string[] = [];
    const service = new UpdateService({
      updater,
      current: '1.0.0',
      installed: true,
      install: true,
      automatic: () => true,
      now: () => 1,
      every: () => () => {},
      onChange: () => {},
      log: (message) => void logged.push(message),
    });
    await service.check();
    expect(logged).toEqual(['update check failed: net::ERR_INTERNET_DISCONNECTED']);
  });

  it('logs only the first line of a failure, not the server answer that follows', async () => {
    const updater = new FakeUpdater();
    updater.checkForUpdates = () =>
      Promise.reject(
        new Error('404 \n"method: GET url: https://github.com/a/b/releases.atom"\nHeaders: {}'),
      );
    const logged: string[] = [];
    const service = new UpdateService({
      updater,
      current: '1.0.0',
      installed: true,
      install: true,
      automatic: () => true,
      now: () => 1,
      every: () => () => {},
      onChange: () => {},
      log: (message) => void logged.push(message),
    });
    await service.check();
    expect(logged).toEqual(['update check failed: 404']);
  });
});
