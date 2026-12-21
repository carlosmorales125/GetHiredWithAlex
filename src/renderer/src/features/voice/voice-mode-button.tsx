import { useQuery } from '@tanstack/react-query';

/**
 * One switch for every voice surface (`VOICE_UI_SHOWN` in the plan): the Ask Alex button and
 * panel now, the Voice mode button from V2. Main says yes only in test builds started with
 * ALEX_VOICE_UI=1, until V5 updates the Privacy Policy and shows voice to everyone.
 */
export function useVoiceUiShown(): boolean {
  const { data } = useQuery({
    queryKey: ['voice:uiShown'],
    queryFn: () => window.api.voice.uiShown(),
    staleTime: Infinity,
  });
  return data === true;
}

export function VoiceModeButton() {
  // V2 renders the Voice mode button here, behind `useVoiceUiShown`.
  return null;
}
