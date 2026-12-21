import { describe, expect, it } from 'vitest';
import type { AgentAction } from '../../src/shared/apply';
import {
  checkAction,
  openCall,
  readCall,
  type BrowseContext,
  type GuardedCall,
} from '../../src/main/harness/guards/browse';
import { SUBMIT_WORDS } from '../../src/main/harness/guards/submit';
import type { FormLanguage } from '../../src/shared/languages';
import { McpClient } from '../../src/main/mcp/client';
import type { PageButton, PageField } from '../../src/main/mcp/snapshot';

const fields: PageField[] = [
  { ref: 'e11', label: 'First name', type: 'text', kind: 'value', filled: true, required: true },
  {
    ref: 'e12',
    label: 'Cover note',
    type: 'textarea',
    kind: 'value',
    filled: false,
    required: false,
  },
];

const button = (name: string): PageButton => ({
  ref: 'e40',
  role: 'button',
  name,
  href: null,
  inMain: true,
  control: { tag: 'button', type: 'submit' },
});

const contextWith = (buttons: PageButton[]): BrowseContext => ({
  jobUrl: 'https://jobs.acme.example/123',
  fields,
  buttons,
  filledOnPage: true,
  files: { resume: '/docs/Alex/acme/resume.pdf', cover_letter: null },
  secrets: [],
});

describe('GuardedCall', () => {
  it('cannot be made by hand', () => {
    // @ts-expect-error: only the guard makes browser calls
    const call: GuardedCall = { tool: 'browser_click', args: { target: 'e40' } };
    expect(call.tool).toBe('browser_click');
  });

  it('types with submit: false, whatever is typed', () => {
    const context = contextWith([]);
    const actions: AgentAction[] = [
      { kind: 'fill', ref: 'e11', value: 'Maya' },
      { kind: 'fill', ref: 'e11', value: 'Maya\nSmith' },
      { kind: 'fill', ref: 'e12', value: 'One line\nand another' },
    ];
    for (const action of actions) {
      const check = checkAction(action, context);
      expect(check.ok).toBe(true);
      if (!check.ok) continue;
      const typed = check.calls.filter(({ tool }) => tool === 'browser_type');
      expect(typed.length).toBeGreaterThan(0);
      for (const call of typed) expect(call.args.submit).toBe(false);
    }
  });

  it('never presses keys or runs page script through the client', async () => {
    const client = new McpClient({ command: 'node', cliPath: '/nowhere/cli.js', args: [] });
    await expect(client.call('browser_press_key', { key: 'Enter' })).rejects.toThrow(
      /is not allowed/,
    );
    await expect(
      client.call('browser_evaluate', { function: '() => document.forms[0].submit()' }),
    ).rejects.toThrow(/is not allowed/);
  });

  it('refuses "Submit application" after a filled field', () => {
    const check = checkAction(
      { kind: 'click', ref: 'e40' },
      contextWith([button('Submit application')]),
    );
    expect(check).toEqual({ ok: false, reason: 'submit' });
  });

  const languages = Object.keys(SUBMIT_WORDS) as FormLanguage[];
  it.each(languages)('refuses the first send word in %s after a filled field', (language) => {
    const word = SUBMIT_WORDS[language].send[0]!;
    const check = checkAction({ kind: 'click', ref: 'e40' }, contextWith([button(word)]));
    expect(check, word).toEqual({ ok: false, reason: 'submit' });
  });

  it('covers every form language', () => {
    expect(languages.length).toBeGreaterThanOrEqual(19);
    expect(languages).toContain('nl');
  });

  it('reads the page with a snapshot', () => {
    expect(readCall('browser_snapshot', {})).toEqual({ tool: 'browser_snapshot', args: {} });
  });

  it('opens only the job site, application sites and sign-in pages', () => {
    const job = 'https://jobs.acme.example/123';
    expect(openCall('https://jobs.acme.example/apply', job)).toEqual({
      tool: 'browser_navigate',
      args: { url: 'https://jobs.acme.example/apply' },
    });
    expect(openCall('https://boards.greenhouse.io/acme/jobs/1', job)).not.toBeNull();
    expect(openCall('https://elsewhere.example/', job)).toBeNull();
    expect(openCall('file:///etc/passwd', job)).toBeNull();
    expect(openCall('javascript:alert(1)', job)).toBeNull();
  });
});
