import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import {
  AVAILABLE_COMMANDS,
  COMMAND_AREAS,
  COMMAND_NAMES,
  COMMAND_RESULTS,
  commandSchema,
} from '@shared/commands';
import { CONTACT_FIELD_KEYS } from '@shared/command-context';
import { taskSchema } from '@shared/models';
import { FIELD_KEYS } from '../../src/main/fill/field-labels';

/** A valid args object for each command. */
const VALID: Record<string, Record<string, unknown>> = {
  open_screen: { screen: 'jobs' },
  open_application: { company: 'Peachtree' },
  list_needs_you: {},
  read_status: {},
  pause_queue: {},
  resume_queue: {},
  add_job_from_clipboard: {},
  set_setting: { setting: 'theme', value: 'dark' },
  answer_pending: { optionId: 'continue' },
  provide_value: { value: 'two weeks' },
  edit_document: { instruction: 'make the summary shorter' },
  regenerate_section: { section: 'summary' },
  change_tone: { tone: 'warm' },
  change_length: { length: 'short' },
  move_item: { section: 'experience', from: 2, to: 1 },
  remove_item: { section: 'skills', item: 3 },
  read_aloud: {},
  undo: {},
  redo: {},
  show_changes: {},
  switch_letter_style: { style: 'Plain' },
  approve_documents: {},
  export_documents: {},
  cancel_edit: {},
  fill_field: { field: { label: 'salary' } },
  change_answer: { field: { label: 'notice period' }, value: '2 weeks' },
  fill_contact: {},
  skip_field: { field: { ordinal: 2, kind: 'select' } },
  explain_field: { field: { ordinal: 3 } },
  skip_optional: {},
  list_remaining: {},
  scroll: { direction: 'down' },
  next_page: {},
  pause_agent: {},
  resume_agent: {},
  take_over: {},
  where_is_submit: {},
  save_to_personal_data: { label: 'Notice period', value: '2 weeks' },
  save_to_answer_bank: { question: 'Why us?', answer: 'The mission.' },
  clarify: { missing: 'field' },
  help: {},
  stop_listening: {},
  ignore: {},
  refuse: { reason: 'submit' },
};

describe('the command catalog', () => {
  it('holds exactly the commands of the plan', () => {
    expect([...COMMAND_NAMES].sort()).toEqual(Object.keys(VALID).sort());
    expect(COMMAND_NAMES).toHaveLength(44);
    expect(Object.keys(COMMAND_AREAS).sort()).toEqual([...COMMAND_NAMES].sort());
  });

  it.each(COMMAND_NAMES)('%s parses with valid arguments and refuses unknown keys', (name) => {
    const args = VALID[name]!;
    expect(commandSchema.safeParse({ name, args }).success).toBe(true);
    expect(commandSchema.safeParse({ name, args: { ...args, extra: 1 } }).success).toBe(false);
    expect(commandSchema.safeParse({ name, args, extra: 1 }).success).toBe(false);
  });

  it('refuses a name that is not in the catalog', () => {
    for (const name of ['submit_application', 'delete_resume', 'send', 'set_api_key']) {
      expect(commandSchema.safeParse({ name, args: {} }).success).toBe(false);
    }
  });

  it('caps long text', () => {
    expect(
      commandSchema.safeParse({ name: 'provide_value', args: { value: 'x'.repeat(2001) } }).success,
    ).toBe(false);
    expect(commandSchema.safeParse({ name: 'provide_value', args: { value: '' } }).success).toBe(
      false,
    );
  });

  it('makes every command but saving to Your details available', () => {
    const expected = [
      'open_screen',
      'open_application',
      'list_needs_you',
      'read_status',
      'pause_queue',
      'resume_queue',
      'add_job_from_clipboard',
      'set_setting',
      'answer_pending',
      'provide_value',
      'clarify',
      'help',
      'stop_listening',
      'ignore',
      'refuse',
      'edit_document',
      'regenerate_section',
      'change_tone',
      'change_length',
      'move_item',
      'remove_item',
      'read_aloud',
      'undo',
      'redo',
      'show_changes',
      'switch_letter_style',
      'approve_documents',
      'export_documents',
      'cancel_edit',
      'fill_field',
      'change_answer',
      'fill_contact',
      'skip_field',
      'explain_field',
      'skip_optional',
      'list_remaining',
      'scroll',
      'next_page',
      'pause_agent',
      'resume_agent',
      'take_over',
      'where_is_submit',
    ];
    expect([...AVAILABLE_COMMANDS].sort()).toEqual([...expected].sort());
    expect(COMMAND_AREAS.undo).toBe('documents');
    expect(COMMAND_AREAS.where_is_submit).toBe('browser');
    expect(COMMAND_AREAS.answer_pending).toBe('answer');
  });

  it('answers a request to send in an application only with a refusal', () => {
    // This word is a command name and the reason of the refusal, both known to be safe: the first
    // only scrolls the button into view, the second is how every such request ends. Every other
    // name and value in the schema must be free of these words, so no command can act on them.
    const SAFE = new Set(['where_is_submit', 'submit']);
    const BANNED = /submit|apply|send|finish|password|api.?key|delete/i;
    const found: string[] = [];
    const walk = (schema: z.ZodType): void => {
      const def = schema._zod.def as unknown as Record<string, unknown>;
      if (def.type === 'object') {
        for (const [key, value] of Object.entries((schema as z.ZodObject).shape)) {
          found.push(key);
          walk(value as z.ZodType);
        }
      } else if (def.type === 'enum') {
        found.push(...Object.values(def.entries as object).map(String));
      } else if (def.type === 'literal') {
        found.push(...(def.values as unknown[]).map(String));
      } else if (def.type === 'union') {
        for (const option of def.options as z.ZodType[]) walk(option);
      } else if (def.inner) {
        walk(def.inner as z.ZodType);
      } else if (def.innerType) {
        walk(def.innerType as z.ZodType);
      }
    };
    walk(commandSchema);
    expect(found).toContain('where_is_submit');
    expect(found).toContain('submit');
    expect(found.filter((word) => BANNED.test(word) && !SAFE.has(word))).toEqual([]);
    // The two safe words appear nowhere else: one name, one refusal reason.
    expect(found.filter((word) => word === 'where_is_submit')).toHaveLength(1);
    expect(found.filter((word) => word === 'submit')).toHaveLength(1);
  });
});

