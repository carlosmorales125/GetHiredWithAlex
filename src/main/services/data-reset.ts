import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

/**
 * "Delete all data" and "Start over" run on the next start, before anything opens Alex's files:
 * the databases, the browser profile and Electron's own storage are all closed then. They run
 * synchronously, before the app is ready, when Electron opens its storage.
 */
const REQUEST = '.alex-reset';

const requestSchema = z.strictObject({
  /** `delete` removes everything; `aside` moves data Alex can't read into a folder of its own. */
  mode: z.enum(['delete', 'aside']),
  /** Also delete the documents folder (`Documents/Alex`). */
  documents: z.boolean(),
});
export type ResetRequest = z.infer<typeof requestSchema>;

/** Electron holds these while Alex runs, to keep a second copy out. */
const ELECTRON_LOCKS = new Set(['SingletonLock', 'SingletonSocket', 'SingletonCookie', 'lockfile']);

/** What Alex can't read once its key is gone. Everything else still works without it. */
const UNREADABLE = /^(alex\.db|checkpoints\.db)(-wal|-shm|-journal)?$|^secrets\.bin$/;

export function requestReset(userData: string, request: ResetRequest): void {
  writeFileSync(join(userData, REQUEST), JSON.stringify(request));
}

const stamp = (time: number) =>
  new Date(time).toISOString().slice(0, 19).replace('T', ' ').replaceAll(':', '-');

/** Carries out a reset asked for before the last quit. Returns what it did. */
export function applyReset(options: {
  userData: string;
  documents: string;
  now?: () => number;
}): ResetRequest['mode'] | null {
  const { userData, documents, now = Date.now } = options;
  const file = join(userData, REQUEST);
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return null;
  }
  // Once, whatever happens next.
  rmSync(file, { force: true });
  let request: ResetRequest;
  try {
    request = requestSchema.parse(JSON.parse(text));
  } catch {
    return null;
  }

  const names = readdirSync(userData);
  if (request.mode === 'aside') {
    const aside = join(userData, `unreadable ${stamp(now())}`);
    mkdirSync(aside, { recursive: true });
    for (const name of names.filter((name) => UNREADABLE.test(name))) {
      renameSync(join(userData, name), join(aside, name));
    }
    return 'aside';
  }
  for (const name of names.filter((name) => !ELECTRON_LOCKS.has(name))) {
    rmSync(join(userData, name), { recursive: true, force: true, maxRetries: 3 });
  }
  if (request.documents) rmSync(documents, { recursive: true, force: true, maxRetries: 3 });
  return 'delete';
}
