// Runs Astro for the site with its telemetry off: `node scripts/site.mjs dev|build|preview`.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const astro = join(
  dirname(createRequire(import.meta.url).resolve('astro/package.json')),
  'bin/astro.mjs',
);
const [command = 'build', ...rest] = process.argv.slice(2);
const result = spawnSync(
  process.execPath,
  [astro, command, '--root', join(root, 'site'), ...rest],
  {
    stdio: 'inherit',
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  },
);
process.exitCode = result.status ?? 1;
