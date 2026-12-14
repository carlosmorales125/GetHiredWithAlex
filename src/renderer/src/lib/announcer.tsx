import { createContext, use, useCallback, useState, type ReactNode } from 'react';

const AnnounceContext = createContext<(message: string) => void>(() => {});

/** One live region for the whole app. It must exist before the first message to be read out. */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [entry, setEntry] = useState({ id: 0, message: '' });
  const announce = useCallback(
    (message: string) => setEntry((previous) => ({ id: previous.id + 1, message })),
    [],
  );
  return (
    <AnnounceContext value={announce}>
      {children}
      <div role="status" className="sr-only">
        {/* A new key makes a repeated message count as new. */}
        <span key={entry.id}>{entry.message}</span>
      </div>
    </AnnounceContext>
  );
}

/** Tells screen readers about a result that arrived on its own, such as "Resume imported". */
export function useAnnounce(): (message: string) => void {
  return use(AnnounceContext);
}
