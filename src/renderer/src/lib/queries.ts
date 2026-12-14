import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

const WORKER_STATUS = ['worker:status'];
const OPENROUTER_STATUS = ['openrouter:status'];

export function useAppInfo() {
  return useQuery({ queryKey: ['app:info'], queryFn: () => window.api.app.info() });
}

export function useWorkerStatus() {
  return useQuery({ queryKey: WORKER_STATUS, queryFn: () => window.api.worker.status() });
}

export function useOpenRouterStatus() {
  return useQuery({ queryKey: OPENROUTER_STATUS, queryFn: () => window.api.openRouter.status() });
}

/** Keeps a cached answer current with what main sends. */
function useLiveUpdates<T>(key: string[], subscribe: (listener: (value: T) => void) => () => void) {
  const client = useQueryClient();
  useEffect(
    () =>
      subscribe((value) => {
        // An answer already on its way would be older than this one.
        void client.cancelQueries({ queryKey: key });
        client.setQueryData(key, value);
      }),
    [client, key, subscribe],
  );
}

/** Use each of these once, near the top of the app. */
export const useWorkerStatusUpdates = () =>
  useLiveUpdates(WORKER_STATUS, window.api.worker.onStatusChanged);
export const useOpenRouterUpdates = () =>
  useLiveUpdates(OPENROUTER_STATUS, window.api.openRouter.onChanged);
