import { describe, expect, it } from 'vitest';
import { resumeSectionsSchema } from '@shared/resume';
import { findMissing, findUnsupported, tidy } from '../../src/main/harness/guards/truth';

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

describe('findMissing', () => {
  const text = `{{name}}
EXPERIENCE
Charge Nurse\tJune 2020 – Present
- Trained 25 new nurses in sepsis screening.
Staff Nurse, Riverbend Community Hospital, 2016 - 2020
REFERENCES
Carmen Ruiz, head nurse, {{phone_2}}`;
  const complete = {
    work: [
      {
        company: '',
        position: 'Charge Nurse',
        start: 'June 2020',
        end: 'Present',
        highlights: ['Trained 25 new nurses in sepsis screening.'],
      },
      {
        company: 'Riverbend Community Hospital',
        position: 'Staff Nurse',
        start: '2016',
        end: '2020',
      },
    ],
  };
  it('finds nothing when all lines are there, apart from headings and contact details', () => {
    expect(findMissing(resumeSectionsSchema.parse(complete), text)).toEqual([]);
  });
  it('finds a line that was hidden as a possible name, and then dropped', () => {
    const hidden = '{{name}}\n{{name_2}}\n' + text.split('\n').slice(1).join('\n');
    const resume = resumeSectionsSchema.parse(complete);
    expect(findMissing(resume, hidden)).toEqual(['{{name_2}}']);
    expect(findMissing({ ...resume, label: '{{name_2}}' }, hidden)).toEqual([]);
  });
  it('finds a job that was left out', () => {
    const short = resumeSectionsSchema.parse({ work: complete.work.slice(0, 1) });
    expect(findMissing(short, text)).toEqual([
      'Staff Nurse, Riverbend Community Hospital, 2016 - 2020',
    ]);
  });
  it('finds a bullet point that was left out', () => {
    const [first, second] = complete.work;
    const short = resumeSectionsSchema.parse({ work: [{ ...first, highlights: [] }, second] });
    expect(findMissing(short, text)).toEqual(['- Trained 25 new nurses in sepsis screening.']);
  });
  it('works for writing without spaces', () => {
    const resume = resumeSectionsSchema.parse({
      work: [{ company: '株式会社青空', start: '2019年' }],
    });
    const japanese = '2019年\t株式会社青空\n2015年\t東京電機株式会社 営業部長';
    expect(findMissing(resume, japanese)).toEqual(['2015年\t東京電機株式会社 営業部長']);
  });
});

describe('tidy', () => {
  it('removes repeats, references and empty entries, and nothing else', () => {
    const resume = resumeSectionsSchema.parse({
      work: [{ company: 'Riverbend', position: 'Nurse', highlights: ['', 'Taught'] }, {}],
      skills: [{ name: 'Tools', keywords: [] }, { keywords: ['Epic'] }],
      other: [
        { title: 'EXPERIENCE', items: ['Nurse, Riverbend'] },
        { title: 'References', items: ['Carmen Ruiz, {{email_2}}'] },
        { title: 'Volunteering', items: ['Chess club', 'Nurse, Riverbend'] },
      ],
    });
    expect(tidy(resume)).toEqual({
      ...resume,
      work: [{ ...resume.work[0], highlights: ['Taught'] }],
      skills: [{ name: '', keywords: ['Epic'] }],
      other: [{ title: 'Volunteering', items: ['Chess club'] }],
    });
  });
});

describe('tidy, for places', () => {
  const companies = (company: string, location: string) =>
    tidy(resumeSectionsSchema.parse({ work: [{ company, location }] })).work[0]!.company;
  it('takes the place out of the employer when it has its own field', () => {
    expect(companies('Mercy Hospital, Macon, GA', 'Macon, GA')).toBe('Mercy Hospital');
  });
  it('keeps a name that only contains the place', () => {
    expect(companies('Bank of Macon', 'Macon')).toBe('Bank of Macon');
    expect(companies('Macon, GA', 'Macon, GA')).toBe('Macon, GA');
    expect(companies('Mercy Hospital', '')).toBe('Mercy Hospital');
  });
});
