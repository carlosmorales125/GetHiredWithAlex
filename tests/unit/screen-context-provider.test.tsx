// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ScreenContextProvider,
  useReportContext,
} from '../../src/renderer/src/features/voice/screen-context';
import { REPORT_DELAY_MS } from '../../src/renderer/src/features/voice/reporter';

const id = '6f1c2f3e-3b0a-4c55-9a53-1f0c1c2f3e3b';
const reportContext = vi.fn(() => Promise.resolve());

function Part() {
  useReportContext({ applicationId: id });
  return null;
}

beforeEach(() => {
  vi.useFakeTimers();
  reportContext.mockClear();
  Object.assign(window, { api: { voice: { reportContext } } });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ScreenContextProvider', () => {
  it('reports what the screen shows', async () => {
    render(
      <ScreenContextProvider screen="jobs" active>
        <Part />
      </ScreenContextProvider>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(REPORT_DELAY_MS);
    });
    expect(reportContext).toHaveBeenLastCalledWith(
      expect.objectContaining({ screen: 'jobs', applicationId: id }),
    );
  });

  it('reports nothing during the first setup', async () => {
    const { rerender } = render(
      <ScreenContextProvider screen="home" active={false}>
        <Part />
      </ScreenContextProvider>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(REPORT_DELAY_MS * 5);
    });
    expect(reportContext).not.toHaveBeenCalled();
    // Setup done: it reports from then on.
    rerender(
      <ScreenContextProvider screen="home" active>
        <Part />
      </ScreenContextProvider>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(REPORT_DELAY_MS);
    });
    expect(reportContext).toHaveBeenCalledTimes(1);
  });
});
