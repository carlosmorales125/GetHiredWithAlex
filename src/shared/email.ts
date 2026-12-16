import { z } from 'zod';

/** The email sign-up Worker (`worker/`). Rule 9 allows it, and nothing else, for email. */
export const EMAIL_API = 'https://api.gethiredwithalex.com';

/**
 * Raised whenever the consent text changes in meaning. Quanhex may email only people whose
 * consent version includes the "We may occasionally email you" sentence (all, from version 1).
 */
export const EMAIL_CONSENT_VERSION = '1';

/** The consent text of this version, in English; the interface shows its translation. */
export const EMAIL_CONSENT_TEXT =
  "Share your email with Quanhex LLC so we know who's using Alex. We may occasionally email you about important updates; you can opt out anytime.";

export const emailAddressSchema = z
  .string()
  .trim()
  .max(254)
  .regex(/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/u);

export const emailShareResultSchema = z.enum([
  'shared',
  'invalid',
  'offline',
  'rate_limited',
  'failed',
]);
export type EmailShareResult = z.infer<typeof emailShareResultSchema>;

/** `no_token`: this computer can't prove the address is its own any more; the user writes instead. */
export const emailRemoveResultSchema = z.enum(['removed', 'offline', 'failed', 'no_token']);
export type EmailRemoveResult = z.infer<typeof emailRemoveResultSchema>;
