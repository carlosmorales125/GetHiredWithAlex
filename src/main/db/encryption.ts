import { closeSync, copyFileSync, existsSync, openSync, readSync, rmSync, statSync } from 'node:fs';
import Database from 'better-sqlite3';

/** The start of every SQLite file that isn't encrypted. */
const PLAIN = Buffer.from('SQLite format 3\0');

function isPlain(file: string): boolean {
  if (!existsSync(file)) return false;
  const start = Buffer.alloc(PLAIN.length);
  const handle = openSync(file, 'r');
  try {
    readSync(handle, start, 0, start.length, 0);
  } finally {
    closeSync(handle);
  }
  return start.equals(PLAIN);
}

/** A file with data in it that only its key can open. */
export function looksEncrypted(file: string): boolean {
  return existsSync(file) && statSync(file).size > 0 && !isPlain(file);
}

const KEY = /^[0-9a-f]{64}$/;

/** Gives an open SQLite file its key, before anything reads it. */
export function useKey(client: Database.Database, key: string): void {
  if (!KEY.test(key)) throw new Error('Not a database key');
  client.pragma(`key='${key}'`);
}

const removeExtras = (file: string) => {
  for (const extra of ['-journal', '-wal', '-shm']) rmSync(file + extra, { force: true });
};

/**
 * Encrypts a SQLite file that isn't encrypted yet, keeping what it holds. A copy is made first,
 * and taken back if Alex stopped halfway, so a crash can't lose anything. Files that are already
 * encrypted, or don't exist, are left alone.
 */
export function encryptInPlace(file: string, key: string): void {
  if (!KEY.test(key)) throw new Error('Not a database key');
  const copy = `${file}.before-encryption`;
  if (existsSync(copy)) {
    // The last start stopped while encrypting: start again from the copy.
    removeExtras(file);
    copyFileSync(copy, file);
  }
  if (!isPlain(file)) {
    rmSync(copy, { force: true });
    return;
  }
  const plain = new Database(file);
  try {
    // Out of WAL mode, so everything is in the file itself.
    plain.pragma('journal_mode = DELETE');
  } finally {
    plain.close();
  }
  copyFileSync(file, copy);
  const client = new Database(file);
  try {
    client.pragma(`rekey='${key}'`);
  } finally {
    client.close();
  }
  rmSync(copy, { force: true });
}
