// `pnpm size:check` (rule V-9): the installed app plus every voice model a user can download
// must stay under 1.9 GB. Measures the unpacked app `pnpm package` built for this system
// (`dist/<os>-unpacked`, or `dist/mac*/Alex.app`; `--app <path>` for another) and adds the
// download size of every model that isn't bundled (bundled ones are already inside the app).
// Run `pnpm build && pnpm package` first.
import { existsSync, lstatSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

export const BUDGET_BYTES = 1_900_000_000;

/** @param {number} bytes */
const mb = (bytes) => `${(bytes / 1_000_000).toFixed(1)} MB`;

/**
 * What the app and the downloadable models come to, against the budget.
 * @param {{ appBytes: number, models: readonly { id: string, bundled: boolean, files: readonly { bytes: number }[] }[] }} input
 * @returns {{ total: number, ok: boolean, lines: string[] }}
 */
export function budgetReport({ appBytes, models }) {
  const downloads = models
    .filter((model) => !model.bundled)
    .map((model) => ({
      id: model.id,
      bytes: model.files.reduce((sum, file) => sum + file.bytes, 0),
    }));
  const total = downloads.reduce((sum, model) => sum + model.bytes, appBytes);
  const ok = total <= BUDGET_BYTES;
  const lines = [
    `App (with bundled voice models)  ${mb(appBytes)}`,
    ...downloads.map((model) => `  + ${model.id}  ${mb(model.bytes)}`),
    `Total  ${mb(total)} of ${mb(BUDGET_BYTES)}: ${ok ? 'within the budget' : 'OVER THE BUDGET'}`,
  ];
  return { total, ok, lines };
}

/**
 * Every file's size under a folder, links counted as links (an app bundle holds many).
 * @param {string} path
 * @returns {number}
 */
function sizeOf(path) {
  const stat = lstatSync(path);
  if (!stat.isDirectory()) return stat.size;
  return readdirSync(path).reduce((sum, name) => sum + sizeOf(join(path, name)), 0);
}

/**
 * The unpacked app electron-builder made for this system.
 * @param {string} dist
 * @returns {string | null}
 */
function findApp(dist) {
  if (process.platform === 'darwin') {
    const own = process.arch === 'arm64' ? 'mac-arm64' : 'mac';
    const folders = existsSync(dist)
      ? readdirSync(dist).filter((name) => name.startsWith('mac'))
      : [];
    for (const folder of [own, ...folders]) {
      const app = join(dist, folder, 'Alex.app');
      if (existsSync(app)) return app;
    }
    return null;
  }
  const app = join(dist, process.platform === 'win32' ? 'win-unpacked' : 'linux-unpacked');
  return existsSync(app) ? app : null;
}

async function main() {
  const flag = process.argv.indexOf('--app');
  const app =
    flag === -1
      ? findApp(resolve('dist'))
      : resolve(/** @type {string} */ (process.argv[flag + 1]));
  if (!app || !existsSync(app)) {
    console.error('No packaged app found. Run `pnpm build && pnpm package` first.');
    process.exit(1);
  }
  const { VOICE_MODELS } = await import('../src/shared/voice-models.ts');
  const report = budgetReport({ appBytes: sizeOf(app), models: VOICE_MODELS });
  console.log(`Measured ${app}`);
  for (const line of report.lines) console.log(line);
  process.exit(report.ok ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
