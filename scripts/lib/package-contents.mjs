// Checks what electron-builder put inside the app (electron-builder.config.mjs, afterPack).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { listPackage } from '@electron/asar';

/** What may be inside the app's archive: the built app, its package file and its dependencies. */
const ALLOWED = /^\/(package\.json$|out(\/|$)|node_modules(\/|$))/;

/** Ready-made native binaries, named after the system they run on (`darwin-arm64.node`). */
const BINARY = /\/prebuilds\/([a-z0-9]+)-[^/]+\.node$/;

/** @type {Record<string, string[]>} */
const SYSTEMS = { darwin: ['darwin'], win32: ['win32'], linux: ['linux', 'linuxmusl'] };

/**
 * The files in a packaged app's archive that don't belong there: anything from the project
 * outside the built app, and native binaries for another system.
 * @param {string[]} paths
 * @param {'darwin' | 'win32' | 'linux'} platform
 * @returns {string[]}
 */
export function packageProblems(paths, platform) {
  return paths.filter((path) => {
    const normal = path.replaceAll('\\', '/');
    if (!ALLOWED.test(normal)) return true;
    const system = BINARY.exec(normal)?.[1];
    return system !== undefined && !SYSTEMS[platform].includes(system);
  });
}

/**
 * electron-builder's afterPack hook: stops the build when the archive holds anything else.
 * @param {{ appOutDir: string, electronPlatformName: string, packager: { appInfo: { productFilename: string } } }} context
 */
export function checkPackage(context) {
  const platform = /** @type {'darwin' | 'win32' | 'linux'} */ (context.electronPlatformName);
  const resources =
    platform === 'darwin'
      ? join(
          context.appOutDir,
          `${context.packager.appInfo.productFilename}.app`,
          'Contents',
          'Resources',
        )
      : join(context.appOutDir, 'resources');
  const archive = join(resources, 'app.asar');
  if (!existsSync(archive)) throw new Error(`No app archive at ${archive}`);
  const problems = packageProblems(listPackage(archive, { isPack: false }), platform);
  if (problems.length > 0)
    throw new Error(`The app holds files it must not:\n${problems.slice(0, 20).join('\n')}`);
}
