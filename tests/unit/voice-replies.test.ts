import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInstance } from 'i18next';
import ICU from 'i18next-icu';
import { describe, expect, it } from 'vitest';
import { replyText } from '@/features/voice/replies';
import { REPLY_KEYS } from '../../src/main/harness/voice/guard-command';
import { GRAPH_REPLY_KEYS } from '../../src/main/harness/graphs/command';
import { EXECUTOR_REPLY_KEYS } from '../../src/main/services/command-executor';

const locales = join(import.meta.dirname, '../../src/renderer/src/locales/en');
const read = (namespace: string) =>
  JSON.parse(readFileSync(join(locales, `${namespace}.json`), 'utf8')) as Record<string, unknown>;

function lookup(tree: Record<string, unknown>, key: string): unknown {
  return key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], tree);
}

describe('reply keys', () => {
  const voice = read('voice');
  it.each([...new Set([...REPLY_KEYS, ...GRAPH_REPLY_KEYS, ...EXECUTOR_REPLY_KEYS])])(
    '%s has an English text',
    (key) => expect(typeof lookup(voice, key)).toBe('string'),
  );
});

describe('replyText', () => {
  const i18n = createInstance();
  void i18n.use(new ICU()).init({
    lng: 'en',
    initAsync: false,
    resources: {
      en: {
        voice: read('voice'),
        common: read('common'),
        history: read('history'),
        settings: read('settings'),
      },
    },
  });
  const say = (key: string, params: Record<string, string | number> = {}) =>
    replyText(
      { key, params },
      (k, values) => (i18n.t as unknown as (key: string, options?: object) => string)(k, values),
      (k) => i18n.exists(k),
      'en',
    ).replace(/[\u2068\u2069]/g, '');

  it('names the company of a form other than the open application’s', () => {
    expect(say('reply.directive.value', { field: 'Phone', formCompany: 'Acme' })).toBe(
      "On the Acme form: Okay. I'll put that in “Phone”.",
    );
    expect(say('reply.clarify.openForm', { company: 'Acme' })).toBe(
      'Alex is filling more than one form for Acme. Open the application you mean, then ask again.',
    );
  });

  it('names a field, lists what is left and explains a field in words', () => {
    expect(say('reply.directive.value', { field: 'Phone' })).toBe(
      "Okay. I'll put that in “Phone”.",
    );
    expect(
      say('reply.remaining.both', {
        required: JSON.stringify(['Email *', 'Years']),
        optional: JSON.stringify(['Phone', 'City', 'Zip']),
      }),
    ).toBe('Still empty and required: Email * and Years. Optional: Phone, City, and Zip.');
    expect(
      say('reply.directive.contact', {
        fields: JSON.stringify(['First Name *', 'Email *', 'Phone']),
      }),
    ).toBe("Okay. I'll fill in First Name *, Email *, and Phone from Your details.");
    expect(
      say('reply.directive.contactSome', {
        fields: JSON.stringify(['Email *']),
        left: JSON.stringify(['Phone', 'City']),
      }),
    ).toBe(
      "I'll fill in Email * from Your details, but filling ended before I could do the rest: Phone and City.",
    );
    expect(
      say('reply.notKnown.contactRepeated', { skipped: JSON.stringify(['Street', 'City']) }),
    ).toBe('These are on this page more than once, so fill them in yourself: Street and City.');
    expect(
      say('reply.explain.options', {
        field: 'Gender',
        need: 'optional',
        fieldKind: 'select',
        options: JSON.stringify(['Female', 'Male']),
      }),
    ).toBe('“Gender” is optional. It takes a choice from a list. The choices are Female or Male.');
    expect(
      say('reply.explain.field', { field: 'Years', need: 'required', fieldKind: 'number' }),
    ).toBe('“Years” is required. It takes a number.');
  });

  it('names which saved phone it used, or that there is none, and which form is meant', () => {
    expect(say('reply.directive.phone', { phone: 'work', field: 'Phone' })).toBe(
      "Okay. I'll put your work phone number in “Phone”.",
    );
    expect(say('reply.notKnown.phone', { phone: 'home', field: 'Phone' })).toBe(
      'Your details have no home phone number. What should go in “Phone”?',
    );
    expect(say('reply.clarify.whichForm', { options: JSON.stringify(['Acme', 'Globex']) })).toBe(
      'Which form: Acme or Globex? Open that application, then ask again.',
    );
  });

  it('reads a value back with its placeholders in words, never braces', () => {
    const text = say('readBack.value', { value: 'call {{dictated.1}} or {{phone.primary}}' });
    expect(text).toBe(
      'Answer the question on the form with: call (what you typed) or (from Your details). Go ahead?',
    );
    expect(text).not.toContain('{{');
  });

  it('says a dictated value was said, for a spoken request', () => {
    const text = replyText(
      { key: 'readBack.value', params: { value: 'call {{dictated.1}}' } },
      (k, values) => (i18n.t as unknown as (key: string, options?: object) => string)(k, values),
      (k) => i18n.exists(k),
      'en',
      { inputKind: 'voice' },
    ).replace(/[\u2068\u2069]/g, '');
    expect(text).toBe('Answer the question on the form with: call (what you said). Go ahead?');
  });

  it('speaks every placeholder as "a saved detail"', () => {
    const text = replyText(
      { key: 'readBack.value', params: { value: 'call {{dictated.1}} or {{phone.primary}}' } },
      (k, values) => (i18n.t as unknown as (key: string, options?: object) => string)(k, values),
      (k) => i18n.exists(k),
      'en',
      { placeholders: 'spoken', inputKind: 'voice' },
    ).replace(/[\u2068\u2069]/g, '');
    expect(text).toBe(
      'Answer the question on the form with: call a saved detail or a saved detail. Go ahead?',
    );
  });

  it('lists resumes or styles by name', () => {
    expect(say('reply.clarify.choice', { options: '["Developer","Designer"]', count: 2 })).toBe(
      'Which one: Developer or Designer? Name it or give its number.',
    );
  });

  it('says what Alex changed in a document, in a list', () => {
    const changes = JSON.stringify([
      { part: 'summary' },
      { part: 'lines', section: 'work', entry: 'Lantern Freight', count: 1 },
      { part: 'keywords', section: 'skills', entry: '', count: 2 },
      { part: 'entry', section: 'certifications', entry: 'AWS' },
      { part: 'paragraph', number: 2 },
    ]);
    expect(say('reply.edited', { changes })).toBe(
      'Done. Alex changed: Summary, 1 bullet under Lantern Freight, 2 skills under Skills, ' +
        'Licenses and certifications: AWS, and Paragraph 2',
    );
    // Anything else than a list of parts names nothing.
    expect(say('reply.edited', { changes: '[{"part":"secret"}]' })).toBe('Done.');
    // What the person said may go to the base resume too.
    expect(say('reply.statedOffer', { changes: '[{"part":"summary"}]' })).toBe(
      'Done. Alex changed: Summary. You can add this to your base resume from the review.',
    );
  });

  it('shows a document read aloud as it is, and says when only its start was read', () => {
    expect(say('reply.reading', { text: 'Dear team, {I} like 100% of it.' })).toBe(
      'Dear team, {I} like 100% of it.',
    );
    expect(say('reply.readingPart', { text: 'Dear team.' })).toMatch(/^Dear team\. \S/);
    expect(say('reply.nothingToRead')).not.toBe(say('reply.failed'));
  });

  it('names the Submit button in the refusal', () => {
    expect(say('reply.refuse.submit')).toContain('Submit button');
  });

  it('lists answers by their labels, as one choice among them', () => {
    expect(say('reply.clarify.options', { options: '["continue","stop"]', count: 2 })).toBe(
      'Which one: Go on or Stop?',
    );
  });

  it('keeps company names whole, whatever they hold', () => {
    expect(say('reply.needsYou.some', { count: 2, companies: '["A|B Corp","Beta"]' })).toBe(
      '2 applications wait for you: A|B Corp and Beta.',
    );
  });

  it('names screens, statuses, questions and settings', () => {
    expect(say('reply.opened.screen', { screen: 'details' })).toBe('Opened Your details.');
    expect(
      say('reply.status.application', {
        company: 'Acme',
        title: 'Nurse',
        status: 'working',
        waiting: 'fit_check',
      }),
    ).toBe('Nurse at Acme: Alex is working on it. Alex is waiting for you: How your resumes fit.');
    expect(say('readBack.option', { kind: 'fit_check', option: 'continue' })).toBe(
      'How your resumes fit: Go on. Go ahead?',
    );
    expect(say('reply.setting.changed', { setting: 'theme', value: 'dark' })).toBe('Colors: Dark.');
    expect(say('reply.setting.changed', { setting: 'font_size', value: 150 })).toBe(
      'Text size: 150%.',
    );
    expect(say('reply.setting.changed', { setting: 'voice_speed', value: 1.5 })).toBe(
      'Voice speed: 1.5.',
    );
    expect(say('reply.setting.changed', { setting: 'voice_replies', value: 'off' })).toBe(
      'Spoken replies: Off.',
    );
  });

  it('names a screen it has no label for as it came, never with a gap', () => {
    expect(say('reply.opened.screen', { screen: 'nowhere' })).toBe('Opened nowhere.');
  });

  it('says something went wrong for a key it does not know', () => {
    expect(say('reply.nothing')).toBe(say('reply.failed'));
  });
});
