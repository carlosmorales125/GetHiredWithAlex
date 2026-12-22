import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { VoiceModelStatus, VoiceStatus } from '@shared/voice-ipc';
import { useVoiceUiShown } from './voice-mode-button';

const STATUS = ['voice:getStatus'];
const MODELS = ['voiceModels:list'];
const OFF: VoiceStatus = { phase: 'off', cloud: false, missing: [], heard: null, problem: null };

/** Where Voice mode is (listening, hearing, thinking…), kept current with what main sends. */
export function useVoiceStatus(): VoiceStatus {
  const shown = useVoiceUiShown();
  const client = useQueryClient();
  // Main answers only while the voice interface shows.
  const { data } = useQuery({
    queryKey: STATUS,
    queryFn: () => window.api.voice.status(),
    enabled: shown,
  });
  useEffect(() => {
    if (!shown) return;
    return window.api.voice.onStatus((status) => {
      void client.cancelQueries({ queryKey: STATUS });
      client.setQueryData(STATUS, status);
    });
  }, [client, shown]);
  return (shown && data) || OFF;
}

/** How much of these models is on disk, 0 to 1; null when nothing of them downloads. */
export function downloadedShare(
  models: readonly VoiceModelStatus[],
  ids: readonly string[],
): number | null {
  const wanted = models.filter((model) => ids.includes(model.id));
  const total = wanted.reduce((sum, model) => sum + model.bytes, 0);
  if (total === 0 || !wanted.some((model) => model.state === 'downloading')) return null;
  const received = wanted.reduce(
    (sum, model) =>
      sum +
      (model.state === 'ready' || model.state === 'bundled' ? model.bytes : (model.received ?? 0)),
    0,
  );
  return Math.min(1, received / total);
}

/** The download progress of the models Alex still needs before it can listen. */
export function useMissingModelsProgress(missing: readonly string[]): number | null {
  const client = useQueryClient();
  const wanted = missing.length > 0;
  const { data } = useQuery({
    queryKey: MODELS,
    queryFn: () => window.api.voiceModels.list(),
    enabled: wanted,
    // Changes went unheard while nothing was missing.
    staleTime: 0,
  });
  useEffect(() => {
    if (!wanted) return;
    return window.api.voiceModels.onChanged((models) => {
      void client.cancelQueries({ queryKey: MODELS });
      client.setQueryData(MODELS, models);
    });
  }, [client, wanted]);
  return wanted && data ? downloadedShare(data, missing) : null;
}
