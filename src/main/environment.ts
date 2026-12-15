import { join } from 'node:path';
import { app } from 'electron';
import { DEFAULT_ADDRESSES } from '@shared/local-server';
import { PSEUDO_RTL, type UiLanguage } from '@shared/languages';
import { TRACING_OFF } from './startup';

/** Test switches do nothing in a packaged app. */
const testSwitch = (name: string) => !app.isPackaged && process.env[name] === '1';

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
    /** Most tests are about what comes after the first setup. */
    skipOnboarding: testSwitch('ALEX_SKIP_ONBOARDING'),
    rendererFolder: join(root, 'out/renderer'),
    preloadFile: join(root, 'out/preload/index.cjs'),
    workerFile: join(root, 'out/main/worker.js'),
    migrationsFolder: app.isPackaged
      ? join(process.resourcesPath, 'migrations')
      : join(root, 'src/main/db/migrations'),
    databaseFile: join(userData, 'alex.db'),
    checkpointsFile: join(userData, 'checkpoints.db'),
    /** Where exported resumes and cover letters go: the user's Documents, or a test's own folder. */
    documentsFolder: testHooks ? join(userData, 'files') : join(app.getPath('documents'), 'Alex'),
    secretsFile: join(userData, 'secrets.bin'),
    /** Tests use a stand-in on this computer. */
    openRouterUrl: (!app.isPackaged && process.env.ALEX_OPENROUTER_URL) || 'https://openrouter.ai',
    /** Where to look for Ollama. Tests must not find the developer's own. */
    ollamaUrl: (!app.isPackaged && process.env.ALEX_OLLAMA_URL) || DEFAULT_ADDRESSES.ollama,
    /** Tests serve job pages from this computer, which is refused otherwise. */
    allowPrivatePages: testSwitch('ALEX_PRIVATE_PAGES'),
    windowStateFile: join(userData, 'window-state.json'),
    workerEnv: {
      ...process.env,
      ...TRACING_OFF,
      ALEX_TEST_HOOKS: testHooks ? '1' : '0',
      ALEX_CHECKPOINTS_FILE: join(userData, 'checkpoints.db'),
    },
  };
}

export type Environment = ReturnType<typeof readEnvironment>;
