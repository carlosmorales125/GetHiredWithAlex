import { describe, expect, it } from 'vitest';
import type { ModelOverview } from '@shared/models';
import { providerNoticeOf } from '@shared/provider-notice';
import { DEFAULT_SETTINGS, PROVIDER_NOTICE_VERSION } from '@shared/settings';

const info = (id: string, runs: 'this_computer' | 'elsewhere') => ({ id, runs }) as never;
const overview = (apply: 'openrouter' | 'local' | 'cloud' | null): ModelOverview =>
  ({
    openRouter: { connected: true, state: 'current', models: [] },
    local: {
      state: 'running',
      models: [info('qwen3:4b', 'this_computer'), info('big:cloud', 'elsewhere')],
      hasKey: false,
    },
    tasks: {
      resume: { ref: null },
      cover_letter: { ref: null },
      apply: {
        ref:
          apply === null
            ? null
            : apply === 'openrouter'
              ? { provider: 'openrouter', model: 'some/model' }
              : { provider: 'local', model: apply === 'local' ? 'qwen3:4b' : 'big:cloud' },
      },
    },
    allLocal: false,
  }) as never;

describe('the notice about AI providers', () => {
  it('is needed only for tasks that send something off this computer', () => {
    const settings = DEFAULT_SETTINGS;
    expect(providerNoticeOf(overview(null), settings, ['apply'])).toEqual({ kind: 'none' });
    expect(providerNoticeOf(overview('local'), settings, ['apply'])).toEqual({ kind: 'private' });
    expect(providerNoticeOf(overview('openrouter'), settings, ['apply'])).toEqual({
      kind: 'notice',
      providers: 'openrouter',
      acknowledged: false,
    });
    expect(providerNoticeOf(overview('cloud'), settings, ['apply'])).toMatchObject({
      providers: 'local',
    });
  });

  it('counts as read only for the same version and providers', () => {
    const read = (providers: string, version = PROVIDER_NOTICE_VERSION) => ({
      ...DEFAULT_SETTINGS,
      provider_notice: { version, providers, at: 1 },
    });
    const of = (settings: typeof DEFAULT_SETTINGS) =>
      providerNoticeOf(overview('openrouter'), settings, ['apply']);
    expect(of(read('openrouter'))).toMatchObject({ acknowledged: true });
    expect(of(read('local'))).toMatchObject({ acknowledged: false });
    expect(of(read('openrouter', PROVIDER_NOTICE_VERSION + 1))).toMatchObject({
      acknowledged: false,
    });
  });

  it('leaves out the browser agent when it is turned off', () => {
    const off = { ...DEFAULT_SETTINGS, browser_agent: 'off' as const };
    expect(providerNoticeOf(overview('openrouter'), off, ['apply'])).toEqual({ kind: 'none' });
  });
});
