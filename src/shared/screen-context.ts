import { z } from 'zod';

/** The screens of the app (the keys of `SCREENS` in `app.tsx`). */
export const SCREEN_NAMES = [
  'home',
  'jobs',
  'history',
  'resumes',
  'details',
  'settings',
  'about',
] as const;
export const screenNameSchema = z.enum(SCREEN_NAMES);
export type ScreenName = z.infer<typeof screenNameSchema>;

/** The most ids a report may hold. */
export const MAX_SELECTED = 50;

/**
 * What is open and focused, so a voice command knows what "this" means. Ids and section names
 * only, never text of a document.
 */
export const screenContextSchema = z.strictObject({
  screen: screenNameSchema,
  applicationId: z.uuid().nullable(),
  document: z.enum(['resume', 'letter']).nullable(),
  section: z.string().max(60).nullable(),
  selected: z.array(z.string().max(100)).max(MAX_SELECTED),
});
export type ScreenContext = z.infer<typeof screenContextSchema>;

export const EMPTY_SCREEN_CONTEXT: ScreenContext = {
  screen: 'home',
  applicationId: null,
  document: null,
  section: null,
  selected: [],
};
