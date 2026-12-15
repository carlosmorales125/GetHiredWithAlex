import { describe, expect, it } from 'vitest';
import {
  copiedPassage,
  redactSample,
  writtenWithCapitals,
} from '../../src/main/harness/guards/letter-samples';
import { checkLetter } from '../../src/main/harness/guards/letter';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';

const sample = `Maria Santos
maria.santos@example.com | +1 404 555 0100

Dear Ms. Carter,

I am excited to apply for the Staff Nurse role at Grady Memorial Hospital. In my years at
Emory Healthcare I learned that calm hands matter most when the waiting room is full.

Warm regards,
Maria Santos`;

describe('redactSample', () => {
  const redacted = redactSample(sample, 'en');

  it('takes out contact details, people and companies', () => {
    for (const gone of [
      'Maria',
      'Santos',
      'maria.santos@example.com',
      '555 0100',
      'Carter',
      'Grady',
      'Emory',
    ]) {
      expect(redacted, gone).not.toContain(gone);
    }
  });

  it('takes out the sender’s address', () => {
    const withAddress = redactSample(
      `Maria Santos\n1420 Peachtree Street NE\nAtlanta, GA 30305\n\n${sample.split('\n').slice(3).join('\n')}`,
      'en',
    );
    for (const gone of ['1420', 'Peachtree', 'Atlanta', '30305']) {
      expect(withAddress, gone).not.toContain(gone);
    }
    expect(withAddress).toContain('calm hands matter most');
  });

  it('takes out a name that starts a sentence on its own', () => {
    const text = redactSample(
      'Stripe builds tools for founders, which is why I applied. Sarah mentioned the opening to me. Seeing this role made my day.',
      'en',
    );
    expect(text).not.toContain('Stripe');
    expect(text).not.toContain('Sarah');
    expect(text).toContain('Seeing this role made my day.');
    expect(text).toContain('which is why I applied.');
  });

  it('takes out names written in scripts without capitals', () => {
    const text = redactSample(
      'Dear Hiring Manager,\n\nI worked with 王伟 and نور at the clinic.',
      'en',
    );
    expect(text).not.toContain('王伟');
    expect(text).not.toContain('نور');
  });

  it('keeps how the letter is written', () => {
    expect(redacted).toContain('I am excited to apply for the [name] role at [name].');
    expect(redacted).toContain('calm hands matter most when the waiting room is full');
    expect(redacted).toContain('Warm regards,');
  });
});

describe('copiedPassage', () => {
  const samples = [sample];

  it('finds eight or more words in a row from an old letter', () => {
    expect(
      copiedPassage(
        'I know that calm hands matter most when the waiting room is full of people.',
        samples,
      ),
    ).toBe('that calm hands matter most when the waiting room is full');
  });

  it('lets short common phrases through', () => {
    expect(copiedPassage('I am excited to apply for this role.', samples)).toBeNull();
  });
});

describe('a new letter', () => {
  it("is checked for old letters' companies and copied passages", () => {
    const problems = checkLetter(
      {
        greeting: 'Dear Hiring Manager,',
        paragraphs: [
          'At Grady Memorial Hospital I learned that calm hands matter most when the waiting room is full.',
        ],
        closing: 'Sincerely,',
      },
      nurseResume.resume,
      nurseJob,
      'en',
      [sample],
    );
    expect(problems).toEqual([
      { kind: 'name', text: 'Grady Memorial Hospital' },
      {
        kind: 'copied',
        text: 'I learned that calm hands matter most when the waiting room is full',
      },
    ]);
  });
});

describe('writtenWithCapitals', () => {
  it('tells letters whose names can be found from those whose names cannot', () => {
    expect(writtenWithCapitals(sample)).toBe(true);
    expect(
      writtenWithCapitals('尊敬的王经理：\n\n我在北京协和医院工作了五年。\n\n此致\n敬礼'),
    ).toBe(false);
  });
});
