import type { RetryPolicy } from '@langchain/langgraph';
import type { ModelTarget } from '@shared/harness';
import type { Task } from '@shared/models';
import type { PageResult } from '../../jobs/page-content';
import type { Model } from '../models';

/** What a graph gets besides its state. It is never saved. */
export interface GraphContext {
  /** Throws `no_model` when none is set up. `structured` overrides what is known about the model. */
  modelFor: (task: Task, structured?: ModelTarget['structured']) => Model;
  /** Opens a job posting. */
  readPage: (url: string, signal: AbortSignal) => Promise<PageResult>;
  /** Opens a job in the user's own browser. Main checks the address first. */
  openJob?: (url: string) => Promise<void>;
  /** For nodes that call a model. */
  retry: RetryPolicy;
}
