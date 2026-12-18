import { describe, expect, it } from 'vitest';
import { removeForbidden } from '../../src/main/harness/guards/private-details';

/**
 * Resume lines the final review found reaching the import model: a parent's name written without
 * the apostrophe or after a dash, a sensitive label later on the same line as the name, and a date
 * of birth without a colon. Matching only gets stricter: ordinary lines stay.
 */
const around = (line: string) => removeForbidden(`Keep this\n${line}\nAnd this`);

describe('more lines Alex never sends on', () => {
  it.each([
    'Fathers name: Ramesh Sharma',
    'Fathers Name : Ramesh Sharma',
    "Father's name - Ramesh Sharma",
    'Mothers name: Sita Sharma',
    'Spouse name: Arjun Mehta',
    'DOB 01/01/1990',
    'D.O.B. 01-01-1990',
    'DOB - 01/01/1990',
    'Date of birth 1 January 1990',
    'Date of Birth 01.01.1990',
  ])('removes "%s"', (line) => {
    expect(around(line)).toBe('Keep this\nAnd this');
  });

  it('removes a sensitive label later on the line, and keeps the name before it', () => {
    const out = removeForbidden('Name: Priya Sharma Religion: Hindu');
    expect(out).not.toMatch(/Hindu|Religion/);
    expect(out).toContain('Priya Sharma');
    const more = removeForbidden('Name: Priya Sharma Date of birth: 01/01/1990 Gender: Female');
    expect(more).not.toMatch(/1990|Female/);
  });

  it.each([
    'Name: Priya Sharma',
    'Database: PostgreSQL',
    'Languages: English, Hindi',
    'Built a dashboard for age-group analytics',
    'Dobro Software, 2019 - 2021',
    'Doberman Systems 2020',
    'Skills: Python, SQL',
    'Project name: Payments platform',
    'Reference name: available on request',
    'Estudos de gênero: disciplina optativa',
  ])('keeps "%s"', (line) => {
    expect(removeForbidden(line)).toBe(line);
  });
});
