// `pnpm site:check`: builds the site with test releases, test posts and a stand-in email Worker,
// checks its texts in every language, runs the site's browser tests (tests/site) and Lighthouse.
// The real site is built with `pnpm site:build`, without any of these.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '../..');
const fixtures = join(root, 'tests/fixtures/site');
const env = {
  ...process.env,
  SITE_RELEASES_FILE: join(fixtures, 'releases.json'),
  SITE_BLOG_DIR: join(fixtures, 'blog'),
  SITE_EMAIL_API: 'http://127.0.0.1:4329/test-email',
  // Cloudflare's test key that always passes; the tests stand in for Turnstile's script.
  SITE_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
};
const run = (command, args) => {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    env,
    cwd: root,
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
};
run('node', ['scripts/site.mjs', 'build']);
run('npx', ['tsx', 'scripts/site-i18n-check.ts']);
run('node', ['scripts/site-secrets.mjs', 'site/dist']);
run('npx', [
  'playwright',
  'test',
  '--config',
  'playwright.site.config.ts',
  ...process.argv.slice(2).filter((flag) => flag !== '--no-lighthouse'),
]);
if (!process.argv.includes('--no-lighthouse')) run('node', ['scripts/site-lighthouse.mjs']);
