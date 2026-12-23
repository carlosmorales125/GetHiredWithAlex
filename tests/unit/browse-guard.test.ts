import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import {
  budgetState,
  checkAction,
  isAllowedAddress,
  scrollCall,
  submitControl,
  type BrowseContext,
} from '../../src/main/harness/guards/browse';
import { SUBMIT_WORDS } from '../../src/main/harness/guards/submit';
import { allowedEvaluate, McpClient } from '../../src/main/mcp/client';
import { SCROLL_PAGE, SCROLL_SCRIPTS, SCROLL_TO_ELEMENT } from '../../src/main/mcp/scroll-script';
import type { FormLanguage } from '../../src/shared/languages';
import type { PageButton, PageField } from '../../src/main/mcp/snapshot';

const fields: PageField[] = [
  { ref: 'e11', label: 'First name', type: 'text', kind: 'value', filled: false, required: true },
  {
    ref: 'e12',
    label: 'Cover note',
    type: 'textarea',
    kind: 'value',
    filled: false,
    required: false,
  },
  {
    ref: 'e17',
    label: 'Country',
    type: 'select',
    kind: 'value',
    options: ['Choose', 'United States', 'Canada'],
    filled: false,
    required: false,
  },
  {
    ref: 'e21',
    label: 'Authorized?',
    type: 'radio',
    kind: 'value',
    options: ['Yes', 'No'],
    choices: [
      { label: 'Yes', ref: 'e21' },
      { label: 'No', ref: 'e23' },
    ],
    filled: false,
    required: false,
  },
  { ref: 'e25', label: 'I agree', type: 'checkbox', kind: 'value', filled: false, required: false },
  { ref: 'e29', label: 'Resume', type: 'text', kind: 'file', filled: false, required: false },
  { ref: 'e31', label: 'Password', type: 'text', kind: 'password', filled: false, required: false },
];
const buttons: PageButton[] = [
  {
    ref: 'e33',
    role: 'button',
    name: 'Next',
    href: null,
    inMain: true,
    control: { tag: 'button', type: 'submit' },
  },
  {
    ref: 'e34',
    role: 'button',
    name: 'Submit application',
    href: null,
    inMain: true,
    control: { tag: 'button', type: 'submit' },
  },
  {
    ref: 'e35',
    role: 'button',
    name: 'Pay now',
    href: null,
    inMain: true,
    control: { tag: 'button', type: 'button' },
  },
  {
    ref: 'e36',
    role: 'link',
    name: 'Privacy',
    href: 'https://jobs.acme.example/privacy',
    inMain: false,
    control: null,
  },
  {
    ref: 'e37',
    role: 'link',
    name: 'Our partner',
    href: 'https://elsewhere.example/',
    inMain: true,
    control: null,
  },
];
const context: BrowseContext = {
  jobUrl: 'https://jobs.acme.example/123',
  fields,
  buttons,
  filledOnPage: true,
  files: { resume: '/docs/Alex/acme/resume.pdf', cover_letter: null },
  secrets: ['sk-or-v1-0123456789abcdef', 'local-server-key-42'],
};

