import { describe, expect, it } from 'vitest';
import { checkClaims, type ClaimSources } from '../../src/main/harness/guards/claims';

const sources: ClaimSources = {
  resume: [
    'Charge Nurse, Emergency Department',
    'Peachtree Valley Medical Center',
    'Lead a team of 9 nurses on night shifts in a 42-bed emergency department.',
    'Cut average triage time from 14 to 9 minutes by redesigning the intake checklist.',
    'Epic EHR',
    'Advanced Cardiovascular Life Support (ACLS)',
  ].join('\n'),
  job: ['Grady Health System', 'Night Charge Nurse', 'Pediatric Advanced Life Support (PALS)'].join(
    '\n',
  ),
  keywords: ['ACLS', 'PALS', 'Epic', 'triage'],
  language: 'en',
};
const kinds = (text: string, given = sources) =>
  checkClaims(text, given).map(({ kind, text: found }) => `${kind}: ${found}`);

describe('checkClaims', () => {
  it("doesn't take contractions or possessives for names", () => {
    expect(
      kinds('In short, I’ve led nurses, and I’m sure Grady Health System’s night team is a fit.'),
    ).toEqual([]);
  });

  it('lets through rewording of what the resume says', () => {
    expect(
      kinds(
        'Led 9 nurses through night shifts in a busy 42-bed Emergency Department, and cut triage time from 14 to 9 minutes. I use Epic every day.',
      ),
    ).toEqual([]);
  });

  it('finds numbers that the resume does not have', () => {
    expect(kinds('Led 12 nurses and cut triage time by 35%.')).toEqual([
      'number: 12',
      'number: 35',
    ]);
  });

  it('finds names of employers, schools and tools that are nowhere in the sources', () => {
    expect(kinds('Worked with the trauma team at Emory Healthcare using Cerner.')).toEqual([
      'name: Emory Healthcare',
      'name: Cerner',
    ]);
  });

  it('allows names from the posting, such as the company', () => {
    expect(kinds('I would bring this to Grady Health System as a Night Charge Nurse.')).toEqual([]);
  });

  it('finds skills from the posting that the resume does not show', () => {
    expect(kinds('Certified in ACLS and PALS, with strong triage skills.')).toEqual([
      'skill: PALS',
    ]);
  });

  it('counts a skill as shown when the resume has each of its words, in any form', () => {
    const given = {
      ...sources,
      keywords: ['ACLS certification', 'emergency nursing', 'night team', 'PALS certification'],
    };
    expect(
      kinds(
        'I hold ACLS certification, love emergency nursing, and lead the night team. PALS certification is next.',
        given,
      ),
    ).toEqual(['skill: PALS certification']);
  });

  it("doesn't take the job's own company, title or place for skills", () => {
    const given = {
      ...sources,
      job: `${sources.job}\nAtlanta, GA`,
      keywords: ['Grady Health System', 'Night Charge Nurse', 'Atlanta', 'PALS'],
      notSkills: ['Grady Health System', 'Night Charge Nurse', 'Atlanta, GA'],
    };
    expect(
      kinds('I would bring this to Grady Health System in Atlanta as Night Charge Nurse.', given),
    ).toEqual([]);
  });

  it('finds placeholders that stand for nothing', () => {
    expect(kinds('Reach me at {{email_3}}.')).toEqual(['placeholder: {{email_3}}']);
  });

  it('leaves alone words that start a sentence, and names of months and days', () => {
    expect(
      kinds('Since January, I have led night shifts. Every Monday I teach new nurses.'),
    ).toEqual([]);
  });

  it("doesn't take every noun for a name where nouns are written with capitals", () => {
    const german = { ...sources, language: 'de' };
    expect(kinds('Leitung eines Teams von 9 Pflegekräften in der Notaufnahme.', german)).toEqual(
      [],
    );
    expect(kinds('Leitung von 12 Pflegekräften.', german)).toEqual(['number: 12']);
  });
});
