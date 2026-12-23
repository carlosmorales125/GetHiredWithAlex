import { isIP } from 'node:net';
import type { AgentAction } from '@shared/apply';
import { SCROLL_PAGE, SCROLL_TO_ELEMENT, type ScrollDirection } from '../../mcp/scroll-script';
import type { PageButton, PageField } from '../../mcp/snapshot';
import { clickKind, sendsForm, type Control } from './submit';

/** A call to Playwright MCP, with arguments written by Alex's code. */
export interface McpCall {
  tool: string;
  args: Record<string, unknown>;
}

/** Only this module can name it, so only this module makes a `GuardedCall`. Type only. */
declare const guarded: unique symbol;

/**
 * A browser call the guard made: the only kind `AgentBrowser.call` takes, so no code path reaches
 * the browser without the guard (rule 4). Made and used inside one node; never kept in state,
 * where it would lose its brand.
 */
export type GuardedCall = McpCall & { readonly [guarded]: true };

const guard = (call: McpCall) => call as GuardedCall;

export interface BrowseContext {
  /** The job's page: its site is allowed. */
  jobUrl: string;
  fields: readonly PageField[];
  buttons: readonly PageButton[];
  /** Whether Alex filled any field on this page. */
  filledOnPage: boolean;
  /** The application's exported files. Nothing else is ever uploaded. */
  files: { resume: string | null; cover_letter: string | null };
  /** Keys Alex holds: never typed into a page. */
  secrets: readonly string[];
}

type Refusal = {
  ok: false;
  reason:
    | 'no_element'
    | 'wrong_field'
    | 'not_an_option'
    | 'password'
    | 'secret'
    | 'no_file'
    | 'submit'
    | 'unknown_button'
    | 'domain';
};

export type BrowseCheck = { ok: true; calls: GuardedCall[] } | Refusal;
/** What `planCalls` gives: calls not yet branded. */
type Planned = { ok: true; calls: McpCall[] } | Refusal;

/** Sites where applications are filled in, besides the job's own site. */
const APPLICATION_SITES = [
  'myworkdayjobs.com',
  'myworkday.com',
  'workday.com',
  'greenhouse.io',
  'lever.co',
  'ashbyhq.com',
  'icims.com',
  'smartrecruiters.com',
  'taleo.net',
  'jobvite.com',
  'bamboohr.com',
  'workable.com',
];
/** Sign-in pages job sites send people to. Signing in is left to the user. */
const SIGN_IN_HOSTS = new Set([
  'accounts.google.com',
  'login.microsoftonline.com',
  'login.live.com',
  'appleid.apple.com',
]);
/** Second-level names that countries share, such as co.uk. */
const SHARED_SECOND_LEVEL = new Set([
  'co',
  'com',
  'ac',
  'gov',
  'org',
  'net',
  'edu',
  'ne',
  'or',
  'go',
]);

/** The name a site is registered under: acme.example for jobs.acme.example. */
function siteOf(host: string): string {
  if (isIP(host.replace(/^\[|\]$/g, '')) !== 0) return host;
  const labels = host.split('.');
  const shared =
    labels.length >= 3 && labels.at(-1)!.length === 2 && SHARED_SECOND_LEVEL.has(labels.at(-2)!);
  return labels.slice(shared ? -3 : -2).join('.');
}

const within = (host: string, site: string) => host === site || host.endsWith(`.${site}`);

const hostOf = (url: string) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.hostname.toLowerCase()
      : null;
  } catch {
    return null;
  }
};

/** Whether the agent may go to an address: the job's site, application sites and sign-in pages. */
export function isAllowedAddress(url: string, jobUrl: string): boolean {
  const host = hostOf(url);
  const job = hostOf(jobUrl);
  if (!host) return false;
  if (job && within(host, siteOf(job))) return true;
  return SIGN_IN_HOSTS.has(host) || APPLICATION_SITES.some((site) => within(host, site));
}

/** Keys of OpenRouter, wherever they come from. */
const KEY_PATTERN = /sk-or-[\w-]{16,}/i;

/**
 * Choosing a check box or radio button clicks it. A page can dress a send button up as one, so the
 * submit blocker looks at it too, with what Alex read it really is.
 */
