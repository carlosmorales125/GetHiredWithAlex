import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RpcPeer, type Endpoint } from '@shared/rpc';
import {
  hostEvents,
  hostMethods,
  workerEvents,
  workerMethods,
  type Secrets,
  type WorkerStatus,
} from '@shared/worker-protocol';
import { WorkerHost, type WorkerProcess } from '../../src/main/services/worker-host';

/** A stand-in for the utility process. It speaks the real protocol over an in-memory port. */
class FakeProcess implements WorkerProcess {
  readonly endpoint: Endpoint;
  readonly secrets: Secrets[] = [];
  readonly peer;
  killed = false;
  hung = false;
  private readonly exitListeners: (() => void)[] = [];

  constructor() {
    let toHost: (m: unknown) => void = () => {};
    let toWorker: (m: unknown) => void = () => {};
    this.endpoint = {
      postMessage: (m) => queueMicrotask(() => !this.hung && toWorker(m)),
      onMessage: (cb) => {
        toHost = cb;
      },
    };
    this.peer = new RpcPeer(
      {
        postMessage: (m) => queueMicrotask(() => toHost(m)),
        onMessage: (cb) => {
          toWorker = cb;
        },
      },
      {
        serves: workerMethods,
        calls: hostMethods,
        emits: workerEvents,
        hears: hostEvents,
        handlers: {
          ping: () => ({ pid: 1 }),
          'secrets:set': (secrets) => {
            this.secrets.push(secrets);
          },
          shutdown: () => {
            queueMicrotask(() => this.exit());
          },
          'test:busy': () => {},
          'test:network': () => [],
          'harness:start': () => {},
          'harness:answer': () => {},
          'harness:resume': () => {},
          'harness:cancel': () => {},
          'harness:question': () => ({ question: null }),
          'harness:remove': () => {},
          'harness:prune': () => {},
          'harness:direct': () => {},
          'documents:read': () => ({ ok: true as const, text: '' }),
          'agent:closeBrowser': () => {},
          'voice:start': () => ({ ready: false, missing: [] }),
          'voice:stop': () => {},
          'voice:heard': () => {},
          'voice:mute': () => {},
          'voice:speak': () => ({ engine: 'text' as const, text: '' }),
          'voice:speakCancel': () => {},
        },
      },
    );
  }

  ready() {
    this.peer.emit('ready', {});
  }
  exit() {
    for (const listener of this.exitListeners) listener();
  }
  kill() {
    this.killed = true;
    this.exit();
  }
  onExit(cb: () => void) {
    this.exitListeners.push(cb);
  }
}

let processes: FakeProcess[];
let statuses: WorkerStatus[];
let host: WorkerHost;
let openRouterKey: string;
const latest = () => processes.at(-1)!;

beforeEach(async () => {
  vi.useFakeTimers();
  processes = [];
  statuses = [];
  openRouterKey = 'k';
  host = new WorkerHost({
    spawn: () => {
      const child = new FakeProcess();
      processes.push(child);
      return child;
    },
    handlers: {
      'page:read': () => ({ ok: false, problem: 'empty' }),
      'page:cancel': () => {},
      'pdf:export': () => ({ path: '/x.pdf' }),
      notify: () => {},
      'power:keepAwake': () => {},
      'external:open': () => {},
      'command:execute': () => ({ result: 'not_yet' }),
      'documents:forEdit': () => ({ ok: false, reason: 'busy' }),
      'documents:applyEdits': () => ({ ok: false, reason: 'busy' }),
    },
    secrets: () => ({ openRouterKey, localServerKey: null, databaseKey: null }),
    backoffMs: [100, 1000],
    healthIntervalMs: 5_000,
    healthTimeoutMs: 30_000,
    stableAfterMs: 60_000,
  });
  host.onStatus((s) => statuses.push(s));
  host.start();
  latest().ready();
  await vi.advanceTimersByTimeAsync(0);
});
afterEach(() => {
  vi.useRealTimers();
});

