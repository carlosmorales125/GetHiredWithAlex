import { describe, expect, it } from 'vitest';
import { draftInput } from '../../src/main/personal/draft';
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
});
