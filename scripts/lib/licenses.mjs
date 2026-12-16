// The open-source licenses of everything Alex ships, for About Alex → Open-source licenses.
// A Vite plugin records the packages each bundle uses; the renderer's build writes
// `licenses.json` with those, the packages shipped unbundled, and Electron.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import process from 'node:process';

const LICENSE_FILE = /^(?:licen[cs]e|copying|ofl)(?:[.-].*)?$/i;

/** The folder of the package a module comes from, or null for the app's own code. */
export function packageOf(id) {
  const path = id.replace(/^\0/, '').replace(/\?.*$/, '');
  const at = path.lastIndexOf(`node_modules${sep}`);
  if (at === -1) return null;
  const rest = path.slice(at + `node_modules${sep}`.length).split(sep);
  const parts = rest[0]?.startsWith('@') ? 2 : 1;
  if (rest.length < parts || rest[0] === '.pnpm') return null;
  return path.slice(0, at + `node_modules${sep}`.length) + rest.slice(0, parts).join(sep);
}

/** A package's name, version, license and the text of its license file. */
export function readLicense(folder) {
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
  } catch {
    return null;
  }
  if (!manifest.name || !manifest.version) return null;
  const file = readdirSync(folder)
    .filter((name) => LICENSE_FILE.test(name))
    .sort((a, b) => a.length - b.length)[0];
  const license =
    typeof manifest.license === 'string' ? manifest.license : (manifest.license?.type ?? 'UNKNOWN');
  return {
    name: manifest.name,
    version: manifest.version,
    license,
    text: file ? readFileSync(join(folder, file), 'utf8').trim() : null,
  };
}

/** Packages that ship in `node_modules`, unbundled: the production dependencies and theirs. */
function shippedUnbundled(root) {
  const output = execFileSync('pnpm', ['licenses', 'list', '--prod', '--json'], {
    cwd: root,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  return Object.values(JSON.parse(output)).flatMap((packages) =>
    packages.flatMap(({ paths }) => paths),
  );
}

/** The address layouts in `src/shared/countries/address-data.json` (copied by `scripts/address-data.ts`). */
export const ADDRESS_DATA_CREDIT = {
  name: 'Google address metadata (libaddressinput)',
  version: '2026-12',
  license: 'CC-BY-4.0',
  text: [
    'Address layouts and region names: Google address metadata from libaddressinput',
    'https://github.com/google/libaddressinput',
    'Licensed under the Creative Commons Attribution 4.0 International License (CC BY 4.0):',
    'https://creativecommons.org/licenses/by/4.0/',
    'Alex copied the data into its own files and kept only the fields it needs.',
  ].join('\n'),
};

const seen = new Set();

/** Records the packages a bundle uses. With `write`, also writes `licenses.json` into it. */
export function licenses({ root, write = false }) {
  return {
    name: 'alex-licenses',
    apply: 'build',
    // Every module, CSS included (fonts arrive as CSS).
    transform(_code, id) {
      const folder = packageOf(id);
      if (folder) seen.add(folder);
      return null;
    },
    generateBundle() {
      if (!write) return;
      const folders = new Set([...seen, ...shippedUnbundled(root)]);
      // Electron itself, and the fonts: the interface's CSS inlines them, and the documents read
      // theirs from disk (`templates/font-files.ts`).
      const { devDependencies = {} } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
      for (const name of ['electron', ...Object.keys(devDependencies)]) {
        if (name !== 'electron' && !/^@fontsource(?:-variable)?\//.test(name)) continue;
        const folder = join(root, 'node_modules', ...name.split('/'));
        if (existsSync(folder)) folders.add(folder);
      }
      const list = new Map();
      for (const folder of folders) {
        const entry = readLicense(folder);
        if (entry) list.set(`${entry.name}@${entry.version}`, entry);
      }
      list.set(`${ADDRESS_DATA_CREDIT.name}@${ADDRESS_DATA_CREDIT.version}`, ADDRESS_DATA_CREDIT);
      const sorted = [...list.values()].sort((a, b) => a.name.localeCompare(b.name));
      this.emitFile({ type: 'asset', fileName: 'licenses.json', source: JSON.stringify(sorted) });
    },
  };
}
