import type { IpcMain, IpcMainInvokeEvent } from 'electron';
import { ipcContract, type IpcChannel, type IpcInput, type IpcOutput } from '@shared/ipc-contract';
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
