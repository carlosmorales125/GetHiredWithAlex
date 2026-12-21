import { z } from 'zod';
import { commandResultSchema } from './commands';
import { replySchema } from './replies';
import { screenContextSchema } from './screen-context';

export const voiceOffReasonSchema = z.enum(['user', 'idle', 'sleep', 'lock', 'mic_lost', 'quit']);
export type VoiceOffReason = z.infer<typeof voiceOffReasonSchema>;

/** Voice mode is never saved: it is off at every start. */
export const voiceModeStateSchema = z.strictObject({
  on: z.boolean(),
  /** When it was turned on (ms since the epoch), null while off. */
  since: z.number().nullable(),
  /** Why it is off; null before it was ever on and while on. */
  offReason: voiceOffReasonSchema.nullable(),
});
export type VoiceModeState = z.infer<typeof voiceModeStateSchema>;

/** The most requests the panel's history holds. */
export const MAX_COMMAND_HISTORY = 50;

/**
 * One request as the Alex panel shows it. `text` is what a model may read: values from Your
 * details and what was dictated are placeholders. What was typed never leaves main.
 */
export const commandEntrySchema = z.strictObject({
  runId: z.uuid(),
  applicationId: z.uuid().nullable(),
  text: z.string().max(4_000),
  /** `confirm`: Alex read the command back and waits for a yes or a no. */
  status: z.enum(['running', 'confirm', 'done']),
  readBack: replySchema.nullable(),
  reply: replySchema.nullable(),
  result: commandResultSchema.nullable(),
  /** When it was asked (ms since the epoch). */
  at: z.number(),
});
export type CommandEntry = z.infer<typeof commandEntrySchema>;
const commandHistorySchema = z.array(commandEntrySchema).max(MAX_COMMAND_HISTORY);

/** Voice requests. Spread into `ipcContract`. */
export const voiceIpc = {
  'voice:get': { input: z.void(), output: voiceModeStateSchema },
  /**
   * Whether anything of voice shows (the Ask Alex button and panel). False until V5, except in
   * test builds started with ALEX_VOICE_UI=1.
   */
  'voice:uiShown': { input: z.void(), output: z.boolean() },
  /** What the main window shows; reports from other windows are ignored. */
  'context:report': { input: screenContextSchema, output: z.void() },
  /** Only the user's own click, shortcut or setting calls this. */
  'voice:set': { input: z.strictObject({ on: z.boolean() }), output: voiceModeStateSchema },
  /** A typed request. Only the main window may send one. */
  'commands:send': {
    input: z.strictObject({ text: z.string().trim().min(1).max(20_000) }),
    output: z.strictObject({ runId: z.uuid() }),
  },
  /** The yes or no to a command Alex read back. Only the main window may answer. */
  'commands:confirm': {
    input: z.strictObject({ runId: z.uuid(), confirm: z.boolean() }),
    output: z.void(),
  },
  /** This session's requests, oldest first. */
  'commands:list': { input: z.void(), output: commandHistorySchema },
};

/** Voice messages from main. Spread into `ipcEvents`. */
export const voiceEvents = {
  'voice:changed': voiceModeStateSchema,
  /** The panel's history changed: redacted requests, read-backs and replies only. */
  'commands:changed': commandHistorySchema,
};
