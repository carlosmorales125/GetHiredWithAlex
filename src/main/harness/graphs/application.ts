import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { jobSchema, pageProblemSchema, pageSchema } from '@shared/job';
import { keepStated } from '../guards/posting';
import { prompts } from '../prompts';
import type { GraphContext } from './context';

const State = new StateSchema({
  url: z.string().nullable(),
  /** Pasted by the user. When it is there, no page is opened. */
  text: z.string().nullable(),
  page: pageSchema.nullable().default(null),
  problem: pageProblemSchema.nullable().default(null),
  answer: jobSchema.nullable().default(null),
  job: jobSchema.nullable().default(null),
});

/**
 * One run per application.
 *
 * START ─► ingest_job ─► extract_job ─► check_job ─► END
 *               └─ the page can't be read ───────────▲
 */
export function buildApplication({ modelFor, readPage, retry }: GraphContext) {
  return new StateGraph(State)
    .addNode('ingest_job', async ({ url, text }: typeof State.State, { signal }) => {
      if (text !== null) {
        return { page: { title: '', company: '', location: '', employmentType: '', text } };
      }
      const result = await readPage(url!, signal);
      return result.ok ? { page: result.page } : { problem: result.problem };
    })
    .addNode(
      'extract_job',
      async ({ page }: typeof State.State, { signal }) => ({
        answer: await modelFor('resume').ask({
          prompt: prompts.extractJob,
          input: { posting: page!.text },
          schema: jobSchema,
          signal,
          temperature: 0,
          answerTokens: 3_000,
        }),
      }),
      { retryPolicy: retry },
    )
    .addNode('check_job', ({ page, answer }) => {
      const { text, ...facts } = page!;
      const job = keepStated(answer!, text);
      // What the page says for machines is more exact than what a model reads.
      const known = Object.fromEntries(Object.entries(facts).filter(([, value]) => value));
      return { job: { ...job, ...known } };
    })
    .addEdge(START, 'ingest_job')
    .addConditionalEdges('ingest_job', ({ problem }) => (problem ? END : 'extract_job'), [
      'extract_job',
      END,
    ])
    .addEdge('extract_job', 'check_job')
    .addEdge('check_job', END);
}
