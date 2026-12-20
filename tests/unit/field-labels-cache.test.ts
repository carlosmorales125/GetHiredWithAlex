import { expect, it } from 'vitest';
import { holds, WHOLE_WORDS_CAP, wholeWordsCached } from '../../src/main/fill/field-labels';

it('keeps the whole-word pattern cache bounded, whatever page texts it sees', () => {
  for (let at = 0; at < 10_000; at++) {
    const option = `option ${at} text`;
    expect(holds(`a ${option} b`, option)).toBe(true);
  }
  expect(wholeWordsCached()).toBeLessThanOrEqual(WHOLE_WORDS_CAP);
  // Each pattern is compiled once, which takes a little under a millisecond.
}, 60_000);
