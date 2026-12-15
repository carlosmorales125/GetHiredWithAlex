import { interrupt } from '@langchain/langgraph';
import { z } from 'zod';
import {
  namedLetterStyleSchema,
  runAnswerSchema,
  type ApplicationQuestion,
} from '@shared/application';
import type { Job } from '@shared/job';
import { defaultStyle, letterStyleSchema, type LetterStyle } from '@shared/letters';
import { prompts } from '../../prompts';
import type { GraphContext } from '../context';

type NamedStyle = z.infer<typeof namedLetterStyleSchema>;

/** The parts of the application state for the style of the letter. */
export const letterStyleFields = {
  builtInStyle: letterStyleSchema.default(defaultStyle({ tone: 'warm', length: 'medium' })),
  letterStyles: z.array(namedLetterStyleSchema).default([]),
  /** The style to write in. Null for the built-in one. */
  letterStyleId: z.string().nullable().default(null),
  styleChoice: z.enum(['default', 'suggest', 'ask']).default('default'),
  letterSamples: z.array(z.string()).default([]),
  /** Decided once per application, unless the user switches at the review. */
  styleChosen: z.boolean().default(false),
  styleReason: z.string().nullable().default(null),
};

export interface LetterStyleState {
  job: Job | null;
  builtInStyle: LetterStyle;
  letterStyles: NamedStyle[];
  letterStyleId: string | null;
  styleChoice: 'default' | 'suggest' | 'ask';
  letterSamples: string[];
  styleChosen: boolean;
  styleReason: string | null;
}
type Update = Partial<LetterStyleState>;

/** A style the user has, or null for the built-in one. Anything else is refused. */
export const knownStyle = (state: LetterStyleState, id: string | null) =>
  id === null || state.letterStyles.some((named) => named.id === id);

/** The style the letter is written in. */
export const styleOf = (state: LetterStyleState): LetterStyle =>
  state.letterStyles.find(({ id }) => id === state.letterStyleId)?.style ?? state.builtInStyle;

/**
 * The style as the model sees it. A greeting from a past letter holds "[name]" where a person
 * was named, and small models copy it as it is. In English it becomes the usual general
 * greeting; in other languages the model picks one that fits the tone.
 */
export function styleForModel(style: LetterStyle, language: string): LetterStyle {
  if (!/\[(?:name|contact)\]/.test(style.greeting)) return style;
  const greeting = /^en\b/i.test(language)
    ? style.greeting.replace(/\[name\]/g, 'Hiring Manager')
    : '';
  return { ...style, greeting: /\[(?:name|contact)\]/.test(greeting) ? '' : greeting };
}

/** Plain code: the default style, unless the user wants a suggestion or to be asked. */
export const pickLetterStyle = (state: LetterStyleState): Update => {
  if (state.styleChosen) return {};
  const fallback = knownStyle(state, state.letterStyleId)
    ? state.letterStyleId
    : (state.letterStyles[0]?.id ?? null);
  const decided = state.styleChoice === 'default' || state.letterStyles.length < 2;
  return { letterStyleId: fallback, ...(decided ? { styleChosen: true } : {}) };
};

export const afterPick = ({ styleChosen, styleChoice }: LetterStyleState) => {
  if (styleChosen) return 'write_cover_letter';
  return styleChoice === 'suggest' ? 'suggest_letter_style' : 'choose_letter_style';
};

const suggestionSchema = z.object({
  styleId: z.string().max(200),
  reason: z.string().max(500).default(''),
});

/** Asks a model which of the user's styles fits this job. No past letter is sent. */
export function suggestLetterStyle({ modelFor }: GraphContext) {
  return async (state: LetterStyleState, { signal }: { signal?: AbortSignal }): Promise<Update> => {
    const job = state.job!;
    const answer = await modelFor('cover_letter').ask({
      prompt: prompts.suggestLetterStyle,
      input: {
        job: {
          title: job.title,
          company: job.company,
          responsibilities: job.responsibilities,
          requirementsMust: job.requirementsMust,
        },
        styles: state.letterStyles.map(({ id, name, style }) => ({
          id,
          name,
          tone: style.tone,
          opening: style.opening,
          body: style.body,
          words: style.words,
        })),
      },
      schema: suggestionSchema,
      signal: signal!,
      temperature: 0,
      answerTokens: 200,
    });
    const found = state.letterStyles.some(({ id }) => id === answer.styleId);
    // A style the user doesn't have changes nothing: the default stays.
    if (!found) return { styleChosen: true };
    return {
      letterStyleId: answer.styleId,
      styleReason: answer.reason.trim() || null,
      styleChosen: true,
    };
  };
}

/** The user picks the style for this letter. Nothing may come before this. */
export const chooseLetterStyle = (state: LetterStyleState): Update => {
  const question: ApplicationQuestion = {
    kind: 'choose_letter_style',
    styles: state.letterStyles,
    suggested: state.letterStyleId,
  };
  const answer = runAnswerSchema.parse(interrupt(question));
  if (answer.action !== 'style' || !knownStyle(state, answer.styleId)) return {};
  return { letterStyleId: answer.styleId, styleReason: null, styleChosen: true };
};

export const afterChoose = ({ styleChosen }: LetterStyleState) =>
  styleChosen ? 'write_cover_letter' : 'choose_letter_style';
