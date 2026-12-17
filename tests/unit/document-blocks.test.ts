import { describe, expect, it } from 'vitest';
import { emptyResume } from '@shared/resume';
import {
  letterBlocks,
  resumeBlocks,
  textOf,
  type DocumentWords,
} from '../../src/main/templates/blocks';
import { nurseResume } from '../fixtures/jobs/postings';

const words: DocumentWords = {
  resume: 'Resume',
  coverLetter: 'Cover letter',
  section: (name) =>
    (
      ({
        summary: 'Summary',
        work: 'Experience',
        education: 'Education',
        skills: 'Skills',
      }) as Record<string, string>
    )[name] ?? name,
  dates: (start, end) => `${start} – ${end}`,
  degree: (degree, field) => `${degree}, ${field}`,
  titleAt: (title, place) => `${title}, ${place}`,
  skillGroup: (name, skills) => `${name}: ${skills}`,
  languageLevel: (language, level) => `${language}: ${level}`,
  list: (items) => items.join(', '),
  date: () => 'December 15, 2026',
  spot: (name) => (name === 'photo' ? 'Photo' : 'Date of birth'),
};
const contact = {
  name: 'Maria Santos',
  email: 'maria@example.com',
  phone: '+1 404 555 0100',
  location: 'Atlanta, GA',
  links: ['https://example.com/maria'],
};

describe('resumeBlocks', () => {
  const blocks = resumeBlocks(nurseResume.resume, contact, words);

  it('starts with the name, headline and contact details from this computer', () => {
    expect(blocks.slice(0, 3)).toEqual([
      { kind: 'title', text: 'Maria Santos' },
      { kind: 'subtitle', text: nurseResume.resume.label },
      {
        kind: 'contact',
        items: ['Atlanta, GA', 'maria@example.com', '+1 404 555 0100', 'https://example.com/maria'],
      },
    ]);
  });

  it('gives each section a heading and each job its title, place and dates', () => {
    const work = nurseResume.resume.work[0]!;
    const at = blocks.findIndex((block) => block.kind === 'heading' && block.text === 'Experience');
    expect(blocks[at + 1]).toEqual({
      kind: 'entry',
      title: `${work.position}, ${work.company}`,
      meta: [work.location, `${work.start} – ${work.end}`].filter(Boolean).join(', '),
    });
    expect(blocks[at + 2]).toEqual({ kind: 'bullets', items: work.highlights });
  });

  it('leaves out empty sections and empty values', () => {
    const empty = resumeBlocks(
      { ...emptyResume(), label: '', summary: '' },
      { ...contact, links: [], phone: '' },
      words,
    );
    expect(empty).toEqual([
      { kind: 'title', text: 'Maria Santos' },
      { kind: 'contact', items: ['Atlanta, GA', 'maria@example.com'] },
    ]);
  });
});

describe('resumeBlocks with spots', () => {
  it("leaves a labelled empty spot after the contact details for what the job's country expects", () => {
    const blocks = resumeBlocks(
      { ...emptyResume(), label: '', summary: '' },
      { ...contact, links: [], phone: '' },
      words,
      ['photo', 'dateOfBirth'],
    );
    expect(blocks).toEqual([
      { kind: 'title', text: 'Maria Santos' },
      { kind: 'contact', items: ['Atlanta, GA', 'maria@example.com'] },
      { kind: 'spot', name: 'photo', text: 'Photo' },
      { kind: 'spot', name: 'dateOfBirth', text: 'Date of birth' },
    ]);
    expect(textOf(blocks)).toContain('Date of birth');
  });

  it('leaves no spot by default', () => {
    expect(blocks().some((block) => block.kind === 'spot')).toBe(false);
  });
});

const blocks = () => resumeBlocks(nurseResume.resume, contact, words);

describe('letterBlocks', () => {
  it('signs with the name and contact details, which no model saw', () => {
    const blocks = letterBlocks(
      { greeting: 'Dear Hiring Manager,', paragraphs: ['One.', 'Two.'], closing: 'Sincerely,' },
      contact,
      words,
    );
    expect(blocks).toEqual([
      { kind: 'title', text: 'Maria Santos' },
      {
        kind: 'contact',
        items: ['Atlanta, GA', 'maria@example.com', '+1 404 555 0100', 'https://example.com/maria'],
      },
      { kind: 'date', text: 'December 15, 2026' },
      { kind: 'paragraph', text: 'Dear Hiring Manager,' },
      { kind: 'paragraph', text: 'One.' },
      { kind: 'paragraph', text: 'Two.' },
      { kind: 'closing', text: 'Sincerely,' },
      { kind: 'signature', text: 'Maria Santos' },
    ]);
    expect(textOf(blocks).slice(0, 2)).toEqual(['Maria Santos', 'Atlanta, GA']);
  });
});