function clickBlocked(
  role: string,
  name: string,
  control: Control | undefined,
  context: BrowseContext,
): Refusal | null {
  const kind = clickKind({
    role,
    name,
    href: null,
    filledOnPage: context.filledOnPage,
    ...(control ? { control } : {}),
  });
  if (kind === 'go_on') return null;
  return refused(kind === 'submit' ? 'submit' : 'unknown_button');
}

const refused = (reason: Refusal['reason']): Refusal => ({
  ok: false,
  reason,
});

/**
 * Checks one action of the agent against the page and the rules, and gives the browser calls that
 * do it. Rule 4: nothing here can send the application.
 */
export function checkAction(action: AgentAction, context: BrowseContext): BrowseCheck {
  const planned = planCalls(action, context);
  return planned.ok ? { ok: true, calls: planned.calls.map(guard) } : planned;
}

/** The page read: a snapshot. It changes nothing on the page. */
export function readCall(tool: 'browser_snapshot', args: Record<string, never>): GuardedCall {
  return guard({ tool, args });
}

/**
 * Opening an address, such as the job's page or the page Alex was on: only where the agent may
 * go (`isAllowedAddress`). Null otherwise.
 */
export function openCall(url: string, jobUrl: string): GuardedCall | null {
  return isAllowedAddress(url, jobUrl) ? guard({ tool: 'browser_navigate', args: { url } }) : null;
}

/**
 * The browser's tabs: their list, a new empty one, or going to one by its number. Alex never
 * closes a tab, and opens an address only with `openCall`.
 */
export function tabCall(to: 'list' | 'new' | number): GuardedCall {
  return guard({
    tool: 'browser_tabs',
    args: typeof to === 'number' ? { action: 'select', index: to } : { action: to },
  });
}

/** A snapshot's element reference, as Playwright MCP writes it (`e12`, or `f1e12` in a frame). */
const ELEMENT_REF = /^(?:f\d+)?e\d+$/;

/**
 * Scrolling the page a way, or one element into view: only with Alex's fixed scroll scripts
 * (`scroll-script.ts`), which never click, focus, press or send. Null for anything that isn't an
 * element reference. The only `browser_evaluate` a run makes.
 */
export function scrollCall(
  to: ScrollDirection | { ref: string; name: string },
): GuardedCall | null {
  if (typeof to === 'string') {
    const script = SCROLL_PAGE[to];
    return script ? guard({ tool: 'browser_evaluate', args: { function: script } }) : null;
  }
  if (!ELEMENT_REF.test(to.ref)) return null;
  return guard({
    tool: 'browser_evaluate',
    args: { element: to.name.slice(0, 200), target: to.ref, function: SCROLL_TO_ELEMENT },
  });
}

/**
 * The control that sends the form on this page, as the submit blocker sees it: a button whose
 * words send (in any form language), or, on a page whose only way on sends the form and whose
 * words Alex can't read, that button (the final-step rule). Found only to scroll it into view:
 * nothing ever clicks it. Null when the page has none.
 */
export function submitControl(
  buttons: readonly PageButton[],
  filledOnPage: boolean,
): PageButton | null {
  const kinds = buttons
    .filter(({ inMain }) => inMain)
    .map((button) => ({
      button,
      kind: clickKind({
        role: button.role,
        name: button.name,
        href: button.href,
        filledOnPage,
        ...(button.control ? { control: button.control } : {}),
      }),
    }));
  const sends = kinds.find(({ kind }) => kind === 'submit');
  if (sends) return sends.button;
  const steps = kinds.filter(({ button }) => button.control && sendsForm(button.control));
  const [only] = steps;
  return steps.length === 1 && only && only.kind === 'unknown' ? only.button : null;
}

