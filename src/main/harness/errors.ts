import type { RunError } from '@shared/harness';

/** A problem the user can be told about. It never holds the provider's text, which may quote theirs. */
export class HarnessError extends Error {
  constructor(readonly code: RunError) {
    super(code);
    this.name = 'HarnessError';
  }
}

/** Worth another try by itself. A bad key or missing credits never are. */
export const isPassing = (error: unknown) =>
  error instanceof HarnessError && (error.code === 'rate_limited' || error.code === 'service');

function read(error: unknown, ...names: string[]): unknown {
  for (const name of names) {
    const value = (error as Record<string, unknown> | null)?.[name];
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
}

/** Reads errors from the OpenAI and Ollama clients, which have nothing in common. */
export function explain(error: unknown, options: { local: boolean }): HarnessError {
  if (error instanceof HarnessError) return error;
  // OpenRouter can also report a problem halfway through an answer, with the status as a code.
  const status = Number(read(error, 'status', 'status_code', 'code'));
  const message = error instanceof Error ? error.message : '';

  if (status === 401) return new HarnessError('bad_key');
  if (status === 402) return new HarnessError('no_credits');
  if (status === 404) {
    return new HarnessError(/data policy|privacy/i.test(message) ? 'data_policy' : 'model_missing');
  }
  if (status === 408 || status === 504) return new HarnessError('timeout');
  if (status === 429) return new HarnessError('rate_limited');
  if (status === 413 || /context (length|window|size)|too many tokens/i.test(message)) {
    return new HarnessError('prompt_too_long');
  }
  if (status >= 500) return new HarnessError('service');
  if (status >= 400) return new HarnessError('refused');
  return new HarnessError(options.local ? 'local_offline' : 'offline');
}
