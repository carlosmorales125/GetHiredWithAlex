import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { resumeSchema, resumeSectionsSchema } from '@shared/resume';
import { hideDetails, removeForbidden } from '../guards/private-details';
import { findMissing, findUnsupported, placeSummary, tidy } from '../guards/truth';
import { prompts } from '../prompts';
import { estimateTokens } from '../tokens';
import type { GraphContext } from './context';

/** What the model fills in. Names and contact details are added on this computer. */
const answerSchema = resumeSectionsSchema.extend({
  label: z.string().max(500).default(''),
  summary: z.string().max(5_000).default(''),
});
const checkedSchema = z.object({
  answer: answerSchema,
  unsupported: z.array(z.string()),
  missing: z.array(z.string()),
});
const MAX_ATTEMPTS = 2;

const problemsIn = (checked: z.infer<typeof checkedSchema>) =>
  checked.unsupported.length + checked.missing.length;

const State = new StateSchema({
  text: z.string(),
  answer: answerSchema.nullable().default(null),
  attempts: z.number().default(0),
  /** The best answer so far, and what is wrong with it. */
  best: checkedSchema.nullable().default(null),
  resume: resumeSchema.nullable().default(null),
  unsupported: z.array(z.string()).default([]),
  missing: z.array(z.string()).default([]),
});

/** The same for the same text, so there is no need to save it. */
const hidden = (text: string) => hideDetails(removeForbidden(text));

/**
 * START ─► structure_resume ─► validate ─► add_details ─► END
 *                ▲                │ something was added or left out
 *                └────────────────┘ (once)
 */
export function buildImportResume({ modelFor, retry }: GraphContext) {
  return new StateGraph(State)
    .addNode(
      'structure_resume',
      async ({ text, attempts, best }: typeof State.State, { signal }) => {
        const resume = hidden(text).text;
        const answer = await modelFor('resume').ask({
          prompt: prompts.importResume,
          input: {
            resume,
            ...(best ? { notInResume: best.unsupported, leftOut: best.missing } : {}),
          },
          schema: answerSchema,
          signal: signal,
          temperature: 0,
          // The whole resume comes back, with the names of the fields around it.
          answerTokens: Math.ceil(estimateTokens(resume) * 1.5) + 500,
        });
        return { answer: tidy(placeSummary(answer)), attempts: attempts + 1 };
      },
      { retryPolicy: retry },
    )
    .addNode('validate', ({ text, answer, best }) => {
      const source = hidden(text).text;
      const checked = {
        answer: answer!,
        unsupported: findUnsupported(answer!, source),
        missing: findMissing(answer, source),
      };
      return { best: best && problemsIn(best) <= problemsIn(checked) ? best : checked };
    })
    .addNode('add_details', ({ text, best }) => {
      const { details, restore } = hidden(text);
      const { answer, unsupported, missing } = restore(best!);
      const { label, summary, ...sections } = answer;
      return {
        resume: { basics: { ...details, label, summary }, ...sections },
        unsupported,
        missing,
      };
    })
    .addEdge(START, 'structure_resume')
    .addEdge('structure_resume', 'validate')
    .addConditionalEdges(
      'validate',
      ({ best, attempts }) =>
        problemsIn(best!) > 0 && attempts < MAX_ATTEMPTS ? 'structure_resume' : 'add_details',
      ['structure_resume', 'add_details'],
    )
    .addEdge('add_details', END);
}
