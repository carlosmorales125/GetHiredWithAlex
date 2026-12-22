import { describe, expect, it } from 'vitest';
import { contextFields } from '../../src/main/fill/form-context';
import type { PageField } from '../../src/main/mcp/snapshot';

const field = (over: Partial<PageField> & Pick<PageField, 'label'>): PageField => ({
  ref: `e${over.label.length}`,
  type: 'text',
  kind: 'value',
  filled: false,
  required: false,
  ...over,
});

describe('contextFields', () => {
  it('gives labels, kinds, choices and whether each is filled, never a value', () => {
    const [phone, upload, list] = contextFields(
      [
        field({ ref: 'e1', label: 'Phone', type: 'tel', filled: true, required: true }),
        field({ ref: 'e2', label: 'Resume', kind: 'file' }),
        field({
          ref: 'e3',
          label: 'Country',
          type: 'select',
          options: ['Brazil', 'Peru'],
          chosen: 'Peru',
        }),
      ],
      { language: 'en', jobCountry: 'US' },
    );
    expect(phone).toEqual({
      id: 'e1',
      label: 'Phone',
      kind: 'tel',
      required: true,
      options: [],
      filled: true,
      key: 'phone',
      sensitive: false,
      idNumber: false,
      payNow: false,
    });
    expect(upload).toMatchObject({ id: 'e2', kind: 'file' });
    expect(list).toMatchObject({ kind: 'select', options: ['Brazil', 'Peru'] });
    expect(list).not.toHaveProperty('chosen');
  });

  it('marks equal-opportunity questions on every form, ID numbers and the pay earned now', () => {
    const fields = [
      field({ label: 'Gender', type: 'select', options: ['Female', 'Male'] }),
      field({ label: 'Passport number' }),
      field({ label: 'Current CTC' }),
      field({ label: 'Expected CTC' }),
    ];
    for (const jobCountry of ['US', 'IN', null] as const) {
      const [gender, passport, current, expected] = contextFields(fields, {
        language: 'en',
        jobCountry,
      });
      expect(gender).toMatchObject({ sensitive: true, key: 'gender' });
      expect(passport).toMatchObject({ idNumber: true, sensitive: false });
      expect(current).toMatchObject({ payNow: true, key: 'salary' });
      expect(expected).toMatchObject({ payNow: false, key: 'salary' });
    }
  });

  it('names a field in a part about someone else as the fill reads it', () => {
    const [contact] = contextFields([field({ label: 'Phone', section: 'Emergency contact' })], {
      language: 'en',
    });
    expect(contact!.label).toBe('Emergency contact: Phone');
  });
});

describe('contextFields and uploads', () => {
  it('counts an upload field as filled once Alex uploaded a file there', () => {
    const [resume, letter] = contextFields(
      [
        field({ ref: 'e1', label: 'Resume/CV', kind: 'file' }),
        field({ ref: 'e2', label: 'Cover Letter', kind: 'file' }),
      ],
      { language: 'en', jobCountry: 'US', uploaded: (label) => label === 'Resume/CV' },
    );
    expect(resume?.filled).toBe(true);
    expect(letter?.filled).toBe(false);
  });
});
