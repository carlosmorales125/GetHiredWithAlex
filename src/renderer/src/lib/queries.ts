import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';

const WORKER_STATUS = ['worker:status'];
const OPENROUTER_STATUS = ['openrouter:status'];
const MODELS = ['models:overview'];
const RUNS = ['harness:runs'];

export function useAppInfo() {
  return useQuery({ queryKey: ['app:info'], queryFn: () => window.api.app.info() });
}

export function useWorkerStatus() {
  return useQuery({ queryKey: WORKER_STATUS, queryFn: () => window.api.worker.status() });
}

export function useOpenRouterStatus() {
  return useQuery({ queryKey: OPENROUTER_STATUS, queryFn: () => window.api.openRouter.status() });
}

export function useModels() {
  return useQuery({ queryKey: MODELS, queryFn: () => window.api.models.overview() });
}

export function useRuns() {
  return useQuery({ queryKey: RUNS, queryFn: () => window.api.harness.runs() });
}

/** Saves settings. The screen updates when main confirms the change. */
export function useSaveSettings() {
  return useMutation({
    mutationFn: (patch: Parameters<typeof window.api.settings.set>[0]) =>
      window.api.settings.set(patch),
  });
}

export function useRefreshModels() {
  const client = useQueryClient();
  return useCallback(async () => {
    // The first load would otherwise be shared, and it may have begun before the change.
    await client.cancelQueries({ queryKey: MODELS });
    await client.invalidateQueries({ queryKey: MODELS });
  }, [client]);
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
export const useRunUpdates = () => useLiveUpdates(RUNS, window.api.harness.onChanged);

/** Settings and the OpenRouter connection both decide which models there are. */
export function useModelUpdates() {
  const refresh = useRefreshModels();
  useEffect(() => {
    const stops = [
      window.api.settings.onChanged(() => void refresh()),
      window.api.openRouter.onChanged(() => void refresh()),
    ];
    return () => stops.forEach((stop) => stop());
  }, [refresh]);
}
