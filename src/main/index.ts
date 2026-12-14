import { app, BrowserWindow, ipcMain, Menu, nativeTheme } from 'electron';
import type { Appearance, IpcEvent, IpcEventPayload } from '@shared/ipc-contract';
import { resolveUiLanguage } from '@shared/languages';
import { registerAppScheme, serveApp } from './app-protocol';
import { openDatabase, type AlexDatabase } from './db';
import { readEnvironment, type Environment } from './environment';
import { availableLanguages, createMainI18n } from './i18n';
import { registerHandlers } from './ipc/handlers';
import { createIpcRegistrar } from './ipc/register';
import { buildMenuTemplate } from './menu';
import { isAppUrl } from './security';
import { exportPdf } from './services/export-service';
import { SettingsService } from './services/settings-service';
import { spawnWorker } from './services/spawn-worker';
import { SystemService } from './services/system-service';
import { WorkerHost } from './services/worker-host';
import { createWindow, denyPermissions, focusWindow, lockDownWebContents } from './window';

function tryOpenDatabase(environment: Environment): AlexDatabase | null {
  try {
    return openDatabase({
      file: environment.databaseFile,
      migrationsFolder: environment.migrationsFolder,
    });
  } catch (error) {
    // The home screen tells the user. Only the code goes to the log.
    const code = error instanceof Error && 'code' in error ? String(error.code) : 'unknown';
    console.error(`Could not open the database (${code})`);
    return null;
  }
}

async function start(environment: Environment): Promise<void> {
  const { devServerUrl } = environment;
  const database = tryOpenDatabase(environment);
  const settings = new SettingsService(database);
  const system = new SystemService();

  const appearance = (): Appearance => ({
    settings: settings.get(),
    language:
      environment.forcedLanguage ??
      resolveUiLanguage({
        setting: settings.get().ui_language,
        system: app.getPreferredSystemLanguages(),
        available: availableLanguages,
      }),
  });

  const hostServices = {
    'pdf:export': ({ html, fileName }: { html: string; fileName: string }) =>
      exportPdf({ html, fileName, folder: environment.documentsFolder }),
    notify: ({ title, body }: { title: string; body: string }) => system.notify(title, body),
    'power:keepAwake': ({ active }: { active: boolean }) => system.keepAwake(active),
    'external:open': ({ url }: { url: string }) => system.openExternal(url),
  };
  const worker = new WorkerHost({
    spawn: () => spawnWorker(environment.workerFile, environment.workerEnv),
    handlers: hostServices,
    // Filled in by SecretsService in milestone M1.
    secrets: () => ({ openRouterKey: null, databaseKey: null }),
  });

  const send = <E extends IpcEvent>(event: E, payload: IpcEventPayload<E>) => {
    for (const window of BrowserWindow.getAllWindows()) window.webContents.send(event, payload);
  };
  worker.onStatus((status) => {
    // A crashed worker can't release this itself.
    if (status.state !== 'running') system.keepAwake(false);
    send('worker:statusChanged', status);
  });

  const i18n = await createMainI18n(appearance().language);
  const applyAppearance = async () => {
    const { settings: current, language } = appearance();
    nativeTheme.themeSource = current.theme;
    await i18n.changeLanguage(language);
    Menu.setApplicationMenu(
      Menu.buildFromTemplate(
        buildMenuTemplate({
          t: i18n.getFixedT(null, 'menu'),
          settings: current,
          languages: availableLanguages,
          platform: process.platform,
          development: devServerUrl !== undefined,
          updateSettings: (patch) => void settings.update(patch),
          openLink: (link) => void system.openLink(link, language),
        }),
      ),
    );
  };
  settings.onChange(() => {
    void applyAppearance();
    send('settings:changed', appearance());
  });
  await applyAppearance();

  const handle = createIpcRegistrar(ipcMain, (event) =>
    isAppUrl(event.senderFrame?.url ?? '', devServerUrl),
  );
  registerHandlers(handle, { databaseOk: database !== null, settings, system, worker, appearance });

  serveApp(environment.rendererFolder);
  denyPermissions();
  worker.start();

  let mainWindow: BrowserWindow | null = null;
  const openWindow = () => {
    if (mainWindow) return focusWindow(mainWindow);
    mainWindow = createWindow(environment, appearance());
    mainWindow.once('closed', () => {
      mainWindow = null;
    });
  };
  openWindow();
  app.on('second-instance', openWindow);
  app.on('activate', openWindow);

  let stopped = false;
  app.on('will-quit', (event) => {
    if (stopped) return;
    event.preventDefault();
    void worker.stop().finally(() => {
      stopped = true;
      database?.close();
      app.quit();
    });
  });

  if (environment.testHooks) {
    Object.assign(globalThis, { alexTest: { worker, hostServices } });
  }
}

app.setAppUserModelId('com.quanhex.alex');
app.enableSandbox();
registerAppScheme();

if (app.requestSingleInstanceLock()) {
  const environment = readEnvironment();
  lockDownWebContents(environment.devServerUrl);
  app.on('window-all-closed', () => {
    // On macOS, apps stay open until the user quits them.
    if (process.platform !== 'darwin') app.quit();
  });
  void app.whenReady().then(() => start(environment));
} else {
  app.quit();
}
