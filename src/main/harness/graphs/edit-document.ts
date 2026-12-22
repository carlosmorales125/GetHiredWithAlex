import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { claimSchema } from '@shared/application';
import {
  documentEditSchema,
  documentKindSchema,
  documentPartSchema,
  editOutcomeSchema,
} from '@shared/document-edits';
import { HarnessError } from '../errors';
import { prompts } from '../prompts';
import type { GraphContext } from './context';

/** The first plan and one more when the check found claims nobody stated. */
const MAX_ATTEMPTS = 2;
/** The most operations one request may make. */
export const MAX_EDITS = 20;

const plannedSchema = z.object({ edits: z.array(documentEditSchema).max(MAX_EDITS) });

const State = new StateSchema({
  applicationId: z.string(),
  kind: documentKindSchema,
  section: documentPartSchema.nullable(),
  /** What the person said, redacted. */
  instruction: z.string(),
  language: z.string(),
  commandRunId: z.string(),
  /** The version the model reads, and the document as it may see it (placeholders only). */
  baseVersion: z.number().nullable().default(null),
  document: z.unknown().default(null),
  edits: z.array(documentEditSchema).default([]),
  attempts: z.number().default(0),
  /** What the last plan claimed that nobody stated: the next plan leaves it out. */
  problems: z.array(claimSchema).default([]),
  result: editOutcomeSchema.nullable().default(null),
});
type State = typeof State.State;

/** The request goes to the model between its own tags, which it can't close or open itself. */
const withoutTags = (text: string) => text.replace(/<\/?\s*instruction\b[^>]*>/gi, ' ');

function hostOf({ documents }: GraphContext) {
  // Only the applications' lane has main's documents.
  if (!documents) throw new HarnessError('unknown');
  return documents;
}

/**
 * START ─► load_document ─► plan_edits ─► apply_edits ─► END
 *               │ none          ▲              │ untrue, first plan
 *               └─► END         └──────────────┘
 *
 * The model plans edit operations on the document as it may see it; main applies them, checks
 * them against the person's sources and their own words, and keeps a version (rule 5, V-5).
 */
export function buildEditDocument(context: GraphContext) {
  const { modelFor, retry } = context;
  return new StateGraph(State)
    .addNode('load_document', async ({ applicationId, kind }: State) => {
      const loaded = await hostOf(context).forEdit({ applicationId, kind });
      if (!loaded.ok) return { result: { ok: false as const, reason: loaded.reason } };
      // Only the document asked for: never plan a letter's edits on a resume.
      if (loaded.kind !== kind) return { result: { ok: false as const, reason: 'busy' as const } };
      return { baseVersion: loaded.version, document: loaded.document };
    })
    .addNode(
      'plan_edits',
      async (state: State, { signal }) => {
        const { kind, document, section, instruction, language, attempts, problems } = state;
        const { edits } = await modelFor(kind === 'resume' ? 'resume' : 'cover_letter').ask({
          prompt: prompts.editDocument,
          input: {
            kind,
            document,
            section,
            instruction: `<instruction>\n${withoutTags(instruction)}\n</instruction>`,
            language,
            ...(problems.length > 0 ? { notBackedUp: problems.map(({ text }) => text) } : {}),
          },
          schema: plannedSchema,
          signal,
          temperature: 0.2,
          answerTokens: 2_000,
        });
        return { edits, attempts: attempts + 1, problems: [] };
      },
      { retryPolicy: retry },
    )
    .addNode('apply_edits', async (state: State) => {
      const { applicationId, kind, baseVersion, edits, instruction, commandRunId, language } =
        state;
      // Nothing the operations can do: the model said so with an empty list.
      if (edits.length === 0 || baseVersion === null) {
        return { result: { ok: false as const, reason: 'bad_edit' as const } };
      }
      const result = await hostOf(context).applyEdits({
        applicationId,
        kind,
        baseVersion,
        edits,
        instruction,
        commandRunId,
        language,
      });
      return { result, problems: result.ok ? [] : (result.problems ?? []) };
    })
    .addEdge(START, 'load_document')
    .addConditionalEdges('load_document', ({ result }: State) => (result ? END : 'plan_edits'), [
      'plan_edits',
      END,
    ])
    .addEdge('plan_edits', 'apply_edits')
    .addConditionalEdges(
      'apply_edits',
      ({ result, attempts }: State) =>
        result && !result.ok && result.reason === 'untrue' && attempts < MAX_ATTEMPTS
          ? 'plan_edits'
          : END,
      ['plan_edits', END],
    );
}
