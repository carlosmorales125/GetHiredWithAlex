import { z } from 'zod';

/** Where people download Alex, and where the update check looks. */
export const RELEASES_REPO = { owner: 'carlosmorales125', repo: 'GetHiredWithAlex' } as const;
export const RELEASES_PAGE = `https://github.com/${RELEASES_REPO.owner}/${RELEASES_REPO.repo}/releases/latest`;

const version = z.string().max(64);
const time = z.number().int().nonnegative();

/**
 * Where the update check stands. `install` says whether Alex can put the new version in place
 * itself; otherwise the user downloads it (macOS without a Developer ID signature, Linux .deb).
 */
export const updateStatusSchema = z.discriminatedUnion('state', [
  /** Only installed copies of Alex look for updates. */
  z.object({ state: z.literal('not_installed'), current: version }),
  z.object({ state: z.literal('idle'), current: version, checkedAt: time.nullable() }),
  z.object({ state: z.literal('checking'), current: version }),
  z.object({ state: z.literal('latest'), current: version, checkedAt: time }),
  z.object({
    state: z.literal('available'),
    current: version,
    version,
    install: z.boolean(),
  }),
  z.object({
    state: z.literal('downloading'),
    current: version,
    version,
    /** 0 to 1. */
    fraction: z.number().min(0).max(1),
  }),
  /** Downloaded: a restart puts it in place, and quitting Alex does too. */
  z.object({ state: z.literal('ready'), current: version, version }),
  z.object({ state: z.literal('failed'), current: version, checkedAt: time }),
]);
export type UpdateStatus = z.infer<typeof updateStatusSchema>;
