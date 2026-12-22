import type { IpcMain, IpcMainEvent, IpcMainInvokeEvent } from 'electron';
import {
  ipcContract,
  ipcSends,
  type IpcChannel,
  type IpcInput,
  type IpcOutput,
  type IpcSend,
  type IpcSendPayload,
} from '@shared/ipc-contract';
import { RpcError, type ErrorCode } from '@shared/rpc';

/** Errors travel as codes, because their messages may hold private data. */
export type IpcReply = { ok: true; data: unknown } | { ok: false; code: ErrorCode };

/**
 * Returns the only function that should register IPC handlers. It checks who is asking, then the
 * input, then the output.
 */
export function createIpcRegistrar(
  ipcMain: Pick<IpcMain, 'handle'>,
  isTrustedSender: (event: IpcMainInvokeEvent) => boolean,
) {
  return function handle<C extends IpcChannel>(
    channel: C,
    handler: (
      input: IpcInput<C>,
      event: IpcMainInvokeEvent,
    ) => IpcOutput<C> | Promise<IpcOutput<C>>,
  ): void {
    const contract = ipcContract[channel];
    ipcMain.handle(channel, async (event, rawInput: unknown): Promise<IpcReply> => {
      if (!isTrustedSender(event)) return { ok: false, code: 'forbidden' };
      const input = contract.input.safeParse(rawInput);
      if (!input.success) return { ok: false, code: 'invalid' };
      try {
        const output = contract.output.safeParse(await handler(input.data as IpcInput<C>, event));
        return output.success ? { ok: true, data: output.data } : { ok: false, code: 'invalid' };
      } catch (error) {
        return { ok: false, code: error instanceof RpcError ? error.code : 'failed' };
      }
    });
  };
}

export type HandleIpc = ReturnType<typeof createIpcRegistrar>;

/**
 * Like `createIpcRegistrar`, for messages that need no answer (`ipcRenderer.send`). A message from
 * anyone else, or that doesn't match its schema, is dropped without a word.
 */
export function createSendRegistrar(
  ipcMain: Pick<IpcMain, 'on'>,
  isTrustedSender: (event: IpcMainEvent) => boolean,
) {
  return function on<S extends IpcSend>(
    channel: S,
    listener: (payload: IpcSendPayload<S>, event: IpcMainEvent) => void,
  ): void {
    const schema = ipcSends[channel];
    ipcMain.on(channel, (event, raw: unknown) => {
      if (!isTrustedSender(event)) return;
      const payload = schema.safeParse(raw);
      if (!payload.success) return;
      try {
        listener(payload.data as IpcSendPayload<S>, event);
      } catch {
        console.warn(`A ${channel} message failed`);
      }
    });
  };
}

export type OnIpcSend = ReturnType<typeof createSendRegistrar>;
