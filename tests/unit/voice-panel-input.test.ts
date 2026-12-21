import { describe, expect, it } from 'vitest';
import { closesPanel, createSender } from '@/features/voice/panel-input';

const deferred = () => {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
};

describe('closesPanel', () => {
  it('closes on Escape', () => {
    expect(closesPanel({ key: 'Escape', isComposing: false, keyCode: 27 })).toBe(true);
  });
  it('leaves Escape to an input method while it composes', () => {
    expect(closesPanel({ key: 'Escape', isComposing: true, keyCode: 27 })).toBe(false);
    expect(closesPanel({ key: 'Escape', isComposing: false, keyCode: 229 })).toBe(false);
  });
  it('ignores other keys', () => {
    expect(closesPanel({ key: 'Enter', isComposing: false, keyCode: 13 })).toBe(false);
  });
});

describe('createSender', () => {
  it('clears the box at once and keeps what is typed while the request is on its way', async () => {
    const sent: string[] = [];
    const wait = deferred();
    let box = 'pause';
    const submit = createSender(async (text) => {
      sent.push(text);
      await wait.promise;
    });
    const first = submit(box, {
      clear: () => (box = ''),
      restore: (text) => (box = box || text),
    });
    expect(box).toBe('');
    box = 'open settings';
    wait.resolve();
    expect(await first).toBe('sent');
    expect(box).toBe('open settings');
    expect(sent).toEqual(['pause']);
  });

  it('sends one request at a time: a second Enter while one is on its way does nothing', async () => {
    const sent: string[] = [];
    const wait = deferred();
    const submit = createSender(async (text) => {
      sent.push(text);
      await wait.promise;
    });
    const noop = { clear: () => {}, restore: () => {} };
    const first = submit('pause', noop);
    expect(await submit('pause', noop)).toBe('busy');
    wait.resolve();
    await first;
    expect(sent).toEqual(['pause']);
    expect(await submit('again', noop)).toBe('sent');
  });

  it('puts the request back when it could not be sent', async () => {
    let box = 'pause';
    const submit = createSender(() => Promise.reject(new Error('gone')));
    const result = await submit(box, {
      clear: () => (box = ''),
      restore: (text) => (box = box || text),
    });
    expect(result).toBe('failed');
    expect(box).toBe('pause');
  });

  it('sends nothing for an empty box', async () => {
    const submit = createSender(() => Promise.resolve());
    expect(await submit('  \n ', { clear: () => {}, restore: () => {} })).toBe('empty');
  });
});
