import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type FillSetup } from '@shared/apply';
import { MODEL_KEYS } from '../../src/main/fill/field-labels';
import { prompts } from '../../src/main/harness/prompts';
import { placementKey, planPage, type PageState } from '../../src/main/fill/plan-page';
import { checkFill, type Fill } from '../../src/main/harness/guards/fill';
import type { Control } from '../../src/main/harness/guards/submit';
import {
  pageFields,
  readSnapshot,
  type PageButton,
  type PageField,
} from '../../src/main/mcp/snapshot';
import { fullProfile } from '../fixtures/forms/common-fields';

const setup: FillSetup = {
  company: 'Acme',
  language: 'en',
  jobCountry: 'US',
  files: { resume: null, cover_letter: null },
  items: fullProfile,
  answers: [],
  resume: null,
  limits: DEFAULT_AGENT_LIMITS,
};
const field = (ref: string, label: string, more: Partial<PageField> = {}): PageField => ({
  ref,
  label,
  type: 'text',
  kind: 'value',
  filled: false,
  required: true,
  ...more,
});
const next: PageButton = {
  ref: 'b1',
  role: 'button',
  name: 'Next',
  href: null,
  inMain: true,
  control: { tag: 'button', type: 'submit' },
};
const page = (fields: PageField[]): PageState => ({
  url: 'https://jobs.acme.example/apply',
  title: 'Apply',
  outline: [],
  fields,
  buttons: [next],
});
type Classified = NonNullable<Parameters<typeof planPage>[0]['classified']>;
const plan = (state: PageState, classified: Classified = {}, more: Partial<FillSetup> = {}) =>
  planPage({
    page: state,
    setup: { ...setup, ...more },
    given: {},
    drafted: {},
    tries: {},
    uploaded: [],
    classified,
  });

