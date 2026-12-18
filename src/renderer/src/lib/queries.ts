import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import type { PersonalItem } from '@shared/personal';

const WORKER_STATUS = ['worker:status'];
const OPENROUTER_STATUS = ['openrouter:status'];
const MODELS = ['models:overview'];
const RUNS = ['harness:runs'];
const RESUMES = ['resumes:list'];
const JOBS = ['jobs:list'];
const APPLICATIONS = ['applications:list'];
const LETTERS = ['letters:list'];
const PERSONAL = ['personal:list'];
const ANSWERS = ['answers:list'];
const QUEUE = ['queue:get'];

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

export function useResumes() {
  return useQuery({ queryKey: RESUMES, queryFn: () => window.api.resumes.list() });
}

/** One resume as it was saved. Always read again, because the editor doesn't change this copy. */
export function useResume(id: string) {
  return useQuery({
    queryKey: ['resumes:get', id],
    queryFn: () => window.api.resumes.get(id),
    gcTime: 0,
  });
}

export function useLetters() {
  return useQuery({ queryKey: LETTERS, queryFn: () => window.api.letters.list() });
}

export function usePersonal() {
  return useQuery({
    queryKey: PERSONAL,
    // Main checked each item against the schema of its kind.
    queryFn: async () => (await window.api.personal.list()) as PersonalItem[],
  });
}

export function useAnswers() {
  return useQuery({ queryKey: ANSWERS, queryFn: () => window.api.answers.list() });
}

export function useJobs() {
  return useQuery({ queryKey: JOBS, queryFn: () => window.api.jobs.list() });
}

export function useQueue() {
  return useQuery({ queryKey: QUEUE, queryFn: () => window.api.queue.get() });
}

export function useApplications() {
  return useQuery({ queryKey: APPLICATIONS, queryFn: () => window.api.applications.list() });
}

/** One job as it was saved. Always read again, like a resume. */
export function useJob(id: string) {
  return useQuery({
    queryKey: ['jobs:get', id],
    queryFn: () => window.api.jobs.get(id),
    gcTime: 0,
  });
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
export const useResumeUpdates = () => useLiveUpdates(RESUMES, window.api.resumes.onChanged);
export const useLetterUpdates = () => useLiveUpdates(LETTERS, window.api.letters.onChanged);
export const usePersonalUpdates = () => useLiveUpdates(PERSONAL, window.api.personal.onChanged);
export const useAnswerUpdates = () => useLiveUpdates(ANSWERS, window.api.answers.onChanged);
export const useJobUpdates = () => useLiveUpdates(JOBS, window.api.jobs.onChanged);
export const useApplicationUpdates = () =>
  useLiveUpdates(APPLICATIONS, window.api.applications.onChanged);
export const useRunUpdates = () => useLiveUpdates(RUNS, window.api.harness.onChanged);
export const useQueueUpdates = () => useLiveUpdates(QUEUE, window.api.queue.onChanged);
const UPDATES = ['updates:status'];
export const useUpdateUpdates = () => useLiveUpdates(UPDATES, window.api.updates.onChanged);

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

/** Every saved version of an application's documents. */
export function useDocuments(id: string, round: number) {
  return useQuery({
    queryKey: ['applications:documents', id, round],
    queryFn: () => window.api.applications.documents(id),
    gcTime: 0,
  });
}

/** The versions of the User Agreement and Privacy Policy this build ships. */
export function useLegalStatus() {
  return useQuery({
    queryKey: ['legal:status'],
    queryFn: () => window.api.legal.status(),
    staleTime: Infinity,
  });
}

/** Which "Support Alex" tip links exist. */
export function useSupportInfo() {
  return useQuery({
    queryKey: ['support:info'],
    queryFn: () => window.api.support.info(),
    staleTime: Infinity,
  });
}
