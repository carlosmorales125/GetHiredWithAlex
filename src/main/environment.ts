import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { app } from 'electron';
import { DEFAULT_ADDRESSES } from '@shared/local-server';
import { PSEUDO_RTL, type UiLanguage } from '@shared/languages';
import { z } from 'zod';
import { queueBatchSchema } from '@shared/queue';
import { TRACING_OFF } from './startup';

const readPackage = (root: string): { alexMacSigned?: unknown } => {
  try {
    return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      alexMacSigned?: unknown;
    };
  } catch {
    return {};
  }
};

/** Test switches do nothing in a packaged app. */
const testSwitch = (name: string) => !app.isPackaged && process.env[name] === '1';
/** A value only test builds read. */
const testValue = (name: string) => (app.isPackaged ? undefined : process.env[name] || undefined);

export function readEnvironment() {
  Object.assign(process.env, TRACING_OFF);
  const userData = app.getPath('userData');
  const root = app.getAppPath();
  const testHooks = testSwitch('ALEX_TEST_HOOKS');
  /** Tests use a stand-in on this computer. */
  const openRouterUrl =
    (!app.isPackaged && process.env.ALEX_OPENROUTER_URL) || 'https://openrouter.ai';
  const forcedLanguage: UiLanguage | undefined = testSwitch('ALEX_PSEUDO_RTL')
    ? PSEUDO_RTL
    : undefined;
  return {
    testHooks,
    /** Set while `pnpm dev` runs. */
    devServerUrl: app.isPackaged ? undefined : process.env.ELECTRON_RENDERER_URL,
    forcedLanguage,
    /** Voice stays hidden until V5; tests show the Ask Alex button and panel. */
    voiceUi: testSwitch('ALEX_VOICE_UI'),
    /** Most tests are about what comes after the first setup (and the User Agreement). */
    skipOnboarding: testSwitch('ALEX_SKIP_ONBOARDING'),
    /** Test builds stand in a newer User Agreement or Privacy Policy, to see Alex ask again. */
    legalVersions: {
      terms: testValue('ALEX_TEST_TERMS_VERSION'),
      privacy: testValue('ALEX_TEST_PRIVACY_VERSION'),
    },
    /** Test builds send the email sign-up to a server on this computer. */
    emailApi: testValue('ALEX_TEST_EMAIL_API'),
    /** Test builds stand in a tip link, since the real ones may not exist yet. */
    supportUrl: testValue('ALEX_TEST_SUPPORT_URL'),
    /** Set by electron-builder.config.mjs when the macOS build has a Developer ID signature. */
    macSigned: readPackage(root).alexMacSigned === true,
    /**
     * Tests stand in for the update check: `install` finds a version Alex can install,
     * `download` one the user has to download, `latest` nothing newer.
     */
    fakeUpdate: app.isPackaged
      ? undefined
      : z
          .enum(['install', 'download', 'latest'])
          .optional()
          .catch(undefined)
          .parse(process.env.ALEX_FAKE_UPDATE),
    /** Most tests add jobs to read only, as Alex did before the queue. */
    queueBatch: app.isPackaged
      ? undefined
      : queueBatchSchema.optional().catch(undefined).parse(process.env.ALEX_QUEUE_BATCH),
    /** Test builds download voice models from a server on this computer. */
    voiceModelsUrl: testValue('ALEX_TEST_VOICE_MODELS_URL'),
    /** Downloaded voice models, each in `<id>/`. "Delete all data" removes them with the rest. */
    voiceModelsFolder: join(userData, 'voice-models'),
    /** The voice models that ship inside the app (`pnpm voice:fetch` in development). */
    bundledVoiceFolder: app.isPackaged
      ? join(process.resourcesPath, 'voice')
      : join(root, 'resources/voice'),
    rendererFolder: join(root, 'out/renderer'),
    /** The tray icon, Windows' badge dot and Linux's window icon (`pnpm icons`). */
    iconsFolder: app.isPackaged
      ? join(process.resourcesPath, 'icons')
      : join(root, 'build/resources'),
    preloadFile: join(root, 'out/preload/index.cjs'),
    /** The floating pill's own preload (Voice mode): `pill.onStatus` and `pill.turnOff` only. */
    pillPreloadFile: join(root, 'out/preload/pill.cjs'),
    workerFile: join(root, 'out/main/worker.js'),
    migrationsFolder: app.isPackaged
      ? join(process.resourcesPath, 'migrations')
      : join(root, 'src/main/db/migrations'),
    databaseFile: join(userData, 'alex.db'),
    checkpointsFile: join(userData, 'checkpoints.db'),
    /** Where exported resumes and cover letters go: the user's Documents, or a test's own folder. */
    documentsFolder: testHooks ? join(userData, 'files') : join(app.getPath('documents'), 'Alex'),
    secretsFile: join(userData, 'secrets.bin'),
    openRouterUrl,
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
      // OpenRouter's speech endpoints (Voice mode), or a test's stand-in.
      ALEX_OPENROUTER_API: `${openRouterUrl}/api/v1`,
      // The browser agent's own folders. Sign-ins to job sites last in its profile.
      ALEX_BROWSER_DIR: join(userData, 'browsers'),
      ALEX_BROWSER_PROFILE: join(userData, 'browser-profile'),
      ALEX_AGENT_OUTPUT: join(userData, 'agent-output'),
      // The only folder the agent may upload files from.
      ALEX_DOCUMENTS_DIR: testHooks
        ? join(userData, 'files')
        : join(app.getPath('documents'), 'Alex'),
      // Test switches, never on in a packaged app.
      ALEX_PRIVATE_PAGES: testSwitch('ALEX_PRIVATE_PAGES') ? '1' : '0',
      ALEX_AGENT_HEADLESS: testSwitch('ALEX_AGENT_HEADLESS') ? '1' : '0',
    },
  };
}

export type Environment = ReturnType<typeof readEnvironment>;
