import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Control } from '../../src/main/harness/guards/submit';
import { pageButtons, pageFields, readSnapshot } from '../../src/main/mcp/snapshot';

const form = readFileSync(join(import.meta.dirname, '../fixtures/snapshots/form.txt'), 'utf8');

/** What Alex's own code reads from each element in the fixture page. */
const controls = new Map<string, Control>([
  ['e11', { tag: 'input', type: 'text' }],
  ['e13', { tag: 'input', type: 'email' }],
  ['e15', { tag: 'input', type: 'tel' }],
  ['e21', { tag: 'input', type: 'radio' }],
  ['e23', { tag: 'input', type: 'radio' }],
  ['e25', { tag: 'input', type: 'checkbox' }],
  ['e27', { tag: 'textarea', type: 'textarea' }],
  ['e29', { tag: 'input', type: 'file' }],
  ['e31', { tag: 'input', type: 'password' }],
  ['e32', { tag: 'button', type: 'button' }],
  ['e33', { tag: 'button', type: 'submit' }],
]);

describe('reading a page snapshot', () => {
  const page = readSnapshot(form);

  it('reads the address, the title and an outline of the main part', () => {
    expect(page.url).toBe('https://jobs.acme.example/apply');
    expect(page.title).toBe('Apply – Acme');
    expect(page.outline).toEqual(['# Senior Engineer', 'Step 1 of 3']);
  });

  it('lists the elements that need a look at what they really are', () => {
    expect(page.elements.filter((element) => element.needsControl).map((e) => e.ref)).toEqual([
      'e11',
      'e13',
      'e15',
      'e21',
      'e23',
      'e25',
      'e27',
      'e29',
      'e31',
      'e32',
      'e33',
    ]);
  });

  it('turns the form into fields Alex can answer', () => {
    expect(pageFields(page.elements, controls)).toEqual([
      {
        ref: 'e11',
        label: 'First name',
        type: 'text',
        kind: 'value',
        filled: false,
        required: true,
      },
      { ref: 'e13', label: 'Email', type: 'email', kind: 'value', filled: true, required: false },
      { ref: 'e15', label: 'Phone', type: 'tel', kind: 'value', filled: false, required: false },
      {
        ref: 'e17',
        label: 'Country',
        type: 'select',
        kind: 'value',
        options: ['Choose', 'United States', 'Canada'],
        filled: false,
        chosen: 'Choose',
        required: false,
      },
      {
        ref: 'e21',
        label: 'Are you legally authorized to work in the US?',
        type: 'radio',
        kind: 'value',
        options: ['Yes', 'No'],
        choices: [
          { label: 'Yes', ref: 'e21', control: { tag: 'input', type: 'radio' } },
          { label: 'No', ref: 'e23', control: { tag: 'input', type: 'radio' } },
        ],
        filled: false,
        required: false,
      },
      {
        ref: 'e25',
        label: 'I agree to the privacy notice',
        type: 'checkbox',
        kind: 'value',
        filled: false,
        required: false,
        control: { tag: 'input', type: 'checkbox' },
      },
      {
        ref: 'e27',
        label: 'Why do you want to work here?',
        type: 'textarea',
        kind: 'value',
        filled: false,
        required: false,
      },
      { ref: 'e29', label: 'Resume', type: 'text', kind: 'file', filled: false, required: false },
      {
        ref: 'e31',
        label: 'Password',
        type: 'text',
        kind: 'password',
        filled: false,
        required: false,
      },
    ]);
  });

  it('lists buttons and links, with full addresses, and which are outside the main part', () => {
    expect(pageButtons(page.elements, controls)).toEqual([
      {
        ref: 'e4',
        role: 'link',
        name: 'Acme careers',
        href: 'https://jobs.acme.example/',
        inMain: false,
        control: null,
      },
      {
        ref: 'e5',
        role: 'link',
        name: 'All jobs',
        href: 'https://jobs.acme.example/jobs',
        inMain: false,
        control: null,
      },
      {
        ref: 'e32',
        role: 'button',
        name: 'Upload resume',
        href: null,
        inMain: true,
        control: { tag: 'button', type: 'button' },
      },
      {
        ref: 'e33',
        role: 'button',
        name: 'Next',
        href: null,
        inMain: true,
        control: { tag: 'button', type: 'submit' },
      },
      {
        ref: 'e35',
        role: 'link',
        name: 'Privacy',
        href: 'https://jobs.acme.example/privacy',
        inMain: false,
        control: null,
      },
    ]);
  });

  it('reads checked boxes, chosen options and quoted names', () => {
    const snapshot = [
      '### Page',
      '- Page URL: https://x.example/a',
      '```yaml',
      '- main [ref=e1]:',
      '  - checkbox "I am 18 \\"or older\\"" [checked] [ref=e2]',
      '  - combobox "Size" [ref=e3]:',
      '    - option "Small"',
      '    - option "Large" [selected]',
      '  - radio "Yes" [checked] [ref=e4]',
      '  - textbox "City" [disabled] [ref=e5]',
      '```',
    ].join('\n');
    const fields = pageFields(readSnapshot(snapshot).elements, new Map());
    expect(fields.map(({ label, filled }) => [label, filled])).toEqual([
      ['I am 18 "or older"', true],
      ['Size', true],
      ['Yes', true],
    ]);
  });

  it('reads number fields, empty or filled', () => {
    const { elements } = readSnapshot(
      [
        '### Page',
        '- Page URL: https://x.example/a',
        '```yaml',
        '- main [ref=e1]:',
        '  - spinbutton "How many years of experience do you have?" [ref=e2]',
        '  - spinbutton "Notice period in weeks" [ref=e3]: "4"',
        '```',
      ].join('\n'),
    );
    expect(pageFields(elements, new Map())).toEqual([
      {
        ref: 'e2',
        label: 'How many years of experience do you have?',
        type: 'number',
        kind: 'value',
        filled: false,
        required: false,
      },
      {
        ref: 'e3',
        label: 'Notice period in weeks',
        type: 'number',
        kind: 'value',
        filled: true,
        required: false,
      },
    ]);
  });

  it('gives nothing for text that is not a snapshot', () => {
    expect(readSnapshot('### Error\nNo open pages')).toEqual({
      url: null,
      title: null,
      elements: [],
      outline: [],
    });
  });
});

