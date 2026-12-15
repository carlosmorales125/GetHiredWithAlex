import { renameSync, rmSync } from 'node:fs';
import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import Database from 'better-sqlite3';
import { encryptInPlace, looksEncrypted, useKey } from '../db/encryption';

function open(file: string, key: string | null) {
  const client = new Database(file);
  try {
    if (key) useKey(client, key);
    client.pragma('busy_timeout = 5000');
    // Deleted runs hold personal documents, so their bytes are overwritten.
    client.pragma('secure_delete = ON');
    // The first thing that reads the file, so damage shows up here.
    client.pragma('journal_mode = WAL');
    return client;
  } catch (error) {
    client.close();
    throw error;
  }
}

/**
 * Where unfinished runs are kept, so they survive a restart. It is a separate file from `alex.db`
 * and only the harness worker opens it. A damaged file is deleted: losing unfinished runs is better
 * than an app that can't do anything, and a copy would keep personal text nobody knows about.
 */
export function openCheckpoints(
  file: string,
  /** The database key, when Alex's data is encrypted. */
  key: string | null = null,
) {
  let client: Database.Database;
  try {
    // Saved runs that can't be encrypted are damaged, and handled like any damaged file.
    if (key && file !== ':memory:') encryptInPlace(file, key);
    client = open(file, key);
  } catch (error) {
    const code = (error as { code?: string }).code ?? '';
    if (!/^SQLITE_(NOTADB|CORRUPT)/.test(code)) throw error;
    if (key && looksEncrypted(file)) {
      // Perhaps encrypted with another key: set aside, never deleted. Without a key the file
      // can't be one of Alex's encrypted ones: when the key is locked, the worker uses no file.
      renameSync(file, `${file}.unreadable`);
      for (const extra of ['-wal', '-shm']) rmSync(file + extra, { force: true });
    } else {
      for (const extra of ['', '-wal', '-shm', '.before-encryption']) {
        rmSync(file + extra, { force: true });
      }
    }
    client = open(file, key);
  }
  const saver = new SqliteSaver(client);
  return {
    saver,
    /** Every run with saved progress. */
    runIds(): string[] {
      const hasTable = client
        .prepare("select 1 from sqlite_master where name = 'checkpoints'")
        .get();
      if (!hasTable) return [];
      const rows = client.prepare('select distinct thread_id as id from checkpoints').all();
      return (rows as { id: string }[]).map(({ id }) => id);
    },
    /** Deletes everything about a run, also from the write-ahead log next to the file. */
    async forget(runId: string): Promise<void> {
      await saver.deleteThread(runId);
      client.pragma('wal_checkpoint(TRUNCATE)');
    },
    close: () => void client.close(),
  };
}
export type Checkpoints = ReturnType<typeof openCheckpoints>;