describe('fields code cannot place', () => {
  it('MODEL_KEYS are the person’s own keys without readings or the registered address', () => {
    expect(MODEL_KEYS).toContain('phone');
    expect(MODEL_KEYS).toContain('email');
    expect(MODEL_KEYS).toContain('postalCode');
    expect(MODEL_KEYS).not.toContain('firstNameReading');
    expect(MODEL_KEYS).not.toContain('fullNameReading');
    expect(MODEL_KEYS).not.toContain('registeredAddress');
    expect(MODEL_KEYS).not.toContain('gender');
    expect(MODEL_KEYS).not.toContain('salary');
    // The middle name or patronymic and the building (корпус) are the person's own too.
    expect(MODEL_KEYS).toContain('middleName');
    expect(MODEL_KEYS).toContain('building');
  });

  it('names every key a model may answer in the classify prompt', () => {
    for (const key of MODEL_KEYS) expect(prompts.classifyFields.text, key).toContain(`"${key}"`);
  });

  it('asks the model to place an unknown "Handphone", once', () => {
    const result = plan(page([field('e1', 'Handphone'), field('e2', 'Email *')]));
    expect(result).toMatchObject({ next: 'classify', labels: ['Handphone'] });
    // The same question twice on a page is placed once.
    expect(plan(page([field('e1', 'Handphone'), field('e3', 'Handphone ')]))).toMatchObject({
      next: 'classify',
      labels: ['Handphone'],
    });
  });

  it('also asks for optional unknown fields, but never for open questions', () => {
    const result = plan(
      page([
        field('e1', 'Handphone', { required: false }),
        field('e2', 'Tell us about yourself', { type: 'textarea' }),
      ]),
    );
    expect(result).toMatchObject({ next: 'classify', labels: ['Handphone'] });
  });

  it('fills a field the model placed from Your details, marked as placed by AI', () => {
    const result = plan(page([field('e1', 'Handphone')]), {
      [placementKey({ label: 'Handphone' })]: { key: 'phone', whose: 'self' },
    });
    expect(result.next).toBe('act');
    if (result.next !== 'act') return;
    expect(result.plan[0]).toMatchObject({
      action: { kind: 'fill', ref: 'e1', value: '+1 404 555 0142' },
      source: 'personal',
      via: 'ai',
      check: { source: { kind: 'personal', placed: 'phone' } },
    });
    // The guard agrees: the value is what Your details hold for the key the model placed.
    const fill = result.plan[0]!.check as Fill;
    expect(checkFill(fill, { items: fullProfile, answers: [], language: 'en' })).toEqual({
      ok: true,
    });
    // A placement the guard never saw from the planner is refused.
    const borrowed: Fill = {
      ...fill,
      field: { label: 'Emergency contact phone', type: 'text' },
    };
    expect(checkFill(borrowed, { items: fullProfile, answers: [], language: 'en' }).ok).toBe(false);
  });

  it('asks for a placed field Your details have no value for, as missing', () => {
    const result = plan(
      page([field('e1', 'Handphone')]),
      { [placementKey({ label: 'Handphone' })]: { key: 'phone', whose: 'self' } },
      { items: fullProfile.filter(({ kind }) => kind !== 'phone') },
    );
    expect(result).toMatchObject({ next: 'ask', reason: 'missing', field: { ref: 'e1' } });
  });

  it('asks the person when the model is unsure, says someone else, or gives no key', () => {
    for (const placed of [
      { key: 'phone', whose: 'unsure' },
      { key: 'phone', whose: 'other' },
      { key: null, whose: 'self' },
    ] as const) {
      expect(
        plan(page([field('e1', 'Handphone')]), { [placementKey({ label: 'Handphone' })]: placed }),
      ).toMatchObject({
        next: 'ask',
        reason: 'unknown',
      });
    }
  });

  it('never takes a key outside MODEL_KEYS, even from a checkpoint', () => {
    for (const key of ['salary', 'gender', 'firstNameReading', 'registeredAddress'] as const) {
      expect(
        plan(page([field('e1', 'Handphone')]), {
          [placementKey({ label: 'Handphone' })]: { key, whose: 'self' },
        }),
      ).toMatchObject({ next: 'ask', reason: 'unknown' });
    }
  });

  // Review Focus 1: the model never overrides a refusal.
  it('leaves fields about someone else, IDs and birth dates alone, whatever the model says', () => {
    const labels = [
      'Emergency contact phone',
      "Reference's email",
      'Телефон контактного лица',
      'Company phone',
      'Passport number',
      'Дата рождения',
      'Building Name',
    ];
    for (const language of ['en', 'ru'] as const) {
      for (const label of labels) {
        const result = plan(
          page([field('e1', label)]),
          { [placementKey({ label })]: { key: 'phone', whose: 'self' } },
          { language, jobCountry: language === 'ru' ? null : 'US' },
        );
        // Never filled, and never sent to the model in the first place.
        const filled =
          result.next === 'act' &&
          result.plan.some(({ action }) => 'ref' in action && action.ref === 'e1');
        expect(filled, `${label} (${language})`).toBe(false);
        expect(result.next, `${label} (${language})`).not.toBe('classify');
      }
    }
  });
});