describe('the section a field is in', () => {
  const snapshot = [
    '- Page URL: https://jobs.acme.example/apply',
    '```yaml',
    '- main [ref=m1]:',
    '  - heading "Emergency Response Coordinator" [level=1] [ref=h1]',
    '  - textbox "First name" [ref=e1]',
    '  - heading "Contact information" [level=2] [ref=h2]',
    '  - textbox "Phone" [ref=e2]',
    '  - group "Emergency contact" [ref=g1]:',
    '    - textbox "Phone" [ref=e3]',
    '    - group "Is this person a relative?" [ref=g2]:',
    '      - radio "Yes" [ref=e4]',
    '      - radio "No" [ref=e5]',
    '  - textbox "City" [ref=e6]',
    '  - heading "References" [level=3] [ref=h3]',
    '  - textbox "E-mail" [ref=e7]',
    '```',
  ].join('\n');
  const controls = new Map<string, Control>(
    ['e1', 'e2', 'e3', 'e6', 'e7'].map((ref) => [ref, { tag: 'input', type: 'text' }]),
  );
  const fields = pageFields(readSnapshot(snapshot).elements, controls);
  const sections = Object.fromEntries(fields.map(({ ref, section }) => [ref, section ?? null]));

  it('is the named group the field is in, or the nearest heading above it', () => {
    expect(sections).toEqual({
      // The page's title is no section: a job called "Emergency …" names no one.
      e1: null,
      e2: 'Contact information',
      e3: 'Emergency contact',
      // A radio group's own name is its label; its section is the group around it.
      e4: 'Emergency contact',
      e6: 'Contact information',
      e7: 'References',
    });
  });
});

describe('headings that are no section of the form', () => {
  const read = (lines: string[]) => {
    const snapshot = ['- Page URL: https://jobs.acme.example/apply', '```yaml', ...lines, '```'];
    const elements = readSnapshot(snapshot.join('\n')).elements;
    const controls = new Map<string, Control>(
      elements.map(({ ref }) => [ref, { tag: 'input', type: 'text' }]),
    );
    return Object.fromEntries(
      pageFields(elements, controls).map(({ label, section }) => [label, section ?? null]),
    );
  };
  const description =
    'Acme builds freight software used by thousands of trucks every day across the country.';

  it('skips a job description’s headings above the form, beside it in the main part', () => {
    expect(
      read([
        '- main [ref=m1]:',
        '  - heading "Emergency Response Coordinator" [level=2] [ref=h1]',
        `  - paragraph [ref=p1]: ${description}`,
        '  - heading "About the company" [level=2] [ref=h2]',
        '  - list [ref=l1]:',
        '    - listitem [ref=i1]: Freight',
        '  - generic [ref=f1]:',
        '    - textbox "Name" [ref=e1]',
        '    - textbox "Phone" [ref=e2]',
        '    - textbox "Email" [ref=e3]',
      ]),
    ).toEqual({ Name: null, Phone: null, Email: null });
  });

  it('skips headings of a part of the page the field is not in', () => {
    expect(
      read([
        '- main [ref=m1]:',
        '  - generic [ref=d1]:',
        '    - heading "Emergency Response Coordinator" [level=2] [ref=h1]',
        '    - paragraph [ref=p1]: Apply below.',
        '  - generic [ref=f1]:',
        '    - textbox "Phone" [ref=e2]',
      ]),
    ).toEqual({ Phone: null });
  });

  it('skips headings outside the form the field is in', () => {
    expect(
      read([
        '- main [ref=m1]:',
        '  - heading "References" [level=2] [ref=h1]',
        '  - form "Application" [ref=f1]:',
        '    - textbox "Email" [ref=e3]',
      ]),
    ).toEqual({ Email: null });
  });

  it('keeps a heading inside the form, even with a short note under it', () => {
    expect(
      read([
        '- main [ref=m1]:',
        '  - heading "About the company" [level=2] [ref=h0]',
        `  - paragraph [ref=p0]: ${description}`,
        '  - generic [ref=f1]:',
        '    - heading "Your details" [level=3] [ref=h1]',
        '    - textbox "Phone" [ref=e1]',
        '    - heading "Emergency contact" [level=3] [ref=h2]',
        '    - paragraph [ref=p1]: Who should we call?',
        '    - textbox "Mobile" [ref=e2]',
        '    - heading "Documents" [level=2] [ref=h3]',
        '    - textbox "Notes" [ref=e3]',
      ]),
    ).toEqual({ Phone: 'Your details', Mobile: 'Emergency contact', Notes: 'Documents' });
  });
});

