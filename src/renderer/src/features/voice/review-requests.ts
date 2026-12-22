import { useEffect, useEffectEvent, useState } from 'react';

/** Saves what the review holds that isn't saved yet; rejects when it couldn't. */
type Flusher = () => Promise<unknown>;

const flushers = new Map<string, Flusher>();
const showListeners = new Set<(applicationId: string) => void>();
/** "Show me what changed" for an application whose review isn't on screen yet. */
let showWanted: string | null = null;

/**
 * What a request asks of the review of documents, from main: save the typing now (before approving
 * or writing again), or bring Alex's changes into view. Listens for the whole app, so main gets
 * its answer at once when no review is open.
 */
export function listenForReviewRequests(): () => void {
  const offFlush = window.api.review.onFlush(({ id, applicationId }) => {
    const flush = flushers.get(applicationId);
    // A save that failed says so: main then approves or writes nothing from older text.
    void (flush ? flush() : Promise.resolve()).then(
      () => window.api.review.flushed(id, true),
      () => window.api.review.flushed(id, false),
    );
  });
  const offShow = window.api.review.onShowChanges(({ applicationId }) => {
    showWanted = applicationId;
    for (const listener of [...showListeners]) listener(applicationId);
  });
  return () => {
    offFlush();
    offShow();
  };
}

/**
 * For the review of one application: `flush` saves what was typed; the returned count goes up each
 * time a request asks to show the changes, also when it asked just before the review opened.
 */
export function useReviewRequests(applicationId: string, flush: Flusher): number {
  const [shown, setShown] = useState(0);
  const save = useEffectEvent(() => flush());
  useEffect(() => {
    const own: Flusher = () => save();
    flushers.set(applicationId, own);
    return () => {
      if (flushers.get(applicationId) === own) flushers.delete(applicationId);
    };
  }, [applicationId]);
  useEffect(() => {
    const listener = (id: string) => {
      if (id !== applicationId) return;
      showWanted = null;
      setShown((now) => now + 1);
    };
    showListeners.add(listener);
    if (showWanted === applicationId) listener(applicationId);
    return () => void showListeners.delete(listener);
  }, [applicationId]);
  return shown;
}
