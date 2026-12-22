const listeners = new Set<() => void>();

/** Asks the app to open the Ask Alex panel, as when filling a form together starts. */
export function requestPanel(): void {
  for (const listener of [...listeners]) listener();
}

/** Calls `listener` each time something asks for the panel; returns the way to stop. */
export function onPanelRequest(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
