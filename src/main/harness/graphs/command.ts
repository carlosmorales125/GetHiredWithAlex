import {
  END,
  interrupt,
  START,
  StateGraph,
  StateSchema,
  type LangGraphRunnableConfig,
} from '@langchain/langgraph';
import { z } from 'zod';
import { commandContextSchema, type CommandContext } from '@shared/command-context';
import {
  commandResultSchema,
  commandSchema,
  type Command,
  type CommandResult,
} from '@shared/commands';
import type { graphContracts } from '@shared/harness';
import type { KnownValue } from '@shared/personal';
import { replySchema, type Reply } from '@shared/replies';
import { HarnessError } from '../errors';
import { prompts } from '../prompts';
import { namesSending, splitWords } from '../guards/submit';
import { fastPath } from '../voice/fast-path';
import { guardCommand, REPLY_KEYS } from '../voice/guard-command';
import * as en from '../voice/phrases/en';
import { redactInput } from '../voice/redact';
import type { GraphContext } from './context';

/** Every reply key the command graph can give, in the `voice` namespace: the guard's and its own. */
export const GRAPH_REPLY_KEYS = [
  ...REPLY_KEYS,
  'reply.done',
  'reply.failed',
  'reply.cancelled',
  'reply.noModel',
  'reply.again',
] as const;
type ReplyKey = (typeof GRAPH_REPLY_KEYS)[number];
const reply = (key: ReplyKey, params: Reply['params'] = {}): Reply => ({ key, params });

/**
 * The context as the run keeps it: the pending question's own text (documents, form values) is
 * left out, since only its kind and options matter here.
 */
const savedContextSchema = commandContextSchema.extend({
  pending: commandContextSchema.shape.pending.unwrap().omit({ question: true }).nullable(),
});
type SavedContext = z.output<typeof savedContextSchema>;

const State = new StateSchema({
  inputKind: z.enum(['typed', 'voice']),
  language: z.string(),
  /** "Language you speak", when chosen: its phrases are read first. */
  spokenLanguage: z.string().nullable().default(null),
  applicationId: z.string().nullable().default(null),
  context: savedContextSchema,
  /** The request as a model may read it: Your details and what was dictated are placeholders. */
  text: z.string().default(''),
  command: commandSchema.nullable().default(null),
  confidence: z.number().default(1),
  /** What Alex reads back before a command that waits for a yes. */
  readBack: replySchema.nullable().default(null),
  reply: replySchema.nullable().default(null),
  result: commandResultSchema.nullable().default(null),
  /** Set only once main answered `command:execute`. */
  executed: z.boolean().default(false),
  documentVersionId: z.string().nullable().default(null),
});
type State = typeof State.State;

const REFUSE_SUBMIT: Command = { name: 'refuse', args: { reason: 'submit' } };

/** Every name and text in a model's answer: its keys and string values, eight levels deep. */
function textsOf(value: unknown, depth = 0): string[] {
  if (depth > 8) return [];
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap((item) => textsOf(item, depth + 1));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => [key, ...textsOf(item, depth + 1)]);
  }
  return [];
}

/** The fast path's English words ("summit", "sending"…), as whole words in a model's answer. */
const VOICE_SUBMIT = new RegExp(
  `(?:^|[^\\p{L}\\p{N}])(?:${en.SUBMIT_WORDS.join('|')})(?:[^\\p{L}\\p{N}]|$)`,
  'iu',
);

/**
 * Whether a model's answer that fits no command names sending the application: the submit
 * blocker's send and apply words of every form language (`namesSending`: "提交", "absenden",
 * "enviar candidatura"), the fast path's English words and their mishearings ("summit"), and a
 * `submitted` answer, in any name or text of it.
 */
export function submitLike(value: unknown): boolean {
  return textsOf(value).some((text) => {
    return namesSending(text) || VOICE_SUBMIT.test(splitWords(text));
  });
}

/**
 * A command that fails the catalog but names a submit (`{ name: 'submit' }`, `{ name:
 * 'click', args: { button: 'Absenden' } }`) is a request to send the application: refused as one,
 * not asked for again (V-1).
 */
