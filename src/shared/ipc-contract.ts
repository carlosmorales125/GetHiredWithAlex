import { emailRemoveResultSchema, emailShareResultSchema } from './email';
import { SUPPORT_CHOICES } from './support';
import {
  answerIdSchema,
  answerInputSchema,
  personalIdSchema,
  personalInputSchema,
  personalItemSchema,
  personalResultSchema,
  savedAnswerSchema,
} from './personal';
import {
  jobDetailsSchema,
  jobIdSchema,
  jobSchema,
  jobSummarySchema,
  jobTextSchema,
  linksResultSchema,
  MAX_LINKS,
} from './job';
import { z } from 'zod';
import { letterIdSchema, lettersSchema, letterStyleSchema, styleIdSchema } from './letters';
import { updateStatusSchema } from './updates';
import {
  applicationAnswerSchema,
  applicationIdSchema,
  applicationSummarySchema,
  FILE_KINDS,
  NOTES_MAX,
  userStatusSchema,
  documentVersionSchema,
  letterSchema,
  prepareResultSchema,
  tailoredResumeSchema,
} from './application';
import { applyAnswerSchema } from './apply';
import {
  documentChangesSchema,
  documentEditSchema,
  documentKindSchema,
  documentPathSchema,
  editResultSchema,
} from './document-edits';
import { runIdSchema, runViewSchema } from './harness';
import { queueBatchSchema, queueViewSchema } from './queue';
import { screenNameSchema } from './screen-context';
import { voiceEvents, voiceIpc, voiceSends, voiceStatusSchema } from './voice-ipc';
import { LANGUAGE_CODES, PSEUDO_RTL } from './languages';
import { LOCAL_SERVER_KINDS } from './local-server';
import { modelOverviewSchema } from './models';
import {
  connectInputSchema,
  openRouterResultSchema,
  openRouterStatusSchema,
  saveKeyInputSchema,
} from './openrouter';
import { interfacePatchSchema, settingsSchema } from './settings';
import {
  importResultSchema,
  resumeDetailsSchema,
  resumeIdSchema,
  resumeNameSchema,
  resumeSchema,
  resumeSummarySchema,
} from './resume';
import { workerStatusSchema } from './worker-protocol';

/** Everything the interface needs to draw itself: the settings, and the language they lead to. */

const applicationFileSchema = z.strictObject({
  id: applicationIdSchema,
  kind: z.enum(FILE_KINDS),
  format: z.enum(['pdf', 'docx']),
});
const supportChoiceSchema = z.enum(SUPPORT_CHOICES);

export const appearanceSchema = z.object({
  settings: settingsSchema,
  language: z.enum([...LANGUAGE_CODES, PSEUDO_RTL]),
  /** The country Alex works for: the chosen one, or the region of this computer. */
  homeCountry: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .nullable(),
});
export type Appearance = z.infer<typeof appearanceSchema>;

export const appInfoSchema = z.object({
  version: z.string(),
  /** `error` means settings are kept in memory only. */
  database: z.enum(['ok', 'error', 'locked']),
  encrypted: z.boolean(),
  /** Whether Alex can keep working in the tray once its window is closed (not on macOS). */
  tray: z.boolean(),
  /** A screen reader runs (`app.isAccessibilitySupportEnabled()`): spoken replies default off. */
  screenReader: z.boolean(),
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
  'ollama',
  'lmStudio',
  /** Alex's download page, for an update Alex can't install itself. */
  'releases',
]);
export type ExternalLink = z.infer<typeof externalLinkSchema>;

const modelNameSchema = z.string().min(1).max(300);

/** Every request the renderer can make. Handlers are in src/main/ipc/. */
const documentUndoSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), version: z.number(), changes: documentChangesSchema }),
  z.object({ ok: z.literal(false), reason: z.enum(['busy', 'nothing']) }),
]);

