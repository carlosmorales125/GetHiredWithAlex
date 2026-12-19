import type { FormField } from '../fill/resolve';
import type { Control } from '../harness/guards/submit';

/** One element of Playwright MCP's page snapshot. */
export interface SnapshotElement {
  ref: string;
  role: string;
  name: string;
  /** What a field holds, as the snapshot shows it. */
  value: string | null;
  checked: boolean;
  disabled: boolean;
  required: boolean;
  /** A link's full address. */
  href: string | null;
  /** The name of the group a radio button is in. */
  group: string | null;
  /**
   * The part of the form the element is in: the named group (a fieldset) around it, else the
   * nearest heading above it below the page's title. Null when there is none.
   */
  section: string | null;
  /** The choices of a list. */
  options: { label: string; selected: boolean }[];
  /** Not in the page's header, navigation, footer or side bar. */
  inMain: boolean;
  /** Text boxes, buttons, check boxes and radio buttons can be other things in disguise: Alex reads what they really are. */
  needsControl: boolean;
}

export interface Snapshot {
  url: string | null;
  title: string | null;
  elements: SnapshotElement[];
  /** Headings and text of the main part, for the model to know where it is. */
  outline: string[];
}

/** A form field on the page, ready for `resolveField`. */
export interface PageField {
  /** The field, or a radio group's first choice. */
  ref: string;
  label: string;
  type: FormField['type'];
  /** `file` takes an upload; `password` is left to the user. */
  kind: 'value' | 'file' | 'password';
  options?: string[];
  /** Each radio button of a group. */
  choices?: { label: string; ref: string; control?: Control }[];
  /** What a check box really is, when Alex read it. */
  control?: Control;
  filled: boolean;
  required: boolean;
  /** A list's chosen option, which may be a real answer even when it is the first. */
  chosen?: string | null;
  /** The part of the form it is in, such as "Emergency contact" (`SnapshotElement.section`). */
  section?: string | null;
}

export interface PageButton {
  ref: string;
  role: string;
  name: string;
  href: string | null;
  inMain: boolean;
  control: Control | null;
}

/** `- role "name" [attr] [ref=e1]: value` */
const LINE = /^(\s*)- ([a-z]+)(?: "((?:[^"\\]|\\.)*)")?((?: \[[^\]]*\])*)(?::(?: (.*))?)?$/;
const PROPERTY = /^(\s*)- \/(\w+): (.*)$/;
const OUTSIDE = new Set(['banner', 'navigation', 'contentinfo', 'complementary']);
const GROUPS = new Set(['group', 'radiogroup']);
const LABELS_OF_FORM = new Set(['heading', 'paragraph', 'listitem']);
const NEEDS_CONTROL = new Set(['textbox', 'button', 'checkbox', 'radio']);

const unquote = (text: string) =>
  text.startsWith('"') && text.endsWith('"')
    ? text.slice(1, -1).replace(/\\(.)/g, '$1')
    : text.replace(/\\(.)/g, '$1');

function absolute(href: string, base: string | null): string | null {
  try {
    return new URL(href, base ?? undefined).href;
  } catch {
    return null;
  }
}

/** Reads the answer of `browser_snapshot` (or of an action that shows the page after it). */
export function readSnapshot(text: string): Snapshot {
  const url = /^- Page URL: (.+)$/m.exec(text)?.[1]?.trim() ?? null;
  const title = /^- Page Title: (.+)$/m.exec(text)?.[1]?.trim() ?? null;
  const yaml = /```yaml\n([\s\S]*?)\n```/.exec(text)?.[1];
  const snapshot: Snapshot = { url, title, elements: [], outline: [] };
  if (!yaml) return snapshot;

  /** The nearest heading so far below the page's title (level 2 and down), in the main part. */
  let heading: string | null = null;
  /** The elements above the current line, with their indent. */
  const above: { indent: number; role: string; name: string; element: SnapshotElement | null }[] =
    [];
  for (const line of yaml.split('\n')) {
    const property = PROPERTY.exec(line);
    if (property) {
      const [, , key, value = ''] = property;
      const owner = above.at(-1)?.element;
      if (key === 'url' && owner) owner.href = absolute(value.trim(), url);
      continue;
    }
    const match = LINE.exec(line);
    if (!match) continue;
    const [, spaces = '', role = '', rawName, rawAttrs = '', rawValue] = match;
    const indent = spaces.length;
    while (above.length > 0 && above.at(-1)!.indent >= indent) above.pop();
    const name = rawName === undefined ? '' : unquote(`"${rawName}"`);
    const attrs = [...rawAttrs.matchAll(/\[([^\]]*)\]/g)].map(([, attr = '']) => attr);
    const ref = attrs.find((attr) => attr.startsWith('ref='))?.slice(4) ?? null;

    const parent = above.at(-1)?.element;
    if (role === 'option' && parent) {
      parent.options.push({ label: name, selected: attrs.includes('selected') });
      above.push({ indent, role, name, element: null });
      continue;
    }
    const outside = above.some(({ role: up }) => OUTSIDE.has(up));
    const value = rawValue === undefined || rawValue === '' ? null : unquote(rawValue.trim());
    if (LABELS_OF_FORM.has(role) && !outside) {
      const words = role === 'heading' ? `# ${name}` : (value ?? name);
      if (words) snapshot.outline.push(words);
    }
    // The page's title (level 1) often names the job, never a part of the form.
    if (role === 'heading' && !outside && !attrs.includes('level=1')) heading = name.trim() || null;
    // A radio's own group is its label; the section is a named group around that.
    const groups = [...above]
      .reverse()
      .filter(({ role: up, name: named }) => GROUPS.has(up) && named);
    const enclosing = role === 'radio' ? groups[1] : groups[0];
    const section = enclosing?.name ?? heading;
    const element: SnapshotElement | null =
      ref === null || role === 'generic' || role === 'text'
        ? null
        : {
            ref,
            role,
            name,
            value:
              role === 'textbox' || role === 'combobox' || role === 'spinbutton' ? value : null,
            checked: attrs.some((attr) => attr === 'checked' || attr === 'checked=true'),
            disabled: attrs.includes('disabled'),
            required: attrs.includes('required'),
            href: null,
            group:
              role === 'radio'
                ? ([...above].reverse().find(({ role: up }) => GROUPS.has(up))?.name ?? null)
                : null,
            section,
            options: [],
            inMain: !outside,
            needsControl: NEEDS_CONTROL.has(role),
          };
    if (element) snapshot.elements.push(element);
    above.push({ indent, role, name, element });
  }
  return snapshot;
}

