import { renameSync, rmSync } from 'node:fs';
import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import Database from 'better-sqlite3';

function open(file: string) {
  const client = new Database(file);
  try {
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
 * and only the harness worker opens it. A damaged file is set aside: losing unfinished runs is
 * better than an app that can't do anything.
 */
export function openCheckpoints(file: string) {
  let client: Database.Database;
  try {
    client = open(file);
  } catch (error) {
    const code = (error as { code?: string }).code ?? '';
    if (!/^SQLITE_(NOTADB|CORRUPT)/.test(code)) throw error;
    renameSync(file, `${file}.damaged`);
    for (const extra of ['-wal', '-shm']) rmSync(file + extra, { force: true });
    client = open(file);
  }
  return { saver: new SqliteSaver(client), close: () => void client.close() };
}
export type Checkpoints = ReturnType<typeof openCheckpoints>;