const interpretedCommandSchema = z.preprocess(
  (value) => (!commandSchema.safeParse(value).success && submitLike(value) ? REFUSE_SUBMIT : value),
  commandSchema,
);

const interpretSchema = z.object({
  command: interpretedCommandSchema,
  confidence: z.number().min(0).max(1),
});

/** The dictated placeholders a command uses. */
const dictatedIn = (command: Command) =>
  JSON.stringify(command.args).match(/\{\{dictated\.\d+\}\}/g) ?? [];

/** The guard and the fast path read only the pending question's kind and options. */
const asContext = (context: SavedContext) => context as unknown as CommandContext;

const runIdOf = (config: LangGraphRunnableConfig): string => {
  const runId = config.configurable?.thread_id as string | undefined;
  if (!runId) throw new Error('A command runs only with a run id');
  return runId;
};

/** Delimiters the request could otherwise close or open itself. */
const withoutTags = (text: string) => text.replace(/<\/?\s*(?:request|screen)\b[^>]*>/gi, ' ');

/** What the model may know of the screen: ids and names, never a document or a form value. */
/**
 * A resume's or style's name as the model may read it. Names are often file names that hold an
 * email or a phone: a name the request's redaction would change goes as "Resume 2" or "Style 2",
 * which the guard reads by its number.
 */
function choiceName(
  name: string | null,
  at: number,
  needs: string | undefined,
  known: readonly KnownValue[],
): string | null {
  if (name === null) return null;
  return redactInput(name, known).text === name
    ? name
    : `${needs === 'style' ? 'Style' : 'Resume'} ${at + 1}`;
}

/**
 * A form as the command run keeps and shows it: a label that would show one of Your details goes
 * by its place ("Field 2"), and only a sensitive question keeps its choices (the guard reads them
 * there), each only when it shows none of Your details either. Page text the person never said
 * is kept no more than that.
 */
function formAsSeen(
  form: SavedContext['form'],
  known: readonly KnownValue[],
): SavedContext['form'] {
  if (!form) return null;
  const plain = (text: string) => redactInput(text, known).text === text;
  return {
    ...form,
    fields: form.fields.map((field, at) => ({
      ...field,
      label: plain(field.label) ? field.label : `Field ${at + 1}`,
      options: field.sensitive ? field.options.filter(plain) : [],
    })),
  };
}

function screenFor(context: SavedContext, known: readonly KnownValue[]): string {
  const screen = {
    screen: context.screen,
    document: context.document,
    section: context.section,
    queuePaused: context.queuePaused,
    pending: context.pending
      ? {
          kind: context.pending.kind,
          // Resumes and styles by number and name only: the guard finds the id.
          options: context.pending.options.map(({ id, needsValue, choices }) => ({
            id,
            ...(needsValue ? { needsValue } : {}),
            ...(choices
              ? {
                  choices: choices.map(({ name }, at) => ({
                    n: at + 1,
                    name: choiceName(name, at, needsValue, known),
                  })),
                }
              : {}),
          })),
        }
      : null,
    applications: context.applications.map(({ company, title }) => ({ company, title })),
    // Labels, kinds and whether each is filled: never a value or a choice (`formAsSeen`).
    form:
      formAsSeen(context.form, known)?.fields.map(({ label, kind, required, filled }, at) => ({
        n: at + 1,
        label,
        kind,
        required,
        filled,
      })) ?? null,
  };
  // A job title can't close the block either.
  return JSON.stringify(screen).replace(/</g, '\\u003c');
}

const DEFAULT_REPLIES: Record<CommandResult, (command: Command | null) => Reply> = {
  done: (command) => reply('reply.done', command ? { command: command.name } : {}),
  failed: () => reply('reply.failed'),
  cancelled: () => reply('reply.cancelled'),
  not_yet: () => reply('reply.notYet'),
  refused: () => reply('reply.refuse.not_allowed'),
  clarified: () => reply('reply.clarify.other'),
};

/**
 * The command lane's memory for each run: the request (text and Your details' values) and what
 * `redact_input` held back. Never written down; dropped when the run ends.
 */
