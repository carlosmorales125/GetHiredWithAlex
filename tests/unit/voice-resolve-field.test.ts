import { describe, expect, it } from 'vitest';
import { resolveField } from '../../src/main/harness/voice/resolve-field';
import type { ContextField } from '../../src/shared/command-context';

let made = 0;
const field = (over: Partial<ContextField> & Pick<ContextField, 'label'>): ContextField => ({
  id: `e${++made}`,
  kind: 'text',
  required: false,
  options: [],
  filled: false,
  key: null,
  sensitive: false,
  idNumber: false,
  payNow: false,
  ...over,
});

const first = field({ label: 'First name', key: 'firstName', required: true });
const email = field({ label: 'E-mail address', kind: 'email', key: 'email', required: true });
const phone = field({ label: 'Phone number', kind: 'tel', key: 'phone' });
const country = field({ label: 'Country', kind: 'select', options: ['Brazil', 'Peru'] });
const desired = field({ label: 'Desired salary', key: 'salary' });
const current = field({ label: 'Current salary', key: 'salary', payNow: true });
const notice = field({ label: 'Notice period', kind: 'select', options: ['None', '2 weeks'] });
const gender = field({
  label: 'Gender',
  kind: 'select',
  key: 'gender',
  sensitive: true,
  options: ['Female', 'Male', 'Decline to self-identify'],
});
const resume = field({ label: 'Résumé/CV', kind: 'file' });
const fields = [first, email, phone, country, desired, current, notice, gender, resume];

const found = (ref: Parameters<typeof resolveField>[0], from = fields) => {
  const result = resolveField(ref, from);
  return result.ok ? result.field : null;
};

describe('resolveField', () => {
  it('finds one field by its label words', () => {
    expect(found({ label: 'phone' })).toBe(phone);
    expect(found({ label: 'notice period' })).toBe(notice);
    expect(found({ label: 'the Notice Period box' })).toBe(notice);
  });

  it('folds case and accents and reads whole words only', () => {
    expect(found({ label: 'resume' })).toBe(resume);
    expect(found({ label: 'RÉSUMÉ' })).toBe(resume);
    // "name" is a word of "First name"; "nam" is no word of any label.
    expect(found({ label: 'nam' })).toBeNull();
  });

  it('finds a field by what it asks for when the words differ', () => {
    expect(found({ label: 'email' })).toBe(email);
  });

  it('asks which when two fields fit, naming at most three', () => {
    const result = resolveField({ label: 'the salary box' }, fields);
    expect(result).toEqual({
      ok: false,
      reply: {
        key: 'reply.clarify.whichField',
        params: { options: JSON.stringify(['Desired salary', 'Current salary']), count: 2 },
      },
    });
    const many = [1, 2, 3, 4, 5].map((n) => field({ label: `Reference ${n}` }));
    const asked = resolveField({ label: 'reference' }, many);
    expect(asked.ok).toBe(false);
    if (!asked.ok) {
      expect(JSON.parse(String(asked.reply.params.options))).toHaveLength(3);
      expect(asked.reply.params.count).toBe(3);
    }
  });

  it('never takes the pay the person earns now for the pay they want', () => {
    expect(found({ label: 'desired salary' })).toBe(desired);
    expect(found({ label: 'expected salary' })).toBe(desired);
    expect(found({ label: 'salary I want' })).toBe(desired);
    expect(found({ label: 'expected salary' }, [current])).toBeNull();
    expect(found({ label: 'current salary' })).toBe(current);
  });

  it('counts the place among the fields of the kind named', () => {
    expect(found({ ordinal: 2, kind: 'select' })).toBe(notice);
    expect(found({ ordinal: 1, kind: 'select' })).toBe(country);
    expect(found({ ordinal: 3 })).toBe(phone);
    expect(found({ ordinal: 4, kind: 'select' })).toBeNull();
    expect(found({ ordinal: 2, kind: 'text' })).toBe(email);
  });

  it('finds the only field of a kind, and asks among several', () => {
    expect(found({ kind: 'file' })).toBe(resume);
    expect(resolveField({ kind: 'select' }, fields)).toMatchObject({
      ok: false,
      reply: { key: 'reply.clarify.whichField' },
    });
  });

  it('says when no field fits', () => {
    expect(resolveField({ label: 'favourite colour' }, fields)).toEqual({
      ok: false,
      reply: { key: 'reply.notFound.field', params: {} },
    });
    expect(resolveField({ label: 'phone' }, [])).toMatchObject({
      ok: false,
      reply: { key: 'reply.notFound.field' },
    });
  });

  it('asks which field when the words hold only fillers', () => {
    expect(resolveField({ label: 'the box' }, fields)).toMatchObject({
      ok: false,
      reply: { key: 'reply.clarify.field' },
    });
  });
});
