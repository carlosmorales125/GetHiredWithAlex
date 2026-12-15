import { END, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import { LETTER_BODIES, LETTER_OPENINGS, LETTER_TONES, letterStyleSchema } from '@shared/letters';
import {
  groupStyles,
  measureLetter,
  type KnownStyle,
  type StyleGroup,
} from '../guards/letter-style';
import { redactSample, writtenWithCapitals } from '../guards/letter-samples';
import { prompts } from '../prompts';
import type { GraphContext } from './context';

/** What the model answers. The rest is measured by plain code. */
const answerSchema = z.object({
  tone: z.enum(LETTER_TONES),
  opening: z.enum(LETTER_OPENINGS),
  body: z.enum(LETTER_BODIES),
  phrases: z.array(z.string().max(200)).max(10).default([]),
});

/** What a letter no model may read is taken to be, until the user says otherwise. */
const UNREAD: z.infer<typeof answerSchema> = {
  tone: 'plain',
  opening: 'the_role',
  body: 'achievements',
  phrases: [],
};

const letterSchema = z.object({ id: z.string(), text: z.string() });
const describedSchema = z.object({ id: z.string(), style: letterStyleSchema });
export const knownStyleSchema = z.object({
  id: z.string(),
  style: letterStyleSchema,
  letterIds: z.array(z.string()),
});
export const styleGroupSchema = z.object({
  styleId: z.string().nullable(),
  style: letterStyleSchema,
  letterIds: z.array(z.string()),
});

const State = new StateSchema({
  letters: z.array(letterSchema),
  styles: z.array(knownStyleSchema).default([]),
  /** One letter at a time, so a restart doesn't ask again. */
  described: z.array(describedSchema).default([]),
  groups: z.array(styleGroupSchema).default([]),
});
type Described = z.infer<typeof describedSchema>;

const words = new Intl.Segmenter(undefined, { granularity: 'word' });
const wordCount = (text: string) =>
  [...words.segment(text)].filter(({ isWordLike }) => isWordLike).length;

/** Keeps phrases that are the user's own words, short of a copied passage, and free of names. */
const ownPhrases = (phrases: string[], text: string) =>
  [...new Set(phrases.map((phrase) => phrase.trim()))]
    .filter((phrase) => !phrase.includes('[') && text.includes(phrase))
    .filter((phrase) => wordCount(phrase) >= 2 && wordCount(phrase) <= 7)
    .slice(0, 5);

/**
 * START ─► describe_letter (one letter per step) ─► group_styles ─► END
 *
 * Letters are redacted here, in code, before any model sees them (rule 4l).
 */
export function buildLetterStyles({ modelFor, retry }: GraphContext) {
  return new StateGraph(State)
    .addNode(
      'describe_letter',
      async ({ letters, described }: typeof State.State, { signal }) => {
        const letter = letters.find(({ id }) => !described.some((done) => done.id === id))!;
        const text = redactSample(letter.text, 'und');
        // Names in such a letter can't be found, so no model sees it: code measures it, and the
        // user can set the rest in Settings.
        const answer = writtenWithCapitals(letter.text)
          ? await modelFor('cover_letter').ask({
              prompt: prompts.describeLetter,
              input: { letter: text },
              schema: answerSchema,
              signal: signal,
              temperature: 0,
              answerTokens: 400,
            })
          : UNREAD;
        const measured = measureLetter(text);
        const style = letterStyleSchema.parse({
          ...answer,
          ...measured,
          words: Math.min(1_000, Math.max(50, measured.words)),
          sentenceWords: Math.min(60, Math.max(4, measured.sentenceWords)),
          paragraphs: Math.min(8, measured.paragraphs),
          phrases: ownPhrases(answer.phrases, text),
        });
        return { described: [...described, { id: letter.id, style } satisfies Described] };
      },
      { retryPolicy: retry },
    )
    .addNode('group_styles', ({ described, styles }) => ({
      groups: groupStyles(described, styles as KnownStyle[]) satisfies StyleGroup[],
    }))
    .addEdge(START, 'describe_letter')
    .addConditionalEdges(
      'describe_letter',
      ({ letters, described }) =>
        letters.every(({ id }) => described.some((done) => done.id === id))
          ? 'group_styles'
          : 'describe_letter',
      ['describe_letter', 'group_styles'],
    )
    .addEdge('group_styles', END);
}