export const ipcContract = {
  ...voiceIpc,
  /**
   * The floating pill's Turn off button. Accepted only from the pill's own page, never from the
   * main window or a job page; it can only turn Voice mode off.
   */
  'pill:turnOff': { input: z.void(), output: z.void() },
  'app:info': { input: z.void(), output: appInfoSchema },
  /** Where Alex keeps the user's documents, for "Delete all data" to name. */
  'data:info': {
    input: z.void(),
    output: z.object({
      documentsFolder: z.string(),
      /** "Delete all data" couldn't delete everything; it tries again on the next start. */
      deleteIncomplete: z.boolean(),
    }),
  },
  /** Asks where to save, then writes a zip of all data. `unavailable` when the data is closed. */
  'data:export': {
    input: z.void(),
    output: z.enum(['saved', 'canceled', 'failed', 'unavailable']),
  },
  /** Deletes all data when Alex next starts, and restarts it. */
  'data:delete': { input: z.strictObject({ documents: z.boolean() }), output: z.void() },
  /** Moves the data Alex can't read aside when it next starts, and restarts it. */
  'data:startOver': { input: z.void(), output: z.void() },
  /** The versions of the User Agreement and Privacy Policy this build ships. */
  'legal:status': {
    input: z.void(),
    output: z.object({ terms: z.string(), privacy: z.string(), termsSummary: z.string() }),
  },
  /** Records that the user accepted this version of the User Agreement. */
  'legal:accept': { input: z.strictObject({ version: z.string().max(40) }), output: z.void() },
  'legal:seenPrivacy': { input: z.void(), output: z.void() },
  /** A link inside a legal document; any other is refused. */
  'legal:openLink': { input: z.strictObject({ url: z.string().max(500) }), output: z.void() },
  /** Which tip links exist ("Support Alex"). */
  'support:info': { input: z.void(), output: z.object({ choices: z.array(supportChoiceSchema) }) },
  'support:open': { input: z.strictObject({ choice: supportChoiceSchema }), output: z.void() },
  /** Shares an email address with Quanhex. Only after the user ticks the consent box. */
  'email:share': {
    input: z.strictObject({ email: z.string().max(320), consent: z.literal(true) }),
    output: emailShareResultSchema,
  },
  'email:skip': { input: z.void(), output: z.void() },
  'email:remove': { input: z.void(), output: emailRemoveResultSchema },
  /** Goes to the harness worker and back. */
  'app:ping': { input: z.void(), output: z.object({ roundTripMs: z.number() }) },
  'app:openLink': { input: externalLinkSchema, output: z.void() },
  'app:reportTranslation': {
    input: z.object({ subject: z.string().max(200), body: z.string().max(2000) }),
    output: z.void(),
  },
  'settings:get': { input: z.void(), output: appearanceSchema },
  'settings:set': { input: interfacePatchSchema, output: appearanceSchema },
  'worker:status': { input: z.void(), output: workerStatusSchema },
  // No reply here may hold the OpenRouter key. The schemas have room for its last 4 characters only.
  'openrouter:status': { input: z.void(), output: openRouterStatusSchema },
  /** Resolves when the user has finished in the browser, which can take minutes. */
  'openrouter:connect': { input: connectInputSchema, output: openRouterResultSchema },
  'openrouter:cancelConnect': { input: z.void(), output: z.void() },
  'openrouter:saveKey': { input: saveKeyInputSchema, output: openRouterResultSchema },
  'openrouter:check': { input: z.void(), output: openRouterResultSchema },
  'openrouter:removeKey': { input: z.void(), output: openRouterStatusSchema },
  'models:overview': { input: z.void(), output: modelOverviewSchema },
  /** Looks for model servers on their usual addresses on this computer. */
  'models:detectLocal': {
    input: z.void(),
    output: z.array(z.object({ kind: z.enum(['ollama', 'lmstudio']), address: z.string() })),
  },
  'models:setLocalServer': {
    /** Leave `key` out to keep the current one. */
    input: z.strictObject({
      kind: z.enum(LOCAL_SERVER_KINDS),
      address: z.string().max(500),
      key: z.string().max(500).optional(),
    }),
    output: z.enum(['ok', 'invalid', 'needs_https']),
  },
  /** Finds out what a local model can do. False when the test couldn't finish. */
  'models:test': { input: modelNameSchema, output: z.boolean() },
  'models:cancelTest': { input: z.void(), output: z.void() },
  'models:suggestions': {
    input: z.void(),
    output: z.array(z.object({ model: z.string(), sizeBytes: z.number(), fits: z.boolean() })),
  },
  /** Resolves when the download ends. Only suggested models can be downloaded. */
  'models:download': { input: modelNameSchema, output: z.enum(['done', 'failed', 'cancelled']) },
  'models:cancelDownload': { input: z.void(), output: z.void() },
  'resumes:list': { input: z.void(), output: z.array(resumeSummarySchema) },
  'resumes:get': { input: resumeIdSchema, output: resumeDetailsSchema.nullable() },
  /** The content of the file, not its path, so the interface can't point main at other files. */
  'resumes:import': {
    input: z.strictObject({ name: z.string().min(1).max(1000), data: z.instanceof(Uint8Array) }),
    output: importResultSchema,
  },
  'resumes:save': {
    input: z.strictObject({ id: resumeIdSchema, resume: resumeSchema }),
    output: z.void(),
  },
  'resumes:rename': {
    input: z.strictObject({ id: resumeIdSchema, name: resumeNameSchema }),
    output: z.void(),
  },
  'resumes:setDefault': { input: resumeIdSchema, output: z.void() },
  'resumes:duplicate': { input: resumeIdSchema, output: resumeIdSchema.nullable() },
  /** False when the default is deleted and `newDefault` doesn't say which one replaces it. */
  'resumes:remove': {
    input: z.strictObject({ id: resumeIdSchema, newDefault: resumeIdSchema.optional() }),
    output: z.boolean(),
  },
  'resumes:readAgain': { input: resumeIdSchema, output: z.void() },
  'resumes:fillInByHand': { input: resumeIdSchema, output: z.void() },
  'resumes:dismissChecks': { input: resumeIdSchema, output: z.void() },
  'personal:list': { input: z.void(), output: z.array(personalItemSchema) },
  'personal:add': { input: personalInputSchema, output: personalResultSchema },
  /** The data is checked against the item's own kind in main. */
  'personal:update': {
    input: z.strictObject({ id: personalIdSchema, data: z.record(z.string(), z.unknown()) }),
    output: personalResultSchema,
  },
  'personal:remove': { input: personalIdSchema, output: z.void() },
  /** What a resume says that Your details doesn't have yet, for the user to confirm. */
  'personal:fromResume': { input: resumeIdSchema, output: z.array(personalInputSchema) },
  'personal:addFromResume': {
    input: z.strictObject({
      resumeId: resumeIdSchema,
      items: z.array(personalInputSchema).max(500),
    }),
    output: z.number().int(),
  },
  'personal:move': {
    input: z.strictObject({ id: personalIdSchema, to: z.number().int().min(0).max(1_000) }),
    output: z.void(),
  },
  /** Years of experience from the jobs, or the user's own number. */
  'personal:years': {
    input: z.void(),
    output: z.object({ years: z.number(), jobs: z.number() }),
  },
  /** Starts drafting an answer to one of the user's open questions, as the screen shows it. */
  'personal:draft': {
    input: z.strictObject({ id: personalIdSchema, question: z.string().max(1_000) }),
    output: z.discriminatedUnion('ok', [
      z.object({ ok: z.literal(true), runId: runIdSchema }),
      z.object({ ok: z.literal(false), reason: z.enum(['busy', 'no_question', 'forbidden']) }),
    ]),
  },
  'answers:list': { input: z.void(), output: z.array(savedAnswerSchema) },
  'answers:save': {
    input: answerInputSchema,
    output: z.discriminatedUnion('ok', [
      z.object({ ok: z.literal(true), id: answerIdSchema }),
      z.object({ ok: z.literal(false), problem: z.literal('forbidden') }),
    ]),
  },
  'answers:remove': { input: answerIdSchema, output: z.void() },
  'letters:list': { input: z.void(), output: lettersSchema },
  /** The content of the file, not its path, as for resumes. */
  'letters:import': {
    input: z.strictObject({ name: z.string().min(1).max(1000), data: z.instanceof(Uint8Array) }),
    output: importResultSchema,
  },
  'letters:rename': {
    input: z.strictObject({ id: styleIdSchema, name: z.string().max(100) }),
    output: z.void(),
  },
  'letters:edit': {
    input: z.strictObject({ id: styleIdSchema, style: letterStyleSchema }),
    output: z.void(),
  },
  'letters:setDefault': { input: styleIdSchema, output: z.void() },
  /** Deletes a style with the letters it was learned from. */
  'letters:removeStyle': { input: styleIdSchema, output: z.void() },
  'letters:removeLetter': { input: letterIdSchema, output: z.void() },
  /** Reads letters again whose reading failed or was stopped. */
  'letters:readAgain': { input: z.void(), output: z.void() },
  'jobs:list': { input: z.void(), output: z.array(jobSummarySchema) },
  'jobs:get': { input: jobIdSchema, output: jobDetailsSchema.nullable() },
  /** `again` also adds what is in the list already. */
  'jobs:addLinks': {
    input: z.strictObject({
      links: z.array(z.string().max(4_000)).min(1).max(MAX_LINKS),
      again: z.boolean(),
      batch: queueBatchSchema,
    }),
    output: linksResultSchema,
  },
  /** `known`: the same text is in the list already. `full`: the queue is full. */
  'jobs:addText': {
    input: z.strictObject({ text: jobTextSchema, again: z.boolean(), batch: queueBatchSchema }),
    output: z.enum(['added', 'known', 'full']),
  },
  /** The posting of a job whose page couldn't be read. */
  'jobs:giveText': {
    input: z.strictObject({ id: jobIdSchema, text: jobTextSchema }),
    output: z.void(),
  },
  'jobs:save': { input: z.strictObject({ id: jobIdSchema, job: jobSchema }), output: z.void() },
  'jobs:readAgain': { input: jobIdSchema, output: z.void() },
  'jobs:fillInByHand': { input: jobIdSchema, output: z.void() },
  /** In the user's browser. */
  'jobs:openPage': { input: jobIdSchema, output: z.void() },
  'jobs:remove': { input: jobIdSchema, output: z.void() },
  /** Goes on with a job that looks like another one. */
  'jobs:allowDuplicate': { input: jobIdSchema, output: z.void() },
  'queue:get': { input: z.void(), output: queueViewSchema },
  'queue:pause': { input: z.void(), output: z.void() },
  'queue:resume': { input: z.void(), output: z.void() },
  /** The renderer saw the computer come back online. A queue that waited for that goes on. */
  'queue:online': { input: z.void(), output: z.void() },
  'queue:move': {
    input: z.strictObject({ jobId: jobIdSchema, direction: z.enum(['up', 'down']) }),
    output: z.void(),
  },
  /** Takes a job out of the queue. The job and its application stay. */
  'queue:remove': { input: jobIdSchema, output: z.void() },
  'applications:list': { input: z.void(), output: z.array(applicationSummarySchema) },
  /** Starts applying, once the documents are ready. False otherwise, or while Alex is busy. */
  'apply:start': { input: applicationIdSchema, output: z.boolean() },
  /**
   * `ok`: taken (or kept until Alex is free); `saving`: another answer to the question waits for
   * the new files to be written, at most a minute; `no`: no such question any more.
   */
  'apply:answer': {
    input: z.strictObject({ id: applicationIdSchema, answer: applyAnswerSchema }),
    output: z.enum(['ok', 'saving', 'no']),
  },
  'apply:stop': { input: applicationIdSchema, output: z.void() },
  /** Opens the job's page in the user's browser again. False when it has none. */
  'apply:openJob': { input: applicationIdSchema, output: z.boolean() },
  /** Deletes the browser agent's sign-ins to job sites. False while an application is open. */
  'apply:forgetSignIns': { input: z.void(), output: z.boolean() },
  /** Starts an application for a job, or gives the one it has. */
  'applications:prepare': { input: jobIdSchema, output: prepareResultSchema },
  /** False when the answer can't be used, such as looking again without any resume. */
  'applications:answer': {
    input: z.strictObject({ id: applicationIdSchema, answer: applicationAnswerSchema }),
    output: z.boolean(),
  },
  'applications:remove': { input: applicationIdSchema, output: z.void() },
  /** Whether it changed: not while Alex works on the application. */
  'applications:setStatus': {
    input: z.object({ id: applicationIdSchema, status: userStatusSchema }),
    output: z.boolean(),
  },
  /** Writes the list of applications that the interface made, where the user chooses. */
  'history:saveCsv': {
    input: z.object({ text: z.string().max(10_000_000) }),
    output: z.enum(['saved', 'canceled', 'failed']),
  },
  /** What voice and Ask Alex requests cost since the starts of this week and this month (ms). */
  'history:voiceSpend': {
    input: z.strictObject({ week: z.number().int().min(0), month: z.number().int().min(0) }),
    output: z.strictObject({ week: z.number().min(0), month: z.number().min(0) }),
  },
  'applications:setNotes': {
    input: z.object({ id: applicationIdSchema, notes: z.string().max(NOTES_MAX) }),
    output: z.void(),
  },
  /** The files are found by main from the application; the interface never names a path. */
  'applications:openFile': { input: applicationFileSchema, output: z.boolean() },
  'applications:saveCopy': {
    input: applicationFileSchema,
    output: z.enum(['saved', 'canceled', 'failed']),
  },
  'applications:showFiles': { input: applicationIdSchema, output: z.boolean() },
  /** Opens approved documents again for review. False before they were approved. */
  'applications:edit': { input: applicationIdSchema, output: z.boolean() },
  /** Writes the files again, after a failure. */
  'applications:exportFiles': { input: applicationIdSchema, output: z.void() },
  'applications:documents': { input: applicationIdSchema, output: z.array(documentVersionSchema) },
  /** The user's edits during the review. */
  'applications:saveDocuments': {
    input: z.strictObject({
      id: applicationIdSchema,
      /** The review the edits were made in. */
      round: z.number().int().min(0),
      resume: tailoredResumeSchema,
      letter: letterSchema,
    }),
    /** False when nothing was saved: the review it was typed in isn't waiting any more. */
    output: z.boolean(),
  },
  /** An edit to one document, checked against its sources and kept as a new version. */
  'documents:edit': {
    input: z.strictObject({
      id: applicationIdSchema,
      kind: documentKindSchema,
      edits: z.array(documentEditSchema).min(1).max(50),
      cause: z.string().max(5_000),
    }),
    output: editResultSchema,
  },
  /**
   * The person's typing that an edit (`version`, the latest) arrived on top of: kept as their own
   * version under the edit, so Undo brings it back. Only at a review.
   */
  'documents:keepTyping': {
    input: z.discriminatedUnion('kind', [
      z.strictObject({
        id: applicationIdSchema,
        kind: z.literal('resume'),
        version: z.number().int().min(1),
        base: z.number().int().min(1),
        round: z.number().int().min(0),
        typed: tailoredResumeSchema,
      }),
      z.strictObject({
        id: applicationIdSchema,
        kind: z.literal('letter'),
        version: z.number().int().min(1),
        base: z.number().int().min(1),
        round: z.number().int().min(0),
        typed: letterSchema,
      }),
    ]),
    output: z.discriminatedUnion('ok', [
      z.object({ ok: z.literal(true), overwritten: z.array(z.string().max(100)).max(1_000) }),
      z.object({ ok: z.literal(false), reason: z.enum(['busy', 'moved']) }),
    ]),
  },
  /**
   * Adds a fact the person stated (a change at `path` of a version the edit service marked as in
   * their own words) to the base resume the review was written from. Asked only after a confirm.
   * `text` is what the confirm showed: when the base resume changed since and main would add other
   * text, it adds nothing (`changed`).
   */
  'documents:addStated': {
    input: z.strictObject({
      id: applicationIdSchema,
      versionId: z.uuid(),
      path: documentPathSchema,
      text: z.string().min(1).max(20_000),
    }),
    output: z.discriminatedUnion('ok', [
      z.object({ ok: z.literal(true) }),
      z.object({
        ok: z.literal(false),
        reason: z.enum(['gone', 'no_place', 'already', 'never_kept', 'changed']),
      }),
    ]),
  },
  'documents:undo': {
    input: z.strictObject({ id: applicationIdSchema, kind: documentKindSchema }),
    output: documentUndoSchema,
  },
  'documents:redo': {
    input: z.strictObject({ id: applicationIdSchema, kind: documentKindSchema }),
    output: documentUndoSchema,
  },
  'updates:status': { input: z.void(), output: updateStatusSchema },
  /** Looks for a new version now, whatever the automatic check is set to. */
  'updates:check': { input: z.void(), output: z.void() },
  /** Restarts into a downloaded version. */
  'updates:install': { input: z.void(), output: z.void() },
  'harness:runs': { input: z.void(), output: z.array(runViewSchema) },
  'harness:resume': { input: runIdSchema, output: z.void() },
  'harness:cancel': { input: runIdSchema, output: z.void() },
  'harness:discard': { input: runIdSchema, output: z.void() },
};

