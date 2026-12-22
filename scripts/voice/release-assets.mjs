// `pnpm voice:assets [--dir <dir>] [--check-release]`: the files of Alex's `voice-models-1`
// GitHub release, which the app downloads every non-bundled voice model from
// (src/shared/voice-models.ts).
//
// Without options it lists every asset to upload: its name, size and SHA-256, exactly as the app
// checks them. With `--dir <dir>` (made by `pnpm voice:fetch --all --assets <dir>`) it checks
// that the folder holds those files, each with the right hash, and nothing else. With
// `--check-release` it asks GitHub (`gh`, with GH_TOKEN) whether the release exists, is a
// published prerelease (never a draft, never "Latest": the Download page and electron-updater
// read the latest release), and holds every asset with the right size and, where GitHub reports
// one, the right SHA-256. It exits with 1 on any problem; the Release workflow runs it.
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';
import { RELEASES_REPO } from '../../src/shared/updates.ts';
import { MODELS_RELEASE_TAG, VOICE_MODELS } from '../../src/shared/voice-models.ts';

/** Every file the release must hold: the downloadable models' files, by asset name. */
const ASSETS = VOICE_MODELS.filter((model) => !model.bundled).flatMap((model) =>
  model.files.map(({ name, sha256, bytes }) => ({ model: model.id, name, sha256, bytes })),
);
const REPO = `${RELEASES_REPO.owner}/${RELEASES_REPO.repo}`;

/** @param {number} bytes */
const mb = (bytes) => `${(bytes / 1_000_000).toFixed(1)} MB`;

/** @param {string} path */
async function sha256Of(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

/** @param {string} dir */
async function checkDir(dir) {
  const problems = [];
  const wanted = new Set(ASSETS.map(({ name }) => name));
  for (const asset of ASSETS) {
    const path = join(dir, asset.name);
    if (!existsSync(path)) problems.push(`missing: ${asset.name}`);
    else if (statSync(path).size !== asset.bytes) problems.push(`wrong size: ${asset.name}`);
    else if ((await sha256Of(path)) !== asset.sha256) problems.push(`wrong SHA-256: ${asset.name}`);
  }
  for (const name of readdirSync(dir)) {
    if (!wanted.has(name)) problems.push(`not an asset of ${MODELS_RELEASE_TAG}: ${name}`);
  }
  return problems;
}

function checkRelease() {
  const view = spawnSync(
    'gh',
    [
      'release',
      'view',
      MODELS_RELEASE_TAG,
      '--repo',
      REPO,
      '--json',
      'isDraft,isPrerelease,assets',
    ],
    { encoding: 'utf8' },
  );
  if (view.error) return [`gh can't run: ${view.error.message}`];
  if (view.status !== 0) {
    return [`release ${MODELS_RELEASE_TAG} not found in ${REPO}: ${view.stderr.trim()}`];
  }
  /** @type {{ isDraft: boolean, isPrerelease: boolean, assets: { name: string, size: number, digest?: string | null }[] }} */
  const release = JSON.parse(view.stdout);
  const problems = [];
  if (release.isDraft) problems.push(`${MODELS_RELEASE_TAG} is a draft: the app can't download it`);
  if (!release.isPrerelease) {
    problems.push(
      `${MODELS_RELEASE_TAG} isn't a prerelease: it could become "Latest" and break updates`,
    );
  }
  const uploaded = new Map(release.assets.map((asset) => [asset.name, asset]));
  for (const asset of ASSETS) {
    const found = uploaded.get(asset.name);
    if (!found) problems.push(`missing asset: ${asset.name}`);
    else if (found.size !== asset.bytes) problems.push(`wrong size: ${asset.name}`);
    else if (found.digest && found.digest !== `sha256:${asset.sha256}`) {
      problems.push(`wrong SHA-256: ${asset.name}`);
    }
  }
  return problems;
}

const args = process.argv.slice(2);
const dirAt = args.indexOf('--dir');
let problems = [];
if (dirAt !== -1) {
  const dir = args[dirAt + 1];
  if (!dir) throw new Error('--dir needs a folder');
  problems = await checkDir(resolve(dir));
} else if (args.includes('--check-release')) {
  problems = checkRelease();
} else {
  console.log(`Release ${MODELS_RELEASE_TAG} in ${REPO}, published as a prerelease:`);
  for (const { name, bytes, sha256 } of ASSETS) {
    console.log(`${sha256}  ${name}  (${bytes} bytes)`);
  }
  const total = ASSETS.reduce((sum, { bytes }) => sum + bytes, 0);
  console.log(`${ASSETS.length} files, ${mb(total)}`);
}
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
} else if (dirAt !== -1 || args.includes('--check-release')) {
  console.log(`${MODELS_RELEASE_TAG}: all ${ASSETS.length} assets are right.`);
}
