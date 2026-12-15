import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  chromiumInstalled,
  chromiumRevision,
  installChromium,
  progressOf,
} from '../../src/main/mcp/install';

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex browsers '));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const fake = join(import.meta.dirname, '../fixtures/installer/fake-install.ts');
const install = (mode: string, signal = new AbortController().signal) => {
  const seen: number[] = [];
  const done = installChromium({
    command: process.execPath,
    cliPath: fake,
    folder,
    onProgress: (fraction) => seen.push(fraction),
    signal,
    env: { FAKE_INSTALL: mode },
  });
  return { seen, done };
};

describe('installing Chromium on first use', () => {
  it('reads the progress Playwright prints', () => {
    expect(progressOf('|■■■■        |  10% of 165.4 MiB')).toBe(0.1);
    expect(progressOf('a\n|■■ | 40% of 165.4 MiB\n|■■■ | 70% of 165.4 MiB\n')).toBe(0.7);
    expect(progressOf('Downloading Chrome for Testing')).toBeNull();
  });

  it('knows which build this version of Playwright needs', () => {
    expect(chromiumRevision()).toMatch(/^\d+$/);
  });

  it('installs into Alex own folder and reports progress', async () => {
    expect(chromiumInstalled(folder, '1259')).toBe(false);
    const { seen, done } = install('ok');
    await done;
    expect(seen).toEqual([0.25, 0.5, 0.75, 1]);
    expect(chromiumInstalled(folder, '1259')).toBe(true);
  });

  it('fails when the download fails', async () => {
    await expect(install('fail').done).rejects.toThrow('download failed');
  });

  it('stops when the user cancels', async () => {
    const stop = new AbortController();
    const { done } = install('hang', stop.signal);
    setTimeout(() => stop.abort(), 300);
    await expect(done).rejects.toThrow('cancelled');
  });
});
