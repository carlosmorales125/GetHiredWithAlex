// Fails when the built site or app holds a key, token or private key (`node scripts/site-secrets.mjs
// site/dist`, run before every deploy). The site has no secrets by design: Turnstile's site key and
// the email address of the sign-up Worker are public.
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PATTERNS = [
  ['OpenRouter key', /sk-or-v1-[A-Za-z0-9]{20,}/],
  ['OpenAI-style key', /\bsk-(?:proj-)?[A-Za-z0-9]{32,}/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['AWS key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Stripe secret key', /\b[rs]k_live_[A-Za-z0-9]{16,}/],
  ['bearer token', /Bearer\s+[A-Za-z0-9._~+/-]{24,}/],
];
const TEXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.svg', '.map', '']);

/** The kinds of secret in a text. */
export function secretsIn(text) {
  return PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

/** "file: kind" for every secret in the text files under a folder. */
export function secretsInFolder(folder) {
  const found = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (TEXT.has(extname(entry.name).toLowerCase())) {
        for (const name of secretsIn(readFileSync(path, 'utf8'))) {
          found.push(`${relative(folder, path)}: ${name}`);
        }
      }
    }
  };
  walk(folder);
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2] ?? 'site/dist';
  const found = secretsInFolder(folder);
  if (found.length > 0) {
    console.error(`Secrets in ${folder}:\n${found.join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log(`No secrets in ${folder}.`);
  }
}
