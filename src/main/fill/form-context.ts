import type { ContextField } from '@shared/command-context';
import { MAX_CONTEXT_FIELDS } from '@shared/command-context';
import type { CountryCode } from '@shared/countries';
import type { FormLanguage } from '@shared/languages';
import type { PageField } from '../mcp/snapshot';
import { fieldKey, normalizeLabel } from './field-labels';
import { asAsked } from './plan-page';
import { asksPayNow } from './resolve';
import { labelLanguage, yourselfReason } from './yourself';

/** The US equal-opportunity questions, sensitive on every form to a request. */
const EQUAL_OPPORTUNITY: ReadonlySet<string> = new Set([
  'gender',
  'ethnicity',
  'disability',
  'veteran',
]);

/**
 * The fields of a page as a request may name them (`CommandContext.form`): labels as the fill plan
 * reads them, kinds, choices, and whether each is filled, never a value. Code's own reading comes
 * along: what each asks for, whether it is a sensitive question or an ID number, and whether it
 * asks the pay the person earns now.
 */
export function contextFields(
  fields: readonly PageField[],
  setup: {
    language: FormLanguage;
    jobCountry?: CountryCode | null | undefined;
    /** Whether Alex uploaded a file to the field with this label (as asked) on this page. */
    uploaded?: (label: string) => boolean;
  },
): ContextField[] {
  const jobCountry = setup.jobCountry ?? null;
  return fields.slice(0, MAX_CONTEXT_FIELDS).map((page) => {
    const field = asAsked(page);
    const language = labelLanguage(field.label, setup.language, jobCountry);
    const key = fieldKey(field.label, language);
    const reason = yourselfReason(field.label, language, jobCountry, {
      field: { type: field.type, ...(field.options ? { options: field.options } : {}) },
    });
    const kind =
      field.kind === 'file' ? 'file' : field.kind === 'password' ? 'password' : field.type;
    return {
      id: field.ref.slice(0, 100),
      label: field.label.slice(0, 500),
      kind,
      required: field.required,
      options: (field.options ?? []).slice(0, 200).map((option) => option.slice(0, 500)),
      filled:
        field.kind === 'file'
          ? field.filled || (setup.uploaded?.(field.label) ?? false)
          : field.filled,
      key,
      sensitive: reason === 'sensitive' || (key !== null && EQUAL_OPPORTUNITY.has(key)),
      idNumber: reason === 'id',
      payNow: key === 'salary' && asksPayNow(normalizeLabel(field.label), language),
    };
  });
}
