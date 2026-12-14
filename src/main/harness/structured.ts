import { z } from 'zod';
import format from './prompts/format.md?raw';

/**
 * Asks for every field, even one with a default. Defaults and limits are for checking the answer:
 * some providers refuse a format that has them.
 */
export const toJsonSchema = (schema: z.ZodType) =>
  z.toJSONSchema(schema, {
    override: ({ jsonSchema }) => {
      delete jsonSchema.default;
      delete jsonSchema.maxLength;
      delete jsonSchema.minLength;
      delete jsonSchema.maxItems;
    },
  });

/** Adds the expected form to a prompt. Models without a JSON mode have nothing else to go by. */
export function describeFormat(schema: z.ZodType): string {
  return [format.trim(), JSON.stringify(toJsonSchema(schema))].join('\n');
}

export type Parsed<T> = { ok: true; value: T } | { ok: false; problem: string };

/** Finds and checks the JSON object in an answer that may have other text around it. */
export function parseAnswer<T>(answer: string, schema: z.ZodType<T>): Parsed<T> {
  const text = answer.replace(/<think>[\s\S]*?<\/think>/g, '');
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { ok: false, problem: 'The answer was not a valid JSON object.' };
  }
  const result = schema.safeParse(value);
  return result.success
    ? { ok: true, value: result.data }
    : { ok: false, problem: z.prettifyError(result.error) };
}
