import { describe, expect, it } from 'vitest';
import {
  companyClaims,
  draftDetails,
  draftInput,
  draftRefusal,
  mayKeep,
} from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';

describe('the input for drafting an answer', () => {
  const question = item('answer', { question: 'Tell us about a hard shift.', answer: '' });
  const supervised = item('job', {
    company: 'Peachtree Valley',
    title: 'Charge Nurse',
    start: '2019-03',
    current: true,
    responsibilities: 'Ran the night shift.',
    supervisorName: 'Linda Park',
    supervisorContact: 'linda.park@example.com',
  });
  const items = [...fullProfile, question, supervised];
  const input = draftInput(question, items, null, 'en')!;

  it('needs a question', () => {
    expect(draftInput(item('answer', { question: ' ', answer: '' }), items, null, 'en')).toBeNull();
    expect(draftInput(fullProfile[0], items, null, 'en')).toBeNull();
  });

  it('asks the saved question, in the given language', () => {
    expect(input).toMatchObject({ question: 'Tell us about a hard shift.', language: 'en' });
  });

  it('gives work, schools, skills and earlier answers as facts', () => {
    const details = input.details.join('\n');
    expect(details).toContain('Charge Nurse');
    expect(details).toContain('Peachtree Valley');
    expect(details).toContain('Ran the night shift.');
    expect(details).toContain('Python');
  });

  it('leaves out contact details, pay, supervisors and demographic answers', () => {
    const sent = JSON.stringify(input.details);
    for (const kept of [
      'maya.okafor@example.com',
      'Linda Park',
      'linda.park@example.com',
      '150000',
      'decline',
      'Roswell',
    ]) {
      expect(sent).not.toContain(kept);
    }
    expect(input.details.join('\n')).not.toContain('Tell us about a hard shift.');
  });

  it('still hides any known value that turns up in the text', () => {
    expect(input.known.map(({ value }) => value)).toContain('Linda Park');
  });

  it('refuses a question that holds or asks for what Alex never keeps', () => {
    expect(draftRefusal('Why this job?')).toBeNull();
    expect(draftRefusal('   ')).toBe('no_question');
    expect(draftRefusal('What is your Social Security number?')).toBe('forbidden');
    expect(draftRefusal('My SSN is 123-45-6789, why do you need it?')).toBe('forbidden');
    expect(draftRefusal('Card 4111 1111 1111 1111 for the fee')).toBe('forbidden');
  });
});

describe('what a draft says about the company', () => {
  it("finds sentences about the company's own aims, which Alex can't know", () => {
    const text = [
      "I'm excited to join Acme because my experience aligns with your focus on scalable systems.",
      'At Lantern Freight Systems, I moved 14 services to Kubernetes.',
      "I'm particularly drawn to Acme's commitment to innovation in distributed systems.",
      'This directly supports your mission to deliver reliable software.',
      'I want to build software at Acme that keeps freight moving.',
    ].join(' ');
    expect(companyClaims(text, 'Acme')).toEqual([
      "I'm excited to join Acme because my experience aligns with your focus on scalable systems.",
      "I'm particularly drawn to Acme's commitment to innovation in distributed systems.",
      'This directly supports your mission to deliver reliable software.',
    ]);
  });

  it("leaves the person's own reasons and notes alone", () => {
    expect(
      companyClaims(
        'I care about freight software, and I want to work at Acme. [Add what draws you to Acme.]',
        'Acme',
      ),
    ).toEqual([]);
    expect(companyClaims('Your team asked for Python.', null)).toEqual([]);
  });
});

describe('answers kept for next time', () => {
  it('never sends answers to known fields to a model, such as gender or an email typed in a form', () => {
    const own = item('custom', { question: 'Badge color', answer: 'Blue' });
    const gender = item('custom', { question: 'Gender', answer: 'Female' });
    const email = item('custom', { question: 'Email *', answer: 'maya@example.net' });
    const spanish = item('custom', { question: 'Género', answer: 'Mujer' });
    const details = draftDetails([own, gender, email, spanish]).join('\n');
    expect(details).toContain('Blue');
    for (const value of ['Female', 'maya@example.net', 'Mujer'])
      expect(details).not.toContain(value);
  });

  it('keeps no demographic, pay or work permit answer as a question of the user', () => {
    expect(mayKeep('Badge color')).toBe(true);
    expect(mayKeep('Email *')).toBe(true);
    for (const label of [
      'Gender',
      'Race/Ethnicity',
      'Veteran Status',
      'Disability',
      'Desired salary',
      'Will you require visa sponsorship?',
      'Are you legally authorized to work in the United States?',
      'Género',
    ]) {
      expect(mayKeep(label), label).toBe(false);
    }
  });
});
