import { END, interrupt, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { graphContracts } from '@shared/harness';
import { prompts } from '../prompts';
import type { GraphContext } from './context';

const { question, answer } = graphContracts.hello;

const State = new StateSchema({
  job: z.string(),
  language: z.string(),
  sentence: z.string().default(''),
  keep: z.boolean().default(false),
});

/**
 * START ─► write_hello ─► ⏸ confirm_hello ─► END
 *               ▲                │ "write another"
 *               └────────────────┘
 */
export function buildHello({ modelFor, retry }: GraphContext) {
  return new StateGraph(State)
    .addNode(
      'write_hello',
      async ({ job, language, sentence }, { signal }) =>
        modelFor('resume').ask({
          prompt: prompts.hello,
          input: { job, language, previous: sentence },
          schema: z.object({ sentence: z.string().min(1).max(400) }),
          signal: signal,
        }),
      { retryPolicy: retry },
    )
    .addNode('confirm_hello', ({ sentence }) =>
      answer.parse(interrupt(question.parse({ sentence }))),
    )
    .addEdge(START, 'write_hello')
    .addEdge('write_hello', 'confirm_hello')
    .addConditionalEdges('confirm_hello', ({ keep }) => (keep ? END : 'write_hello'), [
      'write_hello',
      END,
    ]);
}
