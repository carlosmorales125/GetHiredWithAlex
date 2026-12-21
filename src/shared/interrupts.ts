import type { ApplicationQuestion } from './application';
import type { ApplyQuestion } from './apply';

/** What an option still needs from the person before it can be answered. */
export type InterruptNeeds = 'text' | 'resume' | 'style';

/** One way to answer a pending question. `id` is the answer's `action`. */
export type InterruptOption = {
  id: string;
  /** An i18n key, such as `interrupts.fit_check.continue`. */
  label: string;
  needsValue?: InterruptNeeds;
};

/** The question Alex waits on for one application, with the answers a command may give. */
export type PendingInterrupt = {
  applicationId: string;
  graph: 'application' | 'apply';
  kind: string;
  /** Changes whenever the question does, so an answer to an older question is refused. */
  key: string;
  options: InterruptOption[];
  question: ApplicationQuestion | ApplyQuestion;
};

export type InterruptAnswerResult = 'ok' | 'gone' | 'changed' | 'not_offered';
