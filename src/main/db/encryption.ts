import {
  closeSync,
  copyFileSync,
  existsSync,
  fsyncSync,
  openSync,
  readSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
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

/** Copies a file so that the copy is either whole or not there at all. */
function copyWhole(from: string, to: string): void {
  const partial = `${to}.tmp`;
  copyFileSync(from, partial);
  const handle = openSync(partial, 'r+');
  try {
    fsyncSync(handle);
  } finally {
    closeSync(handle);
  }
  renameSync(partial, to);
}

/** Whether a plain SQLite file opens and its pages check out. */
function isWhole(file: string): boolean {
  if (!isPlain(file)) return false;
  try {
    const client = new Database(file, { readonly: true });
    try {
      return client.pragma('quick_check', { simple: true }) === 'ok';
    } finally {
      client.close();
    }
  } catch {
    return false;
  }
}

/**
 * Encrypts a SQLite file that isn't encrypted yet, keeping what it holds. A whole copy is made
 * first, and taken back if Alex stopped halfway, so a crash can't lose anything. A copy that
 * isn't whole is never used. Files that are already encrypted, or don't exist, are left alone.
 */
export function encryptInPlace(file: string, key: string): void {
  if (!KEY.test(key)) throw new Error('Not a database key');
  const copy = `${file}.before-encryption`;
  rmSync(`${copy}.tmp`, { force: true });
  if (existsSync(copy)) {
    // The last start stopped while encrypting: start again from the copy, if it is whole and
    // the file itself isn't.
    if (isWhole(copy) && !isWhole(file)) {
      removeExtras(file);
      copyWhole(copy, file);
    }
    rmSync(copy, { force: true });
  }
  if (!isPlain(file)) return;
  const plain = new Database(file);
  try {
    // Out of WAL mode, so everything is in the file itself.
    plain.pragma('journal_mode = DELETE');
  } finally {
    plain.close();
  }
  copyWhole(file, copy);
  const client = new Database(file);
  try {
    client.pragma(`rekey='${key}'`);
  } finally {
    client.close();
  }
  rmSync(copy, { force: true });
}
