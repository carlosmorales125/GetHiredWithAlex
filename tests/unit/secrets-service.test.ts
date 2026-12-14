import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SecretsService, type Vault } from '../../src/main/services/secrets-service';

const KEY = 'sk-or-v1-0123456789abcdef';
const LOCAL = { address: 'http://localhost:8080/v1', key: 'local-secret' };
let file: string;
let dir: string;

/** Scrambles text the way a real vault does, so plain text in the file would be noticed. */
const vault = (overrides: Partial<Vault> = {}): Vault => ({
  protection: () => Promise.resolve('strong'),
  encrypt: (text) => Promise.resolve(Buffer.from(text).map((byte) => byte ^ 0x5a) as Buffer),
  decrypt: (data) =>
    Promise.resolve({
      text: Buffer.from(data.map((byte) => byte ^ 0x5a)).toString(),
      outdated: false,
    }),
  ...overrides,
});

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'alex secrets '));
  file = join(dir, 'secrets.bin');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('SecretsService', () => {
  it('starts empty and creates no file', async () => {
    const service = await SecretsService.open(file, vault());
    expect(service.openRouterKey).toBeNull();
    expect(existsSync(file)).toBe(false);
  });

  it('keeps the key encrypted on disk and reads it back', async () => {
    const first = await SecretsService.open(file, vault());
    expect(await first.setOpenRouterKey(KEY, { remember: true })).toBe('saved');
    expect(readFileSync(file).includes(KEY)).toBe(false);
    expect((await SecretsService.open(file, vault())).openRouterKey).toBe(KEY);
  });

  it('removes the key from memory and from disk', async () => {
    const service = await SecretsService.open(file, vault());
    await service.setOpenRouterKey(KEY, { remember: true });
    await service.removeOpenRouterKey();
    expect(service.openRouterKey).toBeNull();
    expect(existsSync(file)).toBe(false);
  });

  it('keeps the key in memory only when asked, dropping an older saved one', async () => {
    const service = await SecretsService.open(file, vault());
    await service.setOpenRouterKey('old', { remember: true });
    expect(await service.setOpenRouterKey(KEY, { remember: false })).toBe('session');
    expect(service.openRouterKey).toBe(KEY);
    expect(existsSync(file)).toBe(false);
  });

  it('never writes the key when the system cannot encrypt', async () => {
    const none = vault({ protection: () => Promise.resolve('none') });
    const service = await SecretsService.open(file, none);
    expect(await service.setOpenRouterKey(KEY, { remember: true })).toBe('session');
    expect(existsSync(file)).toBe(false);
  });

  it('starts without a key when the file cannot be read, and keeps the file', async () => {
    writeFileSync(file, 'damaged');
    const locked = vault({ decrypt: () => Promise.reject(new Error('locked')) });
    const service = await SecretsService.open(file, locked);
    expect(service.openRouterKey).toBeNull();
    expect(existsSync(file)).toBe(true);
    expect((await SecretsService.open(file, vault())).openRouterKey).toBeNull();
  });

  it('encrypts again when the system says its encryption is outdated', async () => {
    await (await SecretsService.open(file, vault())).setOpenRouterKey(KEY, { remember: true });
    let encrypted = 0;
    const rotated = vault({
      decrypt: async (data) => ({ ...(await vault().decrypt(data)), outdated: true }),
      encrypt: (text) => {
        encrypted += 1;
        return vault().encrypt(text);
      },
    });
    expect((await SecretsService.open(file, rotated)).openRouterKey).toBe(KEY);
    expect(encrypted).toBe(1);
  });

  it('keeps a local server key next to the OpenRouter key, and removes each on its own', async () => {
    const first = await SecretsService.open(file, vault());
    await first.setOpenRouterKey(KEY, { remember: true });
    await first.setLocalServerKey(LOCAL);
    expect(readFileSync(file).includes('local-secret')).toBe(false);

    const second = await SecretsService.open(file, vault());
    expect([second.openRouterKey, second.localServerKey]).toEqual([KEY, LOCAL]);
    await second.removeOpenRouterKey();

    const third = await SecretsService.open(file, vault());
    expect([third.openRouterKey, third.localServerKey]).toEqual([null, LOCAL]);
    await third.setLocalServerKey(null);
    expect(existsSync(file)).toBe(false);
  });

  it('does not save a session-only key when another key is saved', async () => {
    const first = await SecretsService.open(file, vault());
    await first.setOpenRouterKey(KEY, { remember: false });
    await first.setLocalServerKey(LOCAL);
    const second = await SecretsService.open(file, vault());
    expect([second.openRouterKey, second.localServerKey]).toEqual([null, LOCAL]);
  });

  it('keeps both keys when they are saved at the same time', async () => {
    const first = await SecretsService.open(file, vault());
    await Promise.all([
      first.setOpenRouterKey(KEY, { remember: true }),
      first.setLocalServerKey(LOCAL),
    ]);
    const second = await SecretsService.open(file, vault());
    expect([second.openRouterKey, second.localServerKey]).toEqual([KEY, LOCAL]);
  });

  it('keeps a local server key in memory when protection is weak', async () => {
    const weak = vault({ protection: () => Promise.resolve('weak') });
    const service = await SecretsService.open(file, weak);
    await service.setLocalServerKey(LOCAL);
    expect(service.localServerKey).toEqual(LOCAL);
    expect(existsSync(file)).toBe(false);
  });
});
