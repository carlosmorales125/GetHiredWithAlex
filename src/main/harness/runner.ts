import { Command, INTERRUPT, isInterrupted, START } from '@langchain/langgraph';
import { graphContracts, type GraphName, type HarnessEvent } from '@shared/harness';
import type { Page } from '@shared/job';
import type { FillSetup } from '@shared/apply';
import type { FormUpload } from '@shared/harness';
import { MAX_LETTERS } from '@shared/letters';
import type { PageField } from '../mcp/snapshot';
import { contextFields } from '../fill/form-context';
import { questionKey } from '../fill/plan-page';
import type { Checkpoints } from './checkpointer';
import { HarnessError, isPassing } from './errors';
import type { GraphContext } from './graphs/context';
import { buildApplication } from './graphs/application';
import { buildCommand } from './graphs/command';
import { buildHello } from './graphs/hello';
import { buildImportResume } from './graphs/import-resume';
import { buildApply } from './graphs/apply';
import { buildDraftAnswer } from './graphs/draft-answer';
import { buildEditDocument } from './graphs/edit-document';
import { buildLetterStyles } from './graphs/letter-styles';
import { buildProbe } from './graphs/probe';

interface Run {
  runId: string;
  graph: GraphName;
}

interface Options {
  checkpoints: Checkpoints;
  modelFor: GraphContext['modelFor'];
  readPage: GraphContext['readPage'];
  openJob?: GraphContext['openJob'];
  browser?: GraphContext['browser'];
  spent?: GraphContext['spent'];
  secrets?: GraphContext['secrets'];
  takeDirectives?: GraphContext['takeDirectives'];
  request?: GraphContext['request'];
  hold?: GraphContext['hold'];
  heldValues?: GraphContext['heldValues'];
  executeCommand?: GraphContext['executeCommand'];
  documents?: GraphContext['documents'];
  /**
   * Takes the parts of a new run's input that must stay in memory, never saved, and gives back
   * what may be. The command lane keeps the request's text and Your details' values this way.
   */
  keepOut?: (runId: string, input: unknown) => unknown;
  emit: (event: HarnessEvent) => void;
  retryDelayMs?: number;
}

/**
 * Runs the agent graphs, one at a time per runner. The harness has two: one for applications and
 * the other graphs, and one for commands, so a command can run while an application does. Every finished step is saved under the run's id, so a run
 * can go on after a question, a problem, a cancel or a crash.
 */
/** The most uploads a progress event names. */
const MAX_UPLOADS = 20;

export class Runner {
  private active: { runId: string; stop: AbortController; ended: Promise<void> } | null = null;
  /** Ids of the directives each run took since its last `take_directives` step was told. */
  private readonly taken = new Map<string, string[]>();

  constructor(private readonly options: Options) {}

  get busy(): boolean {
    return this.active !== null;
  }

  /** The run working now, or null. */
  get activeRunId(): string | null {
    return this.active?.runId ?? null;
  }

  /** Resolves when the run finishes, or stops for any other reason. */
  async start(run: Run & { input: unknown }): Promise<void> {
    const input: unknown = graphContracts[run.graph].input.parse(run.input);
    if (this.active) throw new Error('Another run is active');
    const saved = this.options.keepOut ? this.options.keepOut(run.runId, input) : input;
    await this.run(run, null, saved);
  }

  async answer(run: Run & { answer: unknown }): Promise<void> {
    const resume: unknown = graphContracts[run.graph].answer.parse(run.answer);
    await this.run(run, new Command({ resume }));
  }

  /** Goes on from the last finished step. */
  async resume(run: Run): Promise<void> {
    await this.run(run, null);
  }

  cancel(runId: string): void {
    if (this.active?.runId === runId) this.active.stop.abort();
  }

  /** What a paused run is asking, or null. */
  async question({ runId, graph }: Run): Promise<unknown> {
    const { tasks } = await this.compile(graph).getState(configFor(runId));
    const interrupts = tasks.flatMap((task) => task.interrupts);
    return interrupts[0]?.value ?? null;
  }

