import type { ModelOverview, Task } from './models';
import { PROVIDER_NOTICE_VERSION, type Settings } from './settings';

export type ProviderNoticeState =
  /** No task has a model, so nothing is sent anywhere. */
  | { kind: 'none' }
  /** Every task runs on this computer. */
  | { kind: 'private' }
  /** `providers`: where requests go, `openrouter`, `local` (a server elsewhere), or both. */
  | { kind: 'notice'; providers: string; acknowledged: boolean };

/**
 * Whether the given tasks send anything off this computer, and whether the user read the notice
 * about it. Used by the interface and by main, which never starts the browser agent unasked
 * before the notice was read.
 */
export function providerNoticeOf(
  overview: ModelOverview,
  settings: Settings,
  tasks: readonly Task[],
): ProviderNoticeState {
  const used = tasks.filter((task) => task !== 'apply' || settings.browser_agent !== 'off');
  const refs = used.flatMap((task) => overview.tasks[task].ref ?? []);
  if (refs.length === 0) return { kind: 'none' };
  const away = new Set<string>();
  for (const ref of refs) {
    if (ref.provider === 'openrouter') away.add('openrouter');
    else if (overview.local.models.find(({ id }) => id === ref.model)?.runs !== 'this_computer') {
      away.add('local');
    }
  }
  if (away.size === 0) return { kind: 'private' };
  const providers = [...away].sort().join(',');
  const read = settings.provider_notice;
  return {
    kind: 'notice',
    providers,
    acknowledged: read?.version === PROVIDER_NOTICE_VERSION && read.providers === providers,
  };
}
