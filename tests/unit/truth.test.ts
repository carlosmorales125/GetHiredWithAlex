import { describe, expect, it } from 'vitest';
import { resumeSectionsSchema } from '@shared/resume';
import { findUnsupported } from '../../src/main/harness/guards/truth';

const source = `Charge Nurse, Emergency Department\tJune 2020 – Present
Peachtree Valley Medical Center, Atlanta, GA
Cut average triage time from 14 to 9
minutes by redesigning the intake checklist.
B.S. in Nursing, Kennesaw State University, 2016`;
const work = (changes: object) =>
  resumeSectionsSchema.parse({
    work: [{ company: 'Peachtree Valley Medical Center', position: 'Charge Nurse', ...changes }],
  });

describe('findUnsupported', () => {
  it('accepts what the source says, whatever the punctuation, case and line breaks', () => {
    const highlight =
      '• Cut average triage time from 14 to 9 minutes by redesigning the intake checklist';
    expect(
      findUnsupported(
        work({ start: 'JUNE 2020', end: 'present', highlights: [highlight] }),
        source,
      ),
    ).toEqual([]);
  });
  it.each([
    ['an employer', { company: 'Mayo Clinic' }, 'Mayo Clinic'],
    ['a title', { position: 'Head Nurse' }, 'Head Nurse'],
    ['a date', { start: 'June 2018' }, 'June 2018'],
    ['an achievement', { highlights: ['Won three national awards for care'] }, 'Won three'],
    ['a number', { highlights: ['Cut average triage time from 24 to 9 minutes'] }, 'Cut average'],
  ])('reports %s that the source does not have', (_name, change, found) => {
    const [problem, ...others] = findUnsupported(work(change), source);
    expect(problem).toContain(found);
    expect(others).toEqual([]);
  });
  it('does not accept part of a word', () => {
    expect(findUnsupported(work({ location: 'Atlant' }), source)).toEqual(['Atlant']);
  });
  it('works for writing without spaces', () => {
    const resume = resumeSectionsSchema.parse({
      work: [{ company: '株式会社青空', position: '部長' }],
    });
    expect(findUnsupported(resume, '2019年 株式会社青空 営業')).toEqual(['部長']);
  });
});
