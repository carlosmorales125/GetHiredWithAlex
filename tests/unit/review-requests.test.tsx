// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  listenForReviewRequests,
  useReviewRequests,
} from '../../src/renderer/src/features/voice/review-requests';

const APP = '11111111-1111-4111-8111-111111111111';
const REQUEST = '22222222-2222-4222-8222-222222222222';

type FlushRequest = { id: string; applicationId: string };

function setup() {
  let onFlush: ((request: FlushRequest) => void) | null = null;
  const flushed = vi.fn<(id: string, ok: boolean) => void>();
  Object.assign(window, {
    api: {
      review: {
        onFlush: (listener: (request: FlushRequest) => void) => {
          onFlush = listener;
          return () => {};
        },
        onShowChanges: () => () => {},
        flushed,
      },
    },
  });
  const off = listenForReviewRequests();
  return { flushed, off, ask: () => onFlush!({ id: REQUEST, applicationId: APP }) };
}

function Review({ save }: { save: () => Promise<unknown> }) {
  useReviewRequests(APP, save);
  return null;
}

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(window, 'api');
});

describe('the review answering a request to save its typing', () => {
  it('says it saved when the save went through, and when no review is open', async () => {
    const { flushed, ask, off } = setup();
    ask();
    await vi.waitFor(() => expect(flushed).toHaveBeenCalledWith(REQUEST, true));
    render(<Review save={() => Promise.resolve(true)} />);
    flushed.mockClear();
    act(() => ask());
    await vi.waitFor(() => expect(flushed).toHaveBeenCalledWith(REQUEST, true));
    off();
  });

  it('says the save failed, so main approves nothing from older text', async () => {
    const { flushed, ask, off } = setup();
    render(<Review save={() => Promise.reject(new Error('refused'))} />);
    act(() => ask());
    await vi.waitFor(() => expect(flushed).toHaveBeenCalledWith(REQUEST, false));
    expect(flushed).not.toHaveBeenCalledWith(REQUEST, true);
    off();
  });
});
