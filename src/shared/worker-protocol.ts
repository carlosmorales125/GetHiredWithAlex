import { z } from 'zod';

/** Held in memory only. Never log these or send them to the renderer. */
export const secretsSchema = z.object({
  openRouterKey: z.string().nullable(),
  databaseKey: z.string().nullable(),
});
export type Secrets = z.infer<typeof secretsSchema>;

/** What main can ask the harness worker. */
export const workerMethods = {
  ping: { input: z.void(), output: z.object({ pid: z.number() }) },
  'secrets:set': { input: secretsSchema, output: z.void() },
  shutdown: { input: z.void(), output: z.void() },
  /** Blocks the worker's thread. Works only when test hooks are on. */
  'test:busy': { input: z.object({ ms: z.number().max(60_000) }), output: z.void() },
};

/** What the worker can ask main, because only main has these Electron APIs. */
export const hostMethods = {
  'pdf:export': {
    input: z.object({
      html: z.string(),
      /** A plain file name. Main decides the folder. */
      fileName: z.string().regex(/^[\w-][\w. -]{0,120}\.pdf$/),
    }),
    output: z.object({ path: z.string() }),
  },
  /** Texts must be translated already, and must not hold personal details. */
  notify: { input: z.object({ title: z.string(), body: z.string() }), output: z.void() },
  /** Keeps the computer awake while a job is being worked on. */
  'power:keepAwake': { input: z.object({ active: z.boolean() }), output: z.void() },
  'external:open': { input: z.object({ url: z.url() }), output: z.void() },
};

export const workerEvents = {
  ready: z.object({}),
};

export const workerStatusSchema = z.object({
  state: z.enum(['starting', 'running', 'restarting', 'stopped']),
  /** How many times the worker has been restarted since the app opened. */
  restarts: z.number(),
});
export type WorkerStatus = z.infer<typeof workerStatusSchema>;
