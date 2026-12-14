/**
 * LangChain must never send anything out, even if the user's system has tracing turned on. Its
 * tracing library reads all four names, so all four are set.
 */
export const TRACING_OFF = {
  LANGSMITH_TRACING_V2: 'false',
  LANGSMITH_TRACING: 'false',
  LANGCHAIN_TRACING_V2: 'false',
  LANGCHAIN_TRACING: 'false',
};

/**
 * Runs `start`. If it fails, tells the user and exits: a process left behind without a window
 * would hold the single-copy lock, and the app could not be opened again.
 */
export async function runStartup(
  start: () => Promise<void>,
  onFailure: { report: () => void | Promise<void>; exit: (code: number) => void },
): Promise<void> {
  try {
    await start();
  } catch {
    try {
      await onFailure.report();
    } catch {
      // Exiting matters more than the message.
    }
    onFailure.exit(1);
  }
}
