import { z } from 'zod';

/** Past letters a user can keep. */
export const MAX_LETTERS = 30;

export const LETTER_TONES = ['formal', 'warm', 'plain', 'lively'] as const;
export const LETTER_LENGTHS = ['short', 'medium', 'long'] as const;
/** How a letter opens. */
export const LETTER_OPENINGS = ['why_company', 'about_me', 'the_role', 'story'] as const;
/** What carries the body of a letter. */
export const LETTER_BODIES = ['achievements', 'story', 'skills', 'bullets'] as const;
export type LetterTone = (typeof LETTER_TONES)[number];
export type LetterLength = (typeof LETTER_LENGTHS)[number];

/** How the user writes cover letters. It holds no facts: only the way the letters read. */
export const letterStyleSchema = z.object({
  tone: z.enum(LETTER_TONES),
  opening: z.enum(LETTER_OPENINGS),
  body: z.enum(LETTER_BODIES),
  /** Paragraphs between the greeting and the sign-off. */
  paragraphs: z.number().int().min(1).max(8),
  /** Words in those paragraphs. */
  words: z.number().int().min(50).max(1_000),
  /** Words in an average sentence. */
  sentenceWords: z.number().int().min(4).max(60),
  /** Empty when Alex picks one that fits the tone and the language. */
  greeting: z.string().max(80),
  signOff: z.string().max(80),
  /** Short phrases the user likes to use, in their own words. */
  phrases: z.array(z.string().max(100)).max(6),
});
export type LetterStyle = z.infer<typeof letterStyleSchema>;

const LENGTHS: Record<LetterLength, { words: number; paragraphs: number }> = {
  short: { words: 200, paragraphs: 3 },
  medium: { words: 320, paragraphs: 4 },
  long: { words: 450, paragraphs: 5 },
};

/** The style used without past letters, from the tone and length set in Settings. */
export const defaultStyle = ({
  tone,
  length,
}: {
  tone: LetterTone;
  length: LetterLength;
}): LetterStyle => ({
  tone,
  opening: 'why_company',
  body: 'achievements',
  ...LENGTHS[length],
  sentenceWords: 18,
  greeting: '',
  signOff: '',
  phrases: [],
});

/** Page margins in millimeters and the size of body text in points, from a past Word letter. */
export const letterLayoutSchema = z.object({
  fontSize: z.number().min(8).max(16).optional(),
  margins: z
    .object({
      top: z.number().min(0).max(80),
      bottom: z.number().min(0).max(80),
      left: z.number().min(0).max(80),
      right: z.number().min(0).max(80),
    })
    .optional(),
});
export type LetterLayout = z.infer<typeof letterLayoutSchema>;

export const letterIdSchema = z.uuid();
export const styleIdSchema = z.uuid();

export const letterSampleSchema = z.object({
  id: letterIdSchema,
  /** What the user's file was called. */
  sourceName: z.string(),
  /** Null while Alex is reading it, or when reading failed. */
  styleId: styleIdSchema.nullable(),
  /** True while it waits for Alex or is being read. */
  reading: z.boolean(),
  /** Reading it went wrong, or was stopped: it can be tried again. */
  failed: z.boolean(),
  createdAt: z.number(),
});
export type LetterSample = z.infer<typeof letterSampleSchema>;

export const letterStyleSummarySchema = z.object({
  id: styleIdSchema,
  /** Null until the user names it. */
  name: z.string().nullable(),
  style: letterStyleSchema,
  layout: letterLayoutSchema.nullable(),
  isDefault: z.boolean(),
  letters: z.number().int(),
});
export type LetterStyleSummary = z.infer<typeof letterStyleSummarySchema>;

export const lettersSchema = z.object({
  samples: z.array(letterSampleSchema),
  styles: z.array(letterStyleSummarySchema),
});
export type Letters = z.infer<typeof lettersSchema>;

/** What a new application writes with: a style, and the past letters it must not copy. */
export interface LetterStyleForRun {
  styleId: string | null;
  style: LetterStyle;
  layout: LetterLayout | null;
  samples: string[];
}