export function commandMemory() {
  const requests = new Map<string, { text: string; known: KnownValue[] }>();
  const held = new Map<string, Record<string, string>>();
  return {
    /** For the runner: keeps the request in memory and gives back what may be saved. */
    keepOut: (runId: string, input: unknown): unknown => {
      const { text, known, context, ...given } = input as z.output<
        typeof graphContracts.command.input
      >;
      // What transcribed a spoken request isn't part of the run either.
      const rest: Omit<typeof given, 'sttEngine'> & { sttEngine?: unknown } = { ...given };
      delete rest.sttEngine;
      requests.set(runId, { text, known });
      const { pending } = context;
      const saved: SavedContext = {
        ...context,
        pending: pending && {
          applicationId: pending.applicationId,
          graph: pending.graph,
          kind: pending.kind,
          key: pending.key,
          options: pending.options,
          ...(pending.sensitive ? { sensitive: true } : {}),
        },
      };
      return { ...rest, context: { ...saved, form: formAsSeen(context.form ?? null, known) } };
    },
    request: (runId: string) => requests.get(runId) ?? null,
    hold: (runId: string, values: Record<string, string>) => void held.set(runId, values),
    heldValues: (runId: string) => held.get(runId) ?? {},
    drop: (runId: string) => {
      requests.delete(runId);
      held.delete(runId);
    },
    /** Drops every run but these. */
    prune: (keep: readonly string[]) => {
      for (const runId of [...requests.keys(), ...held.keys()]) {
        if (!keep.includes(runId)) {
          requests.delete(runId);
          held.delete(runId);
        }
      }
    },
  };
}

/**
 * START ─► receive_input ─► redact_input ─► fast_path ──match──────────────────┐
 *               │ gone                          │ no match                      │
 *               │                               ▼                               ▼
 *               │                       interpret_command ─────────────► guard_command
 *               │                               │ no model           run │  confirm │  reply
 *               │                               │                        │          ▼    │
 *               │                               │                        │  ⏸ confirm_command
 *               │                               │                        │   yes │   no │
 *               │                               │                        ▼       ▼      │
 *               │                               │                     execute_command   │
 *               ▼                               ▼                             ▼         ▼
 *               └─────────────────────────────────────────────────────► compose_reply ─► END
 *
 * One typed or spoken request becomes at most one command. The request is in the worker's memory only;
 * the state keeps the redacted text. Replies are composed by code, never by the model.
 * `execute_command` only asks main; main keeps the result per run id, so a resume after a crash
 * inside it asks again with the same run id and gets the first result, never a second action.
 */
