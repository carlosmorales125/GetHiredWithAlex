import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** The browsers Playwright MCP can drive as they are installed. */
export type InstalledBrowser = 'chrome' | 'msedge';

/** Where each browser is usually installed, on each system. */
function placesOf(
  browser: InstalledBrowser,
  platform: NodeJS.Platform,
  env: NodeJS.ProcessEnv,
): string[] {
  const home = env.HOME ?? env.USERPROFILE ?? '';
  const windows = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(
    (folder): folder is string => Boolean(folder),
  );
  const mac = ['/Applications', join(home, 'Applications')];
  if (browser === 'chrome') {
    if (platform === 'darwin') {
      return mac.map((folder) =>
        join(folder, 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome'),
      );
    }
    if (platform === 'win32') {
      return windows.map((folder) => join(folder, 'Google', 'Chrome', 'Application', 'chrome.exe'));
    }
    return ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/opt/google/chrome/chrome'];
  }
  if (platform === 'darwin') {
    return mac.map((folder) =>
      join(folder, 'Microsoft Edge.app', 'Contents', 'MacOS', 'Microsoft Edge'),
    );
  }
  if (platform === 'win32') {
    return windows.map((folder) => join(folder, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
  }
  return [
    '/usr/bin/microsoft-edge',
    '/usr/bin/microsoft-edge-stable',
    '/opt/microsoft/msedge/msedge',
  ];
}

/** Chrome if it is installed, else Edge, else null. */
export function findBrowser({
  platform = process.platform,
  env = process.env,
  exists = existsSync,
}: {
  platform?: NodeJS.Platform;
  env?: NodeJS.ProcessEnv;
  exists?: (path: string) => boolean;
} = {}): InstalledBrowser | null {
  for (const browser of ['chrome', 'msedge'] as const) {
    if (placesOf(browser, platform, env).some((place) => exists(place))) return browser;
  }
  return null;
}
