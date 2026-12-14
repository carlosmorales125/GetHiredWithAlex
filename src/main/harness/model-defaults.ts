import { canDo, isFree, problemsFor, type ModelInfo, type Task } from '@shared/models';

/** Tried first, in this order, when the live list still offers them for free. Review each release. */
export const PREFERRED_FREE_MODELS = [
  'z-ai/glm-5.3:free',
  'meta/muse-ember-1.1:free',
  'nvidia/nemotron-3.5-super-vl:free',
];

/** Picks any free model for each request, so answers vary. Only for when nothing else is left. */
const FREE_ROUTER = 'openrouter/free';

/**
 * Suggested downloads for Ollama, smallest first. Sizes are from ollama.com on 2026-12-14. Their
 * writing quality hasn't been measured yet: that needs the evals.
 */
export const SUGGESTED_DOWNLOADS = [
  { model: 'qwen3.5:4b', sizeBytes: 3.3e9, memoryBytes: 8e9 },
  { model: 'qwen3.5:9b', sizeBytes: 6.6e9, memoryBytes: 16e9 },
  { model: 'qwen3.5:27b', sizeBytes: 17e9, memoryBytes: 32e9 },
];

/** Picks a default for a task from one provider's models. It never picks one that costs money. */
export function chooseModel(task: Task, models: ModelInfo[]): string | null {
  const able = models.filter((model) => isFree(model) && canDo(model, task));
  const local = able
    .filter(
      (model) =>
        model.provider === 'local' &&
        problemsFor(model, task).every((problem) => problem === 'unknown_context'),
    )
    .sort((a, b) => (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0));
  if (local[0]) return local[0].id;

  const cloud = able.filter(
    (model) => model.provider === 'openrouter' && model.structured === 'schema',
  );
  const preferred = PREFERRED_FREE_MODELS.find((id) => cloud.some((model) => model.id === id));
  if (preferred) return preferred;
  const largest = cloud
    .filter((model) => model.id !== FREE_ROUTER)
    .sort((a, b) => (b.contextLength ?? 0) - (a.contextLength ?? 0));
  return largest[0]?.id ?? cloud[0]?.id ?? null;
}