describe('field references', () => {
  const skip = (field: unknown) =>
    commandSchema.safeParse({ name: 'skip_field', args: { field } }).success;
  it('name a label, a place or a kind, and nothing else', () => {
    expect(skip({ label: 'salary' })).toBe(true);
    expect(skip({ ordinal: 2, kind: 'select' })).toBe(true);
    expect(skip({ kind: 'file' })).toBe(true);
    expect(skip({})).toBe(false);
    expect(skip('the salary box')).toBe(false);
    expect(skip({ ordinal: 0 })).toBe(false);
    expect(skip({ kind: 'button' })).toBe(false);
    expect(skip({ label: 'x', id: 'e1' })).toBe(false);
  });
});

describe('read_aloud', () => {
  const read = (args: unknown) => commandSchema.safeParse({ name: 'read_aloud', args }).success;
  it('counts an entry or paragraph from 1', () => {
    expect(read({ document: 'letter', section: 'paragraphs', item: 2 })).toBe(true);
    expect(read({ item: 0 })).toBe(false);
    expect(read({ item: 1.5 })).toBe(false);
    expect(read({ line: 1 })).toBe(false);
  });
});

describe('set_setting', () => {
  const set = (args: unknown) => commandSchema.safeParse({ name: 'set_setting', args }).success;

  it('changes only the safe settings, within range', () => {
    expect(set({ setting: 'voice_speed', value: 1.5 })).toBe(true);
    expect(set({ setting: 'voice_replies', value: false })).toBe(true);
    expect(set({ setting: 'theme', value: 'light' })).toBe(true);
    expect(set({ setting: 'font_size', value: 150 })).toBe(true);
    expect(set({ setting: 'font_size', value: 500 })).toBe(false);
    expect(set({ setting: 'voice_speed', value: 9 })).toBe(false);
    expect(set({ setting: 'theme', value: 'pink' })).toBe(false);
  });

  it('refuses the browser agent, models and budgets', () => {
    for (const setting of [
      'browser_agent',
      'model_resume',
      'model_voice',
      'agent_max_cost',
      'use_openrouter',
      'queue_max',
    ]) {
      expect(set({ setting, value: 'off' })).toBe(false);
      expect(set({ setting, value: 0 })).toBe(false);
    }
  });
});

describe('the voice task', () => {
  it('is a task with its own model', () => {
    expect(taskSchema.safeParse('voice').success).toBe(true);
  });

  it('has results for every way a request ends, including not yet', () => {
    expect([...COMMAND_RESULTS].sort()).toEqual([
      'cancelled',
      'clarified',
      'done',
      'failed',
      'not_yet',
      'refused',
    ]);
  });
});

describe('what "my contact info" fills', () => {
  it('names only fields the fill code knows, and nothing sensitive', () => {
    for (const key of CONTACT_FIELD_KEYS) expect(FIELD_KEYS).toContain(key);
    for (const key of ['gender', 'ethnicity', 'disability', 'veteran', 'salary', 'linkedin']) {
      expect(CONTACT_FIELD_KEYS.has(key), key).toBe(false);
    }
  });
});
