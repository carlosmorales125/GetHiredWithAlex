import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { secretsIn, secretsInFolder } from '../../scripts/site-secrets.mjs';

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

describe('secrets in the site bundle', () => {
  it('finds keys and tokens', () => {
    expect(secretsIn('const key = "sk-or-v1-0123456789abcdef0123456789abcdef";')).toEqual([
      'OpenRouter key',
    ]);
    expect(secretsIn('ghp_abcdefghijklmnopqrstuvwxyz0123456789')).toEqual(['GitHub token']);
    expect(secretsIn('-----BEGIN PRIVATE KEY-----\nabc')).toEqual(['private key']);
    expect(secretsIn('AKIAABCDEFGHIJKLMNOP')).toEqual(['AWS key']);
    expect(secretsIn('Authorization: Bearer abcdefghijklmnopqrstuvwxyz012345')).toEqual([
      'bearer token',
    ]);
  });

  it('lets ordinary site text through', () => {
    expect(secretsIn('Paste your OpenRouter key (it starts with sk-or-) in Settings.')).toEqual([]);
    expect(secretsIn('<meta name="turnstile" content="0x4AAAAAAAB1234567890">')).toEqual([]);
  });

  it('checks every text file in a folder and names the file', () => {
    const folder = mkdtempSync(join(tmpdir(), 'alex-secrets-'));
    folders.push(folder);
    mkdirSync(join(folder, '_astro'));
    writeFileSync(join(folder, 'index.html'), '<p>Hello</p>');
    writeFileSync(
      join(folder, '_astro', 'app.js'),
      'x="sk-or-v1-0123456789abcdef0123456789abcdef"',
    );
    writeFileSync(join(folder, 'og.png'), Buffer.from([0x89, 0x50]));
    expect(secretsInFolder(folder)).toEqual([`${join('_astro', 'app.js')}: OpenRouter key`]);
  });
});
