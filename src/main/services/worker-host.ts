import type { z } from 'zod';
import { RpcError, RpcPeer, type Endpoint, type Handlers } from '@shared/rpc';
import { harnessEvents, type HarnessEvent } from '@shared/harness';
import {
  hostEvents,
  hostMethods,
  voiceEvents,
  workerEvents,
  workerMethods,
  type Secrets,
  type WorkerStatus,
} from '@shared/worker-protocol';

export interface WorkerProcess {
  endpoint: Endpoint;
  kill(): void;
  onExit(listener: () => void): void;
}

interface Options {
  spawn: () => WorkerProcess;
  handlers: Handlers<typeof hostMethods>;
  /** Read again for every new process, so a restarted worker gets the current keys. */
  secrets: () => Secrets;
  /** Wait before each restart in a row. The last value repeats. */
  backoffMs?: number[];
  healthIntervalMs?: number;
  /** How long the worker may stay silent. Generous, because native calls can block it for a while. */
  healthTimeoutMs?: number;
  /** After running this long, a crash counts as the first one again. */
  stableAfterMs?: number;
}

type Peer = RpcPeer<
  typeof workerMethods,
  typeof hostMethods,
  typeof hostEvents,
  typeof workerEvents
>;
type WorkerCall = Peer['call'];

/** What the worker's VoiceService tells main: transcripts, speech starting and ending, failures. */
export type VoiceWorkerEvent = {
  [K in keyof typeof voiceEvents]: { type: K; payload: z.infer<(typeof voiceEvents)[K]> };
}[keyof typeof voiceEvents];

const SHUTDOWN_TIMEOUT_MS = 2_000;
/** How long something the user asked for waits for the worker to start. */
const START_WAIT_MS = 15_000;

/** Starts the harness worker, watches it, and restarts it when it crashes or hangs. */
export class WorkerHost {
  status: WorkerStatus = { state: 'stopped', restarts: 0 };

  private peer: Peer | null = null;
  private child: WorkerProcess | null = null;
  private crashesInARow = 0;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly harnessListeners = new Set<(event: HarnessEvent) => void>();
  /** The worker that was sent its first secrets, whether or not it has them yet. */
  private welcomed: Peer | null = null;
  private readonly voiceListeners = new Set<(event: VoiceWorkerEvent) => void>();
  private readonly listeners = new Set<(status: WorkerStatus) => void>();
  private readonly options: Required<Options>;

  constructor(options: Options) {
    this.options = {
      backoffMs: [250, 1_000, 3_000, 10_000],
      healthIntervalMs: 5_000,
      healthTimeoutMs: 30_000,
      stableAfterMs: 60_000,
      ...options,
    };
  }

  onStatus(listener: (status: WorkerStatus) => void): void {
    this.listeners.add(listener);
  }

  onHarnessEvent(listener: (event: HarnessEvent) => void): void {
    this.harnessListeners.add(listener);
  }

  onVoiceEvent(listener: (event: VoiceWorkerEvent) => void): void {
    this.voiceListeners.add(listener);
  }

  start(): void {
    this.setState('starting');
    this.launch();
  }

  /** Rejects with the code `closed` when the worker isn't running. */
  call: WorkerCall = (method, input, options) => {
    if (!this.peer || this.status.state !== 'running') {
      return Promise.reject(new RpcError('closed'));
    }
    return this.peer.call(method, input, options);
  };

  /**
   * Like `call`, for something the user just asked for: waits for a worker that is still starting,
   * as in the moment after the window opens. Rejects with `closed` when it takes too long.
   */
  callWhenReady: WorkerCall = async (method, input, options) => {
    await this.ready();
    return this.call(method, input, options);
  };

  /** Resolves once a worker that is still starting runs, or took too long. Null when there is nothing to wait for. */
  ready(): Promise<void> | null {
    const { state } = this.status;
    return state === 'starting' || state === 'restarting' ? this.settled() : null;
  }