const TEXT_TYPES: Record<string, FormField['type']> = {
  email: 'email',
  tel: 'tel',
  url: 'url',
  number: 'number',
  date: 'date',
};

/**
 * The form fields on a page. A text box is only listed once Alex knows what it really is, so a
 * password field is never taken for a text field.
 */
export function pageFields(
  elements: readonly SnapshotElement[],
  controls: ReadonlyMap<string, Control>,
): PageField[] {
  const fields: PageField[] = [];
  const groups = new Map<string, PageField>();
  for (const element of elements) {
    if (element.disabled) continue;
    const base = {
      ref: element.ref,
      label: element.name,
      required: element.required,
      ...(element.section ? { section: element.section } : {}),
    };
    const control = controls.get(element.ref);
    switch (element.role) {
      case 'textbox': {
        if (!control) continue;
        if (control.type === 'password') {
          fields.push({ ...base, type: 'text', kind: 'password', filled: element.value !== null });
          continue;
        }
        const type =
          control.tag === 'textarea' ? 'textarea' : (TEXT_TYPES[control.type ?? ''] ?? 'text');
        fields.push({ ...base, type, kind: 'value', filled: element.value !== null });
        continue;
      }
      // A number field: only ever an input, so it needs no closer look.
      case 'spinbutton':
        fields.push({ ...base, type: 'number', kind: 'value', filled: element.value !== null });
        continue;
      case 'button':
        if (control?.tag === 'input' && control.type === 'file') {
          fields.push({ ...base, type: 'text', kind: 'file', filled: false });
        }
        continue;
      case 'combobox': {
        const options = element.options.map(({ label }) => label);
        const chosen = element.options.findIndex(({ selected }) => selected);
        fields.push({
          ...base,
          type: 'select',
          kind: 'value',
          options,
          filled: options.length > 0 ? chosen > 0 : element.value !== null,
          chosen: chosen >= 0 ? (options[chosen] ?? null) : element.value,
        });
        continue;
      }
      case 'checkbox':
        fields.push({
          ...base,
          type: 'checkbox',
          kind: 'value',
          filled: element.checked,
          ...(control ? { control } : {}),
        });
        continue;
      case 'radio': {
        const group = element.group === null ? null : groups.get(element.group);
        const choice = { label: element.name, ref: element.ref, ...(control ? { control } : {}) };
        if (group) {
          group.options!.push(element.name);
          group.choices!.push(choice);
          group.filled ||= element.checked;
          group.required ||= element.required;
          continue;
        }
        const field: PageField = {
          ...base,
          label: element.group ?? element.name,
          type: 'radio',
          kind: 'value',
          options: [element.name],
          choices: [choice],
          filled: element.checked,
        };
        if (element.group !== null) groups.set(element.group, field);
        fields.push(field);
        continue;
      }
      default:
        continue;
    }
  }
  return fields;
}

/** The buttons and links on a page. File inputs dressed as buttons are fields, not buttons. */
export function pageButtons(
  elements: readonly SnapshotElement[],
  controls: ReadonlyMap<string, Control>,
): PageButton[] {
  return elements
    .filter(({ role, disabled }) => (role === 'button' || role === 'link') && !disabled)
    .filter(({ ref }) => {
      const control = controls.get(ref);
      return !(control?.tag === 'input' && control.type === 'file');
    })
    .map(({ ref, role, name, href, inMain }) => ({
      ref,
      role,
      name,
      href,
      inMain,
      control: controls.get(ref) ?? null,
    }));
}
