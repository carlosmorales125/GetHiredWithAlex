import { z } from 'zod';
import type {
  OpenRouterAccount,
  OpenRouterProblem,
  OpenRouterResult,
  OpenRouterStatus,
} from '@shared/openrouter';
import { authorize, AuthorizeError } from './oauth';
import type { SecretsService } from './secrets-service';

type SecretStore = Pick<
  SecretsService,
  'openRouterKey' | 'protection' | 'saved' | 'setOpenRouterKey' | 'removeOpenRouterKey'
>;

interface Options {
  /** https://openrouter.ai, except in tests. */
  baseUrl: string;
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  secrets: SecretStore;
  openBrowser: (url: string) => Promise<void>;
  callbackPage: (outcome: 'approved' | 'denied') => string;
  /** Called after the key or what is known about it changes. */
  onChange: () => void;
}

class OpenRouterError extends Error {
  constructor(readonly reason: OpenRouterProblem) {
    super(reason);
    this.name = 'OpenRouterError';
  }
}

const REQUEST_TIMEOUT_MS = 15_000;

/** Printable ASCII with no spaces. Anything else is a paste mistake, so it is never sent. */
const KEY_SHAPE = /^sk-[\x21-\x7e]{8,}$/;

const keyReplySchema = z.object({
  data: z.object({
    usage: z.number(),
    is_free_tier: z.boolean(),
    limit_remaining: z.number().nullish(),
    expires_at: z.string().nullish(),
    free_model_daily_requests: z.object({ limit: z.number(), remaining: z.number() }).nullish(),
  }),
});
const exchangeReplySchema = z.object({ key: z.string().regex(KEY_SHAPE) });

/** Connects Alex to the user's OpenRouter account. Chat requests go through the harness instead. */
export class OpenRouterService {
  private account: OpenRouterAccount | null = null;
  private signIn: AbortController | null = null;

  constructor(private readonly options: Options) {}

  status(): OpenRouterStatus {
    const { openRouterKey: key, saved, protection } = this.options.secrets;
    return {
      connected: key !== null,
      keyEnding: key?.slice(-4) ?? null,
      saved,
      protection,
      account: key === null ? null : this.account,
    };
  }

  /** Signs in through the browser. A second call replaces the first. */
  connect(input: { remember: boolean }): Promise<OpenRouterResult> {
    this.signIn?.abort();
    const signIn = new AbortController();
    this.signIn = signIn;

    return this.attempt(async () => {
      try {
        const { code, codeVerifier } = await authorize({
          authUrl: `${this.options.baseUrl}/auth`,
          openBrowser: this.options.openBrowser,
          page: this.options.callbackPage,
          signal: signIn.signal,
        });
        const { key } = exchangeReplySchema.parse(
          await this.request('/auth/keys', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              code,
              code_verifier: codeVerifier,
              code_challenge_method: 'S256',
            }),
          }),
        );
        if (signIn.signal.aborted) throw new AuthorizeError('cancelled');
        // The key is new and can't be asked for again, so it is kept even if this check fails.
        const account = await this.readAccount(key).catch(() => null);
        await this.keep(key, account, input.remember);
      } finally {
        if (this.signIn === signIn) this.signIn = null;
      }
    });
  }

  cancelConnect(): void {
    this.signIn?.abort();
  }

  /** Saves a key the user pasted, if OpenRouter accepts it. */
  saveKey(input: { key: string; remember: boolean }): Promise<OpenRouterResult> {
    return this.attempt(async () => {
      const key = input.key.trim();
      if (!KEY_SHAPE.test(key)) throw new OpenRouterError('bad_key');
      await this.keep(key, await this.readAccount(key), input.remember);
    });
  }

  /** Tests the current key and refreshes what is known about the account. */
  check(): Promise<OpenRouterResult> {
    return this.attempt(async () => {
      const key = this.options.secrets.openRouterKey;
      if (key === null) throw new OpenRouterError('bad_key');
      const account = await this.readAccount(key);
      // The key may have been replaced in the meantime.
      if (this.options.secrets.openRouterKey !== key) return;
      this.account = account;
      this.options.onChange();
    });
  }

  async removeKey(): Promise<OpenRouterStatus> {
    this.cancelConnect();
    await this.options.secrets.removeOpenRouterKey();
    this.account = null;
    this.options.onChange();
    return this.status();
  }

  private async keep(key: string, account: OpenRouterAccount | null, remember: boolean) {
    await this.options.secrets.setOpenRouterKey(key, { remember });
    this.account = account;
    this.options.onChange();
  }

  private async attempt(work: () => Promise<void>): Promise<OpenRouterResult> {
    try {
      await work();
      return { ok: true, status: this.status() };
    } catch (error) {
      if (error instanceof OpenRouterError || error instanceof AuthorizeError) {
        return { ok: false, reason: error.reason };
      }
      if (error instanceof z.ZodError) return { ok: false, reason: 'service' };
      throw error;
    }
  }

  private async readAccount(key: string): Promise<OpenRouterAccount> {
    const reply = await this.request('/key', { headers: { authorization: `Bearer ${key}` } });
    const { data } = keyReplySchema.parse(reply);
    const free = data.free_model_daily_requests;
    return {
      freeTier: data.is_free_tier,
      usage: data.usage,
      limitRemaining: data.limit_remaining ?? null,
      expiresAt: data.expires_at ?? null,
      freeRequests: free ? { limit: free.limit, remaining: free.remaining } : null,
    };
  }

  private async request(path: string, init: RequestInit): Promise<unknown> {
    let response: Response;
    try {
      response = await this.options.fetch(`${this.options.baseUrl}/api/v1${path}`, {
        ...init,
        redirect: 'error',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new OpenRouterError('offline');
    }
    if (response.status === 401) throw new OpenRouterError('bad_key');
    if (!response.ok) throw new OpenRouterError('service');
    return response.json().catch(() => {
      throw new OpenRouterError('service');
    });
  }
}
