import { z } from 'zod';
import { LANGUAGE_CODES, PSEUDO_RTL } from './languages';
import {
  connectInputSchema,
  openRouterResultSchema,
  openRouterStatusSchema,
  saveKeyInputSchema,
} from './openrouter';
import { settingsPatchSchema, settingsSchema } from './settings';
import { workerStatusSchema } from './worker-protocol';

/** Everything the interface needs to draw itself: the settings, and the language they lead to. */
export const appearanceSchema = z.object({
  settings: settingsSchema,
  language: z.enum([...LANGUAGE_CODES, PSEUDO_RTL]),
});
export type Appearance = z.infer<typeof appearanceSchema>;

export const appInfoSchema = z.object({
  version: z.string(),
  /** `error` means settings are kept in memory only. */
  database: z.enum(['ok', 'error']),
});
export type AppInfo = z.infer<typeof appInfoSchema>;

/** Pages the interface may open in the system browser. It can't pass an address of its own. */
export const externalLinkSchema = z.enum([
  'website',
  'privacy',
  'report',
  'quanhex',
  'openRouterKeys',
  'openRouterPrivacy',
]);
export type ExternalLink = z.infer<typeof externalLinkSchema>;

/** Every request the renderer can make. Handlers are in src/main/ipc/. */
export const ipcContract = {
  'app:info': { input: z.void(), output: appInfoSchema },
  /** Goes to the harness worker and back. */
  'app:ping': { input: z.void(), output: z.object({ roundTripMs: z.number() }) },
  'app:openLink': { input: externalLinkSchema, output: z.void() },
  'settings:get': { input: z.void(), output: appearanceSchema },
  'settings:set': { input: settingsPatchSchema, output: appearanceSchema },
  'worker:status': { input: z.void(), output: workerStatusSchema },
  // No reply here may hold the OpenRouter key. The schemas have room for its last 4 characters only.
  'openrouter:status': { input: z.void(), output: openRouterStatusSchema },
  /** Resolves when the user has finished in the browser, which can take minutes. */
  'openrouter:connect': { input: connectInputSchema, output: openRouterResultSchema },
  'openrouter:cancelConnect': { input: z.void(), output: z.void() },
  'openrouter:saveKey': { input: saveKeyInputSchema, output: openRouterResultSchema },
  'openrouter:check': { input: z.void(), output: openRouterResultSchema },
  'openrouter:removeKey': { input: z.void(), output: openRouterStatusSchema },
};

/** Every message main sends on its own. */
export const ipcEvents = {
  'settings:changed': appearanceSchema,
  'worker:statusChanged': workerStatusSchema,
  'openrouter:changed': openRouterStatusSchema,
};

export type IpcChannel = keyof typeof ipcContract;
export type IpcInput<C extends IpcChannel> = z.infer<(typeof ipcContract)[C]['input']>;
export type IpcOutput<C extends IpcChannel> = z.infer<(typeof ipcContract)[C]['output']>;
export type IpcEvent = keyof typeof ipcEvents;
export type IpcEventPayload<E extends IpcEvent> = z.infer<(typeof ipcEvents)[E]>;