  async remove(runId: string): Promise<void> {
    this.cancel(runId);
    // A step that is being saved must not bring the run back.
    if (this.active?.runId === runId) await this.active.ended;
    await this.options.checkpoints.forget(runId);
  }

  async prune(keep: string[]): Promise<void> {
    for (const runId of this.options.checkpoints.runIds()) {
      if (!keep.includes(runId)) await this.options.checkpoints.forget(runId);
    }
  }

  private async run({ runId, graph }: Run, input: Command | null, first?: unknown): Promise<void> {
    if (this.active) throw new Error('Another run is active');
    const stop = new AbortController();
    const { promise: ended, resolve: end } = Promise.withResolvers<void>();
    this.active = { runId, stop, ended };
    let outcome: HarnessEvent;
    try {
      if (first !== undefined) {
        // Saved before any work, so even a run that is cancelled at once can be continued.
        await this.compile(graph).updateState(configFor(runId), first, START);
      }
      stop.signal.throwIfAborted();
      outcome = await this.follow(runId, graph, input, stop.signal);
    } catch (error) {
      outcome = stop.signal.aborted
        ? { type: 'harness:cancelled', payload: { runId } }
        : {
            type: 'harness:error',
            payload: { runId, error: error instanceof HarnessError ? error.code : 'unknown' },
          };
    } finally {
      this.active = null;
      end();
    }
    // Sent last, so whoever hears it can start the next run.
    this.options.emit(outcome);
  }

  private async follow(
    runId: string,
    name: GraphName,
    input: Command | null,
    signal: AbortSignal,
  ): Promise<HarnessEvent> {
    const graph = this.compile(name);
    const config = { ...configFor(runId), signal };
    const steps = await graph.stream(input as never, {
      ...config,
      streamMode: 'updates',
      // Filling a form takes a few steps per field. The run's own step budget is the real limit.
      // Past letters take a step each.
      recursionLimit:
        name === 'apply' ? 2_000 : name === 'analyze_letter_styles' ? MAX_LETTERS + 10 : 25,
      // The next step starts only after the last one is on disk.
      durability: 'sync',
    });
    let question: { value: unknown } | null = null;
    for await (const step of steps as AsyncIterable<Record<string, unknown>>) {
      if (isInterrupted(step)) {
        question = { value: step[INTERRUPT][0]?.value };
        continue;
      }
      for (const [finishedNode, update] of Object.entries(step)) {
        // Only the job posting just read is sent along. Other graphs have pages of their own,
        // such as the form the browser agent fills, which stay in the worker.
        const { page } = (finishedNode === 'ingest_job' ? (update ?? {}) : {}) as { page?: Page };
        // The form only as requests may name it: labels and kinds, never values.
        const read =
          name === 'apply' && finishedNode === 'snapshot_page'
            ? await this.formOf(graph, runId, update)
            : undefined;
        const form = read === undefined ? undefined : (read?.form ?? null);
        const uploads = read?.uploads;
        // Told once the step is saved: a step that crashed before took nothing for good.
        const taken = finishedNode === 'take_directives' ? this.taken.get(runId) : undefined;
        if (taken) this.taken.delete(runId);
        const scrolled =
          name === 'apply' && finishedNode === 'scroll_page'
            ? (update as { scrolled?: unknown } | null)?.scrolled
            : undefined;
        this.options.emit({
          type: 'harness:progress',
          payload: {
            runId,
            finishedNode,
            ...(page ? { page } : {}),
            ...(form !== undefined ? { form } : {}),
            ...(uploads ? { uploads } : {}),
            ...(taken && taken.length > 0 ? { taken } : {}),
            ...(typeof scrolled === 'boolean' ? { scrolled } : {}),
          },
        });
      }
    }
    signal.throwIfAborted();
    if (question) {
      return { type: 'harness:interrupt', payload: { runId, question: question.value } };
    }
    const state = await graph.getState(configFor(runId));
    const result: unknown = graphContracts[name].result.parse(state.values);
    return { type: 'harness:done', payload: { runId, result } };
  }

