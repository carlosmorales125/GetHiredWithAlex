import type { KnownValue } from '@shared/personal';
import { hideForModel } from '../harness/guards/private-details';
import type { PageButton, PageField, Snapshot } from '../mcp/snapshot';

/** What the model is shown of a page. Values typed in the page never are. */
export interface PageView {
  title: string | null;
  outline: string[];
  fields: {
    ref: string;
    label: string;
    type: PageField['type'] | 'file' | 'password';
    options?: string[];
    /** The part of the form it is in, such as "Emergency contact". */
    section?: string;
    required: boolean;
    filled: boolean;
  }[];
  buttons: { ref: string; name: string }[];
}

const MAX_LINES = 30;
/** Of the whole outline, so a long page doesn't fill the model's context. */
const MAX_OUTLINE = 3_000;
const MAX_LINE = 200;
const MAX_FIELDS = 80;
const MAX_BUTTONS = 30;

/** The first lines of the outline, as many as fit. */
function outlineOf(lines: readonly string[]): string[] {
  const kept: string[] = [];
  let size = 0;
  for (const line of lines.slice(0, MAX_LINES).map(cut)) {
    size += line.length;
    if (size > MAX_OUTLINE) break;
    kept.push(line);
  }
  return kept;
}

const cut = (text: string) => (text.length > MAX_LINE ? `${text.slice(0, MAX_LINE - 1)}…` : text);

/**
 * The page trimmed to its main part, with the values in Your details and any contact details
 * behind placeholders (rule 4g). `restore` puts the hidden values back in the model's answer.
 */
export function pageForModel(input: {
  page: Snapshot;
  fields: readonly PageField[];
  buttons: readonly PageButton[];
  known: readonly KnownValue[];
}) {
  const view: PageView = {
    title: input.page.title,
    outline: outlineOf(input.page.outline),
    fields: input.fields.slice(0, MAX_FIELDS).map((field) => ({
      ref: field.ref,
      label: cut(field.label),
      type: field.kind === 'value' ? field.type : field.kind,
      ...(field.options ? { options: field.options.map(cut) } : {}),
      ...(field.section ? { section: cut(field.section) } : {}),
      required: field.required,
      filled: field.filled,
    })),
    buttons: input.buttons
      .filter(({ inMain }) => inMain)
      .slice(0, MAX_BUTTONS)
      .map(({ ref, name }) => ({ ref, name: cut(name) })),
  };
  return hideForModel(view, input.known);
}
