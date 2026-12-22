import { z } from 'zod';
import { commandSchema } from './commands';
import { documentEditSchema, documentKindSchema, editOutcomeSchema } from './document-edits';
import { letterSchema, tailoredResumeSchema } from './application';
import { directiveSchema } from './directives';
import { letterLayoutSchema } from './letters';
import { pageProblemSchema, pageSchema } from './job';
import { execResultSchema } from './replies';
import { documentProblemSchema } from './resume';
import { graphNameSchema, harnessEvents, runIdSchema, targetsSchema } from './harness';
import { LANGUAGE_CODES } from './languages';
import { VOICE_MODELS, type VoiceModelId } from './voice-models';

/** A key for a server the user set up. It must reach only the address it was entered for. */
export const localServerKeySchema = z.object({ address: z.url(), key: z.string().min(1) });
export type LocalServerKey = z.infer<typeof localServerKeySchema>;

/** The key, if it was entered for the server at `address`. */
export function keyFor(address: string, saved: LocalServerKey | null | undefined): string | null {
  if (!saved) return null;
  return URL.parse(saved.address)?.origin === URL.parse(address)?.origin ? saved.key : null;
}

/** Held in memory only. Never log these or send them to the renderer. */
export const secretsSchema = z.object({
  openRouterKey: z.string().nullable(),
  localServerKey: localServerKeySchema.nullable(),
  databaseKey: z.string().nullable(),
});
export type Secrets = z.infer<typeof secretsSchema>;

const run = z.object({ runId: runIdSchema, graph: graphNameSchema });
const work = run.extend({ targets: targetsSchema });

/** Agent runs. Each reply only says that the request was taken; events tell how it goes. */
export const harnessMethods = {
  'harness:start': { input: work.extend({ input: z.unknown() }), output: z.void() },
  'harness:answer': { input: work.extend({ answer: z.unknown() }), output: z.void() },
  'harness:resume': { input: work, output: z.void() },
  'harness:cancel': { input: run.pick({ runId: true }), output: z.void() },
  /** What a paused run is asking, or null. */
  'harness:question': { input: run, output: z.object({ question: z.unknown() }) },
  'harness:remove': { input: run.pick({ runId: true }), output: z.void() },
  /**
   * Something the user told Alex for a run that fills a form, such as "skip optional questions".
   * It waits in the worker's memory until the run takes it at its next step.
   */
  'harness:direct': {
    input: run.pick({ runId: true }).extend({ directive: directiveSchema }),
    output: z.void(),
  },
  /** Deletes the progress of every run that isn't listed. */
  'harness:prune': { input: z.object({ keep: z.array(runIdSchema) }), output: z.void() },
};

const voiceModelIdSchema = z.enum(
  VOICE_MODELS.map((model) => model.id) as [VoiceModelId, ...VoiceModelId[]],
);

/** How Alex speaks a reply: decided in main by `ttsPlan` (src/worker/voice/tts.ts). */
export const ttsPlanSchema = z.discriminatedUnion('engine', [
  /** A Piper voice on this computer. */
  z.object({
    engine: z.literal('local'),
    model: voiceModelIdSchema,
    speaker: z.int().min(0).max(10_000),
  }),
  /** The system's own voice, in the renderer. */
  z.object({ engine: z.literal('system') }),
  /** OpenRouter's speech endpoint; with no voice, the model's own default. */
  z.object({
    engine: z.literal('openrouter'),
    model: z.string().min(1).max(200),
    voice: z.string().min(1).max(200).nullable(),
  }),
  /** Shown as text only. */
  z.object({ engine: z.literal('text') }),
]);
export type TtsPlan = z.infer<typeof ttsPlanSchema>;

