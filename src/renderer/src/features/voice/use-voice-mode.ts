import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { VoiceModeState } from '@shared/voice-ipc';

const VOICE_MODE = ['voice:get'];
const OFF: VoiceModeState = { on: false, since: null, offReason: null };

/** Whether Voice mode is on, kept current with what main sends. Use the return value anywhere. */
export function useVoiceMode(): VoiceModeState {
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: VOICE_MODE, queryFn: () => window.api.voice.get() });
  useEffect(
    () =>
      window.api.voice.onChanged((state) => {
        void client.cancelQueries({ queryKey: VOICE_MODE });
        client.setQueryData(VOICE_MODE, state);
      }),
    [client],
  );
  return data ?? OFF;
}
