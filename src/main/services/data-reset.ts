import {
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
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
  /** After a reset that couldn't delete everything: only these entries of the data folder. */
  only: z.array(z.string().regex(/^[^/\\]+$/)).optional(),
  /** The same for the documents folder: only what was in it at this time. */
  documentsBefore: z.number().optional(),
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

/**
 * Deletes what was in a folder before `before`, and the folders that leaves empty. Anything made or
 * changed since stays: the user made it after asking. False when something older is still there, or
 * when a folder can't be looked into, so nobody can tell.
 */
function removeOlder(folder: string, before: number): boolean {
  let done = true;
  try {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) {
        if (!removeOlder(path, before)) done = false;
        continue;
      }
      try {
        const { mtimeMs, birthtimeMs } = lstatSync(path);
        if (Math.max(mtimeMs, birthtimeMs) <= before) rmSync(path, { force: true, maxRetries: 3 });
      } catch {
        done = false;
      }
    }
    if (readdirSync(folder).length === 0) rmdirSync(folder);
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'ENOENT' && done;
  }
  return done;
}

/**
 * Carries out a reset asked for before the last quit. Returns what it did: `incomplete` when
 * something couldn't be deleted, such as a file another program holds; the request then stays,
 * and the next start tries again.
 */
export function applyReset(options: {
  userData: string;
  documents: string;
  now?: () => number;
}): ResetRequest['mode'] | 'incomplete' | null {
  const { userData, documents, now = Date.now } = options;
  const file = join(userData, REQUEST);
  let request: ResetRequest;
  try {
    request = requestSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
  } catch (error) {
    // No request, or one Alex didn't write: nothing to do, and nothing to try again.
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') rmSync(file, { force: true });
    return null;
  }

  const names = readdirSync(userData).filter(
    (name) => name !== REQUEST && (!request.only || request.only.includes(name)),
  );
  if (request.mode === 'aside') {
    const aside = join(userData, `unreadable ${stamp(now())}`);
    mkdirSync(aside, { recursive: true });
    for (const name of names.filter((name) => UNREADABLE.test(name))) {
      renameSync(join(userData, name), join(aside, name));
    }
    rmSync(file, { force: true });
    return 'aside';
  }
  // Every entry is tried, so one that is held doesn't keep the rest.
  const remove = (path: string) => {
    try {
      rmSync(path, { recursive: true, force: true, maxRetries: 3 });
      return true;
    } catch {
      return false;
    }
  };
  const left = names.filter((name) => !ELECTRON_LOCKS.has(name) && !remove(join(userData, name)));
  const documentsLeft =
    request.documents &&
    !(request.documentsBefore === undefined
      ? remove(documents)
      : removeOlder(documents, request.documentsBefore));
  if (left.length === 0 && !documentsLeft) {
    rmSync(file, { force: true });
    return 'delete';
  }
  // The next start tries these again, and nothing the user makes in the meantime.
  writeFileSync(
    file,
    JSON.stringify({
      mode: 'delete',
      documents: documentsLeft,
      only: left,
      ...(documentsLeft ? { documentsBefore: request.documentsBefore ?? now() } : {}),
    } satisfies ResetRequest),
  );
  return 'incomplete';
}
