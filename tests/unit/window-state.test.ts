import { describe, expect, it } from 'vitest';
import { placeWindow } from '../../src/main/window-state';

const laptop = { x: 0, y: 25, width: 1440, height: 875 };
const monitor = { x: 1440, y: 0, width: 2560, height: 1440 };

describe('placeWindow', () => {
  it('uses the default size on first launch', () => {
    expect(placeWindow(undefined, [laptop])).toEqual({ width: 1280, height: 800 });
  });

  it('restores the last place', () => {
    const saved = { x: 1600, y: 100, width: 1100, height: 700, maximized: false };
    expect(placeWindow(saved, [laptop, monitor])).toEqual({
      x: 1600,
      y: 100,
      width: 1100,
      height: 700,
    });
  });

  it('keeps the size but drops the position when the monitor is gone', () => {
    const saved = { x: 1600, y: 100, width: 1100, height: 700, maximized: true };
    expect(placeWindow(saved, [laptop])).toEqual({ width: 1100, height: 700 });
  });

  it('recenters when the title bar would be out of reach', () => {
    const above = { x: 100, y: -300, width: 1100, height: 700, maximized: false };
    const sliver = { x: 1430, y: 100, width: 1100, height: 700, maximized: false };
    expect(placeWindow(above, [laptop])).not.toHaveProperty('x');
    expect(placeWindow(sliver, [laptop])).not.toHaveProperty('x');
  });

  it('shrinks to fit a smaller screen, but not below the minimum', () => {
    const huge = { x: 1600, y: 0, width: 2500, height: 1400, maximized: false };
    expect(placeWindow(huge, [laptop])).toEqual({ width: 1440, height: 875 });
    expect(placeWindow({ ...huge, width: 10, height: 10 }, [laptop])).toEqual({
      width: 960,
      height: 640,
    });
  });

  it.each([null, 'x', {}, { x: 1, y: 1, width: 'a', height: 2, maximized: false }])(
    'ignores a damaged file: %j',
    (saved) => {
      expect(placeWindow(saved, [laptop])).toEqual({ width: 1280, height: 800 });
    },
  );
});
