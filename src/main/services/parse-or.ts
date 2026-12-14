import type { z } from 'zod';

/** Reads saved JSON. Falls back when it is missing, damaged, or from another version. */
export function parseOr<T>(schema: z.ZodType<T>, json: string | null, otherwise: T): T {
  try {
    return schema.parse(JSON.parse(json ?? ''));
  } catch {
    return otherwise;
  }
}
