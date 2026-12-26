import { describe, expect, it } from 'vitest';
import type { PersonalItem } from '@shared/personal';
import { draftDetails, draftInput, draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { resolveField } from '../../src/main/fill/resolve';
import { checkFill } from '../../src/main/harness/guards/fill';

const saved = (question: string, answer: string): PersonalItem =>
  ({ id: question, kind: 'custom', data: { question, answer } }) as unknown as PersonalItem;

const PRIVATE = [
  'Have you ever been convicted of a felony?',
  'Please explain any criminal convictions',
  'Do you have any unspent convictions?',
  'List your convictions',
  'Have you ever been incarcerated?',
  'Have you had a DUI?',
  'Have you spent time in prison?',
  'Haben Sie eine Gefängnisstrafe verbüßt?',
  '¿Ha estado en la cárcel?',
  'Have you ever been found guilty of a crime?',
  'Have you been charged with an offence?',
  'Are you on probation?',
  'Avez-vous été reconnu(e) coupable ?',
  'Criminal\u00a0record',
  'Criminal-record',
  'Have you been con\u00advicted?',
  'Criminal\nhistory',
  'Permanent-resident',
  'Are you a US citizen?',
  'Are you a U.S. citizen or permanent resident?',
  'What is your citizenship status?',
  'Do you hold a green card?',
  'What is your current visa status?',
  'Avez-vous été condamné(e) ?',
  'Quelle est votre nationalité ?',
  '¿Ha sido condenado por algún delito?',
  '¿Cuál es su nacionalidad?',
  'Qual é a sua cidadania?',
  'Sind Sie vorbestraft?',
  'Welche Staatsangehörigkeit haben Sie?',
  'Bent u ooit veroordeeld?',
  'Какое у вас гражданство?',
  'Была ли у вас судимость?',
  'ما هي جنسيتك؟',
  '国籍を教えてください',
  '您的国籍是什么？',
  'आपकी नागरिकता क्या है?',
];

describe('what no model writes or reads', () => {
  it.each(PRIVATE)('%s', (question) => {
    expect(draftRefusal(question)).toBe('forbidden');
    expect(
      draftDetails([
        saved(question, 'A long enough answer to a question, in the words of its writer'),
      ]),
    ).toEqual([]);
    const field = { label: question, type: 'textarea' } as const;
    const profile = {
      items: [],
      answers: [],
      language: 'en',
      jobCountry: 'US',
      bank: () => null,
    };
    expect(resolveField(field, profile as never).kind).not.toBe('draft');
    expect(
      checkFill(
        { field, value: 'A drafted answer', source: { kind: 'draft', reviewed: true } } as never,
        profile as never,
      ),
    ).toMatchObject({ ok: false });
  });

  it('leaves out an answer that tells of one, whatever the question', () => {
    for (const answer of [
      'I am a US citizen',
      'I hold an H-1B visa',
      'I hold an H\u20111B visa',
      'I am a French citizen and moved to Ohio with my family',
      'I have been working on an O-1A visa since the spring of 2021',
      'I am undocumented and would like to talk about this first',
      'I served time in my twenties and have rebuilt my life since',
      'Green\u00a0card holder',
      'I was convicted of a misdemeanor in 2012',
      'Soy ciudadana estadounidense',
    ])
      expect(draftDetails([saved('Anything else we should know?', answer)]), answer).toEqual([]);
  });

  it('leaves out short answers, which are facts for a form', () => {
    for (const answer of ['Yes', 'No', 'French', 'Section 8', 'Sí, en 2012', 'はい', '是'])
      expect(draftDetails([saved('A question no word list knows', answer)]), answer).toEqual([]);
    const story = 'I led the move of our clinic to a new record system in 2021';
    expect(draftDetails([saved('What are you proud of?', story)])).toHaveLength(1);
  });

  it('still drafts from and about ordinary work', () => {
    for (const text of [
      'Why do you want to work at Citizens Bank?',
      'Describe a citizen science project you led',
      'What draws you to Visa?',
      'Describe your experience with immigration law',
      'What are your strongest convictions about design?',
      'How do you help customers?',
      // "District", which starts as "jail" does.
      'আপনার জেলা সম্পর্কে বলুন',
      'Tell us about a residency you completed',
    ]) {
      expect(draftRefusal(text), text).toBeNull();
      expect(
        draftDetails([saved('Why this job?', `${text} This is my answer to it.`)]),
        text,
      ).toHaveLength(1);
    }
  });

  it('still keeps the answer for the next form', () => {
    expect(mayKeep('Have you ever been convicted of a felony?', 'No')).toBe(true);
    const items = [saved('Are you a US citizen?', 'Yes')];
    const question = { ...saved('Why us?', ''), kind: 'answer' } as PersonalItem;
    expect(draftInput(question, items, null, 'en')?.details).toEqual([]);
  });
});
