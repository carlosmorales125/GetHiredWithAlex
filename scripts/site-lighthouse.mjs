// Lighthouse on the built site (part of `pnpm site:check`): performance and accessibility must be at
// least 95, in light and dark mode. Uses the installed Chrome and the local test server.
//
// On a shared CI machine (`CI` set) performance only warns: its slow, busy CPU scores the same pages
// about 0.1 lower than a real computer, so performance is held to 95 when run locally. Accessibility
// is held to 95 everywhere. A Lighthouse run that crashes (Chrome's NO_NAVSTART on CI)
// gives no score, so it is tried again, up to four times in all.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '../..');
const BASE = 'http://127.0.0.1:4329';
const PAGES = [
  '/?lang=en',
  '/ar/',
  '/ja/',
  '/privacy-by-design/',
  '/download/',
  '/voice/',
  '/faq/',
  '/support/',
  '/privacy/',
  '/blog/tailor-resume/',
];
const MINIMUM = 0.95;
const TRIES = 4;
const PERFORMANCE_WARNS = Boolean(process.env.CI);

const server = spawn('npx', ['tsx', 'tests/site/server.ts'], {
  cwd: root,
  stdio: 'ignore',
  shell: process.platform === 'win32',
});
try {
  for (let i = 0; i < 40; i++) {
    if (
      await fetch(`${BASE}/robots.txt`).then(
        (reply) => reply.ok,
        () => false,
      )
    )
      break;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  const failures = [];
  const out = mkdtempSync(join(tmpdir(), 'alex-lighthouse-'));
  for (const scheme of ['light', 'dark']) {
    for (const page of PAGES) {
      const report = join(out, 'report.json');
      const flags = [
        '--headless=new',
        '--no-first-run',
        ...(scheme === 'dark' ? ['--blink-settings=preferredColorScheme=0'] : []),
      ];
      const lighthouse = () =>
        spawnSync(
          process.execPath,
          [
            join(root, 'node_modules/lighthouse/cli/index.js'),
            `${BASE}${page}`,
            '--only-categories=performance,accessibility',
            '--output=json',
            `--output-path=${report}`,
            `--chrome-flags=${flags.join(' ')}`,
            '--no-enable-error-reporting',
            '--quiet',
          ],
          { stdio: ['ignore', 'ignore', 'inherit'] },
        );
      let result = lighthouse();
      for (let again = 0; again < TRIES - 1 && result.status !== 0; again++) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        result = lighthouse();
      }
      if (result.status !== 0) {
        failures.push(`${scheme} ${page}: Lighthouse failed`);
        continue;
      }
      const { categories } = JSON.parse(readFileSync(report, 'utf8'));
      const scores = Object.fromEntries(
        Object.entries(categories).map(([id, { score }]) => [id, score]),
      );
      console.log(
        `${scheme.padEnd(5)} ${page.padEnd(22)} performance ${scores.performance}  accessibility ${scores.accessibility}`,
      );
      for (const [id, score] of Object.entries(scores)) {
        if (score >= MINIMUM) continue;
        if (id === 'performance' && PERFORMANCE_WARNS)
          console.warn(`::warning::${scheme} ${page}: performance ${score} on this CI machine`);
        else failures.push(`${scheme} ${page}: ${id} ${score}`);
      }
    }
  }
  rmSync(out, { recursive: true, force: true });
  if (failures.length > 0) {
    console.error(`Below ${MINIMUM * 100}:\n${failures.join('\n')}`);
    process.exitCode = 1;
  }
} finally {
  server.kill();
}