describe('fields in a section about someone else', () => {
  const filled = (result: ReturnType<typeof plan>, ref: string) =>
    result.next === 'act' &&
    result.plan.some(({ action }) => 'ref' in action && action.ref === ref);

  it('never fills them from Your details, whoever placed them', () => {
    const cases = [
      { label: 'Phone', section: 'Emergency contact', language: 'en' },
      { label: 'E-mail', section: 'References', language: 'en' },
      { label: 'Email', section: 'Referee details', language: 'en' },
      { label: 'Телефон', section: 'Контактное лицо', language: 'ru' },
    ] as const;
    for (const { label, section, language } of cases) {
      const fields = [field('e1', label, { section, required: false })];
      // Even a model that says "your phone" for it.
      const asked = `${section}: ${label}`;
      const result = plan(
        page(fields),
        { [placementKey({ label: asked, section })]: { key: 'phone', whose: 'self' } },
        { language, jobCountry: language === 'ru' ? null : 'US' },
      );
      expect(filled(result, 'e1'), `${label} in ${section}`).toBe(false);
      expect(result.next, `${label} in ${section}`).not.toBe('classify');
      // Left to the person, with the section in its label so the person knows whose it is:
      // asked when required, or listed to fill in themselves (an emergency contact's).
      const required = plan(
        page([{ ...fields[0]!, required: true }]),
        {},
        { language, jobCountry: null },
      );
      const left =
        (required.next === 'ask' && required.field.label === asked) ||
        required.yourself.includes(asked);
      expect(left, `${label} in ${section}: ${JSON.stringify(required)}`).toBe(true);
    }
  });

  it('still fills the person’s own section', () => {
    for (const section of ['Your details', 'Contact information', null]) {
      const result = plan(page([field('e1', 'Phone', { section })]));
      expect(result, String(section)).toMatchObject({
        next: 'act',
        plan: [{ action: { ref: 'e1', value: '+1 404 555 0142' } }],
      });
    }
  });

  it('fills the person’s own fields under a heading that names the company, not someone else', () => {
    const headings = [
      ['Company questions', 'en'],
      ['Questions from the company', 'en'],
      ['Employer questions', 'en'],
      ['Вопросы от работодателя', 'ru'],
      ['Hiring manager questions', 'en'],
    ] as const;
    for (const [section, language] of headings) {
      const result = plan(
        page([field('e1', 'LinkedIn Profile', { section }), field('e2', 'Email', { section })]),
        {},
        { language, jobCountry: language === 'ru' ? null : 'US' },
      );
      expect(result, section).toMatchObject({
        next: 'act',
        plan: [
          { action: { ref: 'e1', value: 'https://www.linkedin.com/in/mayaokafor' } },
          { action: { ref: 'e2', value: 'maya.okafor@example.com' } },
        ],
      });
    }
    // Organization words still refuse in the field's own label.
    for (const label of ['Company email', 'Employer phone', 'Referrer email']) {
      const result = plan(page([field('e1', label)]));
      expect(filled(result, 'e1'), label).toBe(false);
    }
    // Sections about other people still keep their fields from the person's own details.
    for (const section of [
      'Emergency contact',
      'Referee',
      'Supervisor contact details',
      'Relatives',
    ]) {
      const result = plan(page([field('e1', 'Email', { section, required: true })]));
      expect(filled(result, 'e1'), section).toBe(false);
      // Asked, or listed to fill in themselves, with whose detail it is.
      const asked = `${section}: Email`;
      const left =
        (result.next === 'ask' && result.field.label === asked) || result.yourself.includes(asked);
      expect(left, `${section}: ${JSON.stringify(result)}`).toBe(true);
    }
  });

  it('keeps the person’s own details out of an employer’s or referrer’s part of the form', () => {
    const headings = [
      ['Previous employer', 'en'],
      ['Employer 1', 'en'],
      ['Current company', 'en'],
      ['现任公司', 'zh-Hans'],
      ['Referral', 'en'],
      ['Referred by', 'en'],
      ['Who referred you?', 'en'],
    ] as const;
    for (const [section, language] of headings) {
      for (const label of ['Name', 'Email', 'Phone']) {
        const result = plan(
          page([field('e1', label, { section, required: true })]),
          {},
          { language, jobCountry: language === 'en' ? 'US' : null },
        );
        expect(filled(result, 'e1'), `${label} in ${section}`).toBe(false);
        expect(result, `${label} in ${section}`).toMatchObject({
          next: 'ask',
          field: { label: `${section}: ${label}` },
        });
      }
    }
  });

  it('reads Russian headings about other people with any case ending', () => {
    const headings = [
      'Рекомендации',
      'Рекомендатели',
      'Сведения о родственниках',
      'Близкие родственники',
      'Контактное лицо на случай экстренной ситуации',
      'Контактные лица',
      'Члены семьи',
      'Состав семьи: члены семьи',
    ];
    for (const section of headings)
      for (const label of ['Телефон', 'Email', 'ФИО']) {
        const result = plan(
          page([field('e1', label, { section, required: true })]),
          {},
          { language: 'ru', jobCountry: 'RU' },
        );
        const asked = `${section}: ${label}`;
        expect(filled(result, 'e1'), asked).toBe(false);
        const left =
          (result.next === 'ask' && result.field.label === asked) ||
          result.yourself.includes(asked);
        expect(left, `${asked}: ${JSON.stringify(result)}`).toBe(true);
      }
    // The person's own sections stay theirs.
    for (const section of ['Личные данные', 'Контактная информация', 'Семейное положение']) {
      const result = plan(
        page([field('e1', 'Телефон', { section })]),
        {},
        { language: 'ru', jobCountry: 'RU' },
      );
      expect(filled(result, 'e1'), section).toBe(true);
    }
  });

  it('keeps an ID number in such a section for the person to fill in', () => {
    const result = plan(page([field('e1', 'Passport number', { section: 'Emergency contact' })]));
    expect(result.yourself).toHaveLength(1);
  });
});

