import { join } from 'node:path';
import { app } from 'electron';
import { PSEUDO_RTL, type UiLanguage } from '@shared/languages';

/** Test switches do nothing in a packaged app. */
const testSwitch = (name: string) => !app.isPackaged && process.env[name] === '1';

/** LangChain must never send anything out, even if the user's system has tracing turned on. */
const TRACING_OFF = { LANGCHAIN_TRACING_V2: 'false', LANGSMITH_TRACING: 'false' };

export function readEnvironment() {
  Object.assign(process.env, TRACING_OFF);
  const userData = app.getPath('userData');
  const root = app.getAppPath();
  const testHooks = testSwitch('ALEX_TEST_HOOKS');
  const forcedLanguage: UiLanguage | undefined = testSwitch('ALEX_PSEUDO_RTL')
    ? PSEUDO_RTL
    : undefined;
  return {
    testHooks,
    /** Set while `pnpm dev` runs. */
    devServerUrl: app.isPackaged ? undefined : process.env.ELECTRON_RENDERER_URL,
    forcedLanguage,
    rendererFolder: join(root, 'out/renderer'),
    preloadFile: join(root, 'out/preload/index.cjs'),
    workerFile: join(root, 'out/main/worker.js'),
    migrationsFolder: app.isPackaged
      ? join(process.resourcesPath, 'migrations')
      : join(root, 'src/main/db/migrations'),
    databaseFile: join(userData, 'alex.db'),
    documentsFolder: join(userData, 'files'),
    windowStateFile: join(userData, 'window-state.json'),
    workerEnv: {
      ...process.env,
      ...TRACING_OFF,
      ALEX_TEST_HOOKS: testHooks ? '1' : '0',
    },
  };
}

export type Environment = ReturnType<typeof readEnvironment>;
