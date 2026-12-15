import { PROVIDER_NOTICE_VERSION } from '@shared/settings';
import { TASKS, type Task } from '@shared/models';
import { useAppearance } from '@/lib/appearance';
import { useModels, useSaveSettings } from '@/lib/queries';

export type ProviderNotice =
  /** No task has a model, so nothing is sent anywhere. */
  | { kind: 'none' }
  /** Every task runs on this computer. */
  | { kind: 'private' }
  | {
      kind: 'notice';
      /** Where requests go: `openrouter`, `local` (a server elsewhere), or both. */
      providers: string;
      acknowledged: boolean;
      acknowledge: (yes: boolean) => void;
    };

/** Whether the given tasks send anything off this computer, and whether the user read about it. */
export function useProviderNotice(tasks: readonly Task[] = TASKS): ProviderNotice | null {
  const overview = useModels().data;
  const { settings } = useAppearance();
  const save = useSaveSettings();
  if (!overview) return null;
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
    acknowledge: (yes) =>
      save.mutate({
        provider_notice: yes
          ? { version: PROVIDER_NOTICE_VERSION, providers, at: Date.now() }
          : null,
      }),
  };
}

/** For the `select` in the notice's text. */
export const whoOf = (providers: string) =>
  providers === 'openrouter' || providers === 'local' ? providers : 'both';
