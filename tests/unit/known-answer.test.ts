import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type FillSetup } from '@shared/apply';
import type { ContextField } from '@shared/command-context';
import { knownAnswer } from '../../src/main/fill/known-answer';
import { fullProfile } from '../fixtures/forms/common-fields';

const setup: FillSetup = {
  company: 'Acme',
  language: 'en',
  jobCountry: 'US',
  files: { resume: null, cover_letter: null },
  items: fullProfile,
  answers: [
    {
      id: 'a1',
      question: 'Which tool do you like best?',
      answer: 'Vim',
      company: null,
    } as FillSetup['answers'][number],
  ],
  resume: null,
  limits: DEFAULT_AGENT_LIMITS,
};
const field = (label: string, more: Partial<ContextField> = {}): ContextField => ({
  id: 'e1',
  label,
  kind: 'text',
  required: false,
  options: [],
  filled: false,
  key: null,
  sensitive: false,
  idNumber: false,
  payNow: false,
  ...more,
});

describe('knownAnswer', () => {
  it('finds what Your details hold for a field, by code', () => {
    expect(knownAnswer(field('Email *', { kind: 'email' }), setup)).toBe('maya.okafor@example.com');
    expect(knownAnswer(field('Email *', { kind: 'email' }), setup, 'answer_bank')).toBeNull();
  });

  it('finds a saved answer, only where saved answers are wanted', () => {
    expect(knownAnswer(field('Which tool do you like best?'), setup)).toBe('Vim');
    expect(knownAnswer(field('Which tool do you like best?'), setup, 'personal_data')).toBeNull();
  });

  it('never answers a sensitive question, an ID number, current pay, a file or a password', () => {
    for (const one of [
      field('Gender', { sensitive: true, kind: 'select', options: ['Female', 'Male'] }),
      field('Social Security Number', { idNumber: true }),
      field('Current salary', { payNow: true }),
      field('Resume', { kind: 'file' }),
      field('Password', { kind: 'password' }),
    ]) {
      expect(knownAnswer(one, setup), one.label).toBeNull();
    }
  });

  it('says nothing for a question nothing answers', () => {
    expect(knownAnswer(field('Favorite color'), setup)).toBeNull();
  });
});
