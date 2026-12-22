// Checks what electron-builder put inside the app (electron-builder.config.mjs, afterPack).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { listPackage } from '@electron/asar';

/**
 * The voice models every copy ships with (`bundled` in src/shared/voice-models.ts, which a test
 * keeps this list equal to), copied from `resources/voice` (`pnpm voice:fetch`). The others are
 * downloaded on request, even when `pnpm voice:fetch --all` put them there too.
 */
export const BUNDLED_VOICE_MODELS = [
  'vad-silero',
  'stt-moonshine-en',
  'tts-espeak-data',
  'tts-piper-en',
];

/** What may be inside the app's archive: the built app, its package file and its dependencies. */
const ALLOWED = /^\/(package\.json$|out(\/|$)|node_modules(\/|$))/;

/** Ready-made native binaries, named after the system they run on (`darwin-arm64.node`). */
const BINARY = /\/prebuilds\/([a-z0-9]+)-[^/]+\.node$/;

/** @type {Record<string, string[]>} */
const SYSTEMS = { darwin: ['darwin'], win32: ['win32'], linux: ['linux', 'linuxmusl'] };

/** The speech engine's addon, one package per system (`sherpa-onnx-darwin-arm64`, `-win-x64`). */
const SPEECH_ENGINE = /\/node_modules\/sherpa-onnx-([a-z]+)-[a-z0-9]+(\/|$)/;

/** @type {Record<string, string>} */
const SPEECH_SYSTEMS = { darwin: 'darwin', win32: 'win', linux: 'linux' };

/**
 * The files in a packaged app's archive that don't belong there: anything from the project
 * outside the built app, and native binaries (SQLite's, the speech engine's) for another system.
 * @param {string[]} paths
 * @param {'darwin' | 'win32' | 'linux'} platform
 * @returns {string[]}
 */
export function packageProblems(paths, platform) {
  return paths.filter((path) => {
    const normal = path.replaceAll('\\', '/');
    if (!ALLOWED.test(normal)) return true;
    const engine = SPEECH_ENGINE.exec(normal)?.[1];
    if (engine !== undefined && engine !== SPEECH_SYSTEMS[platform]) return true;
    const system = BINARY.exec(normal)?.[1];
    return system !== undefined && !SYSTEMS[platform].includes(system);
  });
}

/**
 * electron-builder's afterPack hook: stops the build when the archive holds anything else, or
 * the bundled voice models are missing.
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
  const missing = BUNDLED_VOICE_MODELS.filter((id) => !existsSync(join(resources, 'voice', id)));
  if (missing.length > 0)
    throw new Error(
      `The app lacks its voice models (run \`pnpm voice:fetch\`): ${missing.join(', ')}`,
    );
}
