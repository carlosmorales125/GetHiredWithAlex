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
  it('holds amounts written with thousands separators', () => {
    const cases: [string, string, string][] = [
      ['I want $85,000 a year', 'I want ${{dictated.1}} a year', '85,000'],
      ['at least 120,000 euros', 'at least {{dictated.1}} euros', '120,000'],
      ["CHF 1'000 more", 'CHF {{dictated.1}} more', "1'000"],
      ['CHF 1\u2019000 more', 'CHF {{dictated.1}} more', '1\u2019000'],
      ['راتب ١٬٠٠٠ شهريا', 'راتب {{dictated.1}} شهريا', '١٬٠٠٠'],
      ['85\u202f000 €', '{{dictated.1}} €', '85\u202f000'],
      ['85\u00a0000 €', '{{dictated.1}} €', '85\u00a0000'],
    ];
    for (const [given, text, value] of cases) {
      const r = redactInput(given, []);
      expect(r.text).toBe(text);
      expect(r.held['{{dictated.1}}']).toBe(value);
    }
  });

  it('holds amounts in thousands written with a k', () => {
    for (const [given, value] of [
      ['make it 85k please', '85k'],
      ['make it 85 K please', '85 K'],
      ['make it 85.5k please', '85.5k'],
      ['make it 92,5k please', '92,5k'],
    ]) {
      const r = redactInput(given!, []);
      expect(r.text).toBe('make it {{dictated.1}} please');
      expect(r.held['{{dictated.1}}']).toBe(value);
    }
    // Lists of small numbers and words starting with k stay as they are.
    expect(redactInput('move item 3, 4 to 2', []).text).toBe('move item 3, 4 to 2');
    expect(redactInput('use 3 keys', []).text).toBe('use 3 keys');
  });

  it('holds an IBAN whole, its country letters too', () => {
    for (const iban of [
      'DE89 3704 0044 0532 0130 00',
      'DE89370400440532013000',
      'GB82 WEST 1234 5698 7654 32',
    ]) {
      const r = redactInput(`my IBAN is ${iban}, thanks`, []);
      expect(r.text).toBe('my IBAN is {{dictated.1}}, thanks');
      expect(r.held['{{dictated.1}}']).toBe(iban);
    }
    expect(redactInput('on12 this that', []).text).toBe('on12 this that');
    // A real IBAN may hold a group of letters only: it is held whole by its check digits.
    for (const iban of ['MT84 MALT 0110 0001 2345 MTLC AST0 01S', 'GB29 NWBK 6016 1331 9268 19']) {
      const r = redactInput(`IBAN ${iban} please`, []);
      expect(r.text).toBe('IBAN {{dictated.1}} please');
      expect(r.held['{{dictated.1}}']).toBe(iban);
    }
    const valid = redactInput('DE89 3704 0044 0532 0130 00 then open jobs please', []);
    expect(valid.text).toBe('{{dictated.1}} then open jobs please');
    expect(valid.held['{{dictated.1}}']).toBe('DE89 3704 0044 0532 0130 00');
    // Words after an IBAN are no part of it.
    const after = redactInput('DE89 3704 0044 0532 0130 0012 then open jobs please', []);
    expect(after.text).toBe('{{dictated.1}} then open jobs please');
    expect(after.held['{{dictated.1}}']).toBe('DE89 3704 0044 0532 0130 0012');
    const short = redactInput('US12 1234 5678 over the year', []);
    expect(short.text).toBe('{{dictated.1}} over the year');
    expect(short.held['{{dictated.1}}']).toBe('US12 1234 5678');
  });
});
