import { z } from 'zod';

/**
 * What an OpenRouter speech model costs, from the live `/models` list (never constants). Models
 * that hear priced by the second of audio show a price per minute; models that speak, per 1,000
 * characters, or per minute of audio made; models priced by the token, per million tokens.
 */
export const speechPriceSchema = z.discriminatedUnion('unit', [
  z.strictObject({ unit: z.literal('minute'), usd: z.number().min(0) }),
  z.strictObject({ unit: z.literal('kchars'), usd: z.number().min(0) }),
  z.strictObject({
    unit: z.literal('mtokens'),
    input: z.number().min(0),
    output: z.number().min(0),
  }),
]);
export type SpeechPrice = z.infer<typeof speechPriceSchema>;

/** The most voices kept per model. */
export const MAX_VOICES = 200;

export const speechModelSchema = z.strictObject({
  id: z.string().min(1).max(200),
  name: z.string().max(300),
  /** `stt` hears (speech to text), `tts` speaks. */
  kind: z.enum(['stt', 'tts']),
  price: speechPriceSchema,
  /**
   * The model's voice ids, in OpenRouter's order. Shown only as "Voice 1", "Voice 2"… (V-8): ids
   * often name a gender or a person.
   */
  voices: z.array(z.string().min(1).max(200)).max(MAX_VOICES),
});
export type SpeechModel = z.infer<typeof speechModelSchema>;

export const speechModelListSchema = z.strictObject({
  /** `old` means OpenRouter couldn't be reached and this is the last list it gave. */
  state: z.enum(['current', 'old', 'unavailable']),
  stt: z.array(speechModelSchema),
  tts: z.array(speechModelSchema),
});
export type SpeechModelList = z.infer<typeof speechModelListSchema>;
