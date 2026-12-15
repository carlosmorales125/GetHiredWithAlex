import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, sep } from 'node:path';
import { mcpEnv } from './client';

/** Playwright, as Playwright MCP brings it: outside the app's archive. */
function playwrightPath(file: string): string {
  const fromMcp = createRequire(
    createRequire(import.meta.url).resolve('@playwright/mcp/package.json'),
  );
  const playwright = dirname(fromMcp.resolve('playwright/package.json'));
  const path = file.startsWith('core:')
    ? join(
        dirname(
          createRequire(join(playwright, 'package.json')).resolve('playwright-core/package.json'),
        ),
        file.slice(5),
      )
    : join(playwright, file);
  return path.replace(`${sep}app.asar${sep}`, `${sep}app.asar.unpacked${sep}`);
}

/** Playwright's own command, which installs browsers. */
export const playwrightCliPath = () => playwrightPath('cli.js');

/** The Chromium build this version of Playwright drives. */
export function chromiumRevision(): string {
  const { browsers } = JSON.parse(readFileSync(playwrightPath('core:browsers.json'), 'utf8')) as {
    browsers: { name: string; revision: string }[];
  };
  return browsers.find(({ name }) => name === 'chromium')!.revision;
}

export function chromiumInstalled(folder: string, revision = chromiumRevision()): boolean {
  return existsSync(join(folder, `chromium-${revision}`));
}

/** The last share done that Playwright printed, such as "| 40% of 165.4 MiB". */
export function progressOf(output: string): number | null {
  const all = [...output.matchAll(/(\d{1,3})% of /g)];
  const last = all.at(-1);
  return last ? Math.min(100, Number(last[1])) / 100 : null;
}

/**
 * Downloads Chromium into Alex's own folder, once, after the user agreed. Only when neither Chrome
 * nor Edge is installed. Cancelling stops the download.
 */
export function installChromium(options: {
  /** Electron itself, run as Node. */
  command: string;
  cliPath: string;
  folder: string;
  onProgress: (fraction: number) => void;
  signal: AbortSignal;
  /** For tests. */
  env?: Record<string, string>;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (options.signal.aborted) return reject(new Error('Download cancelled'));
    const child = spawn(options.command, [options.cliPath, 'install', '--no-shell', 'chromium'], {
      env: { ...mcpEnv(), PLAYWRIGHT_BROWSERS_PATH: options.folder, ...options.env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let errors = '';
    let last = -1;
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
      const fraction = progressOf(chunk);
      if (fraction !== null && fraction !== last) {
        last = fraction;
        options.onProgress(fraction);
      }
    });
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
      errors = (errors + chunk).slice(-2_000);
    });
    const cancel = () => child.kill();
    options.signal.addEventListener('abort', cancel, { once: true });
    child.on('error', reject);
    child.on('exit', (code) => {
      options.signal.removeEventListener('abort', cancel);
      if (options.signal.aborted) return reject(new Error('Download cancelled'));
      if (code === 0) return resolve();
      reject(new Error(errors.trim() || `The browser download failed (${code})`));
    });
  });
}
