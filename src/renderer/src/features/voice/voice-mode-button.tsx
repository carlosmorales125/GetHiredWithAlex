/** V2 turns the button on; until then the top bar's slot stays empty. */
export const VOICE_BUTTON_SHOWN = false;

export function VoiceModeButton() {
  return VOICE_BUTTON_SHOWN ? null : null;
}
