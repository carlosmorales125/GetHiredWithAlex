import { END, interrupt, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { APPLY_MODES, APPLY_OUTCOMES, applyAnswerSchema, type ApplyQuestion } from '@shared/apply';
import type { GraphContext } from './context';

const State = new StateSchema({
  url: z.string().nullable(),
  mode: z.enum(APPLY_MODES),
  outcome: z.enum(APPLY_OUTCOMES).nullable().default(null),
});
type State = typeof State.State;

/** The user's answer, if it answers this question. Any other answer asks again. */
function answerTo<A extends string>(question: ApplyQuestion, actions: readonly A[]): A | null {
  const parsed = applyAnswerSchema.safeParse(interrupt(question));
  const action = parsed.success ? parsed.data.action : null;
  return actions.includes(action as A) ? (action as A) : null;
}

/**
 * START ─► ⏸ choose_apply_mode ─► open_job_in_browser ─► ⏸ await_manual_outcome ─► record_outcome ─► END
 *
 * An application only counts as sent when the user says so. Alex never clicks Submit.
 */
export function buildApply({ openJob }: GraphContext) {
  return new StateGraph(State)
    .addNode('choose_apply_mode', () => {
      const action = answerTo({ kind: 'choose_apply_mode', agent: false }, ['myself'] as const);
      return action ? { mode: action } : {};
    })
    .addNode('open_job_in_browser', async ({ url }: State) => {
      if (url) {
        if (!openJob) throw new Error('Jobs cannot be opened here');
        await openJob(url);
      }
      return {};
    })
    .addNode('await_manual_outcome', ({ url }: State) => {
      const action = answerTo({ kind: 'await_manual_outcome', url }, APPLY_OUTCOMES);
      return action ? { outcome: action } : {};
    })
    .addNode('record_outcome', () => ({}))
    .addConditionalEdges(
      START,
      ({ mode }: State) => (mode === 'myself' ? 'open_job_in_browser' : 'choose_apply_mode'),
      ['choose_apply_mode', 'open_job_in_browser'],
    )
    .addConditionalEdges(
      'choose_apply_mode',
      ({ mode }: State) => (mode === 'myself' ? 'open_job_in_browser' : 'choose_apply_mode'),
      ['choose_apply_mode', 'open_job_in_browser'],
    )
    .addEdge('open_job_in_browser', 'await_manual_outcome')
    .addConditionalEdges(
      'await_manual_outcome',
      ({ outcome }: State) => (outcome ? 'record_outcome' : 'await_manual_outcome'),
      ['await_manual_outcome', 'record_outcome'],
    )
    .addEdge('record_outcome', END);
}
