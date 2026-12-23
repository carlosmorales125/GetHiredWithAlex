import type { RetryPolicy } from '@langchain/langgraph';
import type { ModelTarget } from '@shared/harness';
import type { Command } from '@shared/commands';
import type { Directive } from '@shared/directives';
import type { KnownValue } from '@shared/personal';
import type { ExecResult } from '@shared/replies';
import type { Task } from '@shared/models';
import type { z } from 'zod';
import type { hostMethods } from '@shared/worker-protocol';
import type { PageResult } from '../../jobs/page-content';
import type { GuardedCall } from '../guards/browse';
import type { Control } from '../guards/submit';
import type { Model } from '../models';

/** What a graph gets besides its state. It is never saved. */
export interface GraphContext {
  /** Throws `no_model` when none is set up. `structured` overrides what is known about the model. */
  modelFor: (task: Task, structured?: ModelTarget['structured']) => Model;
  /** Opens a job posting. */
  readPage: (url: string, signal: AbortSignal) => Promise<PageResult>;
  /** Opens a job in the user's own browser. Main checks the address first. */
  openJob?: (url: string) => Promise<void>;
  /** The browser agent's browser. Only started when a run fills a form. */
  browser?: AgentBrowser;
  /** What the current run spent on models so far, in US dollars. */
  spent?: () => number;
  /** Keys Alex holds, which the browser agent never types. */
  secrets?: () => string[];
  /**
   * Takes what the user told Alex for this run since the last call, such as "skip optional
   * questions": the mailbox is emptied. In memory only, so a directive sent before a crash is
   * lost, and the user says it again.
   */
  takeDirectives?: (runId: string) => Directive[];
  /**
   * The command lane only: the request as main sent it, kept in the worker's memory for the run
   * and never saved. Null when it is gone, such as after the worker restarted.
   */
  request?: (runId: string) => { text: string; known: KnownValue[] } | null;
  /** The command lane only: keeps what `redact_input` held back from the model, in memory. */
  hold?: (runId: string, held: Record<string, string>) => void;
  /** What `hold` kept for the run; empty when nothing was or it is gone. */
  heldValues?: (runId: string) => Record<string, string>;
  /**
   * Has main carry out a checked command. Main keeps the result per run id, so asking again for
   * the same run (after a crash) never acts twice.
   */
  executeCommand?: (
    runId: string,
    command: Command,
    held: Record<string, string>,
  ) => Promise<ExecResult>;
  /** The edit run's documents, kept and checked by main. */
  documents?: DocumentHost;
  /** For nodes that call a model. */
  retry: RetryPolicy;
}

/** A real browser, through Playwright MCP, in its own profile. */
export interface AgentBrowser {
  /** Whether a browser is there: Chrome, Edge, or Chromium that Alex downloaded before. */
  ready(): Promise<boolean>;
  /** Downloads Chromium, after the user agreed. */
  download(signal: AbortSignal): Promise<void>;
  /**
   * One of the browser tools Alex uses, as the guard made it (`checkAction`, `readCall`,
   * `openCall`, `tabCall` in `guards/browse.ts`): nothing else reaches the browser. Throws when the tool fails.
   */
  call(call: GuardedCall, signal: AbortSignal): Promise<string>;
  /** What an element really is, read by Alex's own code. Null when it can't be read. */
  describe(ref: string, signal: AbortSignal): Promise<Control | null>;
  /**
   * Changes whenever a new browser starts, such as after Alex was closed or the browser crashed.
   * A new browser is on no page and knows none of the old one's elements. Null before any start.
   */
  session(): string | null;
  /** Closes the browser. */
  close(): Promise<void>;
}

type HostCall<M extends keyof typeof hostMethods> = (
  input: z.input<(typeof hostMethods)[M]['input']>,
) => Promise<z.infer<(typeof hostMethods)[M]['output']>>;

/** Main's `documents:forEdit` and `documents:applyEdits`. */
export interface DocumentHost {
  forEdit: HostCall<'documents:forEdit'>;
  applyEdits: HostCall<'documents:applyEdits'>;
}
