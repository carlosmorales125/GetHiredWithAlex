import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { encryptInPlace, useKey } from './encryption';
import * as schema from './schema';

/**
 * Opens `alex.db` and brings it up to date. Throws if the file is damaged or can't be written.
 *
 * Main and the harness worker share the file, so it uses WAL mode and waits for locks.
 */
export function openDatabase(options: {
  file: string;
  migrationsFolder: string;
  /** Without a key, the file isn't encrypted (see SecretsService.databaseKey). */
  key?: string | null;
}) {
  const { key = null } = options;
  if (key) encryptInPlace(options.file, key);
  const client = new Database(options.file);
  try {
    if (key) useKey(client, key);
    client.pragma('journal_mode = WAL');
    client.pragma('busy_timeout = 5000');
    client.pragma('foreign_keys = ON');
    // Deleted resumes are personal, so their bytes are overwritten.
    client.pragma('secure_delete = ON');
    const db = drizzle({ client, schema });
    migrate(db, { migrationsFolder: options.migrationsFolder });
    /**
     * Call this after deleting something personal. Until then, the old bytes are still in the
     * write-ahead log next to the database.
     */
    const forgetDeleted = () => void client.pragma('wal_checkpoint(TRUNCATE)');
    // In case the app stopped between a delete and this.
    forgetDeleted();
    return { client, db, forgetDeleted, close: () => void client.close() };
  } catch (error) {
    client.close();
    throw error;
  }
}

export type AlexDatabase = ReturnType<typeof openDatabase>;
