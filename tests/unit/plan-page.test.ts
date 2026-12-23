import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type FillSetup } from '@shared/apply';
import { placementKey, planPage, questionKey, type PageState } from '../../src/main/fill/plan-page';
import type { PageButton, PageField } from '../../src/main/mcp/snapshot';
import { fullProfile, item } from '../fixtures/forms/common-fields';

const setup: FillSetup = {
  company: 'Acme',
  language: 'en',
  jobCountry: 'US',
  files: { resume: '/docs/resume.pdf', cover_letter: '/docs/letter.pdf' },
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
  required: false,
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
const submit: PageButton = { ...next, ref: 'b2', name: 'Submit application' };
const page = (fields: PageField[], buttons: PageButton[] = [next]): PageState => ({
  url: 'https://jobs.acme.example/apply',
  title: 'Apply',
  outline: [],
  fields,
  buttons,
});
const plan = (state: PageState, more: Partial<Parameters<typeof planPage>[0]> = {}) =>
  planPage({ page: state, setup, given: {}, drafted: {}, tries: {}, uploaded: [], ...more });

describe('planning a page in code', () => {
  it('fills every field Your details answer, with its source, and uploads the files', () => {
    const result = plan(
      page([
        field('e1', 'First Name *', { required: true }),
        field('e2', 'Email *', { type: 'email' }),
        field('e3', 'Country', { type: 'select', options: ['Canada', 'United States'] }),
        field('e4', 'Are you at least 18 years of age?', {
          type: 'radio',
          options: ['Yes', 'No'],
          choices: [
            { label: 'Yes', ref: 'e4' },
            { label: 'No', ref: 'e5' },
          ],
        }),
        field('e6', 'Resume/CV', { kind: 'file' }),
        field('e7', 'Cover Letter', { kind: 'file' }),
        field('e8', 'Phone', { type: 'tel', filled: true }),
      ]),
    );
    expect(result.next).toBe('act');
    if (result.next !== 'act') return;
    expect(result.plan.map(({ action }) => action)).toEqual([
      { kind: 'fill', ref: 'e1', value: 'Maya' },
      { kind: 'fill', ref: 'e2', value: 'maya.okafor@example.com' },
      { kind: 'choose', ref: 'e3', option: 'United States' },
      { kind: 'choose', ref: 'e4', option: 'Yes' },
      { kind: 'upload', ref: 'e6', file: 'resume' },
      { kind: 'upload', ref: 'e7', file: 'cover_letter' },
    ]);
    expect(result.plan[0]!.source).toBe('personal');
    expect(result.plan[0]!.check?.source.kind).toBe('personal');
    expect(result.plan[4]!.source).toBe('file');
  });

  it('goes on with the one button that sends the step, without a model', () => {
    const result = plan(page([field('e8', 'Phone', { filled: true })]));
    expect(result).toMatchObject({ next: 'act', plan: [{ action: { kind: 'click', ref: 'b1' } }] });
  });

  it('stops for review when only sending is left', () => {
    expect(plan(page([], [submit])).next).toBe('review');
  });

  it('asks the model when it is not clear how to go on', () => {
    const save = { ...next, ref: 'b3', name: 'Save for later' };
    expect(plan(page([], [next, save, { ...next, ref: 'b4', name: 'Continue' }])).next).toBe(
      'choose',
    );
  });

  it('follows the apply link of a posting', () => {
    const apply: PageButton = {
      ref: 'l1',
      role: 'link',
      name: 'Apply for this job',
      href: 'https://jobs.acme.example/apply',
      inMain: true,
      control: null,
    };
    expect(plan(page([], [apply]))).toMatchObject({
      next: 'act',
      plan: [{ action: { kind: 'click', ref: 'l1' } }],
    });
  });

  it('never follows an apply link once the application is under way, as on a review page', () => {
    const apply: PageButton = {
      ref: 'l1',
      role: 'link',
      name: 'Apply',
      href: 'https://jobs.acme.example/apply#',
      inMain: true,
      control: null,
    };
    expect(plan(page([], [apply]), { filledBefore: true }).next).toBe('review');
  });

  it('never goes back: a Back button that sends the form is not the way on', () => {
    // A button without a type sends its form, just like Next.
    const back: PageButton = { ...next, ref: 'b3', name: 'Back' };
    expect(plan(page([], [back, submit])).next).toBe('review');
    expect(plan(page([], [back, next]))).toMatchObject({
      next: 'act',
      plan: [{ action: { kind: 'click', ref: 'b1' } }],
    });
    for (const name of ['Previous', 'Zurück', 'Anterior', 'Précédent', 'Retour']) {
      expect(plan(page([], [{ ...back, name }, submit])).next, name).toBe('review');
    }
  });

  it('counts a check box or a list already as it should be as done, with nothing to do', () => {
    const sponsor = field('e1', 'I require visa sponsorship', { type: 'checkbox' });
    const country = field('e2', 'Country', {
      type: 'select',
      options: ['United States', 'Canada'],
      chosen: 'United States',
    });
    const consent = field('e3', 'Acepto', { type: 'checkbox' });
    const result = plan(page([sponsor, country, consent]), {
      setup: { ...setup, language: 'es' },
      given: {
        [questionKey('I require visa sponsorship')]: { value: 'No', source: 'user' },
        [questionKey('Acepto')]: { value: 'No', source: 'user' },
      },
    });
    expect(result.next).toBe('act');
    expect(result).toMatchObject({ plan: [{ action: { kind: 'click', ref: 'b1' } }] });
    expect(result.kept.map(({ label }) => label)).toEqual([
      'I require visa sponsorship',
      'Country',
      'Acepto',
    ]);
    // "Sí" checks a box in Spanish.
    const yes = plan(page([consent]), {
      setup: { ...setup, language: 'es' },
      given: { [questionKey('Acepto')]: { value: 'Sí', source: 'user' } },
    });
    expect(yes).toMatchObject({ plan: [{ action: { kind: 'choose', option: 'checked' } }] });
  });

  it('uses saved answers for this company, and the user answers of this application', () => {
    const answers = [
      {
        id: crypto.randomUUID(),
        question: 'Why do you want to work at Acme?',
        answer: 'Freight matters.',
        source: 'user' as const,
        company: 'Acme',
        timesUsed: 0,
        updatedAt: 0,
      },
    ];
    const result = planPage({
      page: page([
        field('e1', 'Why do you want to work at Acme?', { type: 'textarea' }),
        field('e2', 'Favourite colour', { required: true }),
      ]),
      setup: { ...setup, answers },
      given: { 'favourite colour': { value: 'Green', source: 'user' } },
      drafted: {},
      tries: {},
      uploaded: [],
    });
    expect(result).toMatchObject({
      next: 'act',
      plan: [
        { action: { value: 'Freight matters.' }, source: 'answer_bank' },
        { action: { value: 'Green' }, source: 'user', check: { source: { kind: 'user' } } },
      ],
    });
  });

  it('drafts open questions, then asks the user to review the drafts', () => {
    const open = page([field('e1', 'What excites you about freight?', { type: 'textarea' })]);
    expect(plan(open)).toMatchObject({
      next: 'draft',
      questions: ['What excites you about freight?'],
    });
    expect(
      plan(open, {
        drafted: { 'what excites you about freight': { text: 'Trucks.', problems: [] } },
      }),
    ).toMatchObject({ next: 'review_drafts' });
    // Reviewed: typed as a reviewed draft.
    expect(
      plan(open, {
        drafted: { 'what excites you about freight': { text: 'Trucks.', problems: [] } },
        given: { 'what excites you about freight': { value: 'Trucks!', source: 'draft' } },
      }),
    ).toMatchObject({
      next: 'act',
      plan: [
        {
          action: { value: 'Trucks!' },
          source: 'draft',
          check: { source: { kind: 'draft', reviewed: true } },
        },
      ],
    });
  });

  it('asks only for required fields it has no answer for, and skips the rest', () => {
    const fields = [
      field('e1', 'Favourite colour'),
      field('e2', 'Badge number', { required: true }),
    ];
    // A model says first what fields code can't place ask for.
    expect(plan(page(fields))).toMatchObject({
      next: 'classify',
      labels: ['Favourite colour', 'Badge number'],
    });
    const unsure = { key: null, whose: 'unsure' } as const;
    const result = plan(page(fields), {
      classified: {
        [placementKey({ label: 'Favourite colour' })]: unsure,
        [placementKey({ label: 'Badge number' })]: unsure,
      },
    });
    expect(result).toMatchObject({ next: 'ask', field: { ref: 'e2' }, reason: 'unknown' });
    expect(result.skipped).toEqual(['Favourite colour']);
    // Skipped by the user: not asked again.
    expect(
      plan(page([field('e2', 'Badge number', { required: true })]), {
        given: { 'badge number': { value: null, source: 'user' } },
        classified: { [placementKey({ label: 'Badge number' })]: unsure },
      }).next,
    ).toBe('act');
  });

  it('leaves ID numbers and sensitive questions to the person: never planned, never asked', () => {
    const ssn = field('e1', 'Social Security Number', { required: true });
    const email = field('e2', 'Email', { required: true });
    const gender = field('e3', 'Gender', {
      type: 'select',
      options: ['Female', 'Male', 'Decline to self-identify'],
    });
    const plan = (jobCountry: FillSetup['jobCountry'], given = {}) =>
      planPage({
        page: page([ssn, email, gender]),
        setup: { ...setup, jobCountry },
        given,
        drafted: {},
        tries: {},
        uploaded: [],
      });
    const us = plan('US');
    expect(us).toMatchObject({ next: 'act', yourself: ['Social Security Number'] });
    expect(us.next === 'act' && us.plan.map(({ label }) => label)).toEqual(['Email', 'Gender']);
    for (const jobCountry of ['IN', null, undefined]) {
      const other = plan(jobCountry);
      expect(other).toMatchObject({ next: 'act', yourself: ['Social Security Number', 'Gender'] });
      expect(other.next === 'act' && other.plan.map(({ label }) => label)).toEqual(['Email']);
    }
    // Not even an answer the user gave in this run is typed.
    const given = {
      [questionKey('Social Security Number')]: { value: '123-45-6789', source: 'user' as const },
    };
    const again = plan('US', given);
    expect(again.next === 'act' && again.plan.map(({ label }) => label)).toEqual([
      'Email',
      'Gender',
    ]);
    expect(again.yourself).toEqual(['Social Security Number']);
  });

  it('lists a field to fill yourself that is already filled, and never touches it', () => {
    const ssn = field('e1', 'Social Security Number', { filled: true });
    const gender = field('e2', 'Gender', {
      type: 'select',
      options: ['Female', 'Male', 'Decline to self-identify'],
      filled: true,
      chosen: 'Male',
    });
    const result = planPage({
      page: page([ssn, gender]),
      setup: { ...setup, jobCountry: 'IN' },
      given: {},
      drafted: {},
      tries: {},
      uploaded: [],
    });
    expect(result.yourself).toEqual(['Social Security Number', 'Gender']);
    expect(result.next === 'act' && result.plan.some(({ check }) => check !== null)).toBe(false);
    expect(result.kept).toEqual([]);
  });

  it('declines demographic questions unless the user chose an answer', () => {
    const noChoice = fullProfile.filter(({ kind }) => kind !== 'eeo');
    const gender = field('e1', 'Gender', {
      type: 'select',
      options: ['Female', 'Male', 'Decline to self-identify'],
    });
    const run = (items: FillSetup['items']) =>
      planPage({
        page: page([gender]),
        setup: { ...setup, items },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
    expect(run(noChoice)).toMatchObject({
      next: 'act',
      plan: [{ action: { ref: 'e1', option: 'Decline to self-identify' } }],
    });
    expect(run([...noChoice, item('eeo', { gender: 'female' })])).toMatchObject({
      next: 'act',
      plan: [{ action: { ref: 'e1', option: 'Female' } }],
    });
    // A form without a way to decline is asked, never guessed.
    const noDecline = { ...gender, options: ['Female', 'Male'], required: true };
    expect(
      planPage({
        page: page([noDecline]),
        setup: { ...setup, items: noChoice },
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      }),
    ).toMatchObject({ next: 'ask', reason: 'no_option' });
  });

  it('asks after two tries that did not stick, and hands sign-in pages and CAPTCHAs over', () => {
    expect(
      plan(page([field('e1', 'First Name', { required: true })]), { tries: { 'first name': 2 } }),
    ).toMatchObject({
      next: 'ask',
      reason: 'did_not_stick',
    });
    expect(plan(page([field('e1', 'Password', { kind: 'password' })]))).toMatchObject({
      next: 'takeover',
      reason: 'sign_in',
    });
    const captcha = { ...page([]), outline: ["Verify you're human"] };
    expect(plan(captcha)).toMatchObject({ next: 'takeover', reason: 'captcha' });
  });

  it('uploads each file once on a page', () => {
    const result = plan(page([field('e6', 'Resume/CV', { kind: 'file' })]), {
      uploaded: ['https://jobs.acme.example/apply|resume cv'],
    });
    expect(result).toMatchObject({ next: 'act', plan: [{ action: { kind: 'click' } }] });
  });
});

describe('a Japanese form for a job posted in English', () => {
  const items = [
    item('person', {
      firstName: '花子',
      lastName: '山田',
      firstNameReading: 'ハナコ',
      lastNameReading: 'ヤマダ',
    }),
    item('email', { address: 'hanako.yamada@example.com', primary: true }),
    item('address', {
      street: '千代田',
      number: '1-1',
      unit: '千代田ハイツ101',
      city: '千代田区',
      region: '東京都',
      postalCode: '100-0001',
      country: 'JP',
    }),
  ];
  const japanese = { ...setup, language: 'en' as const, jobCountry: 'JP' as const, items };

  it('reads the labels in Japanese and fills the name, its reading and the address parts', () => {
    const result = plan(
      page([
        field('e1', '姓'),
        field('e2', '名'),
        field('e3', 'セイ'),
        field('e4', 'メイ'),
        field('e5', 'Email'),
        field('e6', '番地'),
        field('e7', '建物名・部屋番号'),
      ]),
      { setup: japanese },
    );
    expect(result.next === 'act' && result.plan.map(({ label, shown }) => [label, shown])).toEqual([
      ['姓', '山田'],
      ['名', '花子'],
      ['セイ', 'ヤマダ'],
      ['メイ', 'ハナコ'],
      ['Email', 'hanako.yamada@example.com'],
      ['番地', '1-1'],
      ['建物名・部屋番号', '千代田ハイツ101'],
    ]);
  });

  it('lists a photo upload to fill yourself, with the sensitive fields, and never uploads to it', () => {
    const result = plan(
      page([
        field('e1', 'マイナンバー'),
        field('e2', '生年月日', { type: 'date' }),
        field('e3', '写真', { kind: 'file' }),
      ]),
      { setup: japanese },
    );
    expect(result.yourself).toEqual(['マイナンバー', '生年月日', '写真']);
    expect(result.skipped).toEqual([]);
    expect(result.next === 'act' && result.plan.filter(({ label }) => label !== 'Next')).toEqual(
      [],
    );
  });
});

describe('name order on a Japanese job, by the language of each label', () => {
  const planned = (items: ReturnType<typeof item>[], language: 'en' | 'ja', labels: string[]) => {
    const result = plan(page(labels.map((label, index) => field(`e${index + 1}`, label))), {
      setup: { ...setup, language, jobCountry: 'JP', items },
    });
    return result.next === 'act' && result.plan.map(({ label, shown }) => [label, shown]);
  };
  const latin = [item('person', { firstName: 'Taro', lastName: 'Yamada' })];
  const kanji = [item('person', { firstName: '太郎', lastName: '山田' })];

  it('writes the given name first on an English form for a job posted in Japanese', () => {
    expect(planned(latin, 'ja', ['Full name'])).toEqual([['Full name', 'Taro Yamada']]);
    expect(planned(latin, 'ja', ['First name', 'Last name'])).toEqual([
      ['First name', 'Taro'],
      ['Last name', 'Yamada'],
    ]);
  });

  it('writes the family name first on a Japanese form, whatever the posting', () => {
    for (const language of ['en', 'ja'] as const) {
      expect(planned(kanji, language, ['氏名']), language).toEqual([['氏名', '山田 太郎']]);
      expect(planned(kanji, language, ['姓', '名']), language).toEqual([
        ['姓', '山田'],
        ['名', '太郎'],
      ]);
    }
  });
});

describe('"skip optional questions" (skipOptional)', () => {
  const fields = [
    field('e1', 'First Name *', { required: true }),
    field('e2', 'Phone', { type: 'tel' }),
    field('e3', 'City'),
    field('e4', 'Resume/CV', { kind: 'file' }),
  ];
  const labels = (result: ReturnType<typeof plan>) =>
    result.next === 'act' ? result.plan.map(({ label }) => label) : [];

  it('leaves out the fields the page does not mark required, and lists them as skipped', () => {
    const result = plan(page(fields), { skipOptional: true });
    expect(labels(result)).toEqual(['First Name *', 'Resume/CV']);
    expect(result.skipped).toEqual(['Phone', 'City']);
  });

  it('fills them as before without it', () => {
    expect(labels(plan(page(fields)))).toEqual(['First Name *', 'Phone', 'City', 'Resume/CV']);
  });

  it('never skips a required field', () => {
    const required = fields.map((one) => ({ ...one, required: true }));
    expect(labels(plan(page(required), { skipOptional: true }))).toEqual([
      'First Name *',
      'Phone',
      'City',
      'Resume/CV',
    ]);
  });

  it('still fills an optional field the user gave a value for', () => {
    const result = plan(page(fields), {
      skipOptional: true,
      given: { [questionKey('City')]: { value: 'Decatur', source: 'user' } },
    });
    expect(labels(result)).toEqual(['First Name *', 'City', 'Resume/CV']);
  });
});

describe('a list that shows no options', () => {
  const country = field('e1', 'Country', { type: 'select', options: [], required: true });

  it('is left to the person, who picks from it in the browser', () => {
    expect(plan(page([country]))).toMatchObject({ next: 'act', yourself: ['Country'] });
    expect(plan(page([{ ...country, filled: true }])).yourself).toEqual([]);
  });
});