describe('WorkerHost', () => {
  it('runs once the worker is ready and has its secrets', () => {
    expect(host.status).toEqual({ state: 'running', restarts: 0 });
    expect(latest().secrets).toEqual([
      { openRouterKey: 'k', localServerKey: null, databaseKey: null },
    ]);
  });

  it('never puts secrets in the status it reports', () => {
    expect(JSON.stringify(statuses)).not.toContain('"k"');
  });

  it('sends events to a running worker, and drops them otherwise', async () => {
    const heard: number[] = [];
    latest().peer.on('voice:frames', ({ samples }) => heard.push(samples.length));
    host.emit('voice:frames', { samples: new Float32Array(1_600) });
    await vi.advanceTimersByTimeAsync(0);
    expect(heard).toEqual([1_600]);
    latest().exit();
    host.emit('voice:frames', { samples: new Float32Array(1_600) });
    await vi.advanceTimersByTimeAsync(0);
    expect(heard).toEqual([1_600]);
  });

  it('passes calls through', async () => {
    await expect(host.call('ping', undefined)).resolves.toEqual({ pid: 1 });
  });

  it('restarts after a crash and hands the secrets over again', async () => {
    latest().exit();
    expect(host.status).toEqual({ state: 'restarting', restarts: 1 });
    await expect(host.call('ping', undefined)).rejects.toMatchObject({ code: 'closed' });

    await vi.advanceTimersByTimeAsync(100);
    expect(processes).toHaveLength(2);
    latest().ready();
    await vi.advanceTimersByTimeAsync(0);
    expect(host.status).toEqual({ state: 'running', restarts: 1 });
    expect(latest().secrets).toHaveLength(1);
  });

  it('lets what the user asks for wait until the worker has started', async () => {
    latest().exit();
    const reading = host.callWhenReady('ping', undefined);
    await vi.advanceTimersByTimeAsync(100);
    latest().ready();
    await expect(reading).resolves.toEqual({ pid: 1 });
  });

  it('says when a worker that is still starting runs, and has nothing to wait for otherwise', async () => {
    expect(host.ready()).toBeNull();
    latest().exit();
    let runs = false;
    void host.ready()!.then(() => (runs = true));
    await vi.advanceTimersByTimeAsync(100);
    expect(runs).toBe(false);
    latest().ready();
    await vi.advanceTimersByTimeAsync(0);
    expect(runs).toBe(true);
  });

  it('does not wait for a worker that is stopped or never starts', async () => {
    latest().exit();
    const late = expect(host.callWhenReady('ping', undefined)).rejects.toMatchObject({
      code: 'closed',
    });
    await vi.advanceTimersByTimeAsync(15_000);
    await late;
    const stopped = expect(host.callWhenReady('ping', undefined)).rejects.toMatchObject({
      code: 'closed',
    });
    await host.stop();
    await stopped;
  });

  it('rejects calls that were waiting when the worker crashed', async () => {
    latest().hung = true;
    const call = host.call('ping', undefined);
    const outcome = expect(call).rejects.toMatchObject({ code: 'closed' });
    latest().exit();
    await outcome;
  });

  it('waits longer after each crash in a row, up to the longest delay', async () => {
    for (const delay of [100, 1000, 1000]) {
      const count = processes.length;
      latest().exit();
      await vi.advanceTimersByTimeAsync(delay - 1);
      expect(processes).toHaveLength(count);
      await vi.advanceTimersByTimeAsync(1);
      expect(processes).toHaveLength(count + 1);
    }
  });

  it('goes back to the shortest delay after running well for a while', async () => {
    latest().exit();
    await vi.advanceTimersByTimeAsync(100);
    latest().ready();
    await vi.advanceTimersByTimeAsync(60_000);
    latest().exit();
    await vi.advanceTimersByTimeAsync(100);
    expect(processes).toHaveLength(3);
  });

  it('puts up with a busy worker but kills one that stays silent', async () => {
    const child = latest();
    child.hung = true;
    await vi.advanceTimersByTimeAsync(20_000);
    expect(child.killed).toBe(false);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(child.killed).toBe(true);
    await vi.advanceTimersByTimeAsync(100);
    expect(processes).toHaveLength(2);
  });

  it('stops for good', async () => {
    const child = latest();
    const stopped = host.stop();
    await vi.advanceTimersByTimeAsync(0);
    await stopped;
    expect(child.killed).toBe(false);
    expect(host.status.state).toBe('stopped');
    await vi.advanceTimersByTimeAsync(60_000);
    expect(processes).toHaveLength(1);
  });

  it('kills a worker that ignores the request to stop', async () => {
    latest().hung = true;
    const stopped = host.stop();
    await vi.advanceTimersByTimeAsync(3_000);
    await stopped;
    expect(latest().killed).toBe(true);
  });

  it('does not restart when stopped during the wait', async () => {
    latest().exit();
    await host.stop();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(processes).toHaveLength(1);
  });

  it('restarts even when a status listener throws', async () => {
    host.onStatus(() => {
      throw new Error('window is gone');
    });
    latest().exit();
    await vi.advanceTimersByTimeAsync(100);
    expect(processes).toHaveLength(2);
  });

  it('hands over the secrets again when they change', async () => {
    void host.refreshSecrets();
    await vi.advanceTimersByTimeAsync(0);
    expect(latest().secrets).toHaveLength(2);
  });

  it('hands over a secret that changes while the first ones are on their way', async () => {
    latest().exit();
    await vi.advanceTimersByTimeAsync(100);
    latest().ready();
    // The worker said it is ready, and has the old key or is about to get it.
    while (latest().secrets.length === 0) await Promise.resolve();
    expect(host.status.state).not.toBe('running');
    openRouterKey = 'new';
    await host.refreshSecrets();
    await vi.advanceTimersByTimeAsync(0);
    expect(host.status.state).toBe('running');
    expect(latest().secrets.at(-1)?.openRouterKey).toBe('new');
  });

  it('waits for the next start to hand over secrets that change while it is down', async () => {
    latest().exit();
    await expect(host.refreshSecrets()).resolves.toBeUndefined();
  });
});