/** Voice mode in the worker: voice activity, speech recognition and Alex's voice (V2). */
export const voiceMethods = {
  /**
   * Starts hearing frames. Engines load on the first start of a language and stay loaded.
   * `missing` lists the models to download (or damaged ones) when it isn't ready.
   */
  'voice:start': {
    input: z.object({
      language: z.enum(LANGUAGE_CODES),
      stt: z.discriminatedUnion('engine', [
        z.object({ engine: z.literal('local') }),
        z.object({ engine: z.literal('openrouter'), model: z.string().min(1).max(200) }),
      ]),
      /** Hears only what starts with "Alex". */
      requireName: z.boolean(),
      /** Where downloaded models are. */
      modelsDir: z.string().min(1),
      /** Where the models that ship with Alex are. */
      bundledDir: z.string().min(1),
    }),
    output: z.object({
      ready: z.boolean(),
      missing: z.array(voiceModelIdSchema),
      /**
       * Why it isn't ready when no model is missing: OpenRouter was asked for without a key, an
       * engine failed to load, or Voice mode was stopped (or started again) while engines loaded.
       */
      problem: z.enum(['cloud_not_ready', 'engine_failed', 'stopped']).optional(),
    }),
  },
  /** Drops what was heard and anything still being transcribed; keeps the engines loaded. */
  'voice:stop': { input: z.void(), output: z.void() },
  /** Alex's last spoken sentence, so hearing it back isn't taken for a request. */
  'voice:heard': { input: z.object({ text: z.string().max(2_000) }), output: z.void() },
  /** Muted while Alex speaks: nothing heard then becomes a request. */
  'voice:mute': { input: z.object({ muted: z.boolean() }), output: z.void() },
  /**
   * Speaks a reply: samples to play, or, when the plan (or a voice that is missing or failed)
   * leaves it to them, the system's voice or text. Over 1 000 characters is cut at a sentence end.
   */
  'voice:speak': {
    input: z.object({
      /** Names the request, so `voice:speakCancel` can stop it. */
      id: z.string().min(1).max(100),
      text: z.string().min(1).max(20_000),
      language: z.enum(LANGUAGE_CODES),
      plan: ttsPlanSchema,
      /** 1 is the voice's own pace. */
      rate: z.number().min(0.5).max(2),
      modelsDir: z.string().min(1),
      bundledDir: z.string().min(1),
    }),
    output: z.union([
      z.object({
        samples: z.instanceof(Float32Array),
        sampleRate: z.int().positive(),
        costUsd: z.number().min(0).nullable(),
      }),
      /** `text` is what to say, already cut: the system's voice never gets more. */
      z.object({ engine: z.enum(['system', 'text']), text: z.string().max(2_000) }),
    ]),
  },
  /** Stops a `voice:speak` still going, so an OpenRouter request stops (and costs no more). */
  'voice:speakCancel': { input: z.object({ id: z.string().min(1).max(100) }), output: z.void() },
};

/** The most samples in one batch of frames: one second at 16 kHz. */
export const MAX_FRAME_SAMPLES = 16_000;

/** Events main sends the worker. */
export const hostEvents = {
  /** Microphone audio, 16 kHz mono. Never saved or logged. */
  'voice:frames': z.object({
    samples: z
      .instanceof(Float32Array)
      .refine((samples) => samples.length > 0 && samples.length <= MAX_FRAME_SAMPLES),
  }),
};

export const voiceEvents = {
  /** What the person said, filtered: never Alex's own voice, noise, or (when asked) without "Alex". */
  'voice:transcript': z.object({
    text: z.string().min(1).max(2_000),
    engine: z.enum(['local', 'openrouter']),
    costUsd: z.number().min(0).nullable(),
    /**
     * Said while Alex spoke (at most 1.5 s): main only looks for a word to stop Alex in it, and
     * starts no request.
     */
    duringSpeech: z.literal(true).optional(),
  }),
  /** Speech started or ended. */
  'voice:activity': z.object({ speaking: z.boolean() }),
  'voice:engineError': z.object({
    problem: z.enum(['model_missing', 'model_damaged', 'engine_failed']),
  }),
};

