import { describe, expect, it } from 'vitest';
import { redactInput } from '../../src/main/harness/voice/redact';

describe('redactInput', () => {
  it('holds a dictated phone number', () => {
    const { text, held } = redactInput('my phone is 555 0101, use it', []);
    expect(text).toBe('my phone is {{dictated.1}}, use it');
    expect(held).toEqual({ '{{dictated.1}}': '555 0101' });
  });

  it('uses the known placeholder for a value from Your details', () => {
    const known = [{ key: 'email.primary', value: 'ana@example.com' }];
    const { text, held } = redactInput('send ana@example.com the file', known);
    expect(text).toBe('send {{email.primary}} the file');
    expect(held).toEqual({});
  });

  it('numbers by order and reuses a placeholder for a repeated value', () => {
    const { text, held } = redactInput(
      'mail bob@x.org or call +1 (404) 555-0101 then bob@x.org and 4040',
      [],
    );
    expect(text).toBe(
      'mail {{dictated.1}} or call {{dictated.2}} then {{dictated.1}} and {{dictated.3}}',
    );
    expect(Object.keys(held)).toHaveLength(3);
    expect(held['{{dictated.1}}']).toBe('bob@x.org');
  });

  it('holds links and dates, in digits and with a month name', () => {
    const { text, held } = redactInput(
      'see https://a.example/x born 12/05/1990 or 1990-05-12 or May 12 1990',
      [],
    );
    expect(text).toBe('see {{dictated.1}} born {{dictated.2}} or {{dictated.3}} or {{dictated.4}}');
    expect(held['{{dictated.4}}']).toBe('May 12 1990');
  });

  it('leaves short numbers alone', () => {
    expect(redactInput('move item 3 to 1', []).text).toBe('move item 3 to 1');
  });

  it('holds links written without a scheme', () => {
    const r = redactInput(
      'my site is janedoe.dev and linkedin.com/in/jane, also github.com/user.',
      [],
    );
    expect(r.text).toBe('my site is {{dictated.1}} and {{dictated.2}}, also {{dictated.3}}.');
    expect(r.held['{{dictated.2}}']).toBe('linkedin.com/in/jane');
    expect(r.held['{{dictated.3}}']).toBe('github.com/user');
  });

  it('leaves ordinary sentences alone', () => {
    for (const t of [
      'e.g. the summary, Mr. Smith said',
      'use version 1.2.3 please',
      'end.Start now',
      'open a.b',
    ]) {
      expect(redactInput(t, []).text).toBe(t);
    }
  });

  it('holds digits written in other scripts, with the original text', () => {
    const arabic = redactInput('رقمي ٠١٢٣٤٥٦٧٨٩٠', []);
    expect(arabic.text).toBe('رقمي {{dictated.1}}');
    expect(arabic.held['{{dictated.1}}']).toBe('٠١٢٣٤٥٦٧٨٩٠');
    const full = redactInput('call ０１２３４５６７８９ now', []);
    expect(full.text).toBe('call {{dictated.1}} now');
    expect(full.held['{{dictated.1}}']).toBe('０１２３４５６７８９');
    expect(redactInput('जन्म १२/०५/१९९०', []).text).toBe('जन्म {{dictated.1}}');
  });

  it('does not let typed braces collide with a held value', () => {
    const r = redactInput('use {{dictated.1}} and 555 0101', []);
    expect(r.text).toBe('use {{dictated.1}} and {{dictated.2}}');
    expect(r.held).toEqual({ '{{dictated.2}}': '555 0101' });
  });
});
