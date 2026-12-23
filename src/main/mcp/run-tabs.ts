import type { AgentBrowser } from '../harness/graphs/context';
import { tabCall } from '../harness/guards/browse';

/**
 * The browser's tabs, by the run each belongs to. A run that waits for the user leaves its form
 * open while Alex fills another job's, so each run has a tab of its own, and Alex acts only on
 * the tab of the run it works on. In memory only: a new browser has none of the old one's tabs.
 */
interface Tabs {
  session: string | null;
  /** The run whose tab Playwright MCP acts on now. */
  current: string | null;
  /** The last address Alex read in each run's tab. */
  runs: Map<string, string>;
}
const known = new WeakMap<AgentBrowser, Tabs>();

function tabsOf(browser: AgentBrowser): Tabs {
  const session = browser.session();
  let tabs = known.get(browser);
  if (!tabs || tabs.session !== session) {
    tabs = { session, current: null, runs: new Map() };
    known.set(browser, tabs);
  }
  return tabs;
}

/** Whether Playwright MCP still acts on this run's tab, in the browser it was opened in. */
export function holdsTab(browser: AgentBrowser, session: string | null, run: string): boolean {
  return browser.session() === session && tabsOf(browser).current === run;
}

/**
 * Notes the page read in the run's tab. False when it is another run's page: this run's tab was
 * closed, and Playwright MCP went on to the one beside it.
 */
export function tabRead(
  browser: AgentBrowser,
  run: string,
  url: string,
  /** Whether the page was read, so its address is the run's from now on. */
  keep = true,
): boolean {
  const tabs = tabsOf(browser);
  const others = [...tabs.runs].filter(([other]) => other !== run).map(([, address]) => address);
  if (tabs.runs.get(run) !== url && others.includes(url)) {
    tabs.current = null;
    tabs.runs.delete(run);
    return false;
  }
  if (keep) tabs.runs.set(run, url);
  return true;
}

/**
 * Whether the tab in front is still this run's, right before Alex acts on it: when the user closes
 * a tab, Playwright MCP goes on to the one beside it, which may hold another job's form. Asked
 * only while there is another form.
 */
export async function inFront(
  browser: AgentBrowser,
  run: string,
  signal: AbortSignal,
): Promise<boolean> {
  if (tabsOf(browser).runs.size < 2) return true;
  const listed = await browser.call(tabCall('list'), signal);
  const front = [...listed.matchAll(TAB)].find(([line]) => /^- \d+: \(current\)/.test(line));
  return front !== undefined && tabRead(browser, run, front[2]!, false);
}

/** `- 1: (current) [Title](https://…)`, as Playwright MCP lists its tabs. */
const TAB = /^- (\d+):.*\]\((.*)\)(?: \[[^\]]*\])*$/gm;

/**
 * Goes to the run's own tab, before its page is opened: `kept` when the tab is still there with
 * its page, as the user left it; `open` when the page is to be opened in the current tab, a new
 * one if another run's form is in the browser.
 */
export async function takeTab(
  browser: AgentBrowser,
  run: string,
  signal: AbortSignal,
): Promise<'kept' | 'open'> {
  const tabs = tabsOf(browser);
  const url = tabs.runs.get(run);
  const others = [...tabs.runs].filter(([other]) => other !== run);
  if (tabs.current === run || others.length === 0) return 'open';
  if (url !== undefined && !others.some(([, address]) => address === url)) {
    const listed = await browser.call(tabCall('list'), signal);
    const same = [...listed.matchAll(TAB)].filter(([, , address]) => address === url);
    if (same.length === 1) {
      await browser.call(tabCall(Number(same[0]![1])), signal);
      tabs.current = run;
      return 'kept';
    }
  }
  await browser.call(tabCall('new'), signal);
  tabs.current = null;
  return 'open';
}

/** The run's page was opened in the current tab. */
export function openedIn(browser: AgentBrowser, run: string, url: string): void {
  const tabs = tabsOf(browser);
  tabs.current = run;
  tabs.runs.set(run, url);
}

/** The run is over. True when no other run has a page open, so the browser can close. */
export function forgetTab(browser: AgentBrowser, run: string): boolean {
  const tabs = tabsOf(browser);
  tabs.runs.delete(run);
  if (tabs.current === run) tabs.current = null;
  return tabs.runs.size === 0;
}