describe('sections in forms laid out as lists, or with notes', () => {
  const read = (lines: string[]) => {
    const snapshot = ['- Page URL: https://jobs.acme.example/apply', '```yaml', ...lines, '```'];
    const elements = readSnapshot(snapshot.join('\n')).elements;
    const controls = new Map<string, Control>(
      elements.map(({ ref }) => [ref, { tag: 'input', type: 'text' }]),
    );
    return pageFields(elements, controls).map(({ ref, section }) => [ref, section ?? null]);
  };

  it('keeps a heading in a list item for the fields in it, as on Lever', () => {
    expect(
      read([
        '- main [ref=m1]:',
        '  - heading "Senior Engineer" [level=2] [ref=h0]',
        '  - paragraph [ref=p0]: Acme builds freight software used by thousands of trucks every day across the land.',
        '  - generic [ref=f1]:',
        '    - list [ref=l1]:',
        '      - listitem [ref=i1]:',
        '        - heading "Personal information" [level=3] [ref=h1]',
        '        - textbox "Phone" [ref=e1]',
        '      - listitem [ref=i2]:',
        '        - heading "Emergency contact" [level=3] [ref=h2]',
        '        - textbox "Phone" [ref=e2]',
        '      - listitem [ref=i3]:',
        '        - textbox "City" [ref=e3]',
        '      - listitem [ref=i4]:',
        '        - heading "References" [level=3] [ref=h4]',
        '        - list [ref=l2]:',
        '          - listitem [ref=i5]:',
        '            - textbox "E-mail" [ref=e4]',
      ]),
    ).toEqual([
      ['e1', 'Personal information'],
      ['e2', 'Emergency contact'],
      ['e3', null],
      ['e4', 'References'],
    ]);
  });

  it('keeps a heading in the form with a long note under it', () => {
    expect(
      read([
        '- main [ref=m1]:',
        '  - generic [ref=f1]:',
        '    - textbox "Full name" [ref=e1]',
        '    - heading "Emergency contact" [level=3] [ref=h1]',
        '    - paragraph [ref=p1]: Please give the name and phone number of someone we can contact in an emergency.',
        '    - textbox "Phone" [ref=e2]',
      ]),
    ).toEqual([
      ['e1', null],
      ['e2', 'Emergency contact'],
    ]);
  });
});

describe('names Playwright puts in quotes', () => {
  const read = (...lines: string[]) =>
    readSnapshot(
      ['- Page URL: https://jobs.acme.example/apply', '```yaml', ...lines, '```'].join('\n'),
    ).elements;

  it('reads a field, a group and a button whose names hold ": ", "#" or "{"', () => {
    const elements = read(
      `- 'textbox "Salary expectation: gross per year" [required] [ref=e1]'`,
      `- 'textbox "Notice period (e.g. {30} days)" [ref=e2]': two`,
      `- 'group "Work permit: what''s yours?" [ref=e3]':`,
      `  - radio "Yes" [ref=e4]`,
      `- 'button "Step 2: Experience" [ref=e5]'`,
    );
    expect(elements.map(({ ref, name }) => [ref, name])).toEqual([
      ['e1', 'Salary expectation: gross per year'],
      ['e2', 'Notice period (e.g. {30} days)'],
      ['e3', "Work permit: what's yours?"],
      ['e4', 'Yes'],
      ['e5', 'Step 2: Experience'],
    ]);
    expect(elements[0]!.required).toBe(true);
    expect(elements[1]!.value).toBe('two');
    expect(elements[3]!.group).toBe("Work permit: what's yours?");
  });

  it('reads an address in quotes', () => {
    expect(read(`- link "Send" [ref=e1]:`, `  - /url: "#"`)[0]!.href).toBe(
      'https://jobs.acme.example/apply#',
    );
  });
});
