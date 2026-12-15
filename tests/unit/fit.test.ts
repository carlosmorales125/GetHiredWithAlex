import { describe, expect, it } from 'vitest';
import type { ResumeFit } from '@shared/application';
import { bestFit, isHard, judgeFit, type Assessment } from '../../src/main/harness/guards/fit';
import { nurseResume } from '../fixtures/jobs/postings';

const resumeId = nurseResume.id;
const check = (
  requirement: string,
  met: 'yes' | 'partly' | 'no',
  evidence = '',
  { must = true, hard = false } = {},
) => ({ requirement, must, hard, met, evidence });
const judge = (checks: ReturnType<typeof check>[], transferable: string[] = []) =>
  judgeFit({ resumeId, requirements: checks, transferable } satisfies Assessment, nurseResume);

describe('judgeFit', () => {
  it('scores must-haves three times as much as nice-to-haves', () => {
    const fit = judge([
      check('Three years of emergency nursing', 'yes', 'Charge Nurse, Emergency Department'),
      check('Spanish', 'no', '', { must: false }),
    ]);
    expect(fit).toMatchObject({ score: 75, fit: 'strong' });
  });

  it('counts half for what is met in part', () => {
    const fit = judge([
      check('Pediatric experience', 'partly', 'Charge Nurse, Emergency Department'),
      check('Five years in a trauma center', 'no'),
    ]);
    expect(fit).toMatchObject({ score: 25, fit: 'weak' });
  });

  it("doesn't believe what the resume doesn't show", () => {
    const fit = judge([
      check('Five years in a trauma center', 'yes', 'Trauma nurse at Grady Memorial, 2015-2020'),
      check('Emergency nursing', 'yes', ''),
    ]);
    expect(fit.requirements.map(({ met, evidence }) => [met, evidence])).toEqual([
      ['no', ''],
      ['no', ''],
    ]);
    expect(fit.score).toBe(0);
  });

  it('is a mismatch when a hard requirement is missing, however high the score', () => {
    const met = check('Emergency nursing', 'yes', 'Charge Nurse, Emergency Department');
    const fit = judge([met, met, met, check('Nurse practitioner license', 'no')]);
    expect(fit).toMatchObject({ score: 75, fit: 'mismatch' });
    expect(fit.requirements[3]).toMatchObject({ hard: true });
  });

  it('never makes a nice-to-have hard', () => {
    const fit = judge([
      check('Emergency nursing', 'yes', 'Charge Nurse, Emergency Department'),
      check('ACLS certification', 'no', '', { must: false, hard: true }),
    ]);
    expect(fit.fit).toBe('strong');
    expect(fit.requirements[1]!.hard).toBe(false);
  });

  it('keeps only transferable skills that the resume shows', () => {
    const fit = judge([check('Spanish', 'no')], ['Lead a team of 9 nurses', 'Fluent in Mandarin']);
    expect(fit.transferable).toEqual(['Lead a team of 9 nurses']);
  });

  it('says nothing about a posting without requirements', () => {
    expect(judge([])).toMatchObject({ fit: 'unknown', score: null });
  });
});

describe('isHard', () => {
  it.each([
    'Active RN license in Georgia',
    'Licensed Practical Nurse',
    'Board certified in Family Medicine',
    'Valid CDL Class A licence',
    'Active Secret security clearance',
    'Licencia de conducir vigente',
    'Carteira de habilitação categoria B',
  ])('sees a license or certification in %j', (text) => expect(isHard(text)).toBe(true));

  it.each(['Three years of Python', 'Strong communication skills', 'Certificate in Excel a plus'])(
    'leaves %j to the model',
    (text) => expect(isHard(text)).toBe(false),
  );
});

describe('bestFit', () => {
  const fit = (id: string, level: ResumeFit['fit'], score: number | null): ResumeFit => ({
    resumeId: id,
    fit: level,
    score,
    requirements: [],
    transferable: [],
  });

  it('prefers a resume that has what is required, then the higher score, then the first', () => {
    expect(bestFit([fit('a', 'mismatch', 90), fit('b', 'weak', 20)])!.resumeId).toBe('b');
    expect(bestFit([fit('a', 'partial', 50), fit('b', 'strong', 80)])!.resumeId).toBe('b');
    expect(bestFit([fit('a', 'unknown', null), fit('b', 'unknown', null)])!.resumeId).toBe('a');
    expect(bestFit([])).toBeNull();
  });
});
