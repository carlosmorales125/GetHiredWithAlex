import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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
  for (const name of ['browser-profile', 'browsers', 'agent-output', 'Local Storage']) {
    mkdirSync(join(userData, name));
    writeFileSync(join(userData, name, 'inside'), 'x');
  }
  writeFileSync(join(documents, 'Acme_Nurse_1', 'resume.pdf'), 'x');
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

it('does nothing unless a reset was asked for', () => {
  expect(applyReset({ userData, documents, now: () => 0 })).toBe(null);
  expect(readdirSync(userData)).toHaveLength(12);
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
