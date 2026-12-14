import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { HarnessError } from '../errors';
import { prompts } from '../prompts';
import type { GraphContext } from './context';

/** Best first. */
const FORMATS = ['schema', 'json', 'none'] as const;
const formatSchema = z.enum(FORMATS);

const State = new StateSchema({
  structured: formatSchema.default('schema'),
  formatWorks: z.boolean().default(false),
  tools: z.boolean().default(false),
});

/** The server answered, but not in a way Alex can use. Other problems say nothing about the model. */
const isRefusal = (error: unknown) =>
  error instanceof HarnessError && (error.code === 'service' || error.code === 'bad_answer');

/**
 * START ─► try_format ─► try_tools ─► END
 *            ▲    │ doesn't work
 *            └ simpler_format
 */
export function buildProbe({ modelFor }: GraphContext) {
  return new StateGraph(State)
    .addNode('try_format', async ({ structured }, { signal }) => {
      try {
        await modelFor('resume', structured).ask({
          prompt: prompts.probe,
          input: { word: 'ready' },
          schema: z.object({ word: z.string() }),
          signal: signal,
        });
        return { formatWorks: true };
      } catch (error) {
        if (isRefusal(error)) return { formatWorks: false };
        throw error;
      }
    })
    .addNode('simpler_format', ({ structured }) => ({
      structured: FORMATS[FORMATS.indexOf(structured) + 1]!,
    }))
    .addNode('try_tools', async (_state, { signal }) => {
      try {
        return { tools: await modelFor('resume').canCallTools(signal) };
      } catch (error) {
        if (isRefusal(error)) return { tools: false };
        throw error;
      }
    })
    .addEdge(START, 'try_format')
    .addConditionalEdges(
      'try_format',
      ({ formatWorks, structured }) =>
        formatWorks || structured === 'none' ? 'try_tools' : 'simpler_format',
      ['try_tools', 'simpler_format'],
    )
    .addEdge('simpler_format', 'try_format')
    .addEdge('try_tools', END);
}