function planCalls(action: AgentAction, context: BrowseContext): Planned {
  const field = 'ref' in action ? context.fields.find(({ ref }) => ref === action.ref) : undefined;
  switch (action.kind) {
    case 'fill': {
      if (!field) return refused('no_element');
      if (field.kind === 'password') return refused('password');
      if (field.kind !== 'value' || ['select', 'radio', 'checkbox'].includes(field.type)) {
        return refused('wrong_field');
      }
      const text =
        field.type === 'textarea' ? action.value : action.value.replace(/\s*[\r\n]+\s*/g, ' ');
      if (
        KEY_PATTERN.test(text) ||
        context.secrets.some((secret) => secret && text.includes(secret))
      ) {
        return refused('secret');
      }
      return {
        ok: true,
        calls: [
          {
            tool: 'browser_type',
            args: { element: field.label, target: field.ref, text, submit: false },
          },
        ],
      };
    }
    case 'choose': {
      if (!field || field.kind !== 'value') return refused(field ? 'wrong_field' : 'no_element');
      if (field.type === 'select') {
        if (!field.options?.includes(action.option)) return refused('not_an_option');
        return {
          ok: true,
          calls: [
            {
              tool: 'browser_select_option',
              args: { element: field.label, target: field.ref, values: [action.option] },
            },
          ],
        };
      }
      if (field.type === 'radio') {
        const choice = field.choices?.find(({ label }) => label === action.option);
        if (!choice) return refused('not_an_option');
        const blocked = clickBlocked('radio', choice.label, choice.control, context);
        if (blocked) return blocked;
        return {
          ok: true,
          calls: [
            {
              tool: 'browser_click',
              args: { element: `${field.label}: ${choice.label}`, target: choice.ref },
            },
          ],
        };
      }
      if (field.type === 'checkbox') {
        if (action.option !== 'checked' && action.option !== 'unchecked')
          return refused('not_an_option');
        if ((action.option === 'checked') === field.filled) return { ok: true, calls: [] };
        const blocked = clickBlocked('checkbox', field.label, field.control, context);
        if (blocked) return blocked;
        return {
          ok: true,
          calls: [{ tool: 'browser_click', args: { element: field.label, target: field.ref } }],
        };
      }
      return refused('wrong_field');
    }
    case 'upload': {
      if (!field) return refused('no_element');
      if (field.kind !== 'file') return refused('wrong_field');
      const path = context.files[action.file];
      if (!path) return refused('no_file');
      return {
        ok: true,
        calls: [
          { tool: 'browser_click', args: { element: field.label, target: field.ref } },
          { tool: 'browser_file_upload', args: { paths: [path] } },
        ],
      };
    }
    case 'click': {
      const button = context.buttons.find(({ ref }) => ref === action.ref);
      if (!button) return refused('no_element');
      const kind = clickKind({
        role: button.role,
        name: button.name,
        href: button.href,
        filledOnPage: context.filledOnPage,
        ...(button.control ? { control: button.control } : {}),
      });
      if (kind === 'submit') return refused('submit');
      if (kind === 'unknown') return refused('unknown_button');
      if (button.href && !isAllowedAddress(button.href, context.jobUrl)) return refused('domain');
      return {
        ok: true,
        calls: [{ tool: 'browser_click', args: { element: button.name, target: button.ref } }],
      };
    }
    case 'navigate':
      if (!isAllowedAddress(action.url, context.jobUrl)) return refused('domain');
      return { ok: true, calls: [{ tool: 'browser_navigate', args: { url: action.url } }] };
    case 'wait':
      return {
        ok: true,
        calls: [
          { tool: 'browser_wait_for', args: { time: Math.min(10, Math.max(1, action.seconds)) } },
        ],
      };
  }
}

export interface BudgetUse {
  steps: number;
  minutes: number;
  /** In US dollars. Local models cost nothing. */
  cost: number;
}
export interface BudgetLimits {
  maxSteps: number;
  maxMinutes: number;
  /** 0 when there is no limit. */
  maxCost: number;
}

/** `warn` at 80% of the cost limit, when Alex asks whether to go on; `over` at any limit. */
export function budgetState(use: BudgetUse, limits: BudgetLimits): 'ok' | 'warn' | 'over' {
  const costLimited = limits.maxCost > 0;
  if (
    use.steps >= limits.maxSteps ||
    use.minutes >= limits.maxMinutes ||
    (costLimited && use.cost >= limits.maxCost)
  ) {
    return 'over';
  }
  return costLimited && use.cost >= 0.8 * limits.maxCost ? 'warn' : 'ok';
}
