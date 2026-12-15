import { describe, expect, it } from 'vitest';
import { resumeSchema } from '@shared/resume';
import { fromResume, toMonth } from '../../src/main/personal/from-resume';
import nurse from '../fixtures/resumes/nurse.json' with { type: 'json' };

const resume = resumeSchema.parse({ ...nurse.answer, basics: nurse.basics });

describe('toMonth', () => {
  it('reads dates as people write them', () => {
    expect(toMonth('June 2020')).toBe('2020-06');
    expect(toMonth('Aug. 2016')).toBe('2016-08');
    expect(toMonth('2016')).toBe('2016');
    expect(toMonth('03/2019')).toBe('2019-03');
    expect(toMonth('2019-3')).toBe('2019-03');
    expect(toMonth('junio de 2020')).toBe('2020-06');
    expect(toMonth('Present')).toBe('');
    expect(toMonth('soon')).toBe('');
  });
});

describe('fromResume', () => {
  const found = fromResume(resume, []);
  const of = (kind: string) => found.filter((item) => item.kind === kind).map(({ data }) => data);

  it('finds who the resume is about and how to reach them', () => {
    expect(of('person')).toEqual([
      expect.objectContaining({ firstName: 'Maya', lastName: 'Okafor' }),
    ]);
    expect(of('email')).toEqual([expect.objectContaining({ address: 'maya.okafor@example.com' })]);
    expect(of('phone')).toEqual([expect.objectContaining({ number: '(404) 555-0142' })]);
    expect(of('address')).toEqual([
      expect.objectContaining({
        street: '1420 Juniper Street, Apt 3B',
        city: 'Decatur',
        region: 'GA',
        postalCode: '30030',
      }),
    ]);
    expect(of('link')).toEqual([
      expect.objectContaining({
        type: 'linkedin',
        url: 'https://linkedin.com/in/maya-okafor-example',
      }),
    ]);
  });

  it('finds jobs, schools, certifications and skills', () => {
    expect(of('job')[0]).toMatchObject({
      company: 'Peachtree Valley Medical Center',
      title: 'Charge Nurse, Emergency Department',
      start: '2020-06',
      end: '',
      current: true,
      city: 'Atlanta',
      region: 'GA',
    });
    expect(of('job')[1]).toMatchObject({ start: '2016-08', current: false });
    expect(of('school')).toEqual([
      expect.objectContaining({
        school: 'Kennesaw State University',
        degree: 'Bachelor of Science in Nursing',
        graduation: '2016',
      }),
    ]);
    expect(of('certification').map((data) => (data as { name: string }).name)).toContain(
      'Advanced Cardiovascular Life Support (ACLS)',
    );
    expect(of('skill').map((data) => (data as { name: string }).name)).toEqual([
      'Triage',
      'IV therapy',
      'wound care',
      'Epic',
      'patient education',
    ]);
  });

  it('leaves out what Your details already has', () => {
    const existing = found.map((item, at) => ({
      ...item,
      id: `00000000-0000-4000-8000-${String(at).padStart(12, '0')}`,
      source: 'typed' as const,
      position: 0,
      createdAt: 0,
      updatedAt: 0,
      lastUsedAt: null,
    }));
    expect(fromResume(resume, existing as never)).toEqual([]);
  });

  it('leaves out only an entry that is too long to keep', () => {
    const long = resumeSchema.parse({
      ...resume,
      work: [
        { ...resume.work[0], highlights: ['x'.repeat(3_000), 'y'.repeat(3_000)] },
        ...resume.work.slice(1),
      ],
      skills: [{ name: 'z'.repeat(300), keywords: [] }, ...resume.skills],
    });
    const kept = fromResume(long, []);
    expect(kept.filter(({ kind }) => kind === 'job')).toHaveLength(
      found.filter(({ kind }) => kind === 'job').length - 1,
    );
    expect(kept.some(({ kind }) => kind === 'school')).toBe(true);
    expect(kept.some(({ kind }) => kind === 'skill')).toBe(true);
  });
});
