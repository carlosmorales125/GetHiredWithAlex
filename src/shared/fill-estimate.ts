import type { FillPace } from './apply';
import { TASK_NEEDS, type ModelInfo, type ModelOverview, type ModelRef } from './models';

/** How many pages a form usually has, for an estimate before Alex has read it. */
export const USUAL_FORM_PAGES = 4;

/**
 * Typical tokens of one request, for estimates until there are past runs to learn from. `page`:
 * Alex filling one page by itself, the usual application's share. `place`: placing the fields of
 * one page that code can't (labels only). `draft`: one answer to an open question.
 */
export const FILL_REQUESTS = {
  page: {
    input: TASK_NEEDS.apply.input / USUAL_FORM_PAGES,
    output: TASK_NEEDS.apply.output / USUAL_FORM_PAGES,
  },
  place: { input: 6_000, output: 500 },
  draft: { input: 4_000, output: 800 },
} as const;

type Tokens = { input: number; output: number };

/** Usual dollars for `times` requests of this size; nothing for a local model. */
function costOf(model: ModelInfo | null | undefined, tokens: Tokens, times: number): number {
  const price = model?.price;
  if (!price || times <= 0) return 0;
  return times * (tokens.input * price.input + tokens.output * price.output);
}

/**
 * What filling one application's form would usually cost, in US dollars, from the models' live
 * prices. By itself (`auto`) Alex reads, places and chooses the way on for every page. Together,
 * Alex fills from Your details what the person asks for by code: only placing the fields code
 * can't, on each page, and the drafts the person asks for (`drafts`, written by the cover
 * letter's model) cost anything. Zero with local or free models; null without a model to fill
 * with.
 */
export function fillEstimate(
  models: { apply: ModelInfo | null; draft?: ModelInfo | null },
  pace: FillPace,
  { pages = USUAL_FORM_PAGES, drafts = 0 }: { pages?: number; drafts?: number } = {},
): number | null {
  if (!models.apply) return null;
  return pace === 'auto'
    ? costOf(models.apply, FILL_REQUESTS.page, pages)
    : costOf(models.apply, FILL_REQUESTS.place, pages) +
        costOf(models.draft, FILL_REQUESTS.draft, drafts);
}

/** The model a task uses, from the list of its own provider. Null when it isn't listed. */
export function modelInfoOf(
  overview: Pick<ModelOverview, 'openRouter' | 'local'> | undefined,
  ref: ModelRef | null,
): ModelInfo | null {
  if (!overview || !ref) return null;
  const list = ref.provider === 'openrouter' ? overview.openRouter.models : overview.local.models;
  return list.find(({ id }) => id === ref.model) ?? null;
}

/** The least the interface names as a price: anything below it is "less than $0.01". */
export const LEAST_SHOWN = 0.01;

/**
 * How an estimate is shown: free only when it is exactly nothing, "less than $0.01" for a few
 * hundredths of a cent (which would read as "$0.00"), else about its amount.
 */
export function shownCost(
  estimate: number | null,
): { kind: 'free' } | { kind: 'under' | 'about'; cost: number } | null {
  if (estimate === null) return null;
  if (estimate === 0) return { kind: 'free' };
  if (estimate < LEAST_SHOWN) return { kind: 'under', cost: LEAST_SHOWN };
  return { kind: 'about', cost: estimate };
}
