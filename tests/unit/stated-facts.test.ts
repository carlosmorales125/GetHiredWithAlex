import { describe, expect, it } from 'vitest';
import type { ClaimProblem } from '@shared/application';
import { statedFacts } from '../../src/main/harness/voice/stated-facts';

const p = (kind: ClaimProblem['kind'], text: string): ClaimProblem => ({ kind, text });

describe('statedFacts', () => {
  it.each([
    [
      'a number said as a word, written as digits',
      'Add that I led a team of five',
      p('number', '5'),
    ],
    [
      'a number said as digits, written as a word',
      'Add that I led a team of 5',
      p('number', 'five'),
    ],
    ['the same number', 'say I cut costs by 40%', p('number', '40')],
    ['a decimal number', 'add that it ran 1.5 times faster', p('number', '1.5')],
    [
      'an employer, in any case',
      'add that I worked at zorblax industries',
      p('name', 'Zorblax Industries'),
    ],
    ['a name without its accents', 'add that I studied with Jose Nunez', p('title', 'José Núñez')],
    ['a skill', 'mention that I know Kubernetes', p('skill', 'Kubernetes')],
    ['a part that does not exist', 'add a Volunteering part', p('entry', 'Volunteering')],
  ])('counts %s as stated', (_name, instruction, problem) => {
    expect(statedFacts(instruction, [problem])).toEqual({ stated: [problem], unstated: [] });
  });

  it.each([
    ['a number nobody said', 'make it sound impressive', p('number', '40')],
    ['another number', 'Add that I led a team of five', p('number', '6')],
    ['only part of a name', 'add that I worked at Zorblax', p('name', 'Zorblax Industries')],
    ['a name nobody said', 'make it shorter', p('name', 'Acme')],
    ['a word inside another word', 'mention my javascript', p('skill', 'Java')],
    ['a placeholder', 'add {{email.primary}}', p('placeholder', '{{email.primary}}')],
    ['a copied passage', 'copy my old letter', p('copied', 'copy my old letter')],
    ['another language', 'write it in en', p('language', 'en')],
    [
      'a claim about the company',
      'say Peachtree leads the field',
      p('company', 'Peachtree leads the field'),
    ],
  ])('never counts %s as stated', (_name, instruction, problem) => {
    expect(statedFacts(instruction, [problem])).toEqual({ stated: [], unstated: [problem] });
  });

  it('keeps the vowel signs of other scripts, which tell words apart', () => {
    const name = p('name', 'कमल');
    expect(statedFacts('कमला के साथ काम किया', [name], ['hi']).unstated).toEqual([name]);
    expect(statedFacts('कमल के साथ काम किया', [name], ['hi']).stated).toEqual([name]);
  });

  it('splits several problems', () => {
    const five = p('number', '5');
    const forty = p('number', '40%');
    expect(statedFacts('Add that I led a team of five', [five, forty])).toEqual({
      stated: [five],
      unstated: [forty],
    });
  });

  it('reads number words in the languages given', () => {
    const five = p('number', '5');
    expect(statedFacts('añade que dirigí un equipo de cinco', [five], ['es'])).toEqual({
      stated: [five],
      unstated: [],
    });
  });
});
