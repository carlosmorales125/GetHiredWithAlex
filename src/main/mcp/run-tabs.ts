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
 * Whether the tab in front is still this run's. When the user closes a tab, Playwright MCP goes on
 * to the one beside it, which may hold another job's form, on whatever page the user took it to.
 * So the tab is this run's only when it shows the address the run was last at, or when every other
 * run's page is in some other tab. Anything else is refused: the run then opens its page in a new
 * tab. Asked only while there is another form.
 */
export async function inFront(
  browser: AgentBrowser,
  run: string,
  signal: AbortSignal,
): Promise<boolean> {
  const tabs = tabsOf(browser);
  const others = [...tabs.runs].filter(([other]) => other !== run).map(([, address]) => address);
  if (others.length === 0) return true;
  const listed = [...(await browser.call(tabCall('list'), signal)).matchAll(TAB)];
  const front = listed.find(([line]) => /^- \d+: \(current\)/.test(line));
  if (front) {
    const url = front[2]!;
    const behind = listed.filter((tab) => tab !== front).map(([, , address]) => address);
    const elsewhere = others.every((address) => {
      const at = behind.indexOf(address);
      if (at >= 0) behind.splice(at, 1);
      return at >= 0;
    });
    if (elsewhere || (tabs.runs.get(run) === url && !others.includes(url))) {
      tabs.runs.set(run, url);
      return true;
    }
  }
  tabs.current = null;
  tabs.runs.delete(run);
  return false;
}

/** Notes the address read in the run's own tab. */
export function tabRead(browser: AgentBrowser, run: string, url: string): void {
  tabsOf(browser).runs.set(run, url);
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
  const others = [...tabs.runs].filter(([other]) => other !== run);
  if (others.length === 0) return 'open';
  // Its page is opened again in its own tab, never over another run's form.
  if (tabs.current === run && (await inFront(browser, run, signal))) return 'open';
  const url = tabs.runs.get(run);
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
