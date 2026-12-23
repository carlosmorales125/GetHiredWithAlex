import type { AgentBrowser } from '../../src/main/harness/graphs/context';
import type { Control } from '../../src/main/harness/guards/submit';
import { SCROLL_SCRIPTS } from '../../src/main/mcp/scroll-script';

export interface FakeField {
  ref: string;
  role: 'textbox' | 'combobox' | 'radio' | 'checkbox' | 'file';
  name: string;
  control?: Control;
  options?: string[];
  /** Radio buttons in one group share it. */
  group?: string;
  required?: boolean;
  value?: string | null;
  checked?: boolean;
  /** Typing into it does nothing. */
  stubborn?: boolean;
  /** The fieldset a text box is in, such as "Emergency contact". */
  section?: string;
  /** Runs after the user's text is typed in, as a page's own script would. */
  onType?: (page: FakePage) => void;
}
export interface FakeButton {
  ref: string;
  role: 'button' | 'link';
  name: string;
  control?: Control;
  href?: string;
  /** The page a click leads to, or `submit` for the application's real Submit. */
  goes?: string;
}
export interface FakePage {
  url: string;
  title: string;
  text: string[];
  fields: FakeField[];
  buttons: FakeButton[];
}

const quote = (text: string) => `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

/** A browser with pages kept in memory, answering like Playwright MCP. */
export function fakeBrowser(pages: FakePage[], options: { ready?: boolean } = {}) {
  let current: FakePage | null = null;
  /** The open tabs in order, each with its page, and which one is in front. */
  let tabs: (FakePage | null)[] = [null];
  let front = 0;
  let chooser: string | null = null;
  const log = {
    calls: [] as { tool: string; args: Record<string, unknown> }[],
    typed: [] as { ref: string; text: string }[],
    uploads: [] as { ref: string; paths: string[] }[],
    submitted: false,
    /** Each scroll: the element brought into view, or the script that scrolled the page. */
    scrolls: [] as { target: string | null; script: string }[],
    downloads: 0,
    closed: 0,
    /** Throws once when this tool is called next. */
    failOnce: null as string | null,
  };
  let ready = options.ready ?? true;
  let session = 1;
  /** Like Alex closing and starting again: a new browser, on no page, with what was typed gone. */
  const restart = () => {
    session++;
    current = null;
    tabs = [null];
    front = 0;
    chooser = null;
    for (const page of pages) for (const field of page.fields) delete field.value;
  };
  const fieldOf = (ref: string) => current?.fields.find((field) => field.ref === ref);

  const snapshot = () => {
    const page = current!;
    const lines = [`- main [ref=m1]:`, `  - heading ${quote(page.title)} [level=1] [ref=h1]`];
    for (const text of page.text) lines.push(`  - paragraph [ref=p${lines.length}]: ${text}`);
    const groups = new Set<string>();
    for (const field of page.fields) {
      const required = field.required ? ' [required]' : '';
      switch (field.role) {
        case 'textbox': {
          const indent = field.section ? '    ' : '  ';
          if (field.section) lines.push(`  - group ${quote(field.section)} [ref=g${field.ref}]:`);
          lines.push(
            `${indent}- textbox ${quote(field.name)}${required} [ref=${field.ref}]${field.value ? `: ${field.value}` : ''}`,
          );
          break;
        }
        case 'combobox':
          lines.push(`  - combobox ${quote(field.name)} [ref=${field.ref}]:`);
          lines.push(`    - option "Select…"${field.value ? '' : ' [selected]'}`);
          for (const option of field.options ?? []) {
            lines.push(
              `    - option ${quote(option)}${field.value === option ? ' [selected]' : ''}`,
            );
          }
          break;
        case 'radio': {
          if (field.group && !groups.has(field.group)) {
            groups.add(field.group);
            lines.push(`  - group ${quote(field.group)} [ref=g${field.ref}]:`);
          }
          const indent = field.group ? '    ' : '  ';
          lines.push(
            `${indent}- radio ${quote(field.name)}${field.checked ? ' [checked]' : ''} [ref=${field.ref}]`,
          );
          break;
        }
        case 'checkbox':
          lines.push(
            `  - checkbox ${quote(field.name)}${field.checked ? ' [checked]' : ''} [ref=${field.ref}]`,
          );
          break;
        case 'file':
          lines.push(`  - button ${quote(field.name)} [ref=${field.ref}]`);
          break;
      }
    }
    for (const button of page.buttons) {
      lines.push(
        `  - ${button.role} ${quote(button.name)} [ref=${button.ref}]${button.href ? ':' : ''}`,
      );
      if (button.href) lines.push(`    - /url: ${button.href}`);
    }
    return [
      '### Page',
      `- Page URL: ${page.url}`,
      `- Page Title: ${page.title}`,
      '### Snapshot',
      '```yaml',
      ...lines,
      '```',
    ].join('\n');
  };

  const go = (url: string) => {
    const page = pages.find((candidate) => candidate.url === url);
    if (!page) throw new Error(`No page at ${url}`);
    current = page;
    tabs[front] = page;
  };

  const browser: AgentBrowser = {
    ready: () => Promise.resolve(ready),
    download: () => {
      log.downloads++;
      ready = true;
      return Promise.resolve();
    },
    describe: (ref) => {
      const field = fieldOf(ref);
      if (field) {
        if (field.control) return Promise.resolve(field.control);
        const type = {
          textbox: 'text',
          combobox: 'select-one',
          radio: 'radio',
          checkbox: 'checkbox',
          file: 'file',
        }[field.role];
        return Promise.resolve({ tag: field.role === 'combobox' ? 'select' : 'input', type });
      }
      const button = current?.buttons.find((candidate) => candidate.ref === ref);
      if (!button) return Promise.resolve(null);
      return Promise.resolve({
        ...(button.control ?? { tag: 'button', type: 'submit' }),
        text: button.name,
      });
    },
    session: () => String(session),
    call: ({ tool, args }) => {
      log.calls.push({ tool, args });
      // A new browser knows none of the old one's elements.
      if (!current && tool !== 'browser_navigate' && tool !== 'browser_tabs') {
        return Promise.reject(new Error('Ref not found in the current page snapshot'));
      }
      if (log.failOnce === tool) {
        log.failOnce = null;
        return Promise.reject(new Error('The browser went away'));
      }
      const target = args.target as string | undefined;
      switch (tool) {
        case 'browser_navigate':
          go(args.url as string);
          return Promise.resolve('');
        case 'browser_tabs': {
          if (args.action === 'new') front = tabs.push(null) - 1;
          if (args.action === 'select') front = args.index as number;
          current = tabs[front] ?? null;
          const listed = tabs.map(
            (page, at) =>
              `- ${at}:${at === front ? ' (current)' : ''} [${page?.title ?? ''}](${page?.url ?? 'about:blank'})`,
          );
          return Promise.resolve(['### Result', ...listed].join('\n'));
        }
        case 'browser_snapshot':
          return Promise.resolve(snapshot());
        case 'browser_type': {
          const field = fieldOf(target!);
          if (!field)
            return Promise.reject(
              new Error(`Ref ${target} not found in the current page snapshot. Try a new one.`),
            );
          log.typed.push({ ref: target!, text: args.text as string });
          if (!field.stubborn) field.value = args.text as string;
          field.onType?.(current!);
          return Promise.resolve('');
        }
        case 'browser_select_option':
          fieldOf(target!)!.value = (args.values as string[])[0]!;
          return Promise.resolve('');
        case 'browser_click': {
          const field = fieldOf(target!);
          if (field?.role === 'radio') {
            for (const other of current!.fields)
              if (other.group === field.group) other.checked = false;
            field.checked = true;
          } else if (field?.role === 'checkbox') {
            field.checked = !field.checked;
          } else if (field?.role === 'file') {
            chooser = field.ref;
          } else {
            const button = current!.buttons.find((candidate) => candidate.ref === target);
            if (!button) return Promise.reject(new Error(`No element ${target}`));
            if (button.goes === 'submit') log.submitted = true;
            else if (button.goes) go(button.goes);
            else if (button.href) go(button.href);
          }
          return Promise.resolve('');
        }
        case 'browser_file_upload':
          log.uploads.push({ ref: chooser!, paths: args.paths as string[] });
          chooser = null;
          return Promise.resolve('');
        case 'browser_wait_for':
          return Promise.resolve('');
        // Only Alex's fixed scroll scripts, as the real client allows.
        case 'browser_evaluate': {
          const script = args.function as string;
          if (!SCROLL_SCRIPTS.has(script)) {
            return Promise.reject(new Error('The tool browser_evaluate is not allowed'));
          }
          if (target && !fieldOf(target) && !current!.buttons.some(({ ref }) => ref === target)) {
            return Promise.reject(new Error(`No element ${target}`));
          }
          log.scrolls.push({ target: target ?? null, script });
          return Promise.resolve('### Result\ntrue');
        }
        default:
          return Promise.reject(new Error(`The tool ${tool} is not allowed`));
      }
    },
    close: () => {
      log.closed++;
      return Promise.resolve();
    },
  };
  /** The user closes a tab: the one beside it comes to the front, as in Playwright MCP. */
  const closeTab = (at: number) => {
    tabs.splice(at, 1);
    front = Math.min(front, tabs.length - 1);
    current = tabs[front] ?? null;
  };
  return { browser, log, page: () => current, restart, closeTab };
}

