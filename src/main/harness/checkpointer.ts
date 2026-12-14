import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import Database from 'better-sqlite3';

/**
 * Where unfinished runs are kept, so they survive a restart. It is a separate file from `alex.db`
 * and only the harness worker opens it.
 */
export function openCheckpoints(file: string) {
  const client = new Database(file);
  client.pragma('busy_timeout = 5000');
  // Deleted runs hold personal documents, so their bytes are overwritten.
  client.pragma('secure_delete = ON');
  return { saver: new SqliteSaver(client), close: () => void client.close() };
}
export type Checkpoints = ReturnType<typeof openCheckpoints>;
