import { z } from 'zod';

/** What the user picks a model for. Each has its own setting. */
export const TASKS = ['resume', 'cover_letter', 'apply', 'voice'] as const;
export const taskSchema = z.enum(TASKS);
export type Task = z.infer<typeof taskSchema>;

export const modelRefSchema = z.strictObject({
  provider: z.enum(['openrouter', 'local']),
  model: z.string().min(1).max(300),
});
export type ModelRef = z.infer<typeof modelRefSchema>;

/** US dollars per token. The highest price differs for models that cost more at some hours. */
const priceSchema = z.object({
  input: z.number(),
  output: z.number(),
  highestInput: z.number(),
  highestOutput: z.number(),
});

export const modelInfoSchema = z.object({
  provider: z.enum(['openrouter', 'local']),
  id: z.string(),
  name: z.string(),
  /** Tokens. Null when the server doesn't say. */
  contextLength: z.number().nullable(),
  /** Null means not tested yet. */
  tools: z.boolean().nullable(),
  /** How the model can be made to answer in a fixed format. Null means not tested yet. */
  structured: z.enum(['schema', 'json', 'none']).nullable(),
  /** Null for local models, which cost nothing. */
  price: priceSchema.nullable(),
  sizeBytes: z.number().nullable(),
  /** It likely doesn't fit in this computer's memory. */
  tooBig: z.boolean(),
  /**
   * Where the text goes. Some models on a local server only pass it on to the internet, and some
   * servers don't say, so `this_computer` is used only when it is certain.
   */
  runs: z.enum(['this_computer', 'elsewhere', 'unknown']),
});
export type ModelInfo = z.infer<typeof modelInfoSchema>;

/**
 * `context` is the least a model must hold in one request. `input` and `output` are typical totals
 * for the whole task, used for cost estimates until there are past runs to learn from.
 */
export const TASK_NEEDS: Record<
  Task,
  { context: number; tools: boolean; input: number; output: number }
> = {
  resume: { context: 16_000, tools: false, input: 12_000, output: 4_000 },
  cover_letter: { context: 16_000, tools: false, input: 6_000, output: 1_200 },
  apply: { context: 32_000, tools: true, input: 400_000, output: 10_000 },
  // A spoken or typed request is short; the model must still answer in a fixed format.
  voice: { context: 8_000, tools: false, input: 1_500, output: 300 },
};

export type ModelProblem =
  'no_tools' | 'small_context' | 'too_big' | 'untested' | 'unknown_context' | 'sends_out';

/** These stop a model from doing the task. The other problems are warnings. */
export const BLOCKING: readonly ModelProblem[] = ['no_tools', 'small_context'];

export function problemsFor(model: ModelInfo, task: Task): ModelProblem[] {
  const needs = TASK_NEEDS[task];
  const problems: ModelProblem[] = [];
  if (needs.tools && model.tools === false) problems.push('no_tools');
  if (model.contextLength !== null && model.contextLength < needs.context) {
    problems.push('small_context');
  }
  if (model.tooBig) problems.push('too_big');
  if (model.structured === null || (needs.tools && model.tools === null)) problems.push('untested');
  if (model.contextLength === null) problems.push('unknown_context');
  if (model.provider === 'local' && model.runs === 'elsewhere') problems.push('sends_out');
  return problems;
}

export const canDo = (model: ModelInfo, task: Task) =>
  !problemsFor(model, task).some((problem) => BLOCKING.includes(problem));

export const isFree = (model: ModelInfo) =>
  model.price === null || (model.price.highestInput === 0 && model.price.highestOutput === 0);

/**
 * Free requests left today for voice and Ask Alex requests, when OpenRouter's daily limit on free
 * models applies to them (their model is a free OpenRouter one); null otherwise.
 */
export function freeVoiceRequests(
  overview: {
    openRouter: { models: readonly ModelInfo[] };
    tasks: { voice: { ref: ModelRef | null } };
  },
  freeRequests: { remaining: number } | null | undefined,
): number | null {
  const ref = overview.tasks.voice.ref;
  if (!freeRequests || ref?.provider !== 'openrouter') return null;
  const chosen = overview.openRouter.models.find(({ id }) => id === ref.model);
  return chosen && isFree(chosen) ? freeRequests.remaining : null;
}

/** Dollars for one use. Null for local models. */
export function estimateCost(
  model: ModelInfo,
  task: Task,
): { usual: number; highest: number } | null {
  if (!model.price) return null;
  const { input, output } = TASK_NEEDS[task];
  return {
    usual: input * model.price.input + output * model.price.output,
    highest: input * model.price.highestInput + output * model.price.highestOutput,
  };
}

/**
 * Up to three OpenRouter models that can fill forms for less than the chosen paid one, cheapest
 * first, with what one application would usually cost. Prices come from the live model list.
 */
export function cheaperForApply(
  models: readonly ModelInfo[],
  current: ModelRef | null,
): { model: ModelInfo; cost: number }[] {
  if (current?.provider !== 'openrouter') return [];
  const chosen = models.find(({ id }) => id === current.model);
  const now = chosen && estimateCost(chosen, 'apply');
  if (!chosen || !now || isFree(chosen)) return [];
  return models
    .filter((model) => model.id !== chosen.id && model.tools === true && canDo(model, 'apply'))
    .flatMap((model) => {
      const cost = estimateCost(model, 'apply')?.usual;
      return cost !== undefined && cost < now.usual ? [{ model, cost }] : [];
    })
    .sort((one, other) => one.cost - other.cost)
    .slice(0, 3);
}

export const sameModel = (a: ModelRef | null, b: ModelRef | null) =>
  a?.provider === b?.provider && a?.model === b?.model;

const taskChoiceSchema = z.object({
  ref: modelRefSchema.nullable(),
  /** True when Alex picked it. */
  automatic: z.boolean(),
});

/** Everything the interface needs to show and change models. */
export const modelOverviewSchema = z.object({
  openRouter: z.object({
    connected: z.boolean(),
    state: z.enum(['current', 'old', 'unavailable', 'off']),
    models: z.array(modelInfoSchema),
  }),
  local: z.object({
    state: z.enum(['running', 'not_running', 'needs_key', 'not_recognized', 'off']),
    models: z.array(modelInfoSchema),
    hasKey: z.boolean(),
  }),
  tasks: z.object({
    resume: taskChoiceSchema,
    cover_letter: taskChoiceSchema,
    apply: taskChoiceSchema,
    voice: taskChoiceSchema,
  }),
  /** True when no task in use sends anything off this computer. */
  allLocal: z.boolean(),
});
export type ModelOverview = z.infer<typeof modelOverviewSchema>;
