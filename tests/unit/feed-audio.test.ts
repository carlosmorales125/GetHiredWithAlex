import { describe, expect, it, vi } from 'vitest';
import { FEED_BATCH, feedAudio, feeding } from '../../src/renderer/src/features/voice/feed-audio';

const deps = () => ({
  send: vi.fn(),
  wait: vi.fn(() => Promise.resolve()),
  decode: vi.fn(() => Promise.resolve(new Float32Array(4_000).fill(0.2))),
});

describe('feedAudio', () => {
  it('sends 100 ms batches at real-time pace', async () => {
    const fake = deps();
    expect(await feedAudio(new Float32Array(3_500), fake)).toBe(3);
    expect(fake.send.mock.calls.map(([samples]) => (samples as Float32Array).length)).toEqual([
      FEED_BATCH,
      FEED_BATCH,
      300,
    ]);
    expect(fake.wait).toHaveBeenCalledTimes(2);
    expect(fake.wait).toHaveBeenCalledWith(100);
  });

  it('takes plain numbers and addresses of audio files', async () => {
    const fake = deps();
    expect(await feedAudio([0.1, 0.2], fake)).toBe(1);
    expect(fake.send.mock.calls[0]![0]).toBeInstanceOf(Float32Array);
    expect(await feedAudio('app://alex/test.wav', fake)).toBe(3);
    expect(fake.decode).toHaveBeenCalledWith('app://alex/test.wav');
  });

  it('says it is feeding only while a feed runs, also after a failed send', async () => {
    const fake = deps();
    const seen: boolean[] = [];
    fake.send.mockImplementation(() => void seen.push(feeding()));
    expect(feeding()).toBe(false);
    await feedAudio(new Float32Array(3_200), fake);
    expect(seen).toEqual([true, true]);
    expect(feeding()).toBe(false);
    fake.send.mockImplementation(() => {
      throw new Error('gone');
    });
    await expect(feedAudio([0.1], fake)).rejects.toThrow('gone');
    expect(feeding()).toBe(false);
  });
});
