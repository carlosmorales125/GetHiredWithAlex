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
