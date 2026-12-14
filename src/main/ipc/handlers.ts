import { app } from 'electron';
import type { Appearance } from '@shared/ipc-contract';
import type { OpenRouterService } from '../services/openrouter-service';
import type { SettingsService } from '../services/settings-service';
import type { SystemService } from '../services/system-service';
import type { WorkerHost } from '../services/worker-host';
import type { HandleIpc } from './register';

export function registerHandlers(
  handle: HandleIpc,
  services: {
    databaseOk: boolean;
    settings: SettingsService;
    system: SystemService;
    worker: WorkerHost;
    openRouter: OpenRouterService;
    appearance: () => Appearance;
    focusApp: () => void;
  },
): void {
  const { settings, system, worker, openRouter, appearance } = services;

  handle('app:info', () => ({
    version: app.getVersion(),
    database: services.databaseOk ? 'ok' : 'error',
  }));
  handle('app:ping', async () => {
    const start = performance.now();
    await worker.call('ping', undefined, { timeoutMs: 5_000 });
    return { roundTripMs: Math.max(1, Math.round(performance.now() - start)) };
  });
  handle('app:openLink', (link) => system.openLink(link, appearance().language));
  handle('settings:get', () => appearance());
  handle('settings:set', (patch) => {
    settings.update(patch as Parameters<SettingsService['update']>[0]);
    return appearance();
  });
  handle('worker:status', () => worker.status);

  handle('openrouter:status', () => openRouter.status());
  handle('openrouter:connect', async (input) => {
    const result = await openRouter.connect(input);
    // The user is still in the browser; bring them back to see how it went.
    if (result.ok || result.reason !== 'cancelled') services.focusApp();
    return result;
  });
  handle('openrouter:cancelConnect', () => openRouter.cancelConnect());
  handle('openrouter:saveKey', (input) => openRouter.saveKey(input));
  handle('openrouter:check', () => openRouter.check());
  handle('openrouter:removeKey', () => openRouter.removeKey());
}
