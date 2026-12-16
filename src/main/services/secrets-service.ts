import { randomBytes } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { z } from 'zod';
import type { Protection } from '@shared/openrouter';
import { localServerKeySchema, type LocalServerKey } from '@shared/worker-protocol';

/** The operating system's encryption. See electron-vault.ts. */
export interface Vault {
  protection(): Promise<Protection>;
  encrypt(text: string): Promise<Buffer>;
  /** `outdated` asks for the text to be encrypted again. */
  decrypt(data: Buffer): Promise<{ text: string; outdated: boolean }>;
}

const contentsSchema = z.object({
  openRouterKey: z.string().min(1).optional(),
  localServerKey: localServerKeySchema.optional(),
  databaseKey: z
    .string()
    .regex(/^[0-9a-f]{64}$/)
    .optional(),
  /** Lets this computer remove the email address it shared (`EmailService`). */
  emailToken: z
    .string()
    .regex(/^[0-9a-f]{64}$/)
    .optional(),
});
type Contents = z.infer<typeof contentsSchema>;
type SecretName = keyof Contents;

/**
 * The key of Alex's databases. `none` where the system can't protect a key, so the data isn't
 * encrypted; `locked` when the saved secrets can't be read now, so the data can't be opened.
 */
export type DatabaseKey =
  | { state: 'key'; key: string }
  | { state: 'none' }
  | { state: 'locked' }
  /** There is data that looks encrypted, but no key: it can't be opened, and stays as it is. */
  | { state: 'missing' };

/**
 * The only place secrets are kept. They are encrypted on disk, and never logged or sent to the
 * interface.
 */
export class SecretsService {
  /** Everything in use now. `stored` is the part that is also on disk. */
  private current: Contents = {};
  private stored: Contents = {};
  /** Each change starts from the result of the one before. */
  private lastChange: Promise<void> = Promise.resolve();
  /**
   * The file is there but can't be read, perhaps because the keychain is locked. It may hold the
   * database key, so it is never written over: new secrets stay in memory.
   */
  private locked = false;

  private constructor(
    private readonly file: string,
    private readonly vault: Vault,
    readonly protection: Protection,
  ) {}

  static async open(file: string, vault: Vault): Promise<SecretsService> {
    const protection = await vault.protection().catch(() => 'none' as const);
    const service = new SecretsService(file, vault, protection);
    await service.load();
    return service;
  }

  get openRouterKey(): string | null {
    return this.current.openRouterKey ?? null;
  }

  get localServerKey(): LocalServerKey | null {
    return this.current.localServerKey ?? null;
  }

  get emailToken(): string | null {
    return this.current.emailToken ?? null;
  }

  /** Kept in memory only where the system can't protect it. */
  async setEmailToken(token: string | null): Promise<void> {
    await this.set('emailToken', token, this.protection !== 'none');
  }

  /**
   * Made the first time, and only where the system protects it well. `canMake` is false while
   * data that an earlier key encrypted is still there: a new key would not open it.
   */
  async databaseKey({ canMake = true }: { canMake?: boolean } = {}): Promise<DatabaseKey> {
    if (this.locked) return { state: 'locked' };
    const known = this.current.databaseKey;
    if (known) return { state: 'key', key: known };
    if (!canMake) return { state: 'missing' };
    if (this.protection !== 'strong') return { state: 'none' };
    await this.set('databaseKey', randomBytes(32).toString('hex'), true);
    const made = this.current.databaseKey;
    return made ? { state: 'key', key: made } : { state: 'none' };
  }

  /** False when the OpenRouter key lives in memory only. */
  get saved(): boolean {
    return this.stored.openRouterKey !== undefined;
  }

  /** `session` means the key is forgotten when the app closes. */
  async setOpenRouterKey(
    key: string,
    options: { remember: boolean },
  ): Promise<'saved' | 'session'> {
    await this.set('openRouterKey', key, options.remember && this.protection !== 'none');
    return this.saved ? 'saved' : 'session';
  }

  async removeOpenRouterKey(): Promise<void> {
    await this.set('openRouterKey', null, false);
  }

  /** Saved only where the system can protect it well. */
  async setLocalServerKey(key: LocalServerKey | null): Promise<void> {
    await this.set('localServerKey', key, this.protection === 'strong');
  }

  private set<N extends SecretName>(
    name: N,
    value: NonNullable<Contents[N]> | null,
    save: boolean,
  ): Promise<void> {
    const change = this.lastChange.then(() => this.change(name, value, save));
    this.lastChange = change.catch(() => {});
    return change;
  }

  private async change<N extends SecretName>(
    name: N,
    value: NonNullable<Contents[N]> | null,
    save: boolean,
  ): Promise<void> {
    if (this.locked) {
      if (value === null) delete this.current[name];
      else this.current[name] = value;
      return;
    }
    const others = { ...this.stored };
    delete others[name];
    // An older key must not come back on the next launch, so it goes even when the new one isn't saved.
    await this.write(value !== null && save ? { ...others, [name]: value } : others);
    if (value === null) delete this.current[name];
    else this.current[name] = value;
  }

  private async load(): Promise<void> {
    let data: Buffer;
    try {
      data = await readFile(this.file);
    } catch (error) {
      // Only a file that isn't there means there are no secrets yet.
      if ((error as { code?: string }).code !== 'ENOENT') this.locked = true;
      return;
    }
    try {
      const { text, outdated } = await this.vault.decrypt(data);
      this.stored = contentsSchema.parse(JSON.parse(text));
      this.current = { ...this.stored };
      if (outdated) await this.write(this.stored);
    } catch {
      // The keychain may only be locked, so the file stays. The user can connect again.
      this.locked = true;
    }
  }

  private async write(contents: Contents): Promise<void> {
    if (Object.keys(contents).length === 0) {
      await rm(this.file, { force: true });
    } else {
      const data = await this.vault.encrypt(JSON.stringify(contents));
      // Written next to the real file first, so a crash can't leave half a file.
      const draft = `${this.file}.new`;
      await writeFile(draft, data, { mode: 0o600 });
      await rename(draft, this.file);
    }
    this.stored = contents;
  }
}
