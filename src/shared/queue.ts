import { z } from 'zod';

/** How far Alex takes a job on its own. Every job still stops at the review of its documents. */
export const QUEUE_BATCHES = ['read', 'documents', 'fill'] as const;
export const queueBatchSchema = z.enum(QUEUE_BATCHES);
export type QueueBatch = z.infer<typeof queueBatchSchema>;

/**
 * How far new jobs go: the chosen batch, except that with the browser agent turned off,
 * documents are as far as Alex goes.
 */
export function batchFor(settings: {
  queue_batch: QueueBatch;
  browser_agent: 'ask' | 'always' | 'off';
}): QueueBatch {
  return settings.browser_agent === 'off' && settings.queue_batch === 'fill'
    ? 'documents'
    : settings.queue_batch;
}

/** The most jobs the queue holds at a time, whatever the setting. */
export const QUEUE_MAX = 50;

/** What a job waits for when it needs the user. */
export const WAITING_FOR = [
  // Preparing documents.
  'fit_check',
  'choose_letter_style',
  'review_documents',
  // Applying.
  'choose_apply_mode',
  'download_browser',
  'ask_person',
  'review_drafts',
  'takeover',
  'budget',
  /** The user asked Alex to pause filling. */
  'paused',
  /** Filling together: Alex waits for the user to say what to fill next. */
  'await_directive',
  'review_before_submit',
  'await_manual_outcome',
  /** Its page couldn't be read. */
  'read_problem',
  /** It looks like another job in the list. */
  'duplicate',
  /** Preparing its documents sends them off this computer, and the user hasn't read about it. */
  'notice',
  /** No base resume is ready to prepare documents from. */
  'no_resume',
  /** Its run stopped with a problem. */
  'problem',
] as const;
export const waitingForSchema = z.enum(WAITING_FOR);
export type WaitingFor = z.infer<typeof waitingForSchema>;

export const queueItemSchema = z.object({
  jobId: z.uuid(),
  applicationId: z.uuid().nullable(),
  /**
   * `running`: Alex works on it now. `needs_you`: it waits for the user. `answered`: the user
   * answered and it goes on next. `stopped`: it goes on when the queue runs. `queued`: its turn
   * hasn't come.
   */
  state: z.enum(['running', 'needs_you', 'answered', 'stopped', 'queued']),
  waitingFor: waitingForSchema.nullable(),
  /** Since when it waits, for the oldest first. */
  since: z.number(),
});
export type QueueItem = z.infer<typeof queueItemSchema>;

/** Run problems that would stop every job the same way, so the whole queue waits. */
export const QUEUE_RETRY_LATER = ['rate_limited', 'service'] as const;
export const QUEUE_WAIT_FOR_USER = [
  'no_model',
  'bad_key',
  'no_credits',
  'data_policy',
  'model_missing',
  'offline',
  'local_offline',
] as const;
export const queueWaitReasonSchema = z.enum([
  ...QUEUE_RETRY_LATER,
  'daily_limit',
  ...QUEUE_WAIT_FOR_USER,
]);
export type QueueWaitReason = z.infer<typeof queueWaitReasonSchema>;

/** Why the whole queue waits, and until when. `until` is null when it waits for the user. */
export const queueLimitSchema = z.object({
  reason: queueWaitReasonSchema,
  until: z.number().nullable(),
});
export type QueueLimit = z.infer<typeof queueLimitSchema>;

export const queueViewSchema = z.object({
  paused: z.boolean(),
  limit: queueLimitSchema.nullable(),
  /** In the queue's order. */
  items: z.array(queueItemSchema),
});
export type QueueView = z.infer<typeof queueViewSchema>;