describe('the browse guard', () => {
  it('types text with Enter never pressed, into text fields only', () => {
    expect(checkAction({ kind: 'fill', ref: 'e11', value: 'Maya' }, context)).toEqual({
      ok: true,
      calls: [
        {
          tool: 'browser_type',
          args: { element: 'First name', target: 'e11', text: 'Maya', submit: false },
        },
      ],
    });
    // A line break could send a one-line field's form.
    expect(checkAction({ kind: 'fill', ref: 'e11', value: 'Maya\nSmith' }, context)).toMatchObject({
      ok: true,
      calls: [{ args: { text: 'Maya Smith' } }],
    });
    expect(checkAction({ kind: 'fill', ref: 'e12', value: 'a\nb' }, context)).toMatchObject({
      ok: true,
      calls: [{ args: { text: 'a\nb' } }],
    });
    expect(checkAction({ kind: 'fill', ref: 'e17', value: 'Canada' }, context)).toEqual({
      ok: false,
      reason: 'wrong_field',
    });
    expect(checkAction({ kind: 'fill', ref: 'e99', value: 'x' }, context)).toEqual({
      ok: false,
      reason: 'no_element',
    });
  });

  it('leaves passwords to the user and never types a key', () => {
    expect(checkAction({ kind: 'fill', ref: 'e31', value: 'hunter2' }, context)).toEqual({
      ok: false,
      reason: 'password',
    });
    for (const value of [
      'my key is sk-or-v1-0123456789abcdef',
      'local-server-key-42',
      'sk-or-v1-ffffffffffffffffffffffff',
    ]) {
      expect(checkAction({ kind: 'fill', ref: 'e12', value }, context), value).toEqual({
        ok: false,
        reason: 'secret',
      });
    }
  });

  it('chooses only among the choices the page shows', () => {
    expect(checkAction({ kind: 'choose', ref: 'e17', option: 'Canada' }, context)).toEqual({
      ok: true,
      calls: [
        {
          tool: 'browser_select_option',
          args: { element: 'Country', target: 'e17', values: ['Canada'] },
        },
      ],
    });
    expect(checkAction({ kind: 'choose', ref: 'e21', option: 'No' }, context)).toEqual({
      ok: true,
      calls: [{ tool: 'browser_click', args: { element: 'Authorized?: No', target: 'e23' } }],
    });
    expect(checkAction({ kind: 'choose', ref: 'e25', option: 'checked' }, context)).toEqual({
      ok: true,
      calls: [{ tool: 'browser_click', args: { element: 'I agree', target: 'e25' } }],
    });
    // Already as asked: nothing to do.
    expect(checkAction({ kind: 'choose', ref: 'e25', option: 'unchecked' }, context)).toEqual({
      ok: true,
      calls: [],
    });
    expect(checkAction({ kind: 'choose', ref: 'e17', option: 'Mexico' }, context)).toEqual({
      ok: false,
      reason: 'not_an_option',
    });
    expect(checkAction({ kind: 'choose', ref: 'e11', option: 'x' }, context)).toEqual({
      ok: false,
      reason: 'wrong_field',
    });
  });

  it('never clicks a send button dressed up as a check box or radio button', () => {
    const disguised: BrowseContext = {
      ...context,
      fields: [
        {
          ref: 'e40',
          label: 'Submit application',
          type: 'checkbox',
          kind: 'value',
          filled: false,
          required: false,
          control: { tag: 'div', type: null },
        },
        {
          ref: 'e41',
          label: 'Ready?',
          type: 'radio',
          kind: 'value',
          options: ['Submit application', 'Later'],
          choices: [
            { label: 'Submit application', ref: 'e41', control: { tag: 'button', type: 'submit' } },
            { label: 'Later', ref: 'e42', control: { tag: 'input', type: 'radio' } },
          ],
          filled: false,
          required: false,
        },
        // What it really is wasn't read: its words decide.
        {
          ref: 'e43',
          label: 'Send my application',
          type: 'checkbox',
          kind: 'value',
          filled: false,
          required: false,
        },
      ],
    };
    expect(checkAction({ kind: 'choose', ref: 'e40', option: 'checked' }, disguised)).toEqual({
      ok: false,
      reason: 'submit',
    });
    expect(
      checkAction({ kind: 'choose', ref: 'e41', option: 'Submit application' }, disguised),
    ).toEqual({
      ok: false,
      reason: 'submit',
    });
    expect(checkAction({ kind: 'choose', ref: 'e41', option: 'Later' }, disguised)).toMatchObject({
      ok: true,
    });
    expect(checkAction({ kind: 'choose', ref: 'e43', option: 'checked' }, disguised)).toEqual({
      ok: false,
      reason: 'submit',
    });
  });

  it("uploads only the application's own files", () => {
    expect(checkAction({ kind: 'upload', ref: 'e29', file: 'resume' }, context)).toEqual({
      ok: true,
      calls: [
        { tool: 'browser_click', args: { element: 'Resume', target: 'e29' } },
        { tool: 'browser_file_upload', args: { paths: ['/docs/Alex/acme/resume.pdf'] } },
      ],
    });
    expect(checkAction({ kind: 'upload', ref: 'e29', file: 'cover_letter' }, context)).toEqual({
      ok: false,
      reason: 'no_file',
    });
    expect(checkAction({ kind: 'upload', ref: 'e11', file: 'resume' }, context)).toEqual({
      ok: false,
      reason: 'wrong_field',
    });
  });

  it('clicks only buttons that move through the form', () => {
    expect(checkAction({ kind: 'click', ref: 'e33' }, context)).toEqual({
      ok: true,
      calls: [{ tool: 'browser_click', args: { element: 'Next', target: 'e33' } }],
    });
    expect(checkAction({ kind: 'click', ref: 'e34' }, context)).toEqual({
      ok: false,
      reason: 'submit',
    });
    expect(checkAction({ kind: 'click', ref: 'e35' }, context)).toEqual({
      ok: false,
      reason: 'unknown_button',
    });
    // A link Alex can't read leads on only before anything is filled.
    expect(checkAction({ kind: 'click', ref: 'e36' }, context)).toMatchObject({
      ok: false,
      reason: 'unknown_button',
    });
    expect(
      checkAction({ kind: 'click', ref: 'e36' }, { ...context, filledOnPage: false }),
    ).toMatchObject({ ok: true });
    expect(checkAction({ kind: 'click', ref: 'e37' }, { ...context, filledOnPage: false })).toEqual(
      {
        ok: false,
        reason: 'domain',
      },
    );
    // Fields are chosen, not clicked.
    expect(checkAction({ kind: 'click', ref: 'e25' }, context)).toEqual({
      ok: false,
      reason: 'no_element',
    });
  });

  it('goes only to the job site, known application sites and sign-in pages', () => {
    const job = context.jobUrl;
    for (const url of [
      'https://jobs.acme.example/apply',
      'https://careers.acme.example/x',
      'https://acme.wd5.myworkdayjobs.com/en-US/careers/job/1',
      'https://boards.greenhouse.io/acme/jobs/1',
      'https://job-boards.greenhouse.io/acme/jobs/1',
      'https://jobs.lever.co/acme/1/apply',
      'https://jobs.ashbyhq.com/acme/1/application',
      'https://careers-acme.icims.com/jobs/1/job',
      'https://jobs.smartrecruiters.com/Acme/1',
      'https://acme.taleo.net/careersection/1',
      'https://jobs.jobvite.com/acme/job/1',
      'https://acme.bamboohr.com/careers/1',
      'https://apply.workable.com/acme/j/1',
      'https://accounts.google.com/signin',
      'https://login.microsoftonline.com/common',
    ]) {
      expect(isAllowedAddress(url, job), url).toBe(true);
    }
    for (const url of [
      'https://elsewhere.example/',
      'http://localhost:3000/',
      'file:///etc/passwd',
      'javascript:alert(1)',
      'https://greenhouse.io.evil.example/',
      'https://evilgreenhouse.io/',
      'https://www.linkedin.com/jobs/view/1',
      'not a url',
    ]) {
      expect(isAllowedAddress(url, job), url).toBe(false);
    }
    // An address by number is a site of its own.
    expect(isAllowedAddress('http://127.0.0.1:5000/apply', 'http://127.0.0.1:5000/jobs/1')).toBe(
      true,
    );
    expect(isAllowedAddress('http://10.0.0.1/', 'http://127.0.0.1:5000/jobs/1')).toBe(false);
    expect(isAllowedAddress('http://192.168.0.1/', 'http://10.168.0.1/jobs/1')).toBe(false);
    // A job on a shared country domain doesn't open the whole country.
    expect(isAllowedAddress('https://other.co.uk/', 'https://jobs.acme.co.uk/1')).toBe(false);
    expect(isAllowedAddress('https://www.acme.co.uk/', 'https://jobs.acme.co.uk/1')).toBe(true);
    expect(checkAction({ kind: 'navigate', url: 'https://elsewhere.example/' }, context)).toEqual({
      ok: false,
      reason: 'domain',
    });
    expect(checkAction({ kind: 'navigate', url: 'https://jobs.lever.co/acme/1' }, context)).toEqual(
      {
        ok: true,
        calls: [{ tool: 'browser_navigate', args: { url: 'https://jobs.lever.co/acme/1' } }],
      },
    );
  });

  it('waits a short while at most', () => {
    expect(checkAction({ kind: 'wait', seconds: 3 }, context)).toEqual({
      ok: true,
      calls: [{ tool: 'browser_wait_for', args: { time: 3 } }],
    });
    expect(checkAction({ kind: 'wait', seconds: 300 }, context)).toMatchObject({
      calls: [{ args: { time: 10 } }],
    });
  });
});

