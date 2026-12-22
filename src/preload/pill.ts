import { contextBridge, ipcRenderer } from 'electron';
// Types only: a sandboxed preload should stay small, and main checks everything anyway.
import type { IpcEventPayload } from '@shared/ipc-contract';

type Reply = { ok: true } | { ok: false; code: string };

/**
 * The floating pill's whole bridge: what Voice mode is doing, and Turn off. Nothing else of
 * Alex's IPC is reachable from this page.
 */
const pill = {
  onStatus(listener: (status: IpcEventPayload<'pill:status'>) => void): () => void {
    const forward = (_event: unknown, status: IpcEventPayload<'pill:status'>) => listener(status);
    ipcRenderer.on('pill:status', forward);
    return () => void ipcRenderer.off('pill:status', forward);
  },
  async turnOff(): Promise<void> {
    const reply = (await ipcRenderer.invoke('pill:turnOff')) as Reply;
    if (!reply.ok) throw new Error(reply.code);
  },
};

export type PillApi = typeof pill;

contextBridge.exposeInMainWorld('pill', pill);
