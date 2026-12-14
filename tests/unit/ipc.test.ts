import { describe, expect, it, vi } from 'vitest';
import { RpcError } from '@shared/rpc';
import { createIpcRegistrar } from '../../src/main/ipc/register';

type Listener = (event: unknown, input: unknown) => Promise<unknown>;

function setup(trusted = true) {
  const listeners = new Map<string, Listener>();
  const handle = createIpcRegistrar(
    { handle: (channel: string, fn: Listener) => void listeners.set(channel, fn) } as never,
    () => trusted,
  );
  return { handle, send: (channel: string, input?: unknown) => listeners.get(channel)!({}, input) };
}

describe('createIpcRegistrar', () => {
  it('returns the handler result', async () => {
    const { handle, send } = setup();
    handle('app:ping', () => ({ roundTripMs: 3 }));
    await expect(send('app:ping')).resolves.toEqual({ ok: true, data: { roundTripMs: 3 } });
  });

  it('refuses bad input without running the handler', async () => {
    const { handle, send } = setup();
    const fn = vi.fn();
    handle('settings:set', fn);
    await expect(send('settings:set', { font_scale: 999 })).resolves.toEqual({
      ok: false,
      code: 'invalid',
    });
    expect(fn).not.toHaveBeenCalled();
  });

  it('refuses output that breaks the contract', async () => {
    const { handle, send } = setup();
    handle('app:ping', () => ({ roundTripMs: 'fast' }) as never);
    await expect(send('app:ping')).resolves.toEqual({ ok: false, code: 'invalid' });
  });

  it('refuses senders that are not the app', async () => {
    const { handle, send } = setup(false);
    const fn = vi.fn();
    handle('app:ping', fn);
    await expect(send('app:ping')).resolves.toEqual({ ok: false, code: 'forbidden' });
    expect(fn).not.toHaveBeenCalled();
  });

  it('hides error details but keeps known codes', async () => {
    const { handle, send } = setup();
    handle('app:ping', () => {
      throw new Error('sk-or-secret');
    });
    await expect(send('app:ping')).resolves.toEqual({ ok: false, code: 'failed' });
    handle('app:info', () => {
      throw new RpcError('closed');
    });
    await expect(send('app:info')).resolves.toEqual({ ok: false, code: 'closed' });
  });
});
