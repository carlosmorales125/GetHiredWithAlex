import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openRouterResultSchema, openRouterStatusSchema } from '@shared/openrouter';
import { OpenRouterService } from '../../src/main/services/openrouter-service';
import { GOOD_KEY, startOpenRouterStub, type OpenRouterStub } from '../fixtures/openrouter-server';

let stub: OpenRouterStub;
let key: string | null;
let opened: string[];
let onChange: ReturnType<typeof vi.fn<() => void>>;

function create(approve: (url: string) => unknown = (url) => stub.approve(url)) {
  return new OpenRouterService({
    baseUrl: stub.url,
    fetch,
    secrets: {
      get openRouterKey() {
        return key;
      },
      protection: 'strong',
      saved: true,
      setOpenRouterKey: (value) => {
        key = value;
        return Promise.resolve('saved');
      },
      removeOpenRouterKey: () => {
        key = null;
        return Promise.resolve();
      },
    },
    openBrowser: (url) => {
      opened.push(url);
      void approve(url);
      return Promise.resolve();
    },
    callbackPage: (outcome) => outcome,
    onChange,
  });
}

beforeEach(async () => {
  stub = await startOpenRouterStub();
  key = null;
  opened = [];
  onChange = vi.fn<() => void>();
});
afterEach(() => stub.close());

describe('OpenRouterService', () => {
  it('signs in and stores a key that works', async () => {
    const service = create();
    const result = await service.connect({ remember: true });
    expect(result).toMatchObject({
      ok: true,
      status: {
        connected: true,
        keyEnding: 'beef',
        account: { freeTier: true, usage: 1.25, freeRequests: { limit: 50, remaining: 47 } },
      },
    });
    expect(key).toBe(GOOD_KEY);
    expect(onChange).toHaveBeenCalled();
  });

  it('never returns the key', async () => {
    const service = create();
    const results = [
      await service.connect({ remember: true }),
      await service.saveKey({ key: GOOD_KEY, remember: true }),
      await service.check(),
      service.status(),
      await service.removeKey(),
    ];
    expect(JSON.stringify(results)).not.toContain(GOOD_KEY.slice(0, 20));
    for (const value of results) {
      const schema = 'ok' in value ? openRouterResultSchema : openRouterStatusSchema;
      expect(schema.safeParse(value).success).toBe(true);
    }
  });

  it('saves a pasted key only when it works', async () => {
    const service = create();
    expect(await service.saveKey({ key: 'sk-or-v1-wrong', remember: true })).toEqual({
      ok: false,
      reason: 'bad_key',
    });
    expect(key).toBeNull();
    expect(await service.saveKey({ key: `  ${GOOD_KEY}\n`, remember: true })).toMatchObject({
      ok: true,
    });
    expect(key).toBe(GOOD_KEY);
  });

  it('refuses text that could never be a key without sending it anywhere', async () => {
    const service = create();
    for (const text of ['my password', 'sk-abc\r\nX-Header: 1', 'ключ']) {
      expect(await service.saveKey({ key: text, remember: true })).toEqual({
        ok: false,
        reason: 'bad_key',
      });
    }
    expect(stub.requests).toEqual([]);
  });

  it('tells a broken service from a missing connection', async () => {
    stub.state.failWith = 500;
    const service = create();
    expect(await service.saveKey({ key: GOOD_KEY, remember: true })).toEqual({
      ok: false,
      reason: 'service',
    });
    await stub.close();
    expect(await service.saveKey({ key: GOOD_KEY, remember: true })).toEqual({
      ok: false,
      reason: 'offline',
    });
  });

  it('keeps the key when a check fails', async () => {
    key = GOOD_KEY;
    const service = create();
    stub.state.keys.clear();
    expect(await service.check()).toEqual({ ok: false, reason: 'bad_key' });
    expect(key).toBe(GOOD_KEY);
  });

  it('keeps the new key even if the account cannot be read right after signing in', async () => {
    const service = create(async (url) => {
      await stub.approve(url);
      stub.state.keys.clear();
    });
    stub.state.keys.clear();
    expect(await service.connect({ remember: true })).toMatchObject({
      ok: true,
      status: { connected: true, account: null },
    });
  });

  it('cancels one sign-in when another starts', async () => {
    const service = create(() => {});
    const first = service.connect({ remember: true });
    await vi.waitFor(() => expect(opened).toHaveLength(1));
    const second = service.connect({ remember: true });
    expect(await first).toEqual({ ok: false, reason: 'cancelled' });
    await vi.waitFor(() => expect(opened).toHaveLength(2));
    await stub.approve(opened[1]!);
    expect(await second).toMatchObject({ ok: true });
  });

  it('can be cancelled by the user', async () => {
    const service = create(() => {});
    const result = service.connect({ remember: true });
    await vi.waitFor(() => expect(opened).toHaveLength(1));
    service.cancelConnect();
    expect(await result).toEqual({ ok: false, reason: 'cancelled' });
    expect(key).toBeNull();
  });
});
