import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { claimSchema, resumeForRunSchema } from '@shared/application';
import { knownValueSchema } from '@shared/personal';
import { checkClaims } from '../guards/claims';
import { hideForModel } from '../guards/private-details';
import { textsIn } from '../guards/truth';
import { prompts } from '../prompts';
import type { GraphContext } from './context';

/** A note for the user, such as "[Add a time when …]". */
const NOTE = /\[[^\]\n]{1,300}\]/g;

/** The first try and up to two more. */
const MAX_ATTEMPTS = 3;

const answerSchema = z.object({ answer: z.string().trim().min(1).max(5_000) });
const draftSchema = z.object({ answer: z.string(), problems: z.array(claimSchema) });

const State = new StateSchema({
  question: z.string(),
  company: z.string().nullable().default(null),
  language: z.string(),
  resume: resumeForRunSchema.nullable().default(null),
  details: z.array(z.string()).default([]),
  known: z.array(knownValueSchema).default([]),
  /** The latest try, with what the check found in it. */
  draft: draftSchema.nullable().default(null),
  attempts: z.number().default(0),
  /** The try with the fewest problems so far. */
  answer: z.string().default(''),
  problems: z.array(claimSchema).default([]),
});
type State = typeof State.State;

/** Everything the answer may say about the person. */
const factsOf = ({ resume, details }: State) =>
  [...(resume ? textsIn(resume.resume) : []), ...details].join('\n');

/**
 * START ─► draft_answer ─► check_answer_truth ─► END
 *                ▲                  │ claims what the facts don't show, and tries are left
 *                └──────────────────┘
 *
 * The model sees placeholders for the values in Your details, and plain code checks the answer.
 */
export function buildDraftAnswer({ modelFor, retry }: GraphContext) {
  return new StateGraph(State)
    .addNode(
      'draft_answer',
      async (state: State, { signal }) => {
        const { question, company, language, resume, details, known, draft, attempts } = state;
        const { value: input, restore } = hideForModel(
          {
            question,
            company,
            language,
            resume: resume?.resume ?? null,
            details,
            ...(attempts > 0 && draft
              ? { notBackedUp: draft.problems.map(({ text }) => text) }
              : {}),
          },
          known,
        );
        // Writing an answer is like writing a letter, so it uses the letter's model.
        const { answer } = restore(
          await modelFor('cover_letter').ask({
            prompt: prompts.draftAnswer,
            input,
            schema: answerSchema,
            signal,
            temperature: 0.5,
            answerTokens: 700,
          }),
        );
        return { draft: { answer, problems: [] }, attempts: attempts + 1 };
      },
      { retryPolicy: retry },
    )
    .addNode('check_answer_truth', (state: State) => {
      const draft = state.draft!;
      // Notes in square brackets are for the user to replace, not claims.
      const problems = checkClaims(draft.answer.replace(NOTE, ' '), {
        resume: factsOf(state),
        job: [state.question, state.company ?? ''].join('\n'),
        keywords: [],
        language: state.language,
      });
      const better = state.answer === '' || problems.length <= state.problems.length;
      return {
        draft: { ...draft, problems },
        ...(better ? { answer: draft.answer, problems } : {}),
      };
    })
    .addEdge(START, 'draft_answer')
    .addEdge('draft_answer', 'check_answer_truth')
    .addConditionalEdges(
      'check_answer_truth',
      ({ draft, attempts }: State) =>
        draft!.problems.length > 0 && attempts < MAX_ATTEMPTS ? 'draft_answer' : END,
      ['draft_answer', END],
    );
}
