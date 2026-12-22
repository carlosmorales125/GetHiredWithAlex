import { randomUUID } from 'node:crypto';

/** How long a request waits for the review to save the person's typing. */
export const FLUSH_TIMEOUT_MS = 2_000;

interface Options {
  /** Asks the main window's review to save now. False when there is no window to ask. */
  send: (request: { id: string; applicationId: string }) => boolean;
  timeoutMs?: number;
}

/**
 * Before a request changes, approves or has the documents written again, the review saves what the
 * person typed and hasn't saved yet (its saves wait for a pause in typing). Waits for the review to
 * say it is done, for 2 s at most: a review that isn't open has nothing to save. False when the
 * review didn't answer in time, or said its save failed: its typing may not be saved, so nothing
 * should go on from it.
 */
export class ReviewFlush {
  private readonly waiting = new Map<string, (saved: boolean) => void>();

  constructor(private readonly options: Options) {}

  request(applicationId: string): Promise<boolean> {
    const id = randomUUID();
    return new Promise((resolve) => {
      const done = (saved: boolean) => {
        clearTimeout(timer);
        this.waiting.delete(id);
        resolve(saved);
      };
      const timer = setTimeout(() => done(false), this.options.timeoutMs ?? FLUSH_TIMEOUT_MS);
      this.waiting.set(id, done);
      if (!this.options.send({ id, applicationId })) done(true);
    });
  }

  /** The review saved (`ok`) or couldn't, for the request with this id. Any other id does nothing. */
  flushed(id: string, ok: boolean): void {
    this.waiting.get(id)?.(ok);
  }
}
