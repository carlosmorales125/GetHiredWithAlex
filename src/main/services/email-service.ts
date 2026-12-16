import { z } from 'zod';
import {
  EMAIL_CONSENT_VERSION,
  emailAddressSchema,
  type EmailRemoveResult,
  type EmailShareResult,
} from '@shared/email';
import type { Settings } from '@shared/settings';

const signupReplySchema = z.object({ token: z.string().regex(/^[0-9a-f]{64}$/) });

/**
 * The optional email sign-up. Sends only the address, the consent version, `app` and the
 * language, and only when the user shares; skipping sends nothing. The Worker's reply is a token
 * that lets this computer remove the address later; the address itself isn't kept here.
 */
export class EmailService {
  constructor(
    private readonly options: {
      api: string;
      update: (patch: Partial<Settings>) => void;
      /** Whether this computer shared an address (Settings → Email). */
      shared: () => boolean;
      token: { get: () => string | null; set: (token: string | null) => Promise<void> | void };
      fetch?: typeof fetch;
      now?: () => number;
    },
  ) {}

  async share({ email, language }: { email: string; language: string }): Promise<EmailShareResult> {
    const address = emailAddressSchema.safeParse(email);
    if (!address.success) return 'invalid';
    // One computer keeps one address: the one shared before goes first, or nothing new is sent.
    const before = await this.deleteRow();
    if (before !== 'removed' && before !== 'no_token') return before;
    const reply = await this.post('/signup', {
      email: address.data,
      consent_version: EMAIL_CONSENT_VERSION,
      source: 'app',
      locale: language,
    });
    if (typeof reply === 'string') return reply;
    if (reply.status === 400) return 'invalid';
    if (reply.status === 429) return 'rate_limited';
    const body = signupReplySchema.safeParse(await reply.json().catch(() => null));
    if (!reply.ok || !body.success) return 'failed';
    await this.options.token.set(body.data.token);
    this.options.update({ email_optin: { status: 'shared', at: this.now() } });
    return 'shared';
  }

  skip(): void {
    this.options.update({ email_optin: { status: 'skipped', at: this.now() } });
  }

  /**
   * Removes the shared address from Quanhex's list. Without its token (lost with an unprotected
   * secrets store after a restart) Alex can't, and says so: the user writes to Quanhex instead.
   */
  async remove(): Promise<EmailRemoveResult> {
    const result = await this.deleteRow();
    if (result === 'no_token' && !this.options.shared()) {
      this.options.update({ email_optin: null });
      return 'removed';
    }
    if (result !== 'removed') return result;
    this.options.update({ email_optin: null });
    return 'removed';
  }

  /** Deletes the row this computer's token names; a row the server no longer has counts as gone. */
  private async deleteRow(): Promise<EmailRemoveResult> {
    const token = this.options.token.get();
    if (!token) return 'no_token';
    const reply = await this.post('/delete', { token });
    if (typeof reply === 'string') return 'offline';
    if (!reply.ok && reply.status !== 404) return 'failed';
    await this.options.token.set(null);
    return 'removed';
  }

  private async post(path: string, body: unknown): Promise<Response | 'offline'> {
    try {
      return await (this.options.fetch ?? fetch)(`${this.options.api}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      return 'offline';
    }
  }

  private now(): number {
    return (this.options.now ?? Date.now)();
  }
}
