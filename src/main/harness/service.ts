import { MAX_DIRECTIVES, type Directive } from '@shared/directives';
import type { HarnessEvent, Targets } from '@shared/harness';
import type { Handlers } from '@shared/rpc';
import { keyFor, type harnessMethods, type Secrets } from '@shared/worker-protocol';
import { openCheckpoints } from './checkpointer';
import { HarnessError } from './errors';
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
  emit: (event: HarnessEvent) => void;
}): {
  handlers: Handlers<typeof harnessMethods>;
  close: () => void;
  takeDirectives: (runId: string) => Directive[];
} {
  let current: { runId: string; targets: Targets } | null = null;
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
  const runner = new Runner({
    checkpoints,
    emit: options.emit,
    readPage: options.readPage,
    ...(options.openJob ? { openJob: options.openJob } : {}),
    ...(options.browser ? { browser: options.browser } : {}),
    spent: () => (current ? (spentBy.get(current.runId) ?? 0) : 0),
    takeDirectives,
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
          options.emit({ type: 'harness:usage', payload: { runId, ...usage } });
        },
      });
    },
  });

  /** Replies once the run is accepted. How it goes is told with events. */
  const launch = (run: { runId: string; targets: Targets }, work: () => Promise<void>) => {
    if (runner.busy) throw new Error('Another run is active');
    current = { runId: run.runId, targets: run.targets };
    work().catch(() => {
      options.emit({ type: 'harness:error', payload: { runId: run.runId, error: 'unknown' } });
    });
  };

  return {
    handlers: {
      'harness:start': (run) => launch(run, () => runner.start(run)),
      'harness:answer': (run) => launch(run, () => runner.answer(run)),
      'harness:resume': (run) => launch(run, () => runner.resume(run)),
      'harness:cancel': ({ runId }) => runner.cancel(runId),
      'harness:question': async (run) => ({ question: await runner.question(run) }),
      'harness:remove': ({ runId }) => {
        mailbox.delete(runId);
        return runner.remove(runId);
      },
      'harness:prune': ({ keep }) => {
        for (const runId of mailbox.keys()) if (!keep.includes(runId)) mailbox.delete(runId);
        return runner.prune(keep);
      },
      'harness:direct': ({ runId, directive }) => {
        // The newest are kept: what the user said last counts most.
        mailbox.set(runId, [...(mailbox.get(runId) ?? []), directive].slice(-MAX_DIRECTIVES));
      },
    },
    close: () => checkpoints.close(),
    takeDirectives,
  };
}
