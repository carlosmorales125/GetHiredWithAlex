import { describe, expect, it } from 'vitest';
import type { SavedAnswer } from '@shared/personal';
import { checkFill, type Fill } from '../../src/main/harness/guards/fill';
import { fullProfile, item } from '../fixtures/forms/common-fields';

const now = new Date('2026-12-15T12:00:00Z');
const why: SavedAnswer = {
  id: '9e0f0f0e-0000-4000-8000-000000000001',
  question: 'Why do you want to work at Stripe?',
  answer: 'Payments that just work matter to every small business.',
  source: 'user',
  company: 'Stripe',
  timesUsed: 0,
  updatedAt: 0,
};
const context = { items: fullProfile, answers: [why], now, company: 'Stripe', jobCountry: 'US' };
const person = fullProfile[0]!;
const email = fullProfile[1]!;
const eeo = fullProfile.find(({ kind }) => kind === 'eeo')!;
const gender = {
  label: 'Gender',
  type: 'select' as const,
  options: ['Female', 'Male', 'Decline to self-identify'],
};
const check = (fill: Fill) => checkFill(fill, context);

describe('the fill guard', () => {
  it('lets through values that come from where they say', () => {
    expect(
      check({
        field: { label: 'Email', type: 'email' },
        value: 'maya.okafor@example.com',
        source: { kind: 'personal', itemIds: [email.id] },
      }),
    ).toEqual({ ok: true });
    expect(
      check({
        field: { label: 'Why do you want to work at Stripe?', type: 'textarea' },
        value: why.answer,
        source: { kind: 'answer_bank', answerId: why.id },
      }),
    ).toEqual({ ok: true });
    expect(
      check({
        field: { label: 'How many years of experience do you have?', type: 'number' },
        value: '9',
        source: {
          kind: 'calculation',
          rule: 'years_from_jobs',
          itemIds: [fullProfile[6]!.id, fullProfile[7]!.id],
        },
      }),
    ).toEqual({ ok: true });
    expect(
      check({
        field: { label: 'Tell us about yourself', type: 'textarea' },
        value: 'I build things that last.',
        source: { kind: 'draft', reviewed: true },
      }),
    ).toEqual({ ok: true });
    expect(
      check({
        field: gender,
        value: 'Decline to self-identify',
        source: { kind: 'personal', itemIds: [eeo.id] },
      }),
    ).toEqual({ ok: true });
  });

  it('blocks a value without a source', () => {
    expect(
      check({
        field: { label: 'City', type: 'text' },
        value: 'Roswell',
        source: undefined as never,
      }),
    ).toEqual({ ok: false, reason: 'no_source' });
    expect(
      check({
        field: { label: 'City', type: 'text' },
        value: 'Roswell',
        source: { kind: 'guess' } as never,
      }),
    ).toEqual({ ok: false, reason: 'no_source' });
  });

  it('blocks a value its source does not hold', () => {
    expect(
      check({
        field: { label: 'Email', type: 'email' },
        value: 'someone.else@example.com',
        source: { kind: 'personal', itemIds: [email.id] },
      }),
    ).toEqual({ ok: false, reason: 'not_in_source' });
    expect(
      check({
        field: { label: 'First name', type: 'text' },
        value: 'Maya',
        source: { kind: 'personal', itemIds: ['00000000-0000-4000-8000-000000000000'] },
      }),
    ).toEqual({ ok: false, reason: 'not_in_source' });
    expect(
      check({
        field: { label: 'Why us?', type: 'textarea' },
        value: 'Something else.',
        source: { kind: 'answer_bank', answerId: why.id },
      }),
    ).toEqual({ ok: false, reason: 'not_in_source' });
    expect(
      check({
        field: { label: 'How many years of experience do you have?', type: 'number' },
        value: '12',
        source: { kind: 'calculation', rule: 'years_from_jobs', itemIds: [fullProfile[6]!.id] },
      }),
    ).toEqual({ ok: false, reason: 'not_in_source' });
  });

  it('accepts a value only for the field its item answers', () => {
    // A demographic answer copied into another field.
    const chose = item('eeo', { gender: 'female' });
    expect(
      checkFill(
        {
          field: { label: 'Anything else?', type: 'text' },
          value: 'female',
          source: { kind: 'personal', itemIds: [chose.id] },
        },
        { ...context, items: [chose] },
      ),
    ).toEqual({ ok: false, reason: 'not_in_source' });
    // A name put into a field that asks for something else.
    expect(
      check({
        field: { label: 'Pronouns', type: 'text' },
        value: 'Maya',
        source: { kind: 'personal', itemIds: [person.id] },
      }),
    ).toEqual({ ok: false, reason: 'not_in_source' });
    // The user's own question and answer, for the same question.
    const clearance = item('custom', { question: 'Security clearance', answer: 'Secret' });
    expect(
      checkFill(
        {
          field: { label: 'Security clearance *', type: 'text' },
          value: 'Secret',
          source: { kind: 'personal', itemIds: [clearance.id] },
        },
        { ...context, items: [clearance] },
      ),
    ).toEqual({ ok: true });
  });

  it('accepts a saved answer only for its own question and company', () => {
    const fill = (label: string, company: string | null) =>
      checkFill(
        {
          field: { label, type: 'textarea' },
          value: why.answer,
          source: { kind: 'answer_bank', answerId: why.id },
        },
        { ...context, company },
      );
    expect(fill('Why do you want to work at Stripe?', 'Stripe')).toEqual({ ok: true });
    expect(fill('Describe your biggest weakness.', 'Stripe')).toEqual({
      ok: false,
      reason: 'not_in_source',
    });
    expect(fill('Why do you want to work at Stripe?', 'Adyen')).toEqual({
      ok: false,
      reason: 'not_in_source',
    });
  });

  it('accepts counted years only for a question about years', () => {
    expect(
      check({
        field: { label: 'Number of direct reports', type: 'number' },
        value: '9',
        source: {
          kind: 'calculation',
          rule: 'years_from_jobs',
          itemIds: [fullProfile[6]!.id, fullProfile[7]!.id],
        },
      }),
    ).toEqual({ ok: false, reason: 'not_in_source' });
  });

  it('blocks written text in fields for facts, and drafts nobody reviewed', () => {
    for (const field of [
      { label: 'First name', type: 'text' as const },
      { label: 'Start date', type: 'date' as const },
      { label: 'Years of experience', type: 'number' as const },
      { label: 'Are you willing to relocate?', type: 'radio' as const, options: ['Yes', 'No'] },
      { label: 'Degree', type: 'select' as const, options: ["Bachelor's"] },
    ]) {
      expect(
        check({ field, value: "Bachelor's", source: { kind: 'draft', reviewed: true } }),
        field.label,
      ).toEqual({ ok: false, reason: 'written_in_fact_field' });
    }
    expect(
      check({
        field: { label: 'Tell us about yourself', type: 'textarea' },
        value: 'I build things.',
        source: { kind: 'draft', reviewed: false },
      }),
    ).toEqual({ ok: false, reason: 'not_reviewed' });
  });

  it('blocks a demographic answer the user did not choose', () => {
    expect(
      check({ field: gender, value: 'Female', source: { kind: 'personal', itemIds: [eeo.id] } }),
    ).toEqual({ ok: false, reason: 'eeo_not_chosen' });
    const chose = item('eeo', { gender: 'female' });
    expect(
      checkFill(
        { field: gender, value: 'Female', source: { kind: 'personal', itemIds: [chose.id] } },
        { ...context, items: [chose] },
      ),
    ).toEqual({ ok: true });
    expect(
      check({ field: gender, value: 'Female', source: { kind: 'draft', reviewed: true } }),
    ).toEqual({ ok: false, reason: 'eeo_not_chosen' });
    // What the user picks themselves when Alex asks is their choice.
    expect(check({ field: gender, value: 'Female', source: { kind: 'user' } })).toEqual({
      ok: true,
    });
  });

  it("keeps even the user's own demographic answer to the options", () => {
    expect(check({ field: gender, value: 'Other', source: { kind: 'user' } })).toEqual({
      ok: false,
      reason: 'not_an_option',
    });
  });

  it('blocks US equal-opportunity answers on a form that is not for a US job', () => {
    const chose = item('eeo', { gender: 'female' });
    const fill: Fill = {
      field: gender,
      value: 'Female',
      source: { kind: 'personal', itemIds: [chose.id] },
    };
    expect(checkFill(fill, { ...context, items: [chose], jobCountry: 'US' })).toEqual({ ok: true });
    expect(checkFill(fill, { ...context, items: [chose], jobCountry: 'IN' })).toEqual({
      ok: false,
      reason: 'left_to_person',
    });
    // Unknown, or not given: not the US.
    const noCountry = { items: fullProfile, answers: [why], now, company: 'Stripe' };
    for (const unknown of [{ ...context, jobCountry: null }, noCountry]) {
      expect(checkFill(fill, { ...unknown, items: [chose] })).toEqual({
        ok: false,
        reason: 'left_to_person',
      });
    }
    // Not typed for the user either: the person fills it in.
    expect(
      checkFill(
        { field: gender, value: 'Female', source: { kind: 'user' } },
        { ...context, jobCountry: 'IN' },
      ),
    ).toEqual({ ok: false, reason: 'left_to_person' });
  });

  it('lets a yes or no answer about a license through', () => {
    expect(
      check({
        field: {
          label: "Do you have a valid driver's license?",
          type: 'radio',
          options: ['Yes', 'No'],
        },
        value: 'Yes',
        source: { kind: 'user' },
      }),
    ).toEqual({ ok: true });
  });

  it('lets a yes or no choice through even when its label names an ID number', () => {
    expect(
      check({
        field: { label: "Driver's license number", type: 'radio', options: ['Yes', 'No'] },
        value: 'Yes',
        source: { kind: 'user' },
      }),
    ).toEqual({ ok: true });
  });

  it("blocks every pack's ID numbers", () => {
    expect(
      check({
        field: { label: "Driver's license number", type: 'text' },
        value: 'D1234567',
        source: { kind: 'user' },
      }),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('blocks government IDs, dates of birth and anything not among the options', () => {
    expect(
      check({
        field: { label: 'Social Security Number', type: 'text' },
        value: '123-45-6789',
        source: { kind: 'user' },
      }),
    ).toEqual({ ok: false, reason: 'never_kept' });
    expect(
      check({
        field: { label: 'Date of birth', type: 'date' },
        value: '1990-04-02',
        source: { kind: 'user' },
      }),
    ).toEqual({ ok: false, reason: 'never_kept' });
    expect(
      check({
        field: { label: 'Country', type: 'select', options: ['Canada', 'United States'] },
        value: 'Mexico',
        source: { kind: 'user' },
      }),
    ).toEqual({ ok: false, reason: 'not_an_option' });
    expect(
      check({
        field: { label: 'First name', type: 'text' },
        value: 'Maya',
        source: { kind: 'personal', itemIds: [person.id] },
      }),
    ).toEqual({ ok: true });
  });
});

describe('a Japanese form for a job posted in English', () => {
  const japanese = item('person', {
    firstName: '花子',
    lastName: '山田',
    firstNameReading: 'ハナコ',
    lastNameReading: 'ヤマダ',
  });
  const jp = { items: [japanese], answers: [], now, company: 'Acme', jobCountry: 'JP' as const };

  it('reads the label in Japanese, as the planner does', () => {
    for (const [label, value] of [
      ['姓', '山田'],
      ['セイ', 'ヤマダ'],
    ]) {
      expect(
        checkFill(
          {
            field: { label: label!, type: 'text' },
            value: value!,
            source: { kind: 'personal', itemIds: [japanese.id] },
          },
          { ...jp, language: 'en' },
        ),
        label,
      ).toEqual({ ok: true });
    }
  });

  it('blocks a sensitive Japanese question, whoever gave the value', () => {
    expect(
      checkFill(
        { field: { label: '本籍', type: 'text' }, value: '東京都', source: { kind: 'user' } },
        { ...jp, language: 'en' },
      ),
    ).toMatchObject({ ok: false, reason: 'left_to_person' });
  });
});
