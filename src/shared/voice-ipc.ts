import { z } from 'zod';
import { commandResultSchema } from './commands';
import { replySchema } from './replies';
import { screenContextSchema } from './screen-context';
import { speechModelListSchema } from './speech-models';
import { LANGUAGE_CODES } from './languages';
import { VOICE_MODELS, type VoiceModelId } from './voice-models';
import { MAX_FRAME_SAMPLES } from './worker-protocol';

export const voiceOffReasonSchema = z.enum(['user', 'idle', 'sleep', 'lock', 'mic_lost', 'quit']);
export type VoiceOffReason = z.infer<typeof voiceOffReasonSchema>;

/**
 * `denied`: the person's own setting (the browser's or the system's); `restricted`: the system
 * refuses for another reason, such as a device policy, which the person may not be able to change.
 */
export const micStatusSchema = z.enum(['open', 'denied', 'restricted', 'no_device', 'lost']);
export type MicStatus = z.infer<typeof micStatusSchema>;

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
  /** Typed in the panel, or said aloud. */
  inputKind: z.enum(['typed', 'voice']),
  /** `confirm`: Alex read the command back and waits for a yes or a no. */
  status: z.enum(['running', 'confirm', 'done']),
  readBack: replySchema.nullable(),
  reply: replySchema.nullable(),
  result: commandResultSchema.nullable(),
  /** The request started an edit run that is waiting or running: the panel offers Stop. */
  editing: z.boolean().optional(),
  /** When it was asked (ms since the epoch). */
  at: z.number(),
});
export type CommandEntry = z.infer<typeof commandEntrySchema>;
const commandHistorySchema = z.array(commandEntrySchema).max(MAX_COMMAND_HISTORY);

const MODEL_IDS = VOICE_MODELS.map((model) => model.id) as [VoiceModelId, ...VoiceModelId[]];
export const voiceModelIdSchema = z.enum(MODEL_IDS);

/** A speech model as Settings shows it. Bundled models ship inside the app. */
export const voiceModelStatusSchema = z.strictObject({
  id: voiceModelIdSchema,
  languages: z.array(z.enum(LANGUAGE_CODES)),
  /** The model's whole size. */
  bytes: z.number().int().min(0),
  state: z.enum(['bundled', 'ready', 'downloading', 'paused', 'missing']),
  /** What is on disk so far, while downloading or paused. */
  received: z.number().int().min(0).optional(),
  /** What went wrong the last time: `damaged`, a file whose SHA-256 didn't match (deleted). */
  problem: z.enum(['damaged', 'failed']).optional(),
});
export type VoiceModelStatus = z.infer<typeof voiceModelStatusSchema>;
const voiceModelListSchema = z.array(voiceModelStatusSchema);

export const voiceProblemSchema = z.enum([
  'model_missing',
  'model_damaged',
  'engine_failed',
  /** OpenRouter is chosen for listening, but Alex has no OpenRouter key. */
  'cloud_not_ready',
  'mic_denied',
  'mic_restricted',
  'no_device',
]);
export type VoiceProblem = z.infer<typeof voiceProblemSchema>;

/**
 * Where Voice mode is, for the listening bar. `heard` is the last request as the panel shows it:
 * values from Your details and what was dictated are placeholders. `cloud`: what is said, or
 * Alex's replies, go to OpenRouter.
 */
export const voiceStatusSchema = z.strictObject({
  phase: z.enum(['off', 'preparing', 'listening', 'hearing', 'thinking', 'speaking']),
  cloud: z.boolean(),
  /** The models still to download before Alex can listen. */
  missing: z.array(voiceModelIdSchema),
  heard: z.string().max(4_000).nullable(),
  /**
   * Why Alex can't hear: a speech model was damaged or wouldn't load, or the microphone is refused
   * or missing. Null while all is well.
   */
  problem: voiceProblemSchema.nullable(),
});
export type VoiceStatus = z.infer<typeof voiceStatusSchema>;

/** One spoken reply, named so the renderer can say when it ended. */
const speechIdSchema = z.uuid();