export function buildCommand({
  modelFor,
  retry,
  request,
  hold,
  heldValues,
  executeCommand,
}: GraphContext) {
  return (
    new StateGraph(State)
      // The request was checked and trimmed by the contract; it must still be in memory.
      .addNode('receive_input', (_state: State, config: LangGraphRunnableConfig) =>
        request?.(runIdOf(config))?.text
          ? {}
          : { reply: reply('reply.again'), result: 'failed' as const },
      )
      // Side effect: keeps the held values in the worker's memory for this run.
      .addNode('redact_input', (_state: State, config: LangGraphRunnableConfig) => {
        const runId = runIdOf(config);
        const given = request?.(runId);
        if (!given) return { reply: reply('reply.again'), result: 'failed' as const };
        const { text, held } = redactInput(given.text, given.known);
        hold?.(runId, held);
        return { text };
      })
      .addNode('fast_path', ({ text, language, spokenLanguage, context }: State) => {
        // The language Alex listens in first, then the app's.
        const command =
          fastPath(text, spokenLanguage ?? language, asContext(context)) ??
          (spokenLanguage && spokenLanguage !== language
            ? fastPath(text, language, asContext(context))
            : null);
        return command ? { command, confidence: 1 } : {};
      })
      .addNode(
        'interpret_command',
        async ({ text, language, context }: State, config: LangGraphRunnableConfig) => {
          const { signal } = config;
          const known = request?.(runIdOf(config))?.known ?? [];
          let model;
          try {
            model = modelFor('voice');
          } catch (error) {
            if (error instanceof HarnessError && error.code === 'no_model') {
              return { reply: reply('reply.noModel'), result: 'failed' as const };
            }
            throw error;
          }
          try {
            const answer = await model.ask({
              prompt: prompts.interpretCommand,
              input: {
                request: `<request>\n${withoutTags(text)}\n</request>`,
                screen: `<screen>\n${screenFor(context, known)}\n</screen>`,
                language,
              },
              schema: interpretSchema,
              signal: signal!,
              temperature: 0,
              answerTokens: 300,
            });
            return { command: answer.command as Command, confidence: answer.confidence };
          } catch (error) {
            // Asked twice already: whatever it was, it isn't a command from the list.
            if (error instanceof HarnessError && error.code === 'bad_answer') {
              return { command: { name: 'refuse', args: { reason: 'unknown' } } as Command };
            }
            throw error;
          }
        },
        { retryPolicy: retry },
      )
      .addNode('guard_command', ({ command, context, confidence, text }: State) => {
        const checked = guardCommand(command as Command, asContext(context), confidence, text);
        if (checked.kind === 'reply') return { reply: checked.reply, result: checked.result };
        if (checked.kind === 'confirm') {
          return { command: checked.command, readBack: checked.readBack };
        }
        return { command: checked.command };
      })
      // Nothing before the question: the node runs again from the start when answered.
      .addNode('confirm_command', ({ readBack, command }: State) => {
        const { confirm } = interrupt<unknown, { confirm: boolean }>({
          kind: 'confirm_command',
          command,
          readBack,
        });
        return confirm ? {} : { reply: reply('reply.cancelled'), result: 'cancelled' as const };
      })
      // Side effect: main carries the command out. Nothing else happens here.
      .addNode('execute_command', async (state: State, config: LangGraphRunnableConfig) => {
        if (state.executed) return {};
        if (!executeCommand) return { result: 'failed' as const };
        const runId = runIdOf(config);
        const held = heldValues?.(runId) ?? {};
        // A value held back before a worker restart or a cancel is gone: never send its placeholder.
        if (dictatedIn(state.command as Command).some((placeholder) => !(placeholder in held))) {
          return { reply: reply('reply.again'), result: 'failed' as const };
        }
        const done = await executeCommand(runId, state.command as Command, held);
        return {
          executed: true,
          result: done.result,
          reply: done.reply ?? null,
          documentVersionId: done.documentVersionId ?? null,
        };
      })
      .addNode('compose_reply', ({ reply: given, result, command }: State) => {
        const ended = result ?? 'failed';
        return {
          result: ended,
          reply: given ?? DEFAULT_REPLIES[ended]((command as Command | null) ?? null),
        };
      })
      .addEdge(START, 'receive_input')
      .addConditionalEdges(
        'receive_input',
        ({ reply: given }: State) => (given ? 'compose_reply' : 'redact_input'),
        ['redact_input', 'compose_reply'],
      )
      .addConditionalEdges(
        'redact_input',
        ({ reply: given }: State) => (given ? 'compose_reply' : 'fast_path'),
        ['fast_path', 'compose_reply'],
      )
      .addConditionalEdges(
        'fast_path',
        ({ command }: State) => (command ? 'guard_command' : 'interpret_command'),
        ['guard_command', 'interpret_command'],
      )
      .addConditionalEdges(
        'interpret_command',
        ({ reply: given }: State) => (given ? 'compose_reply' : 'guard_command'),
        ['guard_command', 'compose_reply'],
      )
      .addConditionalEdges(
        'guard_command',
        ({ reply: given, readBack }: State) =>
          given ? 'compose_reply' : readBack ? 'confirm_command' : 'execute_command',
        ['execute_command', 'confirm_command', 'compose_reply'],
      )
      .addConditionalEdges(
        'confirm_command',
        ({ reply: given }: State) => (given ? 'compose_reply' : 'execute_command'),
        ['execute_command', 'compose_reply'],
      )
      .addEdge('execute_command', 'compose_reply')
      .addEdge('compose_reply', END)
  );
}
