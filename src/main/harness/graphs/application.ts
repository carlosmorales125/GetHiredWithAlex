import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { jobSchema, pageProblemSchema, pageSchema } from '@shared/job';
import { keepStated } from '../guards/posting';
import { prompts } from '../prompts';
import type { GraphContext } from './context';
import {
  afterFitCheck,
  allAssessed,
  assessFit,
  fitCheck,
  fitFields,
  judge,
  needsUser,
  selectResumes,
} from './nodes/fit';

const State = new StateSchema({
  url: z.string().nullable().default(null),
  /** Pasted by the user, or read before. When it is there, no page is opened. */
  page: pageSchema.nullable().default(null),
  problem: pageProblemSchema.nullable().default(null),
  answer: jobSchema.nullable().default(null),
  /** Read from the posting, or given when the application starts. */
  job: jobSchema.nullable().default(null),
  language: z.string().default(''),
  ...fitFields,
});

/**
 * One run per application. Reading the posting is a run of its own, before the application starts.
 *
 * START ─► ingest_job ─► extract_job ─► check_job ─► END
 *   │           └─ the page can't be read ───────────▲
 *   └─ job known ─► assess_fit ─► judge_fit ─► select_resumes ─► END
 *                    ▲  └─ next resume  │ no resume has what is required
 *                    │                  ▼
 *                    └─ look again ─ fit_check ─► (continue) select_resumes
 *                                       └─ not a match ─► END
 */
export function buildApplication(context: GraphContext) {
  const { modelFor, readPage, retry } = context;
  return new StateGraph(State)
    .addNode('ingest_job', async ({ url, page }: typeof State.State, { signal }) => {
      if (page) return {};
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
    .addNode('assess_fit', assessFit(context), { retryPolicy: retry })
    .addNode('judge_fit', judge)
    .addNode('fit_check', fitCheck)
    .addNode('select_resumes', selectResumes)
    .addConditionalEdges(START, ({ job }) => (job ? 'assess_fit' : 'ingest_job'), [
      'assess_fit',
      'ingest_job',
    ])
    .addConditionalEdges(
      'assess_fit',
      (state) => (allAssessed(state) ? 'judge_fit' : 'assess_fit'),
      ['assess_fit', 'judge_fit'],
    )
    .addConditionalEdges(
      'judge_fit',
      (state) => (needsUser(state) ? 'fit_check' : 'select_resumes'),
      ['fit_check', 'select_resumes'],
    )
    .addConditionalEdges('fit_check', afterFitCheck, {
      end: END,
      assess_fit: 'assess_fit',
      select_resumes: 'select_resumes',
    })
    .addEdge('select_resumes', END)
    .addConditionalEdges('ingest_job', ({ problem }) => (problem ? END : 'extract_job'), [
      'extract_job',
      END,
    ])
    .addEdge('extract_job', 'check_job')
    .addEdge('check_job', END);
}