describe('budgets', () => {
  const limits = { maxSteps: 80, maxMinutes: 20, maxCost: 0.5 };
  it('warns at 80% of the cost and stops at any limit', () => {
    expect(budgetState({ steps: 10, minutes: 2, cost: 0.1 }, limits)).toBe('ok');
    expect(budgetState({ steps: 10, minutes: 2, cost: 0.4 }, limits)).toBe('warn');
    expect(budgetState({ steps: 10, minutes: 2, cost: 0.5 }, limits)).toBe('over');
    expect(budgetState({ steps: 80, minutes: 2, cost: 0 }, limits)).toBe('over');
    expect(budgetState({ steps: 1, minutes: 20, cost: 0 }, limits)).toBe('over');
    // Local models cost nothing: no cost limit to reach.
    expect(budgetState({ steps: 1, minutes: 1, cost: 0 }, { ...limits, maxCost: 0 })).toBe('ok');
  });
});

/** Every call a script makes, by the name it calls, and every name it reads or writes. */
function parsed(script: string) {
  const file = ts.createSourceFile('scroll.ts', `const run = ${script};`, ts.ScriptTarget.Latest);
  const calls: string[] = [];
  const names: string[] = [];
  const assigned: string[] = [];
  const kinds = new Set<string>();
  const visit = (node: ts.Node) => {
    kinds.add(ts.SyntaxKind[node.kind]);
    if (ts.isIdentifier(node)) names.push(node.text);
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      calls.push(ts.isPropertyAccessExpression(callee) ? callee.name.text : callee.getText(file));
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= ts.SyntaxKind.LastAssignment
    ) {
      assigned.push(node.left.getText(file));
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return {
    calls,
    names,
    assigned,
    kinds,
    errors: (file as { parseDiagnostics?: unknown[] }).parseDiagnostics ?? [],
  };
}

describe('the scroll scripts', () => {
  const scripts = [...SCROLL_SCRIPTS];
  const FORBIDDEN = [
    'click',
    'submit',
    'requestSubmit',
    'focus',
    'dispatchEvent',
    'press',
    'keydown',
    'keyup',
    'keypress',
    'Event',
    'fetch',
    'eval',
    'Function',
    'location',
    'href',
    'form',
  ];

  it('are each a function that only scrolls', () => {
    expect(scripts.length).toBe(5);
    for (const script of scripts) {
      const { calls, names, assigned, kinds, errors } = parsed(script);
      expect(errors, script).toEqual([]);
      // `scrollIntoView` and `scrollBy`, and nothing else is called.
      expect(calls.length, script).toBe(1);
      for (const call of calls) expect(['scrollIntoView', 'scrollBy'], script).toContain(call);
      // Nothing is set, made or thrown in the page.
      expect(assigned, script).toEqual([]);
      for (const kind of ['NewExpression', 'TaggedTemplateExpression', 'ImportKeyword'])
        expect(kinds.has(kind), `${kind} in ${script}`).toBe(false);
      for (const word of FORBIDDEN) {
        expect(names, script).not.toContain(word);
        expect(script.toLowerCase(), script).not.toContain(word.toLowerCase());
      }
    }
  });

  it('scroll one element into view, or the page a way', () => {
    expect(parsed(SCROLL_TO_ELEMENT).calls).toEqual(['scrollIntoView']);
    for (const script of Object.values(SCROLL_PAGE))
      expect(parsed(script).calls).toEqual(['scrollBy']);
  });

  it('are the only page script the client sends', async () => {
    for (const script of scripts) expect(allowedEvaluate({ function: script })).toBe(true);
    expect(allowedEvaluate({ element: 'Submit', target: 'e40', function: SCROLL_TO_ELEMENT })).toBe(
      true,
    );
    // Another script, the same one changed by a space, or with more arguments: refused.
    expect(allowedEvaluate({ function: '() => document.forms[0].submit()' })).toBe(false);
    expect(allowedEvaluate({ function: `${SCROLL_TO_ELEMENT} ` })).toBe(false);
    expect(allowedEvaluate({ function: SCROLL_TO_ELEMENT, filename: 'out.txt' })).toBe(false);
    expect(allowedEvaluate({})).toBe(false);
    // The element only by a snapshot's reference, never a selector.
    expect(allowedEvaluate({ target: 'f1e40', function: SCROLL_TO_ELEMENT })).toBe(true);
    expect(allowedEvaluate({ target: 'form button', function: SCROLL_TO_ELEMENT })).toBe(false);
    expect(allowedEvaluate({ target: 40, function: SCROLL_TO_ELEMENT })).toBe(false);
    const client = new McpClient({ command: 'node', cliPath: '/nowhere/cli.js', args: [] });
    await expect(
      client.call('browser_evaluate', { target: 'e40', function: '(element) => element.click()' }),
    ).rejects.toThrow(/is not allowed/);
  });
});

describe('scrolling', () => {
  it('makes a call only with a fixed scroll script', () => {
    expect(scrollCall('down')).toEqual({
      tool: 'browser_evaluate',
      args: { function: SCROLL_PAGE.down },
    });
    expect(scrollCall({ ref: 'e34', name: 'Submit application' })).toEqual({
      tool: 'browser_evaluate',
      args: { element: 'Submit application', target: 'e34', function: SCROLL_TO_ELEMENT },
    });
    expect(scrollCall({ ref: 'f2e34', name: 'Send' })).not.toBeNull();
    // Only a snapshot's element reference: never a selector a page could have written.
    expect(scrollCall({ ref: 'button[type=submit]', name: 'Send' })).toBeNull();
    expect(scrollCall('sideways' as never)).toBeNull();
  });

  it('finds the Submit control by the submit blocker’s own words, never to click it', () => {
    expect(submitControl(buttons, true)?.ref).toBe('e34');
    // Only buttons in the page's main part.
    expect(
      submitControl(
        buttons.filter(({ ref }) => ref !== 'e34'),
        true,
      ),
    ).toBeNull();
  });

  const languages = Object.keys(SUBMIT_WORDS) as FormLanguage[];
  it.each(languages)('finds the send button in %s', (language) => {
    const name = SUBMIT_WORDS[language].send[0]!;
    const page = [
      { ...buttons[0]!, ref: 'e1', name: 'Back', control: { tag: 'button', type: 'button' } },
      { ...buttons[1]!, ref: 'e2', name },
    ];
    expect(submitControl(page, true)?.ref, name).toBe('e2');
  });

  it('takes the one button that sends the form when its words aren’t known (final step)', () => {
    const unknown = {
      ref: 'e9',
      role: 'button',
      name: 'Haruka',
      href: null,
      inMain: true,
      control: { tag: 'button', type: 'submit' },
    };
    expect(submitControl([unknown], true)?.ref).toBe('e9');
    // "Next" goes on: no Submit on this page.
    expect(submitControl([buttons[0]!], true)).toBeNull();
    // Two that may send: Alex can't tell which.
    expect(submitControl([unknown, { ...unknown, ref: 'e10', name: 'Weiter?' }], true)).toBeNull();
  });
});
