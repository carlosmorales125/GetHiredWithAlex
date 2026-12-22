import { z } from 'zod';

/** One end of a message channel, whatever the platform calls it. */
export interface Endpoint {
  postMessage(message: unknown): void;
  onMessage(listener: (message: unknown) => void): void;
}

export type Methods = Record<string, { input: z.ZodType; output: z.ZodType }>;
export type Events = Record<string, z.ZodType>;

type Input<M extends Methods, K extends keyof M> = z.infer<M[K]['input']>;
type Output<M extends Methods, K extends keyof M> = z.infer<M[K]['output']>;

export type Handlers<M extends Methods> = {
  [K in keyof M]: (input: Input<M, K>) => Output<M, K> | Promise<Output<M, K>>;
};

export const errorCodeSchema = z.enum([
  /** Data broke the contract. */
  'invalid',
  /** The other side threw. */
  'failed',
  'timeout',
  /** The other side is gone. */
  'closed',
  'unknown_method',
  'forbidden',
  /** The Voice mode shortcut is one Alex's menu or another app already uses. */
  'shortcut_taken',
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** Carries only a code: the original message may hold private data and must not travel. */
export class RpcError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
    this.name = 'RpcError';
  }
}

const messageSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('request'), id: z.number(), method: z.string(), input: z.unknown() }),
  z.object({ kind: z.literal('success'), id: z.number(), output: z.unknown() }),
  z.object({ kind: z.literal('failure'), id: z.number(), code: errorCodeSchema }),
  z.object({ kind: z.literal('event'), event: z.string(), payload: z.unknown() }),
]);
type Message = z.infer<typeof messageSchema>;

interface Pending {
  method: string;
  resolve: (output: unknown) => void;
  reject: (error: RpcError) => void;
  timer: ReturnType<typeof setTimeout> | undefined;
}

/** Two-way typed calls and events over a message channel. Both sides check everything with zod. */
export class RpcPeer<
  Calls extends Methods,
  Serves extends Methods,
  Emits extends Events,
  Hears extends Events,
> {
  private nextId = 1;
  private closed = false;
  private readonly pending = new Map<number, Pending>();
  private readonly listeners = new Map<string, Set<(payload: unknown) => void>>();

  constructor(
    private readonly endpoint: Endpoint,
    private readonly contract: {
      calls: Calls;
      serves: Serves;
      handlers: Handlers<Serves>;
      emits: Emits;
      hears: Hears;
    },
  ) {
    endpoint.onMessage((raw) => {
      const message = messageSchema.safeParse(raw);
      if (message.success && !this.closed) void this.receive(message.data);
    });
  }

  call<K extends keyof Calls & string>(
    method: K,
    input: Input<Calls, K>,
    options: { timeoutMs?: number } = {},
  ): Promise<Output<Calls, K>> {
    return new Promise((resolve, reject) => {
      if (this.closed) return reject(new RpcError('closed'));
      const parsed = this.contract.calls[method]!.input.safeParse(input);
      if (!parsed.success) return reject(new RpcError('invalid'));

      const id = this.nextId++;
      const timer =
        options.timeoutMs === undefined
          ? undefined
          : setTimeout(() => this.settle(id)?.reject(new RpcError('timeout')), options.timeoutMs);
      this.pending.set(id, { method, resolve: resolve as Pending['resolve'], reject, timer });
      this.send({ kind: 'request', id, method, input: parsed.data });
    });
  }

  emit<K extends keyof Emits & string>(event: K, payload: z.infer<Emits[K]>): void {
    if (this.closed) return;
    this.send({ kind: 'event', event, payload: this.contract.emits[event]!.parse(payload) });
  }

  on<K extends keyof Hears & string>(
    event: K,
    listener: (payload: z.infer<Hears[K]>) => void,
  ): void {
    const listeners = this.listeners.get(event) ?? new Set();
    listeners.add(listener as (payload: unknown) => void);
    this.listeners.set(event, listeners);
  }

  /** Call when the other side is gone. Every waiting call is rejected. */
  close(): void {
    this.closed = true;
    for (const id of [...this.pending.keys()]) this.settle(id)?.reject(new RpcError('closed'));
  }

  private send(message: Message): void {
    this.endpoint.postMessage(message);
  }

  private settle(id: number): Pending | undefined {
    const call = this.pending.get(id);
    if (call) clearTimeout(call.timer);
    this.pending.delete(id);
    return call;
  }

  private async receive(message: Message): Promise<void> {
    switch (message.kind) {
      case 'request': {
        const reply = await this.serve(message.method, message.input);
        if (!this.closed) this.send({ id: message.id, ...reply });
        return;
      }
      case 'success': {
        const call = this.settle(message.id);
        if (!call) return;
        const output = this.contract.calls[call.method]!.output.safeParse(message.output);
        if (output.success) call.resolve(output.data);
        else call.reject(new RpcError('invalid'));
        return;
      }
      case 'failure':
        this.settle(message.id)?.reject(new RpcError(message.code));
        return;
      case 'event': {
        if (!Object.hasOwn(this.contract.hears, message.event)) return;
        const payload = this.contract.hears[message.event]!.safeParse(message.payload);
        if (!payload.success) return;
        for (const listener of this.listeners.get(message.event) ?? []) listener(payload.data);
      }
    }
  }

  private async serve(method: string, rawInput: unknown) {
    const failure = (code: ErrorCode) => ({ kind: 'failure', code }) as const;
    if (!Object.hasOwn(this.contract.serves, method)) return failure('unknown_method');
    const input = this.contract.serves[method]!.input.safeParse(rawInput);
    if (!input.success) return failure('invalid');
    try {
      const output: unknown = await this.contract.handlers[method]!(input.data as never);
      return { kind: 'success', output } as const;
    } catch (error) {
      return failure(error instanceof RpcError ? error.code : 'failed');
    }
  }
}
