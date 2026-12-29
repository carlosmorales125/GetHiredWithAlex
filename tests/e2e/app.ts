import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  _electron,
  test as base,
  expect,
  type ElectronApplication,
  type Page,
} from '@playwright/test';
import type { WorkerHost } from '../../src/main/services/worker-host';
import type { hostMethods } from '../../src/shared/worker-protocol';
import type { Handlers } from '../../src/shared/rpc';

declare global {
  // Set by src/main/index.ts when ALEX_TEST_HOOKS=1.
  var alexTest: {
    worker: WorkerHost;
    hostServices: Handlers<typeof hostMethods>;
    documentFontCss: (text: string, language: string) => Promise<string>;
    /** The open database, so tests can change it without its key. */
    database: { exec: (sql: string) => void } | null;
    /** The network origins main and every session asked for since the start. */
    network: () => string[];
  };
}

export const root = join(import.meta.dirname, '../..');

export interface Alex {
  app: ElectronApplication;
  page: Page;
  /** Problems the page reported, such as blocked resources. */
  consoleErrors: string[];
}

const launchArguments = (userData: string) => [
  '.',
  `--user-data-dir=${userData}`,
  // Keeps tests away from the developer's real keychain.
  '--use-mock-keychain',
  // A stand-in microphone that plays silence, so the room is never heard and every machine (and
  // CI) runs the real capture path the same way; audio a test means to say goes through
  // `__alexFeedAudio`. A test may pass its own file, which wins (the later switch counts). Not
  // `--use-fake-ui-for-media-stream`: Alex's own permission handlers must still decide.
  '--use-fake-device-for-media-stream',
  `--use-file-for-fake-audio-capture=${join(root, 'tests/fixtures/voice/silence.wav')}`,
];

function environment(extra: Record<string, string> = {}): Record<string, string> {
  const inherited = Object.entries(process.env).filter(
    (entry): entry is [string, string] =>
      entry[1] !== undefined && entry[0] !== 'ELECTRON_RENDERER_URL',
  );
  return {
    ...Object.fromEntries(inherited),
    ALEX_TEST_HOOKS: '1',
    ALEX_SKIP_ONBOARDING: '1',
    // Jobs are only read unless a test chooses more, as before the queue.
    ALEX_QUEUE_BATCH: 'read',
    // Nothing listens here, so a test that forgets its stand-in server can't reach the real one.
    ALEX_OPENROUTER_URL: 'http://127.0.0.1:9',
    ALEX_OLLAMA_URL: 'http://127.0.0.1:9',
    // Nor Alex's voice model release: a test that downloads models passes its own stand-in.
    ALEX_TEST_VOICE_MODELS_URL: 'http://127.0.0.1:9/voice-models-1/',
    ...extra,
  };
}

/**
 * Quits the way a user does. Playwright's own `close` quits from the debugger, which can interrupt
 * Electron while it opens or closes a window, and crashes it. After a crash, macOS may not finish
 * starting the next copy.
 */
async function quit(app: ElectronApplication): Promise<void> {
  const child = app.process();
  if (child.exitCode !== null || child.signalCode !== null) return;
  const ended = new Promise<string | null>((done) => {
    child.once('exit', (code, signal) => done(code === 0 ? null : `ended with ${signal ?? code}`));
  });
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<string>((done) => {
    timer = setTimeout(() => done('did not quit'), 15_000);
  });
  // The app may be gone before it can answer.
  void app.evaluate(({ app: alex }) => void setTimeout(() => alex.quit(), 0)).catch(() => {});
  const problem = await Promise.race([ended, late]);
  clearTimeout(timer);
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  if (problem) throw new Error(`Alex ${problem}.`);
}

/** `launch` starts the built app; every launch in one test shares the same user data folder. */
export const test = base.extend<{
  userData: string;
  launch: (extra?: Record<string, string>, flags?: string[]) => Promise<Alex>;
}>({
  // eslint-disable-next-line no-empty-pattern
  userData: async ({}, provide) => {
    const folder = mkdtempSync(join(tmpdir(), 'alex e2e '));
    await provide(folder);
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  },
  launch: async ({ userData }, provide, info) => {
    const running = new Set<ElectronApplication>();
    await provide(async (extra, flags = []) => {
      const app = await _electron.launch({
        args: [...launchArguments(userData), ...flags],
        cwd: root,
        env: environment(extra),
        // Playwright pretends the system is light unless told not to.
        colorScheme: null,
      });
      // Once: Playwright forgets the process of an app that has quit, before it says 'close'.
      let quitting: Promise<void> | undefined;
      app.close = () => (quitting ??= quit(app));
      running.add(app);
      app.once('close', () => running.delete(app));
      const page = await app.firstWindow();
      const consoleErrors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
      page.on('pageerror', (error) => consoleErrors.push(String(error)));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // The page can be ready before the window is on screen; users only act on what they see.
      await expect
        .poll(() =>
          app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.isVisible()),
        )
        .toBe(true);
      return { app, page, consoleErrors };
    });
    for (const app of running) {
      const page = app.windows()[0];
      if (page && info.status !== info.expectedStatus) {
        // What was on screen, for failures that don't happen again.
        const body = await page.locator('body').ariaSnapshot();
        await info.attach('page', { body, contentType: 'text/plain' });
        console.log(body);
      }
      await app.close();
    }
  },
});

/** Starts a second copy without Playwright, the way a user would. Resolves with its exit code. */
export function launchSecondCopy(userData: string): Promise<number | null> {
  const electron = createRequire(import.meta.url)('electron') as string;
  const child = spawn(electron, launchArguments(userData), { cwd: root, env: environment() });
  return new Promise((resolve) => child.once('exit', resolve));
}

export const resize = (app: ElectronApplication, width: number, height: number) =>
  app.evaluate(
    ({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0]!.setContentSize(...size),
    [width, height] as [number, number],
  );

export { expect };

/** Opens Settings at one of its tabs, by position and id, so it works in any language. */
export async function openSettings(page: Page, tab = 'providers'): Promise<void> {
  await page.getByRole('navigation').first().getByRole('button').nth(5).click();
  await page.locator(`[data-tab=${tab}]`).click();
  await expect(page.locator(`#panel-${tab}`)).toBeVisible();
}

/** The first start asks to accept the User Agreement before anything else. */
export async function acceptTerms(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome to Alex' })).toBeVisible();
  await page.getByRole('checkbox', { name: 'I have read and accept the User Agreement' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome', exact: true })).toBeVisible();
}
