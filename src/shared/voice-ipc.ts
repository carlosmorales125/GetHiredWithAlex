import { z } from 'zod';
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

/** Voice requests. Spread into `ipcContract`. */
export const voiceIpc = {
  'voice:get': { input: z.void(), output: voiceModeStateSchema },
  /** Only the user's own click, shortcut or setting calls this. */
  /** What the main window shows; reports from other windows are ignored. */
  'context:report': { input: screenContextSchema, output: z.void() },
  'voice:set': { input: z.strictObject({ on: z.boolean() }), output: voiceModeStateSchema },
};

/** Voice messages from main. Spread into `ipcEvents`. */
export const voiceEvents = {
  'voice:changed': voiceModeStateSchema,
};
