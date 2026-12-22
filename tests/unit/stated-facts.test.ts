import { describe, expect, it } from 'vitest';
import type { ClaimProblem } from '@shared/application';
import { statedFacts } from '../../src/main/harness/voice/stated-facts';

const p = (kind: ClaimProblem['kind'], text: string): ClaimProblem => ({ kind, text });

describe('statedFacts', () => {
  it.each([
    [
      'a number said as a word, written as digits',
      'Add that I led a team of five',
      'Led a team of 5 engineers.',
      p('number', '5'),
    ],
    [
      'a number said as digits, written as a word',
      'Add that I led a team of 5',
      'Led a team of five nurses.',
      p('number', 'five'),
    ],
    ['the same number', 'say I cut costs by 40%', 'Cut costs by 40% in a year.', p('number', '40')],
    [
      'a count of things that are no place',
      'I closed 2 sales deals last year',
      'Closed 2 sales deals in 2023.',
      p('number', '2'),
    ],
    [
      'a decimal number',
      'add that the service ran 1.5 times faster',
      'The service ran 1.5 times faster.',
      p('number', '1.5'),
    ],
  ])('counts %s as stated', (_name, instruction, text, problem) => {
    expect(statedFacts(instruction, [problem], { texts: [text] })).toEqual({
      stated: [problem],
      unstated: [],
    });
  });

  it.each([
    [
      'an employer, in its own case',
      'add that I worked at Zorblax Industries',
      p('name', 'Zorblax Industries'),
    ],
    ['a name without its accents', 'add that I studied with Jose Nunez', p('title', 'José Núñez')],
    ['a skill', 'mention that I know Kubernetes', p('skill', 'Kubernetes')],
    ['a part that does not exist', 'add a Volunteering part', p('entry', 'Volunteering')],
    ['a claim in small letters', 'add that I know scrum', p('skill', 'scrum')],
    ['a capital inside a sentence', 'I also know Swift', p('skill', 'Swift')],
    ['a long enough claim without spaces', '请写上我会用机器学习', p('skill', '机器学习')],
  ])('counts %s as stated', (_name, instruction, problem) => {
    expect(statedFacts(instruction, [problem])).toEqual({ stated: [problem], unstated: [] });
  });

  it.each([
    ['a number nobody said', 'make it sound impressive', 'Grew throughput 40%.', p('number', '40')],
    ['another number', 'Add that I led a team of five', 'Led a team of 6.', p('number', '6')],
    [
      'a number said for something else',
      'Add that I led a team of five',
      'Cut costs 5 percent.',
      p('number', '5'),
    ],
    [
      'the 2nd bullet',
      'make the 2nd bullet sound impressive',
      'Ranked 2 in sales.',
      p('number', '2'),
    ],
    ['a bullet by number', 'make bullet 2 stronger', 'Ranked 2 in sales.', p('number', '2')],
    [
      'my first 3 highlights',
      'make my first 3 highlights stronger',
      'Grew sales 3x.',
      p('number', '3'),
    ],
    ['this one', 'make this one shorter', 'Ranked one in the region.', p('number', 'one')],
    ['#2', 'rewrite #2 to say more', 'Ranked 2 in sales.', p('number', '2')],
    [
      'a place two words on',
      'make the 2 sales bullets shorter',
      'Closed 2 sales deals.',
      p('number', '2'),
    ],
    [
      'a place three words on',
      'make the 2 big sales bullets shorter',
      'Closed 2 big sales deals.',
      p('number', '2'),
    ],
    ['the top 3 highlights', 'top 3 sales highlights', 'Top 3 sales rep.', p('number', '3')],
    ['a number with no text to tie it to', 'Add that I led a team of five', null, p('number', '5')],
  ])('never counts %s as stated', (_name, instruction, text, problem) => {
    expect(statedFacts(instruction, [problem], { texts: text ? [text] : [] })).toEqual({
      stated: [],
      unstated: [problem],
    });
  });

  it.each([
    ['only part of a name', 'add that I worked at Zorblax', p('name', 'Zorblax Industries')],
    [
      'a name in other case',
      'add that I worked at zorblax industries',
      p('name', 'Zorblax Industries'),
    ],
    ['a name nobody said', 'make it shorter', p('name', 'Acme')],
    ['a word inside another word', 'mention my javascript', p('skill', 'Java')],
    ['"go ahead" for Go', 'go ahead and make it punchier', p('skill', 'Go')],
    ['"make it swift" for Swift', 'make it swift', p('skill', 'Swift')],
    ['"Go ahead" for Go', 'Go ahead and make it punchier', p('skill', 'Go')],
    ['a capital that starts the request', 'Swift, please make it shorter', p('skill', 'Swift')],
    ['a capital that starts a sentence', 'Thanks. Swift reply please.', p('skill', 'Swift')],
    ['a short claim without spaces', '请写上我会用机器学习', p('skill', '学习')],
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
    expect(statedFacts('कमला के साथ काम किया', [name], { languages: ['hi'] }).unstated).toEqual([
      name,
    ]);
    expect(statedFacts('कमल के साथ काम किया', [name], { languages: ['hi'] }).stated).toEqual([name]);
  });

  it('splits several problems', () => {
    const five = p('number', '5');
    const forty = p('number', '40%');
    expect(
      statedFacts('Add that I led a team of five', [five, forty], {
        texts: ['Led a team of 5 and grew sales 40%.'],
      }),
    ).toEqual({ stated: [five], unstated: [forty] });
  });

  it('reads number words in the languages given', () => {
    const five = p('number', '5');
    expect(
      statedFacts('añade que dirigí un equipo de cinco', [five], {
        languages: ['en', 'es'],
        texts: ['Led an equipo of 5.'],
      }),
    ).toEqual({ stated: [five], unstated: [] });
  });
});
