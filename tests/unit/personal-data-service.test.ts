import { unusableAnswer } from '../../src/main/fill/resolve';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { personalKinds } from '@shared/personal';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { AnswerBankService } from '../../src/main/services/answer-bank-service';
import { PersonalDataService } from '../../src/main/services/personal-data-service';

const migrationsFolder = 'src/main/db/migrations';
let folder: string;
let database: AlexDatabase;
let service: PersonalDataService;
let onChange: ReturnType<typeof vi.fn<() => void>>;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex personal '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder,
    key: 'ab'.repeat(32),
  });
  onChange = vi.fn<() => void>();
  service = new PersonalDataService({ database, onChange });
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

const email = (address: string, primary = false) => ({
  kind: 'email' as const,
  data: personalKinds.email.parse({ address, primary }),
});
const job = (company: string, start: string, end: string, current = false) => ({
  kind: 'job' as const,
  data: personalKinds.job.parse({ company, title: 'Nurse', start, end, current }),
});

describe('PersonalDataService', () => {
  it('keeps items in order, with where they came from', () => {
    const first = service.add(email('maya@example.com'));
    const second = service.add(email('maya.work@example.com'), 'typed');
    expect(first.ok && second.ok).toBe(true);
    expect(service.list('email').map(({ data }) => data.address)).toEqual([
      'maya@example.com',
      'maya.work@example.com',
    ]);
    expect(service.list('email')[0]).toMatchObject({ source: 'typed', lastUsedAt: null });
    expect(onChange).toHaveBeenCalled();
  });

  it('makes the first email the primary one, and keeps one primary at a time', () => {
    service.add(email('a@example.com'));
    service.add(email('b@example.com', true));
    expect(service.list('email').map(({ data }) => data.primary)).toEqual([false, true]);
  });

  it('keeps one item of the kinds there is one of', () => {
    service.add({ kind: 'person', data: personalKinds.person.parse({ firstName: 'Maya' }) });
    service.add({ kind: 'person', data: personalKinds.person.parse({ firstName: 'May' }) });
    expect(service.list('person')).toHaveLength(1);
    expect(service.single('person').firstName).toBe('May');
  });

  it('keeps one address where the person lives and one on their ID card', () => {
    const address = (city: string, registered = false) => ({
      kind: 'address' as const,
      data: personalKinds.address.parse({ city, registered }),
    });
    service.add(address('Bandung', true));
    service.add(address('Jakarta'));
    service.add(address('Jakarta Selatan'));
    service.add(address('Cimahi', true));
    expect(service.list('address').map(({ data }) => [data.city, data.registered])).toEqual([
      ['Cimahi', true],
      ['Jakarta Selatan', false],
    ]);

    // Removing the ID card's address deletes its row, and forgets it.
    const forget = vi.spyOn(database, 'forgetDeleted');
    const card = service.list('address').find(({ data }) => data.registered)!;
    service.remove(card.id);
    expect(service.list('address').map(({ data }) => data.city)).toEqual(['Jakarta Selatan']);
    expect(forget).toHaveBeenCalled();
  });

  it('never marks a second address as the one on the ID card', () => {
    const address = (city: string, registered = false) => ({
      kind: 'address' as const,
      data: personalKinds.address.parse({ city, registered }),
    });
    service.add(address('Bandung', true));
    const home = service.add(address('Jakarta'));
    if (!home.ok) throw new Error('not added');
    expect(service.update(home.id, { city: 'Jakarta', registered: true })).toEqual({
      ok: false,
      problem: 'invalid',
    });
    expect(service.list('address').map(({ data }) => [data.city, data.registered])).toEqual([
      ['Bandung', true],
      ['Jakarta', false],
    ]);
    // Nor the other way round: two home addresses.
    const card = service.list('address').find(({ data }) => data.registered)!;
    expect(service.update(card.id, { city: 'Bandung', registered: false }).ok).toBe(false);
    // Changing an address within its own mark is fine.
    expect(service.update(home.id, { city: 'Jakarta Selatan' }).ok).toBe(true);
  });

  it('gives "Decline to self-identify" for every EEO question until the user chooses', () => {
    expect(service.single('eeo')).toEqual({
      gender: 'decline',
      ethnicity: 'decline',
      disability: 'decline',
      veteran: 'decline',
    });
  });

  it('keeps a yes or no question about a license as a custom question', () => {
    expect(
      service.add({
        kind: 'custom',
        data: { question: "Do you have a valid driver's license?", answer: 'Yes' },
      }).ok,
    ).toBe(true);
    expect(
      service.add({ kind: 'custom', data: { question: "Driver's license number", answer: 'D1' } }),
    ).toEqual({ ok: false, problem: 'forbidden' });
  });

  it('refuses government ID numbers, dates of birth, payment details and passwords', () => {
    for (const [question, answer] of [
      ['Social Security number', '123-45-6789'],
      ['Date of birth', '1990-04-02'],
      ['Card number', '4111 1111 1111 1111'],
      ['Password', 'hunter2'],
      ['Anything', '123-45-6789'],
    ]) {
      expect(
        service.add({ kind: 'custom', data: { question: question!, answer: answer! } }),
        question,
      ).toEqual({ ok: false, problem: 'forbidden' });
    }
    expect(
      service.add({
        kind: 'custom',
        data: { question: 'Security clearance level', answer: 'Secret' },
      }).ok,
    ).toBe(true);
  });

  it('keeps a certification number shaped like a My Number, but no Aadhaar number', () => {
    const certification = (number: string) => ({
      kind: 'certification' as const,
      data: personalKinds.certification.parse({ name: 'AWS Solutions Architect', number }),
    });
    // Made up: it passes the My Number check.
    expect(service.add(certification('482719053615')).ok).toBe(true);
    expect(service.add(certification('2345 6789 0124'))).toEqual({
      ok: false,
      problem: 'forbidden',
    });
    expect(
      service.add({ kind: 'custom', data: { question: 'Notes', answer: '482719053615' } }),
    ).toEqual({ ok: false, problem: 'forbidden' });
  });

  it("refuses any country's sensitive questions as custom questions", () => {
    for (const [question, answer] of [
      ['Religion', 'Hindu'],
      ["Father's name", 'Ravi Kumar'],
      ['Reservation category', 'OBC'],
      ['Job category', 'OBC'],
      ['Anything', '2345 6789 0124'],
    ])
      for (const kind of ['custom', 'answer'] as const)
        expect(service.add({ kind, data: { question, answer } }), question).toEqual({
          ok: false,
          problem: 'forbidden',
        });
  });

  it('changes, moves and deletes items, and forgets what was deleted', () => {
    const forget = vi.spyOn(database, 'forgetDeleted');
    const a = service.add(email('a@example.com'));
    const b = service.add(email('b@example.com'));
    if (!a.ok || !b.ok) throw new Error('Not added');
    expect(service.update(a.id, { address: 'aa@example.com', primary: true }).ok).toBe(true);
    service.move(b.id, 0);
    expect(service.list('email').map(({ data }) => data.address)).toEqual([
      'b@example.com',
      'aa@example.com',
    ]);
    service.remove(a.id);
    expect(service.list('email')).toHaveLength(1);
    expect(forget).toHaveBeenCalled();
  });

  it('refuses data that does not fit its kind', () => {
    const a = service.add(email('a@example.com'));
    if (!a.ok) throw new Error('Not added');
    expect(() => service.update(a.id, { address: 1 })).toThrow();
  });

  it('notes when items were last used', () => {
    const a = service.add(email('a@example.com'));
    if (!a.ok) throw new Error('Not added');
    service.markUsed([a.id]);
    expect(service.list('email')[0]!.lastUsedAt).toEqual(expect.any(Number));
  });

  it('works out years of experience from the jobs, without counting overlaps twice', () => {
    service.add(job('A', '2014-01', '2018-01'));
    service.add(job('B', '2017-01', '2020-01'));
    expect(service.yearsOfExperience(new Date('2024-01-15'))).toEqual({ years: 6, jobs: 2 });
    service.add(job('C', '2022-01', '', true));
    expect(service.yearsOfExperience(new Date('2024-01-15'))).toEqual({ years: 8, jobs: 3 });
    service.add({
      kind: 'employment',
      data: personalKinds.employment.parse({ yearsOverride: 10 }),
    });
    expect(service.yearsOfExperience(new Date('2024-01-15'))).toEqual({ years: 10, jobs: 3 });
  });
});

