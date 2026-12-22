// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { isAccelerator } from '@shared/settings';
import { acceleratorFromEvent } from '../../src/renderer/src/features/voice/shortcut';

const key = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init);

describe('acceleratorFromEvent', () => {
  it('writes the keys pressed as an accelerator, with CommandOrControl for the main modifier', () => {
    expect(
      acceleratorFromEvent(key({ key: 'K', code: 'KeyK', metaKey: true, shiftKey: true }), 'mac'),
    ).toBe('CommandOrControl+Shift+K');
    expect(acceleratorFromEvent(key({ key: 'k', code: 'KeyK', ctrlKey: true }), 'windows')).toBe(
      'CommandOrControl+K',
    );
    expect(acceleratorFromEvent(key({ key: 'k', code: 'KeyK', ctrlKey: true }), 'mac')).toBe(
      'Control+K',
    );
    expect(acceleratorFromEvent(key({ key: 'x', code: 'KeyX', metaKey: true }), 'linux')).toBe(
      'Super+X',
    );
    expect(acceleratorFromEvent(key({ key: '¡', code: 'Digit1', altKey: true }), 'mac')).toBe(
      'Alt+1',
    );
  });
  it('names keys the way Electron does', () => {
    expect(acceleratorFromEvent(key({ key: ' ', code: 'Space' }), 'mac')).toBe('Space');
    expect(acceleratorFromEvent(key({ key: 'F8', code: 'F8' }), 'linux')).toBe('F8');
    expect(
      acceleratorFromEvent(key({ key: 'ArrowUp', code: 'ArrowUp', altKey: true }), 'windows'),
    ).toBe('Alt+Up');
    expect(
      acceleratorFromEvent(
        key({ key: '+', code: 'Equal', shiftKey: true, ctrlKey: true }),
        'windows',
      ),
    ).toBe('CommandOrControl+Shift+=');
  });
  it('waits while only modifiers are down, and gives up on keys it cannot name', () => {
    expect(
      acceleratorFromEvent(key({ key: 'Shift', code: 'ShiftLeft', shiftKey: true }), 'mac'),
    ).toBeNull();
    expect(
      acceleratorFromEvent(key({ key: 'Meta', code: 'MetaLeft', metaKey: true }), 'mac'),
    ).toBeNull();
    expect(acceleratorFromEvent(key({ key: 'Unidentified', code: 'Lang1' }), 'mac')).toBeNull();
  });
  it('always gives what the settings accept', () => {
    const made = acceleratorFromEvent(
      key({ key: 'v', code: 'KeyV', metaKey: true, shiftKey: true }),
      'mac',
    )!;
    expect(isAccelerator(made, { modifier: true })).toBe(true);
  });
});
