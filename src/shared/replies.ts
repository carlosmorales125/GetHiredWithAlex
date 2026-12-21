import type { Command } from './commands';

/** What Alex says back, composed by code. `key` is an i18n key in the `voice` namespace. */
export type Reply = { key: string; params: Record<string, string | number> };

export type GuardResult =
  | { kind: 'run'; command: Command }
  | { kind: 'confirm'; command: Command; readBack: Reply }
  | { kind: 'reply'; reply: Reply; result: 'refused' | 'clarified' | 'not_yet' };
