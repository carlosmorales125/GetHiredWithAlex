// `pnpm voice:fetch [--all] [--assets <dir>]`: downloads the voice models pinned in
// src/shared/voice-models.ts into `resources/voice/<model>/<path>` (git-ignored), for
// development, tests and packaging. Without `--all`, only the bundled models (they ship inside
// the app); with it, every model. `--assets <dir>` also copies each downloadable model's files
// there under their flat release asset names, ready to upload to the `voice-models-1` release.
//
// Development only: the app itself never runs this. Every file and every archive is checked
// against its pinned SHA-256 and size before it is kept; a file is written to `<name>.part` and
// renamed only once it matches. Files already in place with the right hash are kept.
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, statSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { UPSTREAM_ARCHIVES, VOICE_MODELS } from '../../src/shared/voice-models.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'resources', 'voice');

/** @param {number} bytes */
const mb = (bytes) => `${(bytes / 1_000_000).toFixed(1)} MB`;

/**
 * SHA-256 and size of a file on disk.
 * @param {string} path
 */
async function hashFile(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return { sha256: hash.digest('hex'), bytes: statSync(path).size };
}

/**
 * @param {string} path
 * @param {{ sha256: string, bytes: number }} pin
 */
async function matches(path, pin) {
  if (!existsSync(path) || statSync(path).size !== pin.bytes) return false;
  return (await hashFile(path)).sha256 === pin.sha256;
}

/**
 * Streams a URL to `<target>.part`, hashing as it goes, and renames it once it matches the pin.
 * @param {string} url
 * @param {string} target
 * @param {{ sha256: string, bytes: number }} pin
 */
async function download(url, target, pin) {
  await mkdir(dirname(target), { recursive: true });
  const part = `${target}.part`;
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok || !response.body) throw new Error(`${url}: HTTP ${response.status}`);
  const hash = createHash('sha256');
  let bytes = 0;
  const count = new Transform({
    transform(chunk, _encoding, done) {
      hash.update(chunk);
      bytes += chunk.length;
      done(null, chunk);
    },
  });
  await pipeline(
    Readable.fromWeb(/** @type {import('node:stream/web').ReadableStream} */ (response.body)),
    count,
    createWriteStream(part),
  );
  const sha256 = hash.digest('hex');
  if (sha256 !== pin.sha256 || bytes !== pin.bytes) {
    await rm(part, { force: true });
    throw new Error(`${url}: got ${sha256} (${bytes} bytes), pinned ${pin.sha256} (${pin.bytes})`);
  }
  await rename(part, target);
}

/**
 * Moves a checked file into place through `<target>.part`.
 * @param {string} source
 * @param {string} target
 * @param {{ sha256: string, bytes: number }} pin
 * @param {string} label
 */
async function place(source, target, pin, label) {
  if (!(await matches(source, pin))) throw new Error(`${label}: does not match its pinned hash`);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(source, `${target}.part`);
  await rename(`${target}.part`, target);
}

/**
 * Downloads one archive, checks it, and takes the members these files need out of it.
 * @param {string} url
 * @param {{ file: import('../../src/shared/voice-models.ts').VoiceModelFile, target: string }[]} wanted
 */
async function fromArchive(url, wanted) {
  const pin = UPSTREAM_ARCHIVES[url];
  if (!pin) throw new Error(`${url}: archive not pinned`);
  const work = await mkdtemp(join(tmpdir(), 'alex-voice-'));
  try {
    const archive = join(work, 'archive.tar.bz2');
    await download(url, archive, pin);
    const members = wanted.map(({ file }) => /** @type {string} */ (file.upstream.split('#')[1]));
    // tar reads bzip2 on macOS, Linux and Windows 10 and later (bsdtar); no shell involved.
    // Run in the work folder with relative names, since some tars misread `C:\…` as a host.
    const tar = spawnSync('tar', ['-xjf', 'archive.tar.bz2', ...members], {
      cwd: work,
      stdio: 'inherit',
    });
    if (tar.status !== 0) throw new Error(`${url}: tar could not unpack it`);
    for (const [index, { file, target }] of wanted.entries()) {
      await place(
        join(work, .../** @type {string} */ (members[index]).split('/')),
        target,
        file,
        file.upstream,
      );
    }
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

async function main() {
  const all = process.argv.includes('--all');
  const flag = process.argv.indexOf('--assets');
  const assets = flag === -1 ? null : resolve(/** @type {string} */ (process.argv[flag + 1]));
  const models = VOICE_MODELS.filter((model) => all || model.bundled);

  /** @type {Map<string, { file: import('../../src/shared/voice-models.ts').VoiceModelFile, target: string }[]>} */
  const archives = new Map();
  for (const model of models) {
    for (const file of model.files) {
      const target = join(OUT, model.id, ...file.path.split('/'));
      if (await matches(target, file)) continue;
      const [url, member] = file.upstream.split('#');
      if (member === undefined) {
        console.log(`Downloading ${model.id}/${file.path} (${mb(file.bytes)})`);
        await download(file.upstream, target, file);
      } else {
        const list = archives.get(/** @type {string} */ (url)) ?? [];
        list.push({ file, target });
        archives.set(/** @type {string} */ (url), list);
      }
    }
  }
  for (const [url, wanted] of archives) {
    console.log(`Downloading ${url.split('/').pop()} for ${wanted.length} files`);
    await fromArchive(url, wanted);
  }

  let total = 0;
  for (const model of models) {
    const bytes = model.files.reduce((sum, file) => sum + file.bytes, 0);
    total += bytes;
    console.log(`${model.bundled ? 'bundled ' : 'download'}  ${model.id}  ${mb(bytes)}`);
  }
  console.log(`All checked: ${models.length} models, ${mb(total)} in ${OUT}`);

  if (assets) {
    await mkdir(assets, { recursive: true });
    for (const model of models.filter((candidate) => !candidate.bundled)) {
      for (const file of model.files) {
        await copyFile(join(OUT, model.id, ...file.path.split('/')), join(assets, file.name));
      }
    }
    console.log(`Release assets in ${assets}`);
  }
}

await main();
