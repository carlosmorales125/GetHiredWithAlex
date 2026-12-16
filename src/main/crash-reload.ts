import type { RenderProcessGoneDetails } from 'electron';

const MINUTE = 60_000;
const MOST_IN_A_MINUTE = 3;

/**
 * Whether to reload the window's page after it went away. A page that keeps crashing is left, so
 * Alex doesn't spin.
 */
export class CrashReload {
  private readonly times: number[] = [];

  constructor(private readonly now: () => number = Date.now) {}

  mayReload(reason: RenderProcessGoneDetails['reason']): boolean {
    if (reason === 'clean-exit') return false;
    const now = this.now();
    while (this.times.length > 0 && now - this.times[0]! >= MINUTE) this.times.shift();
    if (this.times.length >= MOST_IN_A_MINUTE) return false;
    this.times.push(now);
    return true;
  }
}
