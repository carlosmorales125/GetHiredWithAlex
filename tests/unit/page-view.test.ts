import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pageForModel } from '../../src/main/fill/page-view';
import type { Control } from '../../src/main/harness/guards/submit';
import { knownValues } from '../../src/main/personal/known';
import { pageButtons, pageFields, readSnapshot } from '../../src/main/mcp/snapshot';
import { fullProfile } from '../fixtures/forms/common-fields';

const form = readFileSync(join(import.meta.dirname, '../fixtures/snapshots/form.txt'), 'utf8');
const controls = new Map<string, Control>([
  ['e11', { tag: 'input', type: 'text' }],
  ['e13', { tag: 'input', type: 'email' }],
  ['e15', { tag: 'input', type: 'tel' }],
  ['e27', { tag: 'textarea', type: 'textarea' }],
  ['e29', { tag: 'input', type: 'file' }],
  ['e31', { tag: 'input', type: 'password' }],
  ['e32', { tag: 'button', type: 'button' }],
  ['e33', { tag: 'button', type: 'submit' }],
]);

/** The fixture page, signed in as the user, with their details showing. */
const signedIn = form
  .replace('Step 1 of 3', 'Signed in as maya.okafor@example.com, +1 404 555 0142')
  .replace(
    'textbox "Email" [ref=e13]: old@example.com',
    'textbox "Email" [ref=e13]: maya.okafor@example.com',
  );

describe('the page as the model sees it', () => {
  const view = (text: string) => {
    const page = readSnapshot(text);
    return pageForModel({
      page,
      fields: pageFields(page.elements, controls),
      buttons: pageButtons(page.elements, controls),
      known: knownValues(fullProfile),
    });
  };

  it('holds the outline, the fields without their values, and the buttons of the main part', () => {
    const { value } = view(form);
    expect(value.title).toBe('Apply – Acme');
    expect(value.outline).toEqual(['# Senior Engineer', 'Step 1 of 3']);
    expect(value.fields[0]).toEqual({
      ref: 'e11',
      label: 'First name',
      type: 'text',
      required: true,
      filled: false,
    });
    expect(value.fields.find(({ ref }) => ref === 'e17')).toEqual({
      ref: 'e17',
      label: 'Country',
      type: 'select',
      options: ['Choose', 'United States', 'Canada'],
      required: false,
      filled: false,
    });
    expect(value.fields.find(({ ref }) => ref === 'e29')?.type).toBe('file');
    expect(value.fields.find(({ ref }) => ref === 'e31')?.type).toBe('password');
    expect(value.buttons).toEqual([
      { ref: 'e32', name: 'Upload resume' },
      { ref: 'e33', name: 'Next' },
    ]);
  });

  it('never carries what is typed in the page, nor the details of the user', () => {
    const { value } = view(signedIn);
    const text = JSON.stringify(value);
    expect(text).not.toContain('old@example.com');
    expect(text).not.toContain('maya.okafor@example.com');
    expect(text).not.toContain('555 0142');
    expect(value.outline[1]).toBe('Signed in as {{email.primary}}, {{phone.primary}}');
  });

  it('keeps long pages short', () => {
    const long = form.replace(
      '- paragraph [ref=e8]: Step 1 of 3',
      Array.from(
        { length: 200 },
        (_, at) => `- paragraph [ref=p${at}]: ${'word '.repeat(100)}`,
      ).join('\n    '),
    );
    const { value } = view(long);
    expect(JSON.stringify(value.outline).length).toBeLessThan(4_000);
  });
});
