import { describe, expect, it, vi } from 'vitest';
import { TRACING_OFF, runStartup } from '../../src/main/startup';

it('turns off every variable that can switch LangChain tracing on', () => {
  expect(TRACING_OFF).toEqual({
    LANGSMITH_TRACING_V2: 'false',
    LANGSMITH_TRACING: 'false',
    LANGCHAIN_TRACING_V2: 'false',
    LANGCHAIN_TRACING: 'false',
  });
});

describe('runStartup', () => {
  it('does nothing more when the app starts', async () => {
    const actions = { report: vi.fn(), exit: vi.fn() };
    await runStartup(() => Promise.resolve(), actions);
    expect(actions.report).not.toHaveBeenCalled();
    expect(actions.exit).not.toHaveBeenCalled();
  });

  it('tells the user and exits, so the next launch is not locked out', async () => {
    const exit = vi.fn();
    const report = vi.fn(() => expect(exit).not.toHaveBeenCalled());
    await runStartup(() => Promise.reject(new Error('x')), { report, exit });
    expect(report).toHaveBeenCalledOnce();
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('exits even when the message cannot be shown', async () => {
    const exit = vi.fn();
    const report = () => Promise.reject(new Error('y'));
    await runStartup(() => Promise.reject(new Error('x')), { report, exit });
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });
});
