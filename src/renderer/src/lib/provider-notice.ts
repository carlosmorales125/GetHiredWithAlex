import { PROVIDER_NOTICE_VERSION } from '@shared/settings';
import { TASKS, type Task } from '@shared/models';
import { providerNoticeOf } from '@shared/provider-notice';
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
  const state = providerNoticeOf(overview, settings, tasks);
  if (state.kind !== 'notice') return state;
  const { providers } = state;
  return {
    ...state,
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
