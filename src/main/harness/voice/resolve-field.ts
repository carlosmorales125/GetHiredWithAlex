import type { ContextField, ContextFieldKind } from '@shared/command-context';
import type { FieldRef } from '@shared/commands';
import { FORM_LANGUAGE_CODES } from '@shared/languages';
import type { Reply } from '@shared/replies';
import { fieldKey, holds, normalizeLabel } from '../../fill/field-labels';

export type FieldResolution = { ok: true; field: ContextField } | { ok: false; reply: Reply };

/** The most labels a "which field" question names. */
const MAX_NAMED = 3;

/** The page's kinds each kind a request names stands for. */
const KINDS: Record<NonNullable<FieldRef['kind']>, readonly ContextFieldKind[]> = {
  text: ['text', 'email', 'tel', 'url', 'number', 'textarea'],
  select: ['select'],
  radio: ['radio'],
  checkbox: ['checkbox'],
  file: ['file'],
  date: ['date'],
};

/** A label as compared here: `normalizeLabel`, then without accents ("Résumé" is "resume"). */
const fold = (text: string) =>
  normalizeLabel(text).normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');

/**
 * Words a request names a field with that are no part of its label ("the salary box"), in
 * English. In other languages the model leaves them out.
 */
const FILLERS: ReadonlySet<string> = new Set([
  'the',
  'a',
  'an',
  'my',
  'this',
  'that',
  'for',
  'of',
  'in',
  'i',
  'me',
  'box',
  'field',
  'fields',
  'question',
  'input',
  'dropdown',
  'list',
  'menu',
  'one',
]);

/**
 * Words saying a request means the pay the person wants: such a request never means a field that
 * asks the pay they earn now (`payNow`), whatever else its words fit. Folded like labels.
 */
const PAY_WANTED: ReadonlySet<string> = new Set(
  [
    'desired',
    'expected',
    'expect',
    'expecting',
    'expectation',
    'expectations',
    'wanted',
    'want',
    'wish',
    'target',
    'asking',
    'deseado',
    'deseada',
    'esperado',
    'esperada',
    'pretension',
    'pretensao',
    'desejado',
    'desejada',
    'souhaite',
    'souhaitee',
    'attendu',
    'pretentions',
    'gewunscht',
    'gewunschtes',
    'gehaltsvorstellung',
    'vorstellung',
    'ожидаемая',
    'ожидания',
    'желаемая',
    'diharapkan',
  ].map(fold),
);

const words = (text: string) => fold(text).split(' ').filter(Boolean);

/** Each `FieldKey` the words may name in any form language ("email" is `email`). */
function keysOf(text: string): Set<string> {
  const keys = new Set<string>();
  for (const language of FORM_LANGUAGE_CODES) {
    const key = fieldKey(text, language);
    if (key) keys.add(key);
  }
  return keys;
}

const named = (fields: readonly ContextField[]): Reply => {
  const labels = fields.slice(0, MAX_NAMED).map(({ label }) => label);
  return {
    key: 'reply.clarify.whichField',
    params: { options: JSON.stringify(labels), count: labels.length },
  };
};

/**
 * The one field of the page a request means, by code only: by the words of its label (case and
 * accents aside, whole words), by what it asks for ("email" is the "E-mail address" field), by its
 * place among the page's fields of a kind ("the second dropdown"), or by its kind. Several fit:
 * it asks which, naming up to three, and never picks one. A request for the pay the person wants
 * never means a field that asks the pay they earn now.
 */
export function resolveField(ref: FieldRef, fields: readonly ContextField[]): FieldResolution {
  let found = [...fields];
  if (ref.kind) {
    const kinds = KINDS[ref.kind];
    found = found.filter(({ kind }) => kinds.includes(kind));
  }
  if (ref.label !== undefined) {
    const said = words(ref.label).filter((word) => !FILLERS.has(word));
    const wantsPay = said.some((word) => PAY_WANTED.has(word));
    const wanted = said.filter((word) => !PAY_WANTED.has(word));
    if (wanted.length === 0 && ref.kind === undefined && ref.ordinal === undefined) {
      return { ok: false, reply: { key: 'reply.clarify.field', params: {} } };
    }
    if (wantsPay) found = found.filter(({ payNow }) => !payNow);
    if (wanted.length > 0) {
      const byWords = found.filter((field) => {
        const label = fold(field.label);
        return wanted.every((word) => holds(label, word));
      });
      // Only when no label holds the words: what they ask for ("email" for "E-mail address").
      const keys = byWords.length > 0 ? null : keysOf(wanted.join(' '));
      found = keys ? found.filter(({ key }) => key !== null && keys.has(key)) : byWords;
    }
  }
  if (ref.ordinal !== undefined) {
    const at = found[ref.ordinal - 1];
    found = at ? [at] : [];
  }
  const [only] = found;
  if (!only) return { ok: false, reply: { key: 'reply.notFound.field', params: {} } };
  if (found.length > 1) return { ok: false, reply: named(found) };
  return { ok: true, field: only };
}
