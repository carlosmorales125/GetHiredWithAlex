import { keyFor } from '@shared/worker-protocol';
import type { ModelTarget, Targets } from '@shared/harness';
import { checkAddress, type LocalServer } from '@shared/local-server';
import {
  isFree,
  TASKS,
  type ModelInfo,
  type ModelOverview,
  type ModelRef,
  type Task,
} from '@shared/models';
import type { Settings } from '@shared/settings';
import { chooseModel } from '../harness/model-defaults';
import type { LocalModels } from './local-models';
import type { ModelCatalog } from './model-catalog';
import type { SecretsService } from './secrets-service';

interface Options {
  openRouterUrl: string;
  settings: { get: () => Settings; update: (patch: Partial<Settings>) => unknown };
  isConnected: () => boolean;
  catalog: Pick<ModelCatalog, 'list'>;
  local: Pick<LocalModels, 'list' | 'detect'>;
  secrets: Pick<SecretsService, 'localServerKey' | 'setLocalServerKey'>;
  onSecretsChange: () => void;
}

/** Brings both providers together, and decides which model does each task. */
export class ModelService {
  constructor(private readonly options: Options) {}

  /** The key for the local server in use, if it needs one. */
  get localKey(): string | null {
    const { address } = this.options.settings.get().local_server;
    return keyFor(address, this.options.secrets.localServerKey);
  }

  async overview(): Promise<ModelOverview> {
    const settings = this.options.settings.get();
    const key = this.localKey;
    const connected = this.options.isConnected();
    const [cloud, local] = await Promise.all([
      settings.use_openrouter && connected
        ? this.options.catalog.list()
        : { state: 'off' as const, models: [] },
      settings.use_local
        ? this.options.local.list(settings.local_server, key)
        : { state: 'off' as const, models: [] },
    ]);
    const usable = {
      openrouter: settings.use_openrouter && connected,
      local: settings.use_local,
    };

    const choose = (task: Task): ModelOverview['tasks'][Task] => {
      const picked = settings[`model_${task}`];
      // Understanding requests is short work: it follows the resume model unless told otherwise.
      if (task === 'voice' && !(picked && usable[picked.provider])) {
        return choose('resume');
      }
      if (picked && usable[picked.provider]) return { ref: picked, automatic: false };
      // Writing needs less of a model than applying, so it can stay on the user's computer.
      const order = task === 'apply' ? [cloud.models, local.models] : [local.models, cloud.models];
      for (const models of order) {
        const provider = models[0]?.provider;
        const model = provider && usable[provider] ? chooseModel(task, models) : null;
        if (provider && model) return { ref: { provider, model }, automatic: true };
      }
      return { ref: null, automatic: true };
    };
    const tasks = {
      resume: choose('resume'),
      cover_letter: choose('cover_letter'),
      apply: choose('apply'),
      voice: choose('voice'),
    };

    const staysHere = ({ ref }: ModelOverview['tasks'][Task]) =>
      ref?.provider === 'local' &&
      local.models.find(({ id }) => id === ref.model)?.runs === 'this_computer';
    const used = TASKS.filter((task) => task !== 'apply' || settings.browser_agent !== 'off');
    return {
      openRouter: { connected, ...cloud },
      local: { ...local, hasKey: key !== null },
      tasks,
      allLocal: used.every((task) => staysHere(tasks[task])),
    };
  }

  /** Where the harness should send each task's requests. Tasks without a model are left out. */
  async targets(): Promise<Targets> {
    const { tasks, openRouter, local } = await this.overview();
    const targets: Targets = {};
    for (const task of TASKS) {
      const { ref } = tasks[task];
      if (!ref) continue;
      const { models } = ref.provider === 'local' ? local : openRouter;
      targets[task] = this.targetFor(task, ref, models.find(({ id }) => id === ref.model) ?? null);
    }
    return targets;
  }

  /** The target for trying out a local model that no task uses yet. */
  localTarget(model: string): ModelTarget {
    return this.targetFor('resume', { provider: 'local', model }, null);
  }

  /**
   * Leave `key` out to keep the current one. It is dropped when the address changes: a key must
   * reach only the server it was entered for.
   */
  async setLocalServer(
    input: LocalServer & { key?: string | undefined },
  ): Promise<'ok' | 'invalid' | 'needs_https'> {
    const checked = checkAddress(input.address);
    if (!checked.ok) return checked.reason;
    const before = this.options.settings.get().local_server;
    if (input.key !== undefined || before.address !== checked.url) {
      const key = input.key?.trim();
      await this.options.secrets.setLocalServerKey(key ? { address: checked.url, key } : null);
      this.options.onSecretsChange();
    }
    this.options.settings.update({
      use_local: true,
      local_server: { kind: input.kind, address: checked.url },
    });
    return 'ok';
  }

  private targetFor(task: Task, ref: ModelRef, info: ModelInfo | null): ModelTarget {
    const { local_server: server, local_context: contexts } = this.options.settings.get();
    const common = {
      model: ref.model,
      structured: info?.structured ?? ('schema' as const),
      contextLength: info?.contextLength ?? null,
      free: info !== null && isFree(info),
    };
    if (ref.provider === 'openrouter') {
      return { provider: 'openrouter', baseUrl: `${this.options.openRouterUrl}/api/v1`, ...common };
    }
    if (server.kind === 'ollama') {
      const contextLength = Math.min(
        contexts[task === 'voice' ? 'resume' : task],
        common.contextLength ?? Infinity,
      );
      return { provider: 'ollama', baseUrl: server.address, ...common, contextLength };
    }
    const baseUrl =
      server.kind === 'lmstudio' ? `${server.address.replace(/\/v1$/, '')}/v1` : server.address;
    return { provider: 'openai_compatible', baseUrl, ...common };
  }
}
