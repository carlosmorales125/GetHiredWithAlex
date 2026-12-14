import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { z } from 'zod';
import type { Protection } from '@shared/openrouter';

/** The operating system's encryption. See electron-vault.ts. */
export interface Vault {
  protection(): Promise<Protection>;
  encrypt(text: string): Promise<Buffer>;
  /** `outdated` asks for the text to be encrypted again. */
  decrypt(data: Buffer): Promise<{ text: string; outdated: boolean }>;
}

const contentsSchema = z.object({ openRouterKey: z.string().min(1) });

/**
 * The only place secrets are kept. They are encrypted on disk, and never logged or sent to the
 * interface.
 */
export class SecretsService {
  private key: string | null = null;
  private onDisk = false;

  private constructor(
    private readonly file: string,
    private readonly vault: Vault,
    readonly protection: Protection,
  ) {}

  static async open(file: string, vault: Vault): Promise<SecretsService> {
    const service = new SecretsService(
      file,
      vault,
      await vault.protection().catch(() => 'none' as const),
    );
    await service.load();
    return service;
  }

  get openRouterKey(): string | null {
    return this.key;
  }

  /** False when the key lives in memory only. */
  get saved(): boolean {
    return this.onDisk;
  }

  /** `session` means the key is forgotten when the app closes. */
  async setOpenRouterKey(
    key: string,
    options: { remember: boolean },
  ): Promise<'saved' | 'session'> {
    if (options.remember && this.protection !== 'none') {
      await this.save(key);
    } else {
      // An older key must not come back on the next launch.
      await this.deleteFile();
    }
    this.key = key;
    return this.onDisk ? 'saved' : 'session';
  }

  async removeOpenRouterKey(): Promise<void> {
    await this.deleteFile();
    this.key = null;
  }

  private async load(): Promise<void> {
    const data = await readFile(this.file).catch(() => null);
    if (!data) return;
    try {
      const { text, outdated } = await this.vault.decrypt(data);
      this.key = contentsSchema.parse(JSON.parse(text)).openRouterKey;
      this.onDisk = true;
      if (outdated) await this.save(this.key);
    } catch {
      // The keychain may only be locked, so the file stays. The user can connect again.
    }
  }

  private async save(key: string): Promise<void> {
    const data = await this.vault.encrypt(JSON.stringify({ openRouterKey: key }));
    // Written next to the real file first, so a crash can't leave half a file.
    const draft = `${this.file}.new`;
    await writeFile(draft, data, { mode: 0o600 });
    await rename(draft, this.file);
    this.onDisk = true;
  }

  private async deleteFile(): Promise<void> {
    await rm(this.file, { force: true });
    this.onDisk = false;
  }
}
