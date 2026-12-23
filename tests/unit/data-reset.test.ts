import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { applyReset, requestReset } from '../../src/main/services/data-reset';

let folder: string;
let userData: string;
let documents: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex reset '));
  userData = join(folder, 'user data');
  documents = join(folder, 'Documents', 'Alex');
  mkdirSync(userData, { recursive: true });
  mkdirSync(join(documents, 'Acme_Nurse_1'), { recursive: true });
  for (const name of [
    'alex.db',
    'alex.db-wal',
    'checkpoints.db',
    'checkpoints.db-shm',
    'secrets.bin',
    'window-state.json',
    '.updaterId',
    'SingletonLock',
  ]) {
    writeFileSync(join(userData, name), 'x');
  }
  for (const name of [
    'browser-profile',
    'browsers',
    'agent-output',
    'Local Storage',
    'voice-models',
  ]) {
    mkdirSync(join(userData, name));
    writeFileSync(join(userData, name, 'inside'), 'x');
  }
  writeFileSync(join(documents, 'Acme_Nurse_1', 'resume.pdf'), 'x');
});
afterEach(() => {
  if (existsSync(join(userData, 'browser-profile')))
    chmodSync(join(userData, 'browser-profile'), 0o755);
  rmSync(folder, { recursive: true, force: true });
});

it('does nothing unless a reset was asked for', () => {
  expect(applyReset({ userData, documents, now: () => 0 })).toBe(null);
  expect(readdirSync(userData)).toHaveLength(13);
});

it('deletes everything Alex keeps, and its documents only when asked', () => {
  requestReset(userData, { mode: 'delete', documents: false });
  expect(applyReset({ userData, documents, now: () => 0 })).toBe('delete');
  // Electron's own lock stays: this copy of Alex holds it.
  expect(readdirSync(userData)).toEqual(['SingletonLock']);
  expect(existsSync(join(documents, 'Acme_Nurse_1', 'resume.pdf'))).toBe(true);
});

it('also deletes the documents folder when asked', () => {
  requestReset(userData, { mode: 'delete', documents: true });
  applyReset({ userData, documents, now: () => 0 });
  expect(existsSync(documents)).toBe(false);
});

it('moves data it can no longer read aside, and keeps the rest', () => {
  requestReset(userData, { mode: 'aside', documents: false });
  expect(applyReset({ userData, documents, now: () => Date.parse('2027-01-05T10:20:30Z') })).toBe(
    'aside',
  );
  const aside = join(userData, 'unreadable 2027-01-05 10-20-30');
  expect(readdirSync(aside).sort()).toEqual([
    'alex.db',
    'alex.db-wal',
    'checkpoints.db',
    'checkpoints.db-shm',
    'secrets.bin',
  ]);
  expect(existsSync(join(userData, 'alex.db'))).toBe(false);
  expect(existsSync(join(userData, 'browser-profile', 'inside'))).toBe(true);
});

it('runs a reset once', () => {
  requestReset(userData, { mode: 'delete', documents: false });
  applyReset({ userData, documents, now: () => 0 });
  writeFileSync(join(userData, 'alex.db'), 'new');
  expect(applyReset({ userData, documents, now: () => 0 })).toBe(null);
  expect(existsSync(join(userData, 'alex.db'))).toBe(true);
});

it('ignores a request it cannot read', () => {
  writeFileSync(join(userData, '.alex-reset'), '{"mode":"everything"}');
  expect(applyReset({ userData, documents, now: () => 0 })).toBe(null);
  expect(existsSync(join(userData, 'alex.db'))).toBe(true);
  expect(existsSync(join(userData, '.alex-reset'))).toBe(false);
});

it.skipIf(process.platform === 'win32')(
  'deletes everything it can when one entry is held, and tries again on the next start',
  () => {
    // A folder whose files can't be removed, as when another program holds them.
    chmodSync(join(userData, 'browser-profile'), 0o500);
    requestReset(userData, { mode: 'delete', documents: true });
    expect(applyReset({ userData, documents, now: () => 0 })).toBe('incomplete');
    expect(readdirSync(userData).sort()).toEqual([
      '.alex-reset',
      'SingletonLock',
      'browser-profile',
    ]);
    expect(existsSync(documents)).toBe(false);

    // What the user makes before the next start stays: only what was left is tried again.
    writeFileSync(join(userData, 'alex.db'), 'new');
    chmodSync(join(userData, 'browser-profile'), 0o755);
    expect(applyReset({ userData, documents, now: () => 0 })).toBe('delete');
    expect(readdirSync(userData).sort()).toEqual(['SingletonLock', 'alex.db']);
  },
);

it.skipIf(process.platform === 'win32')(
  'keeps documents made after a delete that could not remove everything',
  () => {
    chmodSync(join(documents, 'Acme_Nurse_1'), 0o500);
    requestReset(userData, { mode: 'delete', documents: true });
    expect(applyReset({ userData, documents, now: () => 0 })).toBe('incomplete');

    chmodSync(join(documents, 'Acme_Nurse_1'), 0o755);
    writeFileSync(join(documents, 'Acme_Nurse_1', 'new.pdf'), 'new');
    mkdirSync(join(documents, 'Beta_Nurse_2'));
    writeFileSync(join(documents, 'Beta_Nurse_2', 'resume.pdf'), 'new');
    expect(applyReset({ userData, documents, now: () => 0 })).toBe('delete');
    expect(existsSync(join(documents, 'Acme_Nurse_1', 'resume.pdf'))).toBe(false);
    expect(existsSync(join(documents, 'Acme_Nurse_1', 'new.pdf'))).toBe(true);
    expect(existsSync(join(documents, 'Beta_Nurse_2', 'resume.pdf'))).toBe(true);
  },
);
