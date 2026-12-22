import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReviewFlush } from '../../src/main/voice/review-flush';

const APP = '11111111-1111-4111-8111-111111111111';

afterEach(() => {
  vi.useRealTimers();
});

describe('ReviewFlush', () => {
  it('waits until the review says it saved', async () => {
    const sent: { id: string; applicationId: string }[] = [];
    const flush = new ReviewFlush({ send: (request) => sent.push(request) > 0 });
    let done = false;
    const waiting = flush.request(APP).then(() => {
      done = true;
    });
    await Promise.resolve();
    expect(sent).toHaveLength(1);
    expect(sent[0]!.applicationId).toBe(APP);
    expect(done).toBe(false);
    flush.flushed('another id');
    await Promise.resolve();
    expect(done).toBe(false);
    flush.flushed(sent[0]!.id);
    await waiting;
    expect(done).toBe(true);
  });

  it('goes on after 2 seconds without an answer, and at once without a window', async () => {
    vi.useFakeTimers();
    const flush = new ReviewFlush({ send: () => true });
    let done = false;
    void flush.request(APP).then(() => {
      done = true;
    });
    await vi.advanceTimersByTimeAsync(1_999);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);

    const alone = new ReviewFlush({ send: () => false });
    await expect(alone.request(APP)).resolves.toBeUndefined();
  });
});
