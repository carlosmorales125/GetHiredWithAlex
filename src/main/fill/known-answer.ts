import type { FillSetup } from '@shared/apply';
import type { ContextField } from '@shared/command-context';
import type { PersonalItem } from '@shared/personal';
import { bankFor } from './plan-page';
import { resolveField, type FormField } from './resolve';

/**
 * The answer Your details or saved answers hold for a field of the form, found by the fill code
 * as it fills the field itself (never a model), for "fill the phone from my details". Null when
 * neither holds one, or not the one asked for (`source`), and for a field Alex never fills from
 * them: a file, a password, a sensitive question or an ID number.
 */
export function knownAnswer(
  field: ContextField,
  setup: FillSetup,
  source?: 'personal_data' | 'answer_bank',
): string | null {
  if (field.kind === 'file' || field.kind === 'password') return null;
  if (field.sensitive || field.idNumber || field.payNow) return null;
  const asked: FormField = {
    label: field.label,
    type: field.kind,
    ...(field.options.length > 0 ? { options: field.options } : {}),
  };
  const resolved = resolveField(asked, {
    items: setup.items as PersonalItem[],
    bank: bankFor(setup.answers, setup.company),
    language: setup.language,
    jobCountry: setup.jobCountry ?? null,
  });
  if (resolved.kind !== 'fill') return null;
  const from = resolved.source.kind === 'answer_bank' ? 'answer_bank' : 'personal_data';
  if (source !== undefined && source !== from) return null;
  return resolved.value;
}