/** Voice requests. Spread into `ipcContract`. */
export const voiceIpc = {
  'voice:get': { input: z.void(), output: voiceModeStateSchema },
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
  /** The panel's Stop for an edit a request started (`cancel_edit`); false when it is over. */
  'commands:stopEdit': { input: z.strictObject({ runId: z.uuid() }), output: z.boolean() },
  /** Speech models and their state. Downloads happen only while the voice interface shows. */
  'voiceModels:list': { input: z.void(), output: voiceModelListSchema },
  'voiceModels:download': {
    input: z.strictObject({ ids: z.array(voiceModelIdSchema).min(1).max(MODEL_IDS.length) }),
    output: z.void(),
  },
  'voiceModels:pause': { input: z.void(), output: z.void() },
  'voiceModels:resume': { input: z.void(), output: z.void() },
  'voiceModels:remove': { input: z.strictObject({ id: voiceModelIdSchema }), output: z.void() },
  'voiceModels:removeAll': { input: z.void(), output: z.void() },
  /**
   * Asks the system for the microphone (macOS asks the person once). Only the main window, and
   * only while the voice interface shows.
   */
  'voice:micAccess': {
    input: z.void(),
    output: z.union([
      z.strictObject({ ok: z.literal(true) }),
      z.strictObject({ ok: z.literal(false), problem: z.enum(['denied', 'restricted']) }),
    ]),
  },
  /** Where Voice mode is now (`voice:status` tells of each change). */
  'voice:getStatus': { input: z.void(), output: voiceStatusSchema },
  /**
   * Stops Alex speaking (the bar's Stop button, Escape). Only the main window. Voice mode stays on.
   */
  'voice:stopSpeaking': { input: z.void(), output: z.void() },
  /**
   * OpenRouter's models that hear and speak, with live prices, for Settings → Voice. Only the main
   * window, and only while the voice interface shows (no request otherwise).
   */
  'voice:speechModels': { input: z.void(), output: speechModelListSchema },
  /**
   * Says a fixed sample line with the chosen voice (Settings → Voice's Preview). Only the main
   * window, while the voice interface shows. Settings asks first when OpenRouter would speak it.
   */
  'voice:preview': { input: z.void(), output: z.void() },
  /** What became of the microphone. `lost` turns Voice mode off (`mic_lost`). */
  'voice:micStatus': {
    input: z.strictObject({ status: micStatusSchema }),
    output: z.void(),
  },
};

/** Voice messages to main that need no answer. Spread into `ipcSends`. */
export const voiceSends = {
  /** Microphone audio, 16 kHz mono, about 100 ms at a time. Never saved or logged. */
  'voice:frames': z.strictObject({
    samples: z
      .instanceof(Float32Array)
      .refine((samples) => samples.length > 0 && samples.length <= MAX_FRAME_SAMPLES),
  }),
  /** A reply finished playing (or was stopped): the microphone hears requests again. */
  'voice:played': z.strictObject({ id: speechIdSchema }),
  /**
   * Hold to talk (`listen_mode: 'hold_to_talk'`): the key or the bar's button went down or up.
   * Only the main window's count; frames go on only while held.
   */
  'voice:ptt': z.strictObject({ held: z.boolean() }),
  /**
   * Settings → Voice records a new shortcut: until it says it stopped, the Voice mode shortcut
   * (menu or global) toggles nothing and the global one is let go, so the keys reach the field.
   */
  'voice:recordingShortcut': z.strictObject({ recording: z.boolean() }),
  /**
   * The review saved what the person typed, as `review:flush` asked (`ok`), or couldn't (a save
   * refused or the review moved on): then nothing goes on from it. Only the main window.
   */
  'review:flushed': z.strictObject({ id: z.uuid(), ok: z.boolean() }),
};

/** Voice messages from main. Spread into `ipcEvents`. */
export const voiceEvents = {
  'voice:changed': voiceModeStateSchema,
  /** The panel's history changed: redacted requests, read-backs and replies only. */
  'commands:changed': commandHistorySchema,
  /** The speech models' states, at most four times a second while one downloads. */
  'voiceModels:changed': voiceModelListSchema,
  'voice:status': voiceStatusSchema,
  /** A reply in Alex's voice, to play. Never saved or logged. */
  'voice:play': z.strictObject({
    id: speechIdSchema,
    samples: z.instanceof(Float32Array),
    sampleRate: z.int().positive().max(192_000),
  }),
  /** A reply for the system's voice: already cut to at most 1 000 characters. */
  'voice:speakSystem': z.strictObject({
    id: speechIdSchema,
    text: z.string().max(2_000),
    /** BCP 47, from `intlLocale`. */
    lang: z.string().max(35),
    rate: z.number().min(0.5).max(2),
  }),
  /** Stop playing this reply now. */
  'voice:stopSpeaking': z.strictObject({ id: speechIdSchema }),
  /**
   * The Voice mode shortcut was pressed before the first-time notice was read: show the notice
   * (which alone can turn Voice mode on then).
   */
  'voice:askNotice': z.null(),
  /**
   * A request is about to approve or write the documents again: the review saves what the person
   * typed at once and answers with `review:flushed`. Without an answer within 2 s, or with a
   * failed save, main refuses the request (Alex is busy): nothing goes on from older text.
   */
  'review:flush': z.strictObject({ id: z.uuid(), applicationId: z.uuid() }),
  /** "Show me what changed": the review brings Alex's changes into view and moves focus there. */
  'review:showChanges': z.strictObject({ applicationId: z.uuid() }),
};