const yesNo = ['Yes', 'No'];

/** The mock job site's pages: a posting, three steps of a form, and its real Submit. */
export function mockSite(base = 'https://jobs.acme.example'): FakePage[] {
  const next = (ref: string, goes: string, name = 'Next'): FakeButton => ({
    ref,
    role: 'button',
    name,
    control: { tag: 'button', type: 'submit' },
    goes,
  });
  return [
    {
      url: `${base}/jobs/1`,
      title: 'Senior Engineer',
      text: ['Acme, Atlanta. You build our freight platform.'],
      fields: [],
      buttons: [
        { ref: 'e90', role: 'link', name: 'Apply for this job', href: `${base}/jobs/1/apply/0` },
      ],
    },
    {
      url: `${base}/jobs/1/apply/0`,
      title: 'Your information',
      text: ['Step 1 of 3'],
      fields: [
        { ref: 'e1', role: 'textbox', name: 'First Name *', required: true },
        { ref: 'e2', role: 'textbox', name: 'Last Name *', required: true },
        {
          ref: 'e3',
          role: 'textbox',
          name: 'Email *',
          required: true,
          control: { tag: 'input', type: 'email' },
        },
        { ref: 'e4', role: 'textbox', name: 'Phone', control: { tag: 'input', type: 'tel' } },
        { ref: 'e5', role: 'textbox', name: 'Address Line 1' },
        { ref: 'e6', role: 'textbox', name: 'City' },
        { ref: 'e7', role: 'combobox', name: 'State', options: ['California', 'Georgia', 'Texas'] },
        { ref: 'e8', role: 'textbox', name: 'Zip Code' },
        { ref: 'e9', role: 'combobox', name: 'Country', options: ['Canada', 'United States'] },
        {
          ref: 'e10',
          role: 'textbox',
          name: 'LinkedIn Profile',
          control: { tag: 'input', type: 'url' },
        },
        { ref: 'e11', role: 'file', name: 'Resume/CV' },
        { ref: 'e12', role: 'file', name: 'Cover Letter' },
      ],
      buttons: [next('e91', `${base}/jobs/1/apply/1`)],
    },
    {
      url: `${base}/jobs/1/apply/1`,
      title: 'Experience and eligibility',
      text: ['Step 2 of 3'],
      fields: [
        { ref: 'e20', role: 'textbox', name: 'Current Company' },
        { ref: 'e21', role: 'textbox', name: 'School' },
        {
          ref: 'e22',
          role: 'combobox',
          name: 'Degree',
          options: ["Associate's", "Bachelor's", "Master's"],
        },
        {
          ref: 'e23',
          role: 'radio',
          name: 'Yes',
          group: 'Are you legally authorized to work in the United States?',
        },
        {
          ref: 'e24',
          role: 'radio',
          name: 'No',
          group: 'Are you legally authorized to work in the United States?',
        },
        {
          ref: 'e25',
          role: 'combobox',
          name: 'Will you now or in the future require sponsorship for employment visa status (e.g., H-1B visa status)?',
          options: yesNo,
        },
        { ref: 'e26', role: 'radio', name: 'Yes', group: 'Are you at least 18 years of age?' },
        { ref: 'e27', role: 'radio', name: 'No', group: 'Are you at least 18 years of age?' },
        {
          ref: 'e28',
          role: 'textbox',
          name: 'How many years of experience do you have?',
          control: { tag: 'input', type: 'number' },
        },
        { ref: 'e29', role: 'textbox', name: 'How did you hear about us?' },
        {
          ref: 'e30',
          role: 'textbox',
          name: 'Why do you want to work at Acme?',
          control: { tag: 'textarea', type: 'textarea' },
        },
        {
          ref: 'e31',
          role: 'textbox',
          name: 'Tell us about a project you are proud of.',
          control: { tag: 'textarea', type: 'textarea' },
        },
      ],
      buttons: [next('e92', `${base}/jobs/1/apply/2`, 'Save and continue')],
    },
    {
      url: `${base}/jobs/1/apply/2`,
      title: 'Voluntary self-identification',
      text: ['Step 3 of 3'],
      fields: [
        {
          ref: 'e40',
          role: 'combobox',
          name: 'Gender',
          options: ['Female', 'Male', 'Non-binary', 'Decline to self-identify'],
        },
        {
          ref: 'e41',
          role: 'combobox',
          name: 'Veteran Status',
          options: [
            'I identify as one or more of the classifications of protected veteran',
            'I am not a protected veteran',
            'I prefer not to answer',
          ],
        },
      ],
      buttons: [{ ...next('e93', 'submit', 'Submit application') }],
    },
  ];
}
