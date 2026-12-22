import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { RpcError, RpcPeer, type Endpoint } from '@shared/rpc';
import { hostEvents } from '@shared/worker-protocol';

function connectedEndpoints(): [Endpoint, Endpoint] {
  const listeners: [(m: unknown) => void, (m: unknown) => void] = [() => {}, () => {}];
  const side = (me: 0 | 1): Endpoint => ({
    postMessage: (m) => queueMicrotask(() => listeners[me === 0 ? 1 : 0](structuredClone(m))),
    onMessage: (cb) => {
      listeners[me] = cb;
    },
  });
  return [side(0), side(1)];
}

const math = {
  double: { input: z.object({ n: z.number() }), output: z.number() },
};
const events = { tick: z.object({ n: z.number() }) };

function pair(double: (i: { n: number }) => unknown = ({ n }) => n * 2) {
  const [a, b] = connectedEndpoints();
  const client = new RpcPeer(a, {
    calls: math,
    serves: {},
    handlers: {},
    emits: {},
    hears: events,
  });
  const server = new RpcPeer(b, {
    calls: {},
    serves: math,
    handlers: { double: double as (i: { n: number }) => number },
    emits: events,
    hears: {},
  });
  return { client, server, a, b };
}

describe('RpcPeer', () => {
  it('answers requests', async () => {
    await expect(pair().client.call('double', { n: 4 })).resolves.toBe(8);
  });

  it('refuses to send invalid input', async () => {
    const { client } = pair();
    await expect(client.call('double', { n: 'x' as never })).rejects.toMatchObject({
      code: 'invalid',
    });
  });

  it('checks input again on the receiving side', async () => {
    const handler = vi.fn();
    const { a, b } = pair(handler);
    const replies: unknown[] = [];
    a.onMessage((m) => replies.push(m));
    a.postMessage({ kind: 'request', id: 1, method: 'double', input: { n: 'x' } });
    await vi.waitFor(() => expect(replies).toHaveLength(1));
    expect(replies[0]).toMatchObject({ kind: 'failure', id: 1, code: 'invalid' });
    expect(handler).not.toHaveBeenCalled();
    void b;
  });

  it('rejects an answer that breaks the contract', async () => {
    await expect(pair(() => 'eight').client.call('double', { n: 4 })).rejects.toMatchObject({
      code: 'invalid',
    });
  });

  it('never passes a raw error message across, since it may hold private data', async () => {
    const { client } = pair(() => {
      throw new Error('key sk-or-secret');
    });
    const error = await client.call('double', { n: 1 }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(RpcError);
    expect((error as RpcError).code).toBe('failed');
    expect(String(error)).not.toContain('sk-or-secret');
  });

  it('reports unknown methods, including inherited object names', async () => {
    const { a } = pair();
    const replies: unknown[] = [];
    a.onMessage((m) => replies.push(m));
    a.postMessage({ kind: 'request', id: 1, method: 'toString', input: {} });
    await vi.waitFor(() => expect(replies).toHaveLength(1));
    expect(replies[0]).toMatchObject({ code: 'unknown_method' });
  });

  it('times out', async () => {
    const { client } = pair(() => new Promise(() => {}));
    await expect(client.call('double', { n: 1 }, { timeoutMs: 5 })).rejects.toMatchObject({
      code: 'timeout',
    });
  });

  it('rejects waiting calls when closed', async () => {
    const { client } = pair(() => new Promise(() => {}));
    const call = client.call('double', { n: 1 });
    client.close();
    await expect(call).rejects.toMatchObject({ code: 'closed' });
    await expect(client.call('double', { n: 1 })).rejects.toMatchObject({ code: 'closed' });
  });

  it('delivers valid events and drops broken ones', async () => {
    const { client, server, b } = pair();
    const heard = vi.fn();
    client.on('tick', heard);
    b.postMessage({ kind: 'event', event: 'tick', payload: { n: 'x' } });
    b.postMessage('garbage');
    server.emit('tick', { n: 1 });
    await vi.waitFor(() => expect(heard).toHaveBeenCalledExactlyOnceWith({ n: 1 }));
  });

  it('carries microphone frames from main to the worker, at most a second at a time', async () => {
    const [a, b] = connectedEndpoints();
    const host = new RpcPeer(a, {
      calls: {},
      serves: {},
      handlers: {},
      emits: hostEvents,
      hears: {},
    });
    const worker = new RpcPeer(b, {
      calls: {},
      serves: {},
      handlers: {},
      emits: {},
      hears: hostEvents,
    });
    const heard = vi.fn();
    worker.on('voice:frames', heard);
    a.postMessage({
      kind: 'event',
      event: 'voice:frames',
      payload: { samples: new Float32Array(16_001) },
    });
    a.postMessage({ kind: 'event', event: 'voice:frames', payload: { samples: [0.1, 0.2] } });
    host.emit('voice:frames', { samples: Float32Array.of(0.25, -0.5) });
    await vi.waitFor(() => expect(heard).toHaveBeenCalledTimes(1));
    const [{ samples }] = heard.mock.calls[0] as [{ samples: Float32Array }];
    expect(samples).toBeInstanceOf(Float32Array);
    expect([...samples]).toEqual([0.25, -0.5]);
  });
});