describe('sections read from a real page snapshot', () => {
  const pageOf = (lines: string[]): PageState => {
    const text = ['- Page URL: https://jobs.acme.example/apply', '```yaml', ...lines, '```'];
    const { elements } = readSnapshot(text.join('\n'));
    const controls = new Map<string, Control>(
      elements.map(({ ref }) => [ref, { tag: 'input', type: 'text' }]),
    );
    return { ...page(pageFields(elements, controls)), buttons: [next] };
  };
  const typed = (result: ReturnType<typeof plan>) =>
    result.next === 'act'
      ? Object.fromEntries(
          result.plan.flatMap(({ action }) =>
            action.kind === 'fill' ? [[action.ref, action.value]] : [],
          ),
        )
      : {};

  it('fills the person’s own details below a job description’s headings', () => {
    const result = plan(
      pageOf([
        '- main [ref=m1]:',
        '  - heading "Emergency Response Coordinator" [level=2] [ref=h1]',
        '  - paragraph [ref=p1]: Acme builds freight software used by thousands of trucks every day.',
        '  - heading "About the company" [level=2] [ref=h2]',
        '  - list [ref=l1]:',
        '    - listitem [ref=i1]: Freight',
        '  - generic [ref=f1]:',
        '    - textbox "Full name" [ref=e1]',
        '    - textbox "Phone" [ref=e2]',
        '    - textbox "Email" [ref=e3]',
      ]),
    );
    expect(typed(result)).toEqual({
      e1: 'Maya Okafor',
      e2: '+1 404 555 0142',
      e3: 'maya.okafor@example.com',
    });
  });

  it('never fills a "Phone" under an emergency contact heading inside the form', () => {
    const result = plan(
      pageOf([
        '- main [ref=m1]:',
        '  - generic [ref=f1]:',
        '    - textbox "Phone" [ref=e1]',
        '    - heading "Emergency contact" [level=3] [ref=h1]',
        '    - textbox "Phone" [ref=e2]',
      ]),
    );
    expect(typed(result)).toEqual({ e1: '+1 404 555 0142' });
  });
});

describe('sections in list-shaped forms', () => {
  it('never fills the emergency contact’s "Phone" in a Lever-style list, and fills the person’s own', () => {
    const text = [
      '- Page URL: https://jobs.acme.example/apply',
      '```yaml',
      '- main [ref=m1]:',
      '  - generic [ref=f1]:',
      '    - list [ref=l1]:',
      '      - listitem [ref=i1]:',
      '        - heading "Personal information" [level=3] [ref=h1]',
      '        - textbox "Phone" [ref=e1]',
      '      - listitem [ref=i2]:',
      '        - heading "Emergency contact" [level=3] [ref=h2]',
      '        - paragraph [ref=p2]: Please give the name and phone number of someone we can contact in an emergency.',
      '        - textbox "Phone" [ref=e2]',
      '```',
    ].join('\n');
    const { elements } = readSnapshot(text);
    const controls = new Map<string, Control>(
      elements.map(({ ref }) => [ref, { tag: 'input', type: 'text' }]),
    );
    const result = plan({ ...page(pageFields(elements, controls)), buttons: [next] });
    expect(result.next).toBe('act');
    if (result.next !== 'act') return;
    const fills = result.plan.flatMap(({ action }) =>
      action.kind === 'fill' ? [[action.ref, action.value]] : [],
    );
    expect(fills).toEqual([['e1', '+1 404 555 0142']]);
  });
});