/** What main can ask the harness worker. */
export const workerMethods = {
  ...harnessMethods,
  ...voiceMethods,
  /** Reads the text of a file in Alex's own folder. In the worker, because files can be hostile. */
  'documents:read': {
    input: z.object({
      path: z.string(),
      kind: z.enum(['pdf', 'docx', 'text']),
      /** For letters: keeps paragraphs apart, and reads the layout of a Word file. */
      letter: z.boolean().optional(),
    }),
    output: z.discriminatedUnion('ok', [
      z.object({ ok: z.literal(true), text: z.string(), layout: letterLayoutSchema.nullish() }),
      z.object({ ok: z.literal(false), problem: documentProblemSchema }),
    ]),
  },
  ping: { input: z.void(), output: z.object({ pid: z.number() }) },
  /** Closes the browser agent's browser, if it is open, so its profile can be deleted. */
  'agent:closeBrowser': { input: z.void(), output: z.void() },
  'secrets:set': { input: secretsSchema, output: z.void() },
  shutdown: { input: z.void(), output: z.void() },
  /** The network origins the worker asked for. Works only when test hooks are on. */
  'test:network': { input: z.void(), output: z.array(z.string()) },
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
  /** Reads a job posting. In main, because only main can open a page. */
  'page:read': {
    input: z.object({ url: z.url() }),
    output: z.discriminatedUnion('ok', [
      z.object({ ok: z.literal(true), page: pageSchema }),
      z.object({ ok: z.literal(false), problem: pageProblemSchema }),
    ]),
  },
  'page:cancel': { input: z.object({}), output: z.void() },
  /** Texts must be translated already, and must not hold personal details. */
  notify: { input: z.object({ title: z.string(), body: z.string() }), output: z.void() },
  /** Keeps the computer awake while a job is being worked on. */
  'power:keepAwake': { input: z.object({ active: z.boolean() }), output: z.void() },
  'external:open': { input: z.object({ url: z.url() }), output: z.void() },
  /**
   * Carries out a command the command graph checked. `held` maps `{{dictated.N}}` back to what the
   * person typed; it travels only here, never into a saved run. Main keeps the result per run id,
   * so the same run asking again (after a crash) gets the first result, not a second action.
   */
  'command:execute': {
    input: z.object({
      runId: runIdSchema,
      command: commandSchema,
      held: z.record(z.string().max(40), z.string().max(2_000)),
    }),
    output: execResultSchema,
  },
  /** The latest version, with Your details' values and contact details as placeholders. */
  'documents:forEdit': {
    input: z.object({ applicationId: z.uuid(), kind: documentKindSchema }),
    // Picked by `kind`: every field of a resume has a default, so a letter would parse as one.
    output: z.union([
      z.object({
        ok: z.literal(true),
        kind: z.literal('letter'),
        version: z.number().int(),
        document: letterSchema,
      }),
      z.object({
        ok: z.literal(true),
        kind: z.literal('resume'),
        version: z.number().int(),
        document: tailoredResumeSchema,
      }),
      z.object({ ok: z.literal(false), reason: z.enum(['busy', 'no_document']) }),
    ]),
  },
  /**
   * Checks and keeps the edits a model planned on `baseVersion`. The same command run asking
   * again for the same version (after a crash) gets the first result, never a second version.
   */
  'documents:applyEdits': {
    input: z.object({
      applicationId: z.uuid(),
      kind: documentKindSchema,
      baseVersion: z.number().int(),
      edits: z.array(documentEditSchema).max(20),
      instruction: z.string().max(5_000),
      commandRunId: z.uuid(),
      /** The request's language, for number words in it. */
      language: z.string().min(2).max(20),
    }),
    /** Without the changed texts: those hold restored values, which stay out of the run. */
    output: editOutcomeSchema,
  },
};

export const workerEvents = {
  ready: z.object({}),
  ...harnessEvents,
  ...voiceEvents,
};

export const workerStatusSchema = z.object({
  state: z.enum(['starting', 'running', 'restarting', 'stopped']),
  /** How many times the worker has been restarted since the app opened. */
  restarts: z.number(),
});
export type WorkerStatus = z.infer<typeof workerStatusSchema>;