  /** Resolves once the worker runs, was stopped, or had long enough to start. */
  private settled(): Promise<void> {
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        this.listeners.delete(listener);
        resolve();
      };
      const listener = ({ state }: WorkerStatus) => {
        if (state === 'running' || state === 'stopped') done();
      };
      // Not one of the host's own timers, which a crash clears.
      const timer = setTimeout(done, START_WAIT_MS);
      this.listeners.add(listener);
    });
  }

  /** Sends an event to the worker; dropped while it isn't running. */
  emit<K extends keyof typeof hostEvents>(
    event: K,
    payload: z.infer<(typeof hostEvents)[K]>,
  ): void {
    if (!this.peer || this.status.state !== 'running') return;
    this.peer.emit(event, payload);
  }

  /**
   * Call after a secret changes. Resolves once the worker has the new ones (or was restarted for
   * lack of them). One that isn't ready yet gets them when it is. One that is ready but not
   * running yet was already sent the old ones, so it needs the new ones too.
   */
  async refreshSecrets(): Promise<void> {
    if (!this.peer || !this.child || this.peer !== this.welcomed) return;
    if (this.status.state === 'stopped') return;
    await this.sendSecrets(this.child, this.peer);
  }

  async stop(): Promise<void> {
    const { child, peer } = this;
    this.clearTimers();
    this.setState('stopped');
    if (!child || !peer) return;

    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        child.kill();
        resolve();
      }, SHUTDOWN_TIMEOUT_MS);
      child.onExit(() => {
        clearTimeout(timer);
        resolve();
      });
      peer.call('shutdown', undefined).catch(() => {});
    });
    peer.close();
    this.child = null;
    this.peer = null;
  }

  private launch(): void {
    let child: WorkerProcess;
    try {
      child = this.options.spawn();
    } catch {
      this.scheduleRestart();
      return;
    }
    const peer: Peer = new RpcPeer(child.endpoint, {
      calls: workerMethods,
      serves: hostMethods,
      handlers: this.options.handlers,
      emits: hostEvents,
      hears: workerEvents,
    });
    this.child = child;
    this.peer = peer;

    child.onExit(() => {
      peer.close();
      if (this.child !== child) return;
      this.child = null;
      this.peer = null;
      this.clearTimers();
      if (this.status.state !== 'stopped') this.scheduleRestart();
    });
    peer.on('ready', () => void this.welcome(child, peer));
    for (const type of Object.keys(harnessEvents) as HarnessEvent['type'][]) {
      peer.on(type, (payload) => {
        for (const listener of this.harnessListeners) listener({ type, payload } as HarnessEvent);
      });
    }
    for (const type of Object.keys(voiceEvents) as VoiceWorkerEvent['type'][]) {
      peer.on(type, (payload) => {
        for (const listener of this.voiceListeners) {
          listener({ type, payload } as VoiceWorkerEvent);
        }
      });
    }
    this.checkHealth(child, peer);
  }

  private async welcome(child: WorkerProcess, peer: Peer): Promise<void> {
    this.welcomed = peer;
    if (!(await this.sendSecrets(child, peer))) return;
    if (this.peer !== peer || this.status.state === 'stopped') return;
    this.setState('running');
    this.after(this.options.stableAfterMs, () => {
      this.crashesInARow = 0;
    });
  }

  /** A worker must not go on with old secrets, so it is restarted when it can't take new ones. */
  private async sendSecrets(child: WorkerProcess, peer: Peer): Promise<boolean> {
    try {
      await peer.call('secrets:set', this.options.secrets());
      return true;
    } catch (error) {
      if (!(error instanceof RpcError && error.code === 'closed')) child.kill();
      return false;
    }
  }

  /** Also catches a worker that never gets as far as `ready`. */
  private checkHealth(child: WorkerProcess, peer: Peer): void {
    peer.call('ping', undefined, { timeoutMs: this.options.healthTimeoutMs }).then(
      () => {
        if (this.peer !== peer || this.status.state === 'stopped') return;
        this.after(this.options.healthIntervalMs, () => this.checkHealth(child, peer));
      },
      (error: unknown) => {
        if (error instanceof RpcError && error.code === 'closed') return;
        if (this.peer === peer && this.status.state !== 'stopped') child.kill();
      },
    );
  }

  private scheduleRestart(): void {
    const { backoffMs } = this.options;
    const delay = backoffMs[Math.min(this.crashesInARow, backoffMs.length - 1)] ?? 0;
    this.crashesInARow += 1;
    this.status = { ...this.status, restarts: this.status.restarts + 1 };
    this.setState('restarting');
    this.after(delay, () => this.launch());
  }

  private setState(state: WorkerStatus['state']): void {
    this.status = { ...this.status, state };
    for (const listener of this.listeners) {
      try {
        listener(this.status);
      } catch {
        // A listener's problem must not stop the worker from being restarted.
      }
    }
  }

  private after(ms: number, run: () => void): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
  }

  private clearTimers(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }
}
