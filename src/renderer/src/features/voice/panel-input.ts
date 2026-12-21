/** Whether a key press closes the Alex panel: Escape, unless an input method is composing. */
export function closesPanel(event: Pick<KeyboardEvent, 'key' | 'isComposing' | 'keyCode'>) {
  // keyCode 229: the key went to an input method (Japanese, Chinese), which cancels its candidate.
  return event.key === 'Escape' && !event.isComposing && event.keyCode !== 229;
}

export type SendResult = 'sent' | 'failed' | 'busy' | 'empty';

/**
 * Sends one request at a time. The box is cleared as soon as the request is read, so what is
 * typed while it is on its way stays; a request that couldn't be sent is put back.
 */
export function createSender(send: (text: string) => Promise<unknown>) {
  let busy = false;
  return async (
    typed: string,
    box: { clear: () => void; restore: (text: string) => void },
  ): Promise<SendResult> => {
    const request = typed.trim();
    if (!request) return 'empty';
    if (busy) return 'busy';
    busy = true;
    box.clear();
    try {
      await send(request);
      return 'sent';
    } catch {
      box.restore(typed);
      return 'failed';
    } finally {
      busy = false;
    }
  };
}
