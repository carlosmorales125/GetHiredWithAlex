import { describe, expect, it } from 'vitest';
import {
  assemble,
  checkTailored,
  entriesOf,
  type TailoredAnswer,
} from '../../src/main/harness/guards/tailored';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';

const base = nurseResume.resume;
const answer = (patch: Partial<TailoredAnswer> = {}): TailoredAnswer => ({
  label: 'Charge Nurse, Emergency Department',
  summary: 'Emergency nurse who leads night teams.',
  work: [
    { id: 'w1', highlights: ['Led 9 nurses on night shifts in a 42-bed emergency department.'] },
  ],
  projects: [],
  skills: [],
  changes: ['Put emergency work first.'],
  gaps: [],
  ...patch,
});

describe('entriesOf', () => {
  it('gives each entry an id, and the model nothing it may not change', () => {
    const entries = entriesOf(base);
    expect(entries.work[0]).toMatchObject({ id: 'w1', company: 'Peachtree Valley Medical Center' });
    expect(entries.work[1]!.id).toBe('w2');
    expect(entries.education[0]).not.toHaveProperty('id');
  });
});

describe('assemble', () => {
  it('takes employers, titles and dates from the base resume, whatever the model says', () => {
    const sneaky = {
      ...answer(),
      work: [{ id: 'w1', highlights: ['x'], company: 'Mayo Clinic', position: 'Director' }],
    } as unknown as TailoredAnswer;
    const { resume } = assemble(base, sneaky);
    expect(
      resume.work.map(({ company, position, start, end }) => [company, position, start, end]),
    ).toEqual(
      base.work.map(({ company, position, start, end }) => [company, position, start, end]),
    );
    expect(resume.education).toEqual(base.education);
    expect(resume.certifications).toEqual(base.certifications);
  });

  it('keeps every job, with its own points when the model gives none', () => {
    const { resume } = assemble(base, answer());
    expect(resume.work).toHaveLength(base.work.length);
    expect(resume.work[0]!.highlights).toEqual([
      'Led 9 nurses on night shifts in a 42-bed emergency department.',
    ]);
    expect(resume.work[1]!.highlights).toEqual(base.work[1]!.highlights);
  });

  it('points out entries that do not exist', () => {
    const { unknown } = assemble(
      base,
      answer({ work: [{ id: 'w7', highlights: ['Ran a ward.'] }] }),
    );
    expect(unknown).toEqual(['w7']);
  });

  it('keeps a headline only when the resume backs it up', () => {
    expect(assemble(base, answer({ label: 'Nurse Manager' })).resume.label).toBe(base.label);
    expect(assemble(base, answer()).resume.label).toBe('Charge Nurse, Emergency Department');
  });

  it('orders skills as asked, and drops skills the resume does not have', () => {
    const withSkills = {
      ...base,
      skills: [
        { name: 'Clinical', keywords: ['Triage', 'IV therapy'] },
        { name: 'Systems', keywords: ['Epic'] },
      ],
    };
    const { resume } = assemble(
      withSkills,
      answer({
        skills: [
          { id: 's2', keywords: ['Epic', 'Cerner'] },
          { id: 's1', keywords: ['Triage'] },
        ],
      }),
    );
    expect(resume.skills).toEqual([
      { name: 'Systems', keywords: ['Epic'] },
      { name: 'Clinical', keywords: ['Triage'] },
    ]);
  });

  it('changes only the section that was asked for', () => {
    const before = assemble(base, answer()).resume;
    const { resume } = assemble(
      base,
      answer({ summary: 'New summary.', work: [{ id: 'w1', highlights: ['Other.'] }] }),
      { previous: before, section: 'summary' },
    );
    expect(resume.summary).toBe('New summary.');
    expect(resume.work).toEqual(before.work);
  });
});

describe('checkTailored', () => {
  it('finds a made-up employer, number and skill in the rewritten parts', () => {
    const { resume } = assemble(
      base,
      answer({
        summary: 'Former Emory Healthcare nurse with PALS.',
        work: [{ id: 'w1', highlights: ['Led 15 nurses.'] }],
      }),
    );
    expect(checkTailored(resume, base, nurseJob, 'en')).toEqual([
      { kind: 'name', text: 'Emory Healthcare' },
      { kind: 'name', text: 'PALS' },
      { kind: 'number', text: '15' },
    ]);
  });

  it('accepts a faithful rewrite', () => {
    const { resume } = assemble(base, answer());
    expect(checkTailored(resume, base, nurseJob, 'en')).toEqual([]);
  });

  it.each([
    ['ja', '救急看護師として、kubernetesで十五人のチームを管理しました。', '十五'],
    ['hi', 'आपातकालीन नर्स के रूप में Cerner के साथ पंद्रह नहीं, बारह नर्सों का नेतृत्व किया।', 'बारह'],
  ])('finds a made-up tool and number in a resume written in %s', (language, summary, number) => {
    const { resume } = assemble(base, answer({ summary }));
    const claims = checkTailored(resume, base, nurseJob, language);
    expect(claims).toContainEqual({ kind: 'number', text: number });
    expect(claims.filter(({ kind }) => kind === 'name').map(({ text }) => text)).toEqual([
      language === 'ja' ? 'kubernetes' : 'Cerner',
    ]);
  });
});