/** Every message main sends on its own. */
export const ipcEvents = {
  ...voiceEvents,
  /**
   * To the floating pill only: where Voice mode is, and only the look (theme, contrast, text
   * size) and language to show it in, not the rest of the settings. The
   * pill shows exactly while Voice mode is on.
   */
  'pill:status': z.strictObject({
    phase: voiceStatusSchema.shape.phase,
    theme: settingsSchema.shape.theme,
    highContrast: z.boolean(),
    fontScale: settingsSchema.shape.font_scale,
    language: appearanceSchema.shape.language,
  }),
  'settings:changed': appearanceSchema,
  'worker:statusChanged': workerStatusSchema,
  'openrouter:changed': openRouterStatusSchema,
  'harness:changed': z.array(runViewSchema),
  'resumes:changed': z.array(resumeSummarySchema),
  'letters:changed': lettersSchema,
  'personal:changed': z.array(personalItemSchema),
  'answers:changed': z.array(savedAnswerSchema),
  'jobs:changed': z.array(jobSummarySchema),
  'applications:changed': z.array(applicationSummarySchema),
  /** An application's documents got a version or lost one, by an edit, Undo or Redo. */
  'documents:changed': z.strictObject({ id: applicationIdSchema }),
  'queue:changed': queueViewSchema,
  'updates:changed': updateStatusSchema,
  /**
   * Main asks the interface to show a screen, as when the user clicks a notification or asks Alex
   * to open one. `application`: the application to open on the Jobs screen.
   */
  'app:open': z.object({ screen: screenNameSchema, application: z.uuid().optional() }),
  /** `fraction` is null while the size isn't known. */
  'models:downloadProgress': z.object({ model: z.string(), fraction: z.number().nullable() }),
};

/** Messages from the interface that need no answer, such as microphone audio. */
export const ipcSends = {
  ...voiceSends,
};

export type IpcChannel = keyof typeof ipcContract;
export type IpcInput<C extends IpcChannel> = z.infer<(typeof ipcContract)[C]['input']>;
export type IpcOutput<C extends IpcChannel> = z.infer<(typeof ipcContract)[C]['output']>;
export type IpcEvent = keyof typeof ipcEvents;
export type IpcEventPayload<E extends IpcEvent> = z.infer<(typeof ipcEvents)[E]>;
export type IpcSend = keyof typeof ipcSends;
export type IpcSendPayload<S extends IpcSend> = z.infer<(typeof ipcSends)[S]>;
