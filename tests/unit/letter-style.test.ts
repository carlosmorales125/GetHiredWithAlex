import { describe, expect, it } from 'vitest';
import {
  defaultStyle,
  groupStyles,
  measureLetter,
  type LetterStyle,
} from '../../src/main/harness/guards/letter-style';

const formal = `[name]
[contact] | [contact]

Dear Hiring Manager,

I am writing to apply for the [name] position at [name]. Over six years I have led audits of financial controls, and I would welcome the chance to bring that discipline to your team.

In my current role I reduced reporting errors by a third. I also trained new analysts in the firm's review process.

I would value the opportunity to discuss how my experience fits your needs.

Yours sincerely,
[name]`;

const casual = `Hi there!

Your app is the one I open every morning, so seeing this role made my day. I build things fast and I love it.

Thanks so much,
[name]`;

describe('measureLetter', () => {
  it('counts what plain code can count', () => {
    expect(measureLetter(formal)).toEqual({
      greeting: 'Dear Hiring Manager,',
      signOff: 'Yours sincerely,',
      paragraphs: 3,
      words: 66,
      sentenceWords: 13,
    });
  });

  it('finds a short greeting with an exclamation mark', () => {
    expect(measureLetter(casual)).toMatchObject({
      greeting: 'Hi there!',
      signOff: 'Thanks so much,',
      paragraphs: 1,
    });
  });
});

const style = (overrides: Partial<LetterStyle>): LetterStyle => ({
  ...defaultStyle({ tone: 'formal', length: 'medium' }),
  ...overrides,
});

describe('groupStyles', () => {
  it('puts letters of the same tone and about the same length together', () => {
    const groups = groupStyles(
      [
        { id: 'a', style: style({ tone: 'formal', words: 300 }) },
        { id: 'b', style: style({ tone: 'formal', words: 340, signOff: 'Kind regards,' }) },
        { id: 'c', style: style({ tone: 'lively', words: 120 }) },
      ],
      [],
    );
    expect(groups.map(({ letterIds }) => letterIds)).toEqual([['a', 'b'], ['c']]);
    expect(groups[0]!.style.words).toBe(320);
    expect(groups.every(({ styleId }) => styleId === null)).toBe(true);
  });

  it('keeps letters apart that a model calls the same tone, when their shape differs', () => {
    const groups = groupStyles(
      [
        { id: 'a', style: style({ tone: 'warm', words: 70, paragraphs: 3 }) },
        { id: 'b', style: style({ tone: 'warm', words: 50, paragraphs: 1 }) },
      ],
      [],
    );
    expect(groups.map(({ letterIds }) => letterIds)).toEqual([['a'], ['b']]);
  });

  it('keeps the greeting and sign-off out of the favorite phrases', () => {
    const [group] = groupStyles(
      [
        {
          id: 'a',
          style: style({
            signOff: 'Yours sincerely,',
            phrases: ['Yours sincerely', 'I would welcome the chance'],
          }),
        },
      ],
      [],
    );
    expect(group!.style.phrases).toEqual(['I would welcome the chance']);
  });

  it('adds a letter to a style that is known', () => {
    const groups = groupStyles(
      [{ id: 'd', style: style({ tone: 'lively', words: 140 }) }],
      [
        { id: 's1', style: style({ tone: 'formal' }), letterIds: ['a'] },
        { id: 's2', style: style({ tone: 'lively', words: 120 }), letterIds: ['c'] },
      ],
    );
    expect(groups).toEqual([expect.objectContaining({ styleId: 's2', letterIds: ['c', 'd'] })]);
  });
});

describe('defaultStyle', () => {
  it('follows the tone and length the user set', () => {
    expect(defaultStyle({ tone: 'warm', length: 'short' })).toMatchObject({
      tone: 'warm',
      words: 200,
      paragraphs: 3,
    });
  });
});
