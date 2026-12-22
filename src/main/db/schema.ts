import { integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  valueJson: text('value_json').notNull(),
});

/** One row per run of an agent graph. Its progress is in `checkpoints.db`, under the same id. */
export const agentRuns = sqliteTable('agent_runs', {
  id: text('id').primaryKey(),
  graph: text('graph').notNull(),
  status: text('status').notNull(),
  error: text('error'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/** One row per model request: counts and cost only, never any text. */
export const llmUsage = sqliteTable('llm_usage', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  runId: text('run_id').notNull(),
  task: text('task').notNull(),
  provider: text('provider').notNull(),
  model: text('model').notNull(),
  promptVersion: text('prompt_version').notNull(),
  inputTokens: integer('input_tokens'),
  outputTokens: integer('output_tokens'),
  /** US dollars. Null when the provider didn't say. */
  cost: real('cost'),
  createdAt: integer('created_at').notNull(),
});

/** What a quick test found out about models on servers that don't describe them. */
export const modelCapabilities = sqliteTable(
  'model_capabilities',
  {
    server: text('server').notNull(),
    model: text('model').notNull(),
    structured: text('structured').notNull(),
    tools: integer('tools', { mode: 'boolean' }).notNull(),
    checkedAt: integer('checked_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.server, table.model] })],
);

/** The resumes everything else starts from. Their original files are in `files/resumes/<id>/`. */
export const baseResumes = sqliteTable('base_resumes', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  /** What the user's file was called. For showing only, never as a path. */
  sourceName: text('source_name').notNull(),
  /** The file name in the resume's own folder. */
  sourceFile: text('source_file').notNull(),
  rawText: text('raw_text').notNull(),
  /** Null until it has been read by Alex or filled in by hand. */
  structuredJson: text('structured_json'),
  /** What the user should compare with the original. */
  checksJson: text('checks_json'),
  /** The run that reads it. Null when it is finished, or still waiting for its turn. */
  runId: text('run_id'),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull(),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/** Jobs the user wants to apply for. */
export const jobs = sqliteTable('jobs', {
  id: text('id').primaryKey(),
  /** Null when the posting was pasted. */
  url: text('url'),
  /** The posting as it was read or pasted. Null until then. */
  pageJson: text('page_json'),
  /** Null until it has been read by Alex or filled in by hand. */
  structuredJson: text('structured_json'),
  /** Why the page couldn't be read. */
  problem: text('problem'),
  /** The run that reads it. Null when it is finished, or still waiting for its turn. */
  runId: text('run_id'),
  /** The last run that read it, kept for its cost. */
  readRunId: text('read_run_id'),
  /** Its place in the queue, lowest first. Null when there is nothing left to do for it. */
  queuePosition: integer('queue_position'),
  /** How far Alex takes it on its own: see `QUEUE_BATCHES`. */
  batch: text('batch').notNull().default('documents'),
  /** The user said to go on although it looks like another job in the list. */
  duplicateOk: integer('duplicate_ok', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/** One application for one job: which resume it starts from and, later, its documents. */
export const applications = sqliteTable('applications', {
  /** Also the id of its run. */
  id: text('id').primaryKey(),
  jobId: text('job_id')
    .notNull()
    .references(() => jobs.id, { onDelete: 'cascade' }),
  /** See `APPLICATION_STATUSES`. */
  status: text('status').notNull(),
  /** The base resume it starts from, once chosen. */
  resumeId: text('resume_id'),
  /** How well each base resume fits, as `resumeFitSchema` objects. */
  fitsJson: text('fits_json').notNull().default('[]'),
  /** The language its documents are written in. */
  language: text('language').notNull(),
  /** The style its letter was written in. Null for the built-in style. */
  letterStyleId: text('letter_style_id'),
  /** An answer given while Alex was busy. It is sent when Alex is free. */
  answerJson: text('answer_json'),
  /** The files written from the approved documents, or that writing them failed. */
  filesJson: text('files_json'),
  /** When the user said they sent it. */
  submittedAt: integer('submitted_at'),
  /** The user's own notes. */
  notes: text('notes').notNull().default(''),
  /** What the browser agent did last time: labels, sources and statuses, never the values. */
  fillLogJson: text('fill_log_json'),
  /** The user clicked Apply while Alex was busy: it starts when Alex is free. */
  applyRequested: integer('apply_requested', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/** Every version of an application's resume and cover letter, the newest with the highest number. */
export const documents = sqliteTable('documents', {
  id: text('id').primaryKey(),
  applicationId: text('application_id')
    .notNull()
    .references(() => applications.id, { onDelete: 'cascade' }),
  /** `resume` or `letter`. */
  kind: text('kind').notNull(),
  version: integer('version').notNull(),
  /** `alex` when Alex wrote it, `you` when the user changed it. */
  author: text('author').notNull(),
  /** For Alex's versions: the review it was shown in, so each is kept once. */
  round: integer('round'),
  contentJson: text('content_json').notNull(),
  /** What the checks couldn't confirm in it. */
  problemsJson: text('problems_json').notNull().default('[]'),
  /** For versions the edit service wrote: why, as the caller said it. Null for every other. */
  cause: text('cause'),
  /** For versions the edit service wrote: where it put facts in the person's own words. */
  statedJson: text('stated_json').notNull().default('[]'),
  /** For versions the edit service wrote: the version the edit was made on. */
  basedOn: integer('based_on'),
  /** Taken back with Undo; it stays until a new version replaces it, so Redo can bring it back. */
  undone: integer('undone').notNull().default(0),
  createdAt: integer('created_at').notNull(),
});

/** How the user writes cover letters, learned from their past letters. */
export const letterStyles = sqliteTable('letter_styles', {
  id: text('id').primaryKey(),
  /** Null until the user names it. */
  name: text('name'),
  styleJson: text('style_json').notNull(),
  /** Margins and text size from a past Word letter, if there was one. */
  layoutJson: text('layout_json'),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull(),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/** Cover letters the user wrote before. For style only: no facts are taken from them. */
export const letterSamples = sqliteTable('letter_samples', {
  id: text('id').primaryKey(),
  /** What the user's file was called. For showing only, never as a path. */
  sourceName: text('source_name').notNull(),
  /** The file name in the letter's own folder. */
  sourceFile: text('source_file').notNull(),
  rawText: text('raw_text').notNull(),
  layoutJson: text('layout_json'),
  /** Null until Alex has read it. A letter goes with its style when that is deleted. */
  styleId: text('style_id').references(() => letterStyles.id, { onDelete: 'cascade' }),
  /** The run that reads it. */
  runId: text('run_id'),
  createdAt: integer('created_at').notNull(),
});

/** "Your details": one row per item, with its data checked by the schema of its kind. */
export const personalItems = sqliteTable('personal_items', {
  id: text('id').primaryKey(),
  kind: text('kind').notNull(),
  dataJson: text('data_json').notNull(),
  /** `typed`, `resume:<id>` or `application:<id>`. */
  source: text('source').notNull(),
  position: integer('position').notNull(),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  lastUsedAt: integer('last_used_at'),
});

/** Answers to questions from earlier applications. */
export const answerBank = sqliteTable('answer_bank', {
  id: text('id').primaryKey(),
  question: text('question').notNull(),
  questionNormalized: text('question_normalized').notNull(),
  answer: text('answer').notNull(),
  source: text('source').notNull(),
  /** Only for this company. Null for any. */
  company: text('company'),
  timesUsed: integer('times_used').notNull().default(0),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/**
 * What was typed or said to Alex and what came of it. Only the redacted text: values the person
 * dictated, and details Alex holds, are placeholders here, never the real ones.
 */
export const commandLog = sqliteTable('command_log', {
  id: text('id').primaryKey(),
  applicationId: text('application_id').references(() => applications.id, {
    onDelete: 'cascade',
  }),
  threadId: text('thread_id').notNull(),
  /** `voice` or `typed`. */
  inputKind: text('input_kind').notNull(),
  transcriptRedacted: text('transcript_redacted').notNull(),
  /** The command the request became, as JSON, after redaction too. */
  commandJson: text('command_json').notNull(),
  /** See `COMMAND_RESULTS`. */
  result: text('result').notNull(),
  /** The document version a command wrote, if it did. */
  documentVersionId: text('document_version_id').references(() => documents.id, {
    onDelete: 'set null',
  }),
  /** Which speech engine heard it. Null for typed requests. */
  sttEngine: text('stt_engine'),
  /** US dollars. Null when nothing was billed or the provider didn't say. */
  costUsd: real('cost_usd'),
  createdAt: integer('created_at').notNull(),
});

/**
 * Voice models Alex downloaded (`userData/voice-models/<id>/`). Bundled ones are never rows.
 * `partial`: some of its files are still to come.
 */
export const voiceModels = sqliteTable('voice_models', {
  id: text('id').primaryKey(),
  /** `ready` or `partial`. */
  state: text('state').notNull(),
  /** Bytes on disk so far. */
  bytes: integer('bytes').notNull(),
  lastUsedAt: integer('last_used_at'),
  downloadedAt: integer('downloaded_at'),
});
