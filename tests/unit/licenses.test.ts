import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { packageOf, readLicense } from '../../scripts/lib/licenses.mjs';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'alex licenses '));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function pkg(path: string, json: object, files: Record<string, string> = {}) {
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, 'package.json'), JSON.stringify(json));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(path, name), text);
}

describe('licenses', () => {
  it('finds the package a bundled file comes from, scoped or not', () => {
    const plain = join(root, 'node_modules/.pnpm/react@19/node_modules/react');
    const scoped = join(root, 'node_modules/.pnpm/@a+b@1/node_modules/@a/b');
    expect(packageOf(join(plain, 'cjs/react.js'))).toBe(plain);
    expect(packageOf(`\0${join(scoped, 'dist/x.mjs')}?commonjs-proxy`)).toBe(scoped);
    expect(packageOf(join(root, 'src/app.tsx'))).toBeNull();
  });

  it('reads the name, version, license and its text', () => {
    const dir = join(root, 'node_modules/thing');
    pkg(
      dir,
      { name: 'thing', version: '1.2.3', license: 'MIT' },
      { 'LICENSE.md': 'MIT License\n\nCopyright (c) Someone' },
    );
    expect(readLicense(dir)).toEqual({
      name: 'thing',
      version: '1.2.3',
      license: 'MIT',
      text: 'MIT License\n\nCopyright (c) Someone',
    });
  });

  it('takes the font license file of font packages', () => {
    const dir = join(root, 'node_modules/@fontsource/noto-sans');
    pkg(
      dir,
      { name: '@fontsource/noto-sans', version: '5.0.0', license: 'OFL-1.1' },
      { LICENSE: 'SIL Open Font License' },
    );
    expect(readLicense(dir)?.text).toBe('SIL Open Font License');
  });

  it('says so when a package has no license file', () => {
    const dir = join(root, 'node_modules/bare');
    pkg(dir, { name: 'bare', version: '0.0.1', license: 'ISC' });
    expect(readLicense(dir)).toMatchObject({ license: 'ISC', text: null });
  });
});

describe('address data credit', () => {
  it('credits the CC-BY address data with its source', async () => {
    const { ADDRESS_DATA_CREDIT } = await import('../../scripts/lib/licenses.mjs');
    expect(ADDRESS_DATA_CREDIT.license).toBe('CC-BY-4.0');
    expect(ADDRESS_DATA_CREDIT.text).toContain('github.com/google/libaddressinput');
  });
});
