import { describe, expect, it } from 'vitest';
import { checkLetter } from '../../src/main/harness/guards/letter';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';

const letter = (patch = {}) => ({
  greeting: 'Dear Hiring Manager,',
  paragraphs: [
    'I am applying for the Night Charge Nurse, Emergency position at Peachtree Valley Hospital.',
    'At Peachtree Valley Medical Center I lead a team of 9 nurses on night shifts.',
  ],
  closing: 'Sincerely,',
  ...patch,
});

describe('checkLetter', () => {
  it('accepts a letter built on the resume and the posting', () => {
    expect(checkLetter(letter(), nurseResume.resume, nurseJob, 'en')).toEqual([]);
  });

  it('finds a made-up person in the greeting or the closing', () => {
    const made = letter({ greeting: 'Dear Sarah Johnson,', closing: 'Sincerely, John Smith' });
    expect(checkLetter(made, nurseResume.resume, nurseJob, 'en')).toEqual([
      { kind: 'name', text: 'Sarah Johnson' },
      { kind: 'name', text: 'John Smith' },
    ]);
  });

  it('accepts general greetings and the employer’s own team', () => {
    for (const greeting of [
      'Dear Hiring Manager,',
      'Dear Hiring Team,',
      'Dear Recruitment Committee,',
      'Dear Peachtree Valley Hospital Team,',
      'Hello,',
    ]) {
      expect(
        checkLetter(letter({ greeting }), nurseResume.resume, nurseJob, 'en'),
        greeting,
      ).toEqual([]);
    }
  });

  it('finds what the letter says about the company that the posting does not', () => {
    const made = letter({
      paragraphs: [
        'I’ve been following Peachtree Valley Hospital’s commitment to innovative patient care, especially your recent focus on reducing wait times.',
        'At Peachtree Valley Medical Center I lead a team of 9 nurses on night shifts.',
      ],
    });
    expect(checkLetter(made, nurseResume.resume, nurseJob, 'en')).toEqual([
      {
        kind: 'company',
        text: 'I’ve been following Peachtree Valley Hospital’s commitment to innovative patient care, especially your recent focus on reducing wait times.',
      },
    ]);
  });

  it('accepts what the letter says about the company when the posting says it', () => {
    const job = {
      ...nurseJob,
      responsibilities: [
        ...nurseJob.responsibilities,
        'Help us keep our promise of shorter emergency wait times for every patient.',
      ],
    };
    const made = letter({
      paragraphs: [
        'Your promise of shorter emergency wait times for every patient is why I am applying.',
        'At Peachtree Valley Medical Center I lead a team of 9 nurses on night shifts.',
      ],
    });
    expect(checkLetter(made, nurseResume.resume, job, 'en')).toEqual([]);
  });

  it('finds a stand-in from a past letter left in the text', () => {
    const made = letter({ greeting: 'Dear [name],' });
    expect(checkLetter(made, nurseResume.resume, nurseJob, 'en')).toEqual([
      { kind: 'placeholder', text: '[name]' },
    ]);
  });

  it('finds a made-up contact person and made-up facts', () => {
    const made = letter({
      greeting: 'Dear Ms. Carter,',
      paragraphs: ['I spent 12 years at Kaiser Permanente.'],
    });
    expect(checkLetter(made, nurseResume.resume, nurseJob, 'en')).toEqual([
      { kind: 'title', text: 'Ms. Carter' },
      { kind: 'number', text: '12' },
      { kind: 'name', text: 'Kaiser Permanente' },
    ]);
  });
});

describe('greetings and closings in other languages', () => {
  it.each([
    ['fr', 'Madame, Monsieur,', 'Veuillez agréer, Madame, Monsieur, mes salutations distinguées.'],
    ['es', 'Estimados Señores:', 'Atentamente,'],
    ['es', 'Estimado equipo de selección:', 'Un cordial saludo,'],
    ['pt-BR', 'Prezados Senhores,', 'Atenciosamente,'],
    ['pt-PT', 'Exmos. Senhores,', 'Com os melhores cumprimentos,'],
    ['id', 'Yth. Bapak/Ibu,', 'Hormat saya,'],
    ['vi', 'Kính gửi Quý công ty,', 'Trân trọng,'],
    ['de', 'Sehr geehrte Damen und Herren,', 'Mit freundlichen Grüßen'],
  ])('accepts the usual greeting in %s', (language, greeting, closing) => {
    const plain = letter({ greeting, closing, paragraphs: ['Peachtree Valley Medical Center'] });
    expect(checkLetter(plain, nurseResume.resume, nurseJob, language)).toEqual([]);
  });
});
