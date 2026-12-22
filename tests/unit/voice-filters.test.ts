import { describe, expect, it } from 'vitest';
import {
  addressedToAlex,
  isEcho,
  meaningful,
  whisperLanguage,
} from '../../src/worker/voice/filters';

describe('isEcho', () => {
  it('folds case, punctuation and spacing', () => {
    expect(
      isEcho('Voice mode is on, Alex is listening', 'Voice mode is on. Alex is listening.'),
    ).toBe(true);
    expect(isEcho('ＶＯＩＣＥ   mode is on', 'Voice mode is on.')).toBe(true);
  });

  it('lets through what Alex did not say', () => {
    expect(isEcho('pause the queue', 'Voice mode is on.')).toBe(false);
    expect(isEcho('pause the queue', null)).toBe(false);
    expect(isEcho('', 'Voice mode is on.')).toBe(false);
  });

  it('counts the overlap on the shorter of the two', () => {
    expect(isEcho('Alex is listening', 'Voice mode is on. Alex is listening.')).toBe(true);
    expect(isEcho('the queue is paused now please', 'The queue is paused.')).toBe(true);
  });

  it('never takes a short answer for an echo of a longer question', () => {
    expect(isEcho('yes', 'Shall I send it to Acme? Say yes or no.')).toBe(false);
    expect(isEcho('yes please', 'Shall I send it to Acme? Say yes or no.')).toBe(false);
    expect(isEcho('Done.', 'Done.')).toBe(true);
  });
});

describe('addressedToAlex', () => {
  it.each([
    ['alex, pause the queue', 'pause the queue'],
    ['Alex pause the queue', 'pause the queue'],
    ['ALEX: open settings', 'open settings'],
    ['  Alex.  Pause.', 'Pause.'],
  ])('%j → %j', (said, rest) => {
    expect(addressedToAlex(said)).toBe(rest);
  });

  it.each(['Alexander called', 'pause the queue', 'tell alex to pause', 'Alexa, pause'])(
    'ignores %j',
    (said) => {
      expect(addressedToAlex(said)).toBeNull();
    },
  );
});

describe('meaningful', () => {
  it.each(['', '   ', '...', '¿?!', '♪'])('drops %j', (text) => {
    expect(meaningful(text)).toBe(false);
  });

  it('drops what Whisper makes up from a short noise', () => {
    expect(meaningful('Thank you.', 0.6)).toBe(false);
    expect(meaningful('Thanks for watching!', 0.8)).toBe(false);
    expect(meaningful('Thank you.', 1.4)).toBe(true);
  });

  it('keeps real words', () => {
    expect(meaningful('pause the queue', 0.5)).toBe(true);
    expect(meaningful('一時停止', 0.5)).toBe(true);
  });
});

describe('whisperLanguage', () => {
  it.each([
    ['arz', 'ar'],
    ['zh-Hans', 'zh'],
    ['pt-BR', 'pt'],
    ['pt-PT', 'pt'],
    ['ja', 'ja'],
  ] as const)('%s → %s', (code, whisper) => {
    expect(whisperLanguage(code)).toBe(whisper);
  });
});
