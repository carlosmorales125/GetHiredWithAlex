import { MAX_DIRECTIVES, type Directive } from '@shared/directives';
import type { Command } from '@shared/commands';
import type { GraphName, HarnessEvent, Targets } from '@shared/harness';
import type { ExecResult } from '@shared/replies';
import type { Handlers } from '@shared/rpc';
import { keyFor, type harnessMethods, type Secrets } from '@shared/worker-protocol';
import { openCheckpoints } from './checkpointer';
import { HarnessError } from './errors';
import { commandMemory } from './graphs/command';
import type { GraphContext } from './graphs/context';
import { createModel, type Fetch } from './models';
import { Runner } from './runner';

/** The harness as main sees it. Runs in the worker. */
export function createHarness(options: {
  checkpointsFile: string;
  /** The database key, when Alex's data is encrypted. */
  checkpointsKey?: string | null;
  secrets: () => Secrets | null;
  fetch: Fetch;
  readPage: GraphContext['readPage'];
  openJob?: GraphContext['openJob'];
  browser?: GraphContext['browser'];
  /** Asks main to carry out a checked command (`command:execute`). */
  executeCommand?: (
    runId: string,
    command: Command,
    held: Record<string, string>,
  ) => Promise<ExecResult>;
  /** Main's documents, for the edit run (`documents:forEdit`, `documents:applyEdits`). */
  documents?: GraphContext['documents'];
  emit: (event: HarnessEvent) => void;
}): {
  handlers: Handlers<typeof harnessMethods>;
  close: () => void;
  takeDirectives: (runId: string) => Directive[];
  /** What the command lane holds back for a run, for tests. */
  heldValues: (runId: string) => Record<string, string>;
} {
  /**
   * What the user told each run, until the run takes it. In memory only: a directive sent before a
   * crash, or taken by a step that crashed before it was saved, is lost, and the user says it
   * again. Nothing about it is ever written down here.
   */
  const mailbox = new Map<string, Directive[]>();
  const takeDirectives = (runId: string): Directive[] => {
    const directives = mailbox.get(runId) ?? [];
    mailbox.delete(runId);
    return directives;
  };
  /** What each run spent on models since the worker started, in US dollars. */
  const spentBy = new Map<string, number>();
  const checkpoints = openCheckpoints(options.checkpointsFile, options.checkpointsKey ?? null);
  /**
   * Values a command run holds in memory: the request and what was dictated. Dropped when the
   * run ends, is cancelled or removed, never written down.
   */
  const commands = commandMemory();
  const emit = (event: HarnessEvent) => {
    // A question or an error keeps a command's held values for the answer or the resume.
    if (event.type === 'harness:done' || event.type === 'harness:cancelled') {
      commands.drop(event.payload.runId);
    }
    options.emit(event);
  };

  /** A runner with its own current run: one run at a time in each lane. */
  const lane = (more: Partial<ConstructorParameters<typeof Runner>[0]>) => {
    let current: { runId: string; targets: Targets } | null = null;
    const runner = new Runner({
      checkpoints,
      emit,
      readPage: options.readPage,
      spent: () => (current ? (spentBy.get(current.runId) ?? 0) : 0),
      secrets: () => {
        const secrets = options.secrets();
        return [secrets?.openRouterKey, secrets?.localServerKey?.key].filter(
          (secret): secret is string => typeof secret === 'string' && secret.length > 0,
        );
      },
      modelFor: (task, structured) => {
        const target = current?.targets[task];
        if (!current || !target) throw new HarnessError('no_model');
        const { runId } = current;
        const secrets = options.secrets();
        const key =
          target.provider === 'openrouter'
            ? secrets?.openRouterKey
            : // The user may have switched servers since this run began.
              keyFor(target.baseUrl, secrets?.localServerKey);
        return createModel({
          task,
          target: structured ? { ...target, structured } : target,
          key: key ?? null,
          fetch: options.fetch,
          onUsage: (usage) => {
            spentBy.set(runId, (spentBy.get(runId) ?? 0) + (usage.cost ?? 0));
            emit({ type: 'harness:usage', payload: { runId, ...usage } });
          },
        });
      },
      ...more,
    });
    /** Replies once the run is accepted. How it goes is told with events. */
    const launch = (run: { runId: string; targets: Targets }, work: () => Promise<void>) => {
      if (runner.busy) throw new Error('Another run is active');
      current = { runId: run.runId, targets: run.targets };
      work().catch(() => {
        emit({ type: 'harness:error', payload: { runId: run.runId, error: 'unknown' } });
      });
    };
    return { runner, launch };
  };

  // Applications and every other graph: one at a time (rule 4k).
  const main = lane({
    ...(options.openJob ? { openJob: options.openJob } : {}),
    ...(options.browser ? { browser: options.browser } : {}),
    // Edits by request call models for an application's documents: this lane only (rule 4k).
    ...(options.documents ? { documents: options.documents } : {}),
    takeDirectives,
  });
  // Commands: one at a time, beside the application lane. A command makes no browser fill or
  // document model call of its own; it asks main, which steers the other runs.
  const command = lane({
    request: commands.request,
    hold: commands.hold,
    heldValues: commands.heldValues,
    keepOut: commands.keepOut,
    executeCommand: (runId, cmd, held) =>
      options.executeCommand
        ? options.executeCommand(runId, cmd, held)
        : Promise.resolve({ result: 'not_yet' }),
  });
  const laneFor = (graph: GraphName) => (graph === 'command' ? command : main);

  return {
    handlers: {
      'harness:start': (run) => {
        const { launch, runner } = laneFor(run.graph);
        launch(run, () => runner.start(run));
      },
      'harness:answer': (run) => {
        const { launch, runner } = laneFor(run.graph);
        launch(run, () => runner.answer(run));
      },
      'harness:resume': (run) => {
        const { launch, runner } = laneFor(run.graph);
        launch(run, () => runner.resume(run));
      },
      'harness:cancel': ({ runId }) => {
        // Only the lane running it has it; the other does nothing.
        main.runner.cancel(runId);
        command.runner.cancel(runId);
        // A command waiting for a yes is not running, and its held values go now.
        commands.drop(runId);
      },
      'harness:question': async (run) => ({
        question: await laneFor(run.graph).runner.question(run),
      }),
      'harness:remove': async ({ runId }) => {
        mailbox.delete(runId);
        commands.drop(runId);
        // The lane running it stops it first; both lanes share the saved runs.
        const owner = command.runner.activeRunId === runId ? command : main;
        await owner.runner.remove(runId);
      },
      'harness:prune': ({ keep }) => {
        for (const runId of mailbox.keys()) if (!keep.includes(runId)) mailbox.delete(runId);
        // A command that runs now is kept, whatever main listed.
        const running = command.runner.activeRunId;
        commands.prune(running ? [...keep, running] : keep);
        return main.runner.prune(running ? [...keep, running] : keep);
      },
      'harness:direct': ({ runId, directive }) => {
        // The newest are kept: what the user said last counts most.
        mailbox.set(runId, [...(mailbox.get(runId) ?? []), directive].slice(-MAX_DIRECTIVES));
      },
    },
    close: () => checkpoints.close(),
    takeDirectives,
    heldValues: commands.heldValues,
  };
}
