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
  /**
   * For a resume or a style: the ones the person may pick, by id and name. A request names one;
   * the command guard turns the name into its id.
   */
  choices?: InterruptChoice[];
};

/** One resume or style an answer may pick. `name` null: a style without a name. */
export type InterruptChoice = { id: string; name: string | null };

/** The question Alex waits on for one application, with the answers a command may give. */
export type PendingInterrupt = {
  applicationId: string;
  graph: 'application' | 'apply';
  kind: string;
  /** Changes whenever the question does, so an answer to an older question is refused. */
  key: string;
  options: InterruptOption[];
  /**
   * True for a field Alex never answers from a request: demographic answers, pay and work permits
   * (`canSave` false). They stay clicks in the interface.
   */
  sensitive?: boolean;
  question: ApplicationQuestion | ApplyQuestion;
};

export type InterruptAnswerResult = 'ok' | 'gone' | 'changed' | 'not_offered';