describe('AnswerBankService', () => {
  let bank: AnswerBankService;
  beforeEach(() => {
    bank = new AnswerBankService({ database, onChange });
  });

  it('refuses a personal question put as a sentence, here and in Your details', () => {
    for (const question of [
      'What ethnic community are you from?',
      'Are you a Muslim or Christian?',
      'Have you ever faced disciplinary action?',
    ]) {
      expect(() => bank.save({ question, answer: 'Yes', company: null }), question).toThrow();
      for (const kind of ['custom', 'answer'] as const)
        expect(service.add({ kind, data: { question, answer: 'Yes' } }), question).toEqual({
          ok: false,
          problem: 'forbidden',
        });
      // One saved before this rule isn't used either.
      expect(unusableAnswer(question, 'Yes'), question).toBe(true);
    }
    expect(unusableAnswer('Which community are you most active in?', 'Open source')).toBe(false);
  });

  it('finds an answer to the same question asked in other words', () => {
    bank.save({ question: 'Are you willing to work nights?', answer: 'Yes', company: null });
    expect(bank.match('ARE YOU WILLING TO WORK NIGHTS *', null)?.answer).toBe('Yes');
    expect(bank.match('Are you willing to work weekends?', null)).toBeNull();
  });

  it('prefers the answer for the company, and keeps it to that company', () => {
    bank.save({ question: 'Why do you want to work here?', answer: 'Anywhere', company: null });
    bank.save({
      question: 'Why do you want to work here?',
      answer: 'Peachtree',
      company: 'Peachtree Valley Hospital',
    });
    expect(bank.match('Why do you want to work here?', 'Peachtree Valley Hospital')?.answer).toBe(
      'Peachtree',
    );
    expect(bank.match('Why do you want to work here?', 'Grady')?.answer).toBe('Anywhere');
  });

  it('keeps an answer holding an Indian-style email, never a whole-label caste or a Spanish SSN', () => {
    expect(() =>
      bank.save({ question: 'Other email', answer: 'karan1995s@example.com', company: null }),
    ).not.toThrow();
    expect(() =>
      bank.save({
        question: 'Profile link',
        answer: 'https://linkedin.com/in/rohan1998p',
        company: null,
      }),
    ).not.toThrow();
    for (const [question, answer] of [
      ['ذات', 'Something'],
      ['जात', 'Something'],
      ['Número de Seguro Social', '123456789'],
    ])
      expect(() => bank.save({ question, answer, company: null }), question).toThrow();
    for (const kind of ['custom', 'answer'] as const)
      expect(service.add({ kind, data: { question: 'ذات', answer: 'Something' } })).toEqual({
        ok: false,
        problem: 'forbidden',
      });
  });

  it('changes, counts uses and deletes answers', () => {
    const id = bank.save({ question: 'Shift?', answer: 'Nights', company: null });
    bank.save({ id, question: 'Preferred shift?', answer: 'Nights', company: null });
    bank.markUsed(id);
    expect(bank.list()).toMatchObject([{ id, question: 'Preferred shift?', timesUsed: 1 }]);
    bank.remove(id);
    expect(bank.list()).toEqual([]);
  });

  it('refuses answers that Alex never keeps', () => {
    expect(() => bank.save({ question: 'SSN', answer: '123-45-6789', company: null })).toThrow();
  });

  it("refuses any country's sensitive questions and Indian ID numbers", () => {
    for (const [question, answer] of [
      ['Caste', 'Kept private'],
      ["Father's name", 'Ravi Kumar'],
      ['Anything', 'ABCDE1234F'],
      ['Job category', 'Scheduled Caste'],
    ])
      expect(() => bank.save({ question, answer, company: null }), question).toThrow();
  });

  it('keeps a yes or no answer about a license, which is no ID number', () => {
    expect(() =>
      bank.save({
        question: "Do you have a valid driver's license?",
        answer: 'Yes',
        company: null,
      }),
    ).not.toThrow();
  });
});