  /**
   * The form a `snapshot_page` step read, on the job's own site; null for any other page (so main
   * forgets the last one), undefined when the step read no page (it opens the page again).
   */
  private async formOf(
    graph: { getState: (config: ReturnType<typeof configFor>) => Promise<{ values: unknown }> },
    runId: string,
    update: unknown,
  ): Promise<
    | {
        form: { language: FillSetup['language']; fields: ReturnType<typeof contextFields> };
        uploads: FormUpload[];
      }
    | null
    | undefined
  > {
    const read = (update ?? {}) as { page?: { fields?: PageField[] }; pageUrl?: string | null };
    if (!read.page?.fields) return undefined;
    if (typeof read.pageUrl !== 'string') return null;
    const state = await graph.getState(configFor(runId));
    const values = state.values as {
      fill?: FillSetup | null;
      uploaded?: string[];
      pages?: string[];
      uploads?: { url: string; label: string; file: FormUpload['file'] }[];
    };
    const fill = values.fill ?? null;
    if (!fill) return null;
    const pageUrl = read.pageUrl;
    const uploaded = values.uploaded ?? [];
    const pages = values.pages ?? [];
    return {
      form: {
        language: fill.language,
        fields: contextFields(read.page.fields, {
          ...fill,
          // A file field holds a file once Alex uploaded one there: the page doesn't say.
          uploaded: (label) => uploaded.includes(`${pageUrl}|${questionKey(label)}`),
        }),
      },
      // Which of the application's files went to which page: labels and page numbers only.
      uploads: (values.uploads ?? []).slice(-MAX_UPLOADS).map(({ url, label, file }) => ({
        file,
        label: label.slice(0, 500),
        page: pages.indexOf(url) + 1,
        here: url === pageUrl,
      })),
    };
  }

  /** The mailbox, with the ids of what each run took noted for its progress. */
  private readonly takeDirectives = (runId: string) => {
    const directives = this.options.takeDirectives?.(runId) ?? [];
    if (directives.length > 0) {
      this.taken.set(runId, [...(this.taken.get(runId) ?? []), ...directives.map(({ id }) => id)]);
    }
    return directives;
  };

  private compile(name: GraphName) {
    const context: GraphContext = {
      modelFor: this.options.modelFor,
      readPage: this.options.readPage,
      ...(this.options.openJob ? { openJob: this.options.openJob } : {}),
      ...(this.options.browser ? { browser: this.options.browser } : {}),
      ...(this.options.spent ? { spent: this.options.spent } : {}),
      ...(this.options.secrets ? { secrets: this.options.secrets } : {}),
      ...(this.options.takeDirectives ? { takeDirectives: this.takeDirectives } : {}),
      ...(this.options.request ? { request: this.options.request } : {}),
      ...(this.options.hold ? { hold: this.options.hold } : {}),
      ...(this.options.heldValues ? { heldValues: this.options.heldValues } : {}),
      ...(this.options.executeCommand ? { executeCommand: this.options.executeCommand } : {}),
      ...(this.options.documents ? { documents: this.options.documents } : {}),
      retry: {
        maxAttempts: 3,
        initialInterval: this.options.retryDelayMs ?? 4_000,
        retryOn: isPassing,
        logWarning: false,
      },
    };
    const checkpointer = this.options.checkpoints.saver;
    switch (name) {
      case 'application':
        return buildApplication(context).compile({ checkpointer });
      case 'hello':
        return buildHello(context).compile({ checkpointer });
      case 'import_resume':
        return buildImportResume(context).compile({ checkpointer });
      case 'probe':
        return buildProbe(context).compile({ checkpointer });
      case 'analyze_letter_styles':
        return buildLetterStyles(context).compile({ checkpointer });
      case 'draft_answer':
        return buildDraftAnswer(context).compile({ checkpointer });
      case 'apply':
        return buildApply(context).compile({ checkpointer });
      case 'command':
        return buildCommand(context).compile({ checkpointer });
      case 'edit_document':
        return buildEditDocument(context).compile({ checkpointer });
    }
  }
}

const configFor = (runId: string) => ({ configurable: { thread_id: runId } });
