import { describe, expect, it } from 'vitest';
import type { Letter, TailoredResume } from '@shared/application';
import { emptyResume } from '@shared/resume';
import { MAX_SPOKEN } from '@shared/tts-plan';
import { readableText, type ReadOptions } from '../../src/main/voice/read-aloud';

const RESUME: TailoredResume = (() => {
  const { basics, ...sections } = emptyResume();
  return {
    ...sections,
    label: basics.label,
    summary: 'Nurse with ten years on busy wards',
    work: [
      {
        company: 'Acme Health',
        position: 'Charge nurse',
        location: 'Atlanta',
        start: '2020',
        end: '2024',
        highlights: ['Led night shifts', 'Trained new nurses.'],
      },
      {
        company: 'Peach Clinic',
        position: 'Nurse',
        location: '',
        start: '2015',
        end: '2020',
        highlights: ['Cut wait times'],
      },
    ],
    skills: [{ name: 'Care', keywords: ['triage', 'wound care', 'IV lines'] }],
  };
})();

const LETTER: Letter = {
  greeting: 'Dear hiring team,',
  paragraphs: [
    'I would like to join Acme.',
    'At Peach Clinic I cut wait times. Write to me at ana@example.com.',
  ],
  closing: 'Kind regards,',
};

const HEADER = {
  name: 'Ana Silva',
  email: 'ana@example.com',
  phone: '+1 404 555 0199',
  location: 'Atlanta, GA',
  links: ['https://linkedin.com/in/ana'],
};

const options = (more: Partial<ReadOptions> = {}): ReadOptions => ({
  readPersonalDetails: false,
  cloudVoice: false,
  header: HEADER,
  known: [
    { key: 'email.primary', value: 'ana@example.com' },
    { key: 'phone.primary', value: '+1 404 555 0199' },
  ],
  language: 'en',
  words: (key) => (key === 'speech.savedDetail' ? 'a saved detail' : `[${key}]`),
  ...more,
});

describe('readableText', () => {
  it("reads the letter's second paragraph", () => {
    const read = readableText(LETTER, 'letter', 'paragraphs', 2, options());
    expect(read.text).toBe('At Peach Clinic I cut wait times. Write to me at a saved detail.');
    expect(read.cut).toBe(false);
  });

  it('reads the whole letter, or one of its parts', () => {
    expect(readableText(LETTER, 'letter', null, undefined, options()).text).toBe(
      'Dear hiring team, I would like to join Acme. At Peach Clinic I cut wait times. ' +
        'Write to me at a saved detail. Kind regards,',
    );
    expect(readableText(LETTER, 'letter', 'greeting', undefined, options()).text).toBe(
      'Dear hiring team,',
    );
    // A paragraph counted with nothing else named.
    expect(readableText(LETTER, 'letter', null, 1, options()).text).toBe(
      'I would like to join Acme.',
    );
  });

  it('reads nothing for a place that is not there', () => {
    expect(readableText(LETTER, 'letter', 'paragraphs', 9, options()).text).toBe('');
    expect(readableText(RESUME, 'resume', 'awards', undefined, options()).text).toBe('');
    expect(readableText(RESUME, 'resume', 'work', 3, options()).text).toBe('');
  });

  it('reads an entry with its bullets as sentences', () => {
    expect(readableText(RESUME, 'resume', 'work', 1, options()).text).toBe(
      'Charge nurse, Acme Health, Atlanta, 2020 – 2024. Led night shifts. Trained new nurses.',
    );
    expect(readableText(RESUME, 'resume', 'skills', undefined, options()).text).toBe(
      'Care. triage, wound care, and IV lines.',
    );
    expect(readableText(RESUME, 'resume', 'summary', undefined, options()).text).toBe(
      'Nurse with ten years on busy wards.',
    );
  });

  it("leaves the header's contact lines out by default", () => {
    const { text } = readableText(RESUME, 'resume', null, undefined, options());
    expect(text).toMatch(/^Nurse with ten years on busy wards\. \[section\.work\]\. Charge nurse/);
    for (const value of Object.values(HEADER).flat()) expect(text).not.toContain(value);
  });

  it('reads the header and saved details on this computer when the setting allows', () => {
    const resume = readableText(
      RESUME,
      'resume',
      null,
      undefined,
      options({ readPersonalDetails: true }),
    ).text;
    expect(resume).toMatch(
      /^Ana Silva\. Atlanta, GA\. ana@example\.com\. \+1 404 555 0199\. https:\/\/linkedin\.com\/in\/ana\. Nurse/,
    );
    const letter = readableText(
      LETTER,
      'letter',
      'paragraphs',
      2,
      options({ readPersonalDetails: true }),
    ).text;
    expect(letter).toContain('ana@example.com');
  });

  it('never gives an OpenRouter voice the contact lines or saved details, whatever the setting', () => {
    const resume = readableText(
      RESUME,
      'resume',
      null,
      undefined,
      options({ readPersonalDetails: true, cloudVoice: true }),
    ).text;
    for (const value of Object.values(HEADER).flat()) expect(resume).not.toContain(value);
    const letter = readableText(
      LETTER,
      'letter',
      'paragraphs',
      2,
      options({ readPersonalDetails: true, cloudVoice: true }),
    ).text;
    expect(letter).not.toContain('ana@example.com');
    expect(letter).toContain('a saved detail');
  });

  it('hides contact details not kept in Your details too', () => {
    const letter = { ...LETTER, paragraphs: ['Call me on +1 678 555 0123 any day.'] };
    const { text } = readableText(letter, 'letter', 'paragraphs', 1, options({ known: [] }));
    expect(text).not.toContain('555');
    expect(text).toContain('a saved detail');
  });

  it('cuts a text over 1 000 characters at the end of a sentence', () => {
    const sentence = 'Trained forty new nurses on the night ward.';
    const long: Letter = { ...LETTER, paragraphs: [Array(40).fill(sentence).join(' ')] };
    const read = readableText(long, 'letter', 'paragraphs', 1, options());
    expect(read.cut).toBe(true);
    expect(read.text.length).toBeLessThanOrEqual(MAX_SPOKEN);
    expect(read.text.length).toBeGreaterThan(MAX_SPOKEN - sentence.length - 2);
    expect(read.text.endsWith(sentence)).toBe(true);
    // A shorter limit, for a reply that says more around the text.
    const shorter = readableText(long, 'letter', 'paragraphs', 1, options({ max: 500 }));
    expect(shorter.text.length).toBeLessThanOrEqual(500);
    expect(shorter.text.endsWith('.')).toBe(true);
  });

  it('ends bullets with the full stop of the language', () => {
    const resume = { ...RESUME, summary: '病棟で十年の経験' };
    expect(
      readableText(resume, 'resume', 'summary', undefined, options({ language: 'ja' })).text,
    ).toBe('病棟で十年の経験。');
  });
});
