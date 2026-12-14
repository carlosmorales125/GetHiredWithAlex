import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

const WORKER_STATUS = ['worker:status'];

export function useAppInfo() {
  return useQuery({ queryKey: ['app:info'], queryFn: () => window.api.app.info() });
}

export function useWorkerStatus() {
  return useQuery({ queryKey: WORKER_STATUS, queryFn: () => window.api.worker.status() });
}

/** Keeps the cached worker status current. Use once, near the top of the app. */
export function useWorkerStatusUpdates(): void {
  const client = useQueryClient();
  useEffect(
    () =>
      window.api.worker.onStatusChanged((status) => {
        void client.cancelQueries({ queryKey: WORKER_STATUS });
        client.setQueryData(WORKER_STATUS, status);
      }),
    [client],
  );
}
