import { END, interrupt, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { z } from 'zod';
import {
  agentActionSchema,
  APPLY_MODES,
  APPLY_OUTCOMES,
  applyAnswerSchema,
  FILL_PACES,
  fillEntrySchema,
  fillSetupSchema,
  REVIEW_REASONS,
  TAKEOVER_REASONS,
  type ApplyAnswer,
  type ApplyQuestion,
  type FillEntry,
  type FillSetup,
} from '@shared/apply';
import {
  heldDirectiveSchema,
  MAX_DIRECTIVES,
  SCROLL_TARGETS,
  type Directive,
  type HeldDirective,
} from '@shared/directives';
import type { PersonalItem } from '@shared/personal';
import { FIELD_KEYS, MODEL_KEYS, type FieldKey } from '../../fill/field-labels';
import { pageForModel } from '../../fill/page-view';
import {
  asAsked,
  fieldsLeft,
  goOn,
  placementKey,
  planPage,
  questionKey,
  takeoverOn,
  type PagePlan,
  type PageState,
} from '../../fill/plan-page';
import { pageButtons, pageFields, readSnapshot } from '../../mcp/snapshot';
import { knownValues } from '../../personal/known';
import { companyClaims, draftDetails, draftRefusal, mayKeep } from '../../personal/draft';
import { isPassing } from '../errors';
import {
  budgetState,
  checkAction,
  isAllowedAddress,
  openCall,
  readCall,
  scrollCall,
  submitControl,
  type GuardedCall,
} from '../guards/browse';
import { checkClaims } from '../guards/claims';
import { checkFill, neverKept, type Fill } from '../guards/fill';
import { forgetTab, holdsTab, inFront, openedIn, takeTab, tabRead } from '../../mcp/run-tabs';
import { hideForModel } from '../guards/private-details';
import { clickKind, isApplyName, sendsForm, type Control } from '../guards/submit';
import { textsIn } from '../guards/truth';
import { prompts } from '../prompts';
import type { AgentBrowser, GraphContext } from './context';

/** The most fields one `classify_fields` request places; the rest go in the next one. */
const MAX_CLASSIFY = 40;

/** A note for the user in a draft, such as "[Add a time when …]". */
const NOTE = /\[[^\]\n]{1,300}\]/g;

const plannedSchema = z.object({
  action: agentActionSchema,
  label: z.string(),
  shown: z.string(),
  source: fillEntrySchema.shape.source,
  via: fillEntrySchema.shape.via,
  check: z.any().nullable(),
});
const pageSchema = z.object({
  url: z.string(),
  title: z.string().nullable(),
  outline: z.array(z.string()),
  fields: z.array(z.any()),
  buttons: z.array(z.any()),
});
const WHOSE = ['self', 'other', 'unsure'] as const;
/** What a model says fields code can't place ask for: one of the person's own details, or none. */
export const classifiedSchema = z.array(
  z.object({
    /** The field's `ref`, as the request gives it. */
    id: z.string(),
    key: z.enum(MODEL_KEYS as [FieldKey, ...FieldKey[]]).nullable(),
    whose: z.enum(WHOSE),
  }),
);
const classifyAnswerSchema = z.object({ fields: classifiedSchema.max(MAX_CLASSIFY) });

const askingSchema = z.object({
  label: z.string(),
  type: z.string(),
  options: z.array(z.string()).optional(),
  reason: z.enum(['missing', 'unknown', 'no_option', 'blocked', 'did_not_stick']),
});

const State = new StateSchema({
  url: z.string().nullable(),
  mode: z.enum(APPLY_MODES),
  fill: fillSetupSchema.nullable().default(null),
  outcome: z.enum(APPLY_OUTCOMES).nullable().default(null),
  /** Set when the user agreed to download Chromium, or answered how to apply. */
  browserReady: z.boolean().default(false),
  /** Where the agent is, so a run that goes on after a crash opens the same page. */
  pageUrl: z.string().nullable().default(null),
  page: pageSchema.nullable().default(null),
  /** What is left to do on this page. */
  plan: z.array(plannedSchema).default([]),
  /** The open questions on this page still to draft or review. */
  questions: z.array(z.string()).default([]),
  /**
   * The fields on this page code can't place, for `classify_fields`, by `placementKey`. A key of
   * an older run, a label alone, finds no field and is placed anew.
   */
  classifying: z.array(z.string()).default([]),
  /**
   * What a model said each field code couldn't place asks for, by section and question
   * (`placementKey`), so it is asked once per run, also after a crash. Keys of older runs, by
   * question only, are never looked up: those fields count as not placed yet.
   */
  classified: z
    .record(z.string(), z.object({ key: z.enum(FIELD_KEYS).nullable(), whose: z.enum(WHOSE) }))
    .default({}),
  drafted: z
    .record(z.string(), z.object({ text: z.string(), problems: z.array(z.string()) }))
    .default({}),
  /** Answers the user gave in this application, by question. */
  given: z
    .record(
      z.string(),
      z.object({
        value: z.string().nullable(),
        source: z.enum(['user', 'draft', 'personal']),
      }),
    )
    .default({}),
  tries: z.record(z.string(), z.number()).default({}),
  uploaded: z.array(z.string()).default([]),
  /** The browser the page was opened in. Another one must open it again before any action. */
  session: z.string().nullable().default(null),
  asking: askingSchema.nullable().default(null),
  takeoverReason: z.enum(TAKEOVER_REASONS).nullable().default(null),
  review: z.enum(REVIEW_REASONS).nullable().default(null),
  /** Where `plan_step` sends the run. */
  next: z.string().default(''),
  fills: z.array(fillEntrySchema).default([]),
  /** Labels of the fields the person fills in themselves, on any page so far, once each. */
  yourself: z.array(z.string()).default([]),
  steps: z.number().default(0),
  cost: z.number().default(0),
  /** Time Alex spent working on the form, in milliseconds; waiting for the user isn't counted. */
  workedMs: z.number().default(0),
  /** When Alex last started working, or null while it waits. */
  activeSince: z.number().nullable().default(null),
  budgetAsked: z.boolean().default(false),
  /**
   * What the user told Alex during the run (`take_directives`) that no page has used yet, such as
   * a value for a field on a later page. Never what the user said, and never a value Alex never
   * keeps. Dropped when the run ends.
   */
  directives: z.array(heldDirectiveSchema).default([]),
  /** The user said to skip optional questions, for the rest of the run. */
  skipOptional: z.boolean().default(false),
  /**
   * The user asked Alex to pause: the run waits at the `paused` node. Not named `paused`, since a
   * node has that name.
   */
  pauseAsked: z.boolean().default(false),
  /**
   * How Alex fills: "Let's fill it together" at `choose_apply_mode`, else the setup's, when the
   * run starts (`check_browser`). Continue at
   * `await_directive` makes it `auto` for the rest of the run; the setup itself never changes.
   */
  pace: z.enum(FILL_PACES).default('auto'),
  /** The user said to go on to the form's next step: used, and cleared, by the next plan. */
  goOnAsked: z.boolean().default(false),
  /** Filling together: Alex opened the form from the posting's Apply link. Once a run at most. */
  formOpened: z.boolean().default(false),
  /** Filling together: labels of the fields on this page still to fill, for `await_directive`. */
  remaining: z.array(z.string()).default([]),
  /**
   * Question keys of fields the user gave a value for while Alex filled: typed again even though
   * the page shows them filled ("change the phone to …"), once, by the next plan that has them.
   */
  retype: z.array(z.string()).default([]),
  /**
   * The user asked Alex to scroll the page, or to show the Submit control (`submit`): done, and
   * cleared, by `scroll_page` right after `take_directives`.
   */
  scrollAsked: z.enum(SCROLL_TARGETS).nullable().default(null),
  /**
   * The question the run goes back to once it took what the user said there (`direct` at the
   * pause or the review), rather than planning the page again.
   */
  back: z.enum(['paused', 'review']).nullable().default(null),
  /** Whether the last `scroll_page` showed what was asked; false when the page had changed. */
  scrolled: z.boolean().nullable().default(null),
  /** The form's pages that asked something, in the order Alex read them first. */
  pages: z.array(z.string()).default([]),
  /**
   * Each of the application's files Alex uploaded, with the page and field it went to: main
   * tells the person which page still holds an old file after a change to the document.
   */
  uploads: z
    .array(
      z.object({
        url: z.string(),
        label: z.string(),
        file: z.enum(['resume', 'cover_letter']),
      }),
    )
    .default([]),
});
type State = typeof State.State;

/** The user's answer, if it answers this question. Any other answer asks again. */
function answerTo<A extends ApplyAnswer['action']>(
  question: ApplyQuestion,
  actions: readonly A[],
): Extract<ApplyAnswer, { action: A }> | null {
  const parsed = applyAnswerSchema.safeParse(interrupt(question));
  if (!parsed.success || !actions.includes(parsed.data.action as A)) return null;
  return parsed.data as Extract<ApplyAnswer, { action: A }>;
}

/** The run's id: its own thread, and its own tab in the browser. */
const runOf = (config: { configurable?: Record<string, unknown> }) =>
  typeof config.configurable?.thread_id === 'string' ? config.configurable.thread_id : '';

/** Playwright MCP no longer finds an element it named: the page changed since it was read. */
const isGone = (error: unknown) =>
  error instanceof Error && /\bref\b.*\bnot found\b/i.test(error.message);

const needBrowser = (browser: AgentBrowser | undefined) => {
  if (!browser) throw new Error('The browser agent is not available here');
  return browser;
};

/** Adds entries to the log, once each. */
function logged(fills: readonly FillEntry[], entries: readonly FillEntry[]): FillEntry[] {
  const next = [...fills];
  for (const entry of entries) {
    const at = next.findIndex(({ label }) => label === entry.label);
    if (at === -1) next.push(entry);
    else if (entry.status !== 'skipped') next[at] = entry;
  }
  return next;
}

/** What the page really is: the snapshot, and what each disguisable element really is. */
async function readPage(browser: AgentBrowser, signal: AbortSignal, fallbackUrl: string) {
  const snapshot = readSnapshot(await browser.call(readCall('browser_snapshot', {}), signal));
  const controls = new Map<string, Control>();
  for (const element of snapshot.elements) {
    if (!element.needsControl) continue;
    const control = await browser.describe(element.ref, signal);
    if (control) controls.set(element.ref, control);
  }
  const page: PageState = {
    url: snapshot.url ?? fallbackUrl,
    title: snapshot.title,
    outline: snapshot.outline,
    fields: pageFields(snapshot.elements, controls),
    buttons: pageButtons(snapshot.elements, controls),
  };
  return page;
}

/**
 * A page's own script can change an element after Alex planned to click it. Right before each
 * click, Alex reads the element again and checks it with the submit blocker. Null: click it.
 */
async function recheckClick(
  browser: AgentBrowser,
  ref: string,
  planned: { action: { kind: string } },
  page: PageState,
  filledBefore: boolean,
  signal: AbortSignal,
): Promise<
  | { review: 'final'; next: 'review' }
  | { takeoverReason: 'unknown_button'; next: 'takeover' }
  | null
> {
  const fresh = await browser.describe(ref, signal);
  const stop = { takeoverReason: 'unknown_button' as const, next: 'takeover' as const };
  if (!fresh) return stop;
  if (sendsForm(fresh) && planned.action.kind === 'upload')
    return { review: 'final', next: 'review' };
  if (planned.action.kind === 'upload') {
    return fresh.tag === 'input' && fresh.type === 'file' ? null : stop;
  }
  const button = page.buttons.find((candidate) => candidate.ref === ref);
  const field = page.fields.find(
    (candidate) => candidate.ref === ref || candidate.choices?.some((choice) => choice.ref === ref),
  );
  const role = button?.role ?? field?.type ?? 'button';
  const named =
    button?.name ??
    field?.choices?.find((choice) => choice.ref === ref)?.label ??
    field?.label ??
    '';
  const names = [named, fresh.text ?? ''].filter((name) => name.trim() !== '');
  const kinds = (names.length > 0 ? names : ['']).map((name) =>
    clickKind({
      role,
      name,
      href: button?.href ?? null,
      // On a page with a form, or once anything was filled, an apply word means sending.
      filledOnPage: page.fields.length > 0 || filledBefore,
      control: fresh,
    }),
  );
  if (kinds.includes('submit')) return { review: 'final', next: 'review' };
  if (kinds.includes('unknown')) return stop;
  return null;
}

/** What happens next on the page, within the budget. `minutes`: time worked so far. */
function planStep(state: State, minutes: number) {
  const setup = state.fill!;
  const budget = budgetState({ steps: state.steps, minutes, cost: state.cost }, setup.limits);
  if (budget === 'over') return { review: 'budget' as const, next: 'review' };
  if (budget === 'warn' && !state.budgetAsked) return { next: 'budget' };
  if (state.pace === 'together') return togetherStep(state);

  const result: PagePlan = planPage({
    page: state.page as PageState,
    setup,
    given: state.given,
    drafted: state.drafted,
    tries: state.tries,
    uploaded: state.uploaded,
    filledBefore: filledSoFar(state.fills),
    classified: state.classified,
    skipOptional: state.skipOptional,
    retype: state.retype,
  });
  const noted = {
    fills: noteFills(state.fills, result),
    yourself: withYourself(state.yourself, result.yourself),
    goOnAsked: false,
  };
  switch (result.next) {
    case 'act':
      return {
        ...noted,
        plan: result.plan,
        retype: retypedBy(state.retype, result.plan),
        next: 'act',
      };
    case 'classify':
      return { ...noted, classifying: result.keys, next: 'classify' };
    case 'draft':
      return { ...noted, questions: result.questions, next: 'draft' };
    case 'review_drafts': {
      const questions = (state.page as PageState).fields
        .map(asAsked)
        .filter(
          ({ label }) => state.drafted[questionKey(label)] && !state.given[questionKey(label)],
        )
        .map(({ label }) => label);
      return { ...noted, questions, next: 'review_drafts' };
    }
    case 'ask':
      return { ...noted, asking: askingOf(result), next: 'ask' };
    case 'choose':
      return { ...noted, next: 'choose' };
    case 'review':
      return { ...noted, review: 'final' as const, next: 'review' };
    case 'takeover':
      return { ...noted, takeoverReason: result.reason, next: 'takeover' };
  }
}

/** What is still to type again once a plan types these: each field once. */
const retypedBy = (retype: readonly string[], plan: readonly { label: string }[]) =>
  retype.filter((key) => !plan.some(({ label }) => questionKey(label) === key));

/**
 * The log with what a plan found already done: optional fields left out (`skipped`), and fields
 * already as they should be, with nothing to do (`kept`).
 */
function noteFills(fills: readonly FillEntry[], result: PagePlan): FillEntry[] {
  return logged(fills, [
    ...result.skipped.map((label) => ({
      label,
      value: '',
      source: null,
      status: 'skipped' as const,
    })),
    ...result.kept.map(({ label, value, source, via }) => ({
      label,
      value,
      source,
      ...(via ? { via } : {}),
      status: 'filled' as const,
    })),
  ]);
}

/** The question `ask_person` asks for a plan's field. */
const askingOf = (result: Extract<PagePlan, { next: 'ask' }>) => ({
  label: result.field.label,
  type: result.field.type,
  ...(result.field.options ? { options: result.field.options } : {}),
  reason: result.reason,
});

/** Adds labels to the fields the person fills in themselves, from every page, once each. */
const withYourself = (known: readonly string[], more: readonly string[]) => [
  ...known,
  ...more.filter((label, at, all) => !known.includes(label) && all.indexOf(label) === at),
];

/**
 * Filling together: Alex does only what the user asked, once the form is open. A value the user gave for a field still
 * to fill on this page is planned (and only those fields, as the automatic pace plans them); a
 * "next page" plans the way on exactly as the automatic pace leaves a page, with the same guards
 * after it. Anything else waits at `await_directive`. Nothing here asks a model.
 */
function togetherStep(state: State) {
  const setup = state.fill!;
  const page = state.page as PageState;
  const input = {
    setup,
    given: state.given,
    drafted: state.drafted,
    tries: state.tries,
    uploaded: state.uploaded,
    filledBefore: filledSoFar(state.fills),
    classified: state.classified,
    skipOptional: state.skipOptional,
    retype: state.retype,
  };
  // Only to list the fields the person fills in themselves: pure code, nothing is done with it.
  const yourself = withYourself(state.yourself, planPage({ ...input, page }).yourself);
  const blocked = takeoverOn(page);
  if (blocked) return { yourself, takeoverReason: blocked, next: 'takeover' };

  const left = fieldsLeft(page, setup, state.uploaded);
  const asked = page.fields.filter((field) => {
    const { label } = asAsked(field);
    const key = questionKey(label);
    return (
      (left.includes(label) || state.retype.includes(key)) &&
      (state.given[key]?.value ?? null) !== null
    );
  });
  // What the user gave first; "next page" waits for it, and is used only once nothing is left
  // to fill: then it is cleared, whichever way the page is left.
  const leave = () => {
    const way = goOn(page, input.filledBefore);
    const used = { yourself, goOnAsked: false };
    switch (way.next) {
      case 'act':
        return { ...used, plan: way.plan, next: 'act' };
      case 'review':
        return { ...used, review: 'final' as const, next: 'review' };
      case 'choose':
        return { ...used, next: 'choose' };
    }
  };
  // The posting, before anything is filled: when its one way to the form is a link named as an
  // Apply link, Alex opens it, once a run, and then fills nothing until told. Any other page or
  // way on (a "Continue" button, two links, a later page without fields) waits for the user.
  const opening = () => {
    if (state.formOpened || page.fields.length > 0 || input.filledBefore) return null;
    const way = goOn(page, false);
    if (way.next !== 'act') return null;
    const [step] = way.plan;
    const button = page.buttons.find(
      ({ ref }) => step?.action.kind === 'click' && ref === step.action.ref,
    );
    if (way.plan.length !== 1 || button?.role !== 'link' || !isApplyName(button.name)) return null;
    return { yourself, plan: way.plan, formOpened: true, next: 'act' };
  };
  const waiting = () =>
    state.goOnAsked
      ? leave()
      : (opening() ?? { yourself, remaining: left, next: 'await' as const });
  if (asked.length === 0) return waiting();
  const result = planPage({ ...input, page: { ...page, fields: asked } });
  const fills = noteFills(state.fills, result);
  switch (result.next) {
    case 'act': {
      // Never the way on: that waits for the user to say "next page".
      const plan = result.plan.filter(({ action }) => action.kind !== 'click');
      return plan.length > 0
        ? { yourself, fills, plan, retype: retypedBy(state.retype, plan), next: 'act' }
        : { ...waiting(), fills };
    }
    case 'ask':
      return { yourself, fills, asking: askingOf(result), next: 'ask' };
    case 'takeover':
      return { yourself, fills, takeoverReason: result.reason, next: 'takeover' };
    // Only fields the user gave a value for were planned: nothing for a model, and the way on
    // waits for the user.
    case 'classify':
    case 'draft':
    case 'review_drafts':
    case 'choose':
    case 'review':
      return { ...waiting(), fills };
  }
}

/**
 * Puts what the user said into the state the plan reads: a value or a skip for a field on this
 * page goes into `given`, as an answer the user gave (source `user`), matched by its question
 * exactly, never by a label that only looks like it; one for a field not on this page waits for a
 * later page. Plain state math: nothing here touches the browser, and every action it leads to is
 * still planned by `planPage` and checked by `guard_action`.
 */
function applyDirectives(state: State, taken: readonly Directive[]): Partial<State> {
  if (state.directives.length === 0 && taken.length === 0) return {};
  const fields = ((state.page?.fields ?? []) as PageState['fields']).map(asAsked);
  const fieldFor = (label: string) => {
    const key = questionKey(label);
    return key === '' ? undefined : fields.find((field) => questionKey(field.label) === key);
  };
  // What the user said is never saved with the run, and neither is a value Alex never keeps,
  // such as an ID number or a birth date, or one for a field the person fills in themselves:
  // dropped here, before anything reaches the state (rule 4g).
  const all: HeldDirective[] = [...state.directives];
  let skipOptional = state.skipOptional;
  let pauseAsked = false;
  let goOnAsked = state.goOnAsked;
  let scrollAsked = state.scrollAsked;
  let { uploaded } = state;
  const pageUrl = state.page?.url ?? null;
  for (const directive of taken) {
    switch (directive.kind) {
      // The application's own file again, to a field on this page only: its upload counts as not
      // done, so the plan uploads it again, through the guards like any upload.
      case 'upload': {
        const field = fieldFor(directive.label);
        if (field?.kind !== 'file' || pageUrl === null) break;
        const done = `${pageUrl}|${questionKey(field.label)}`;
        uploaded = uploaded.filter((one) => one !== done);
        break;
      }
      case 'pause':
        pauseAsked = true;
        break;
      case 'skip_optional':
        skipOptional = true;
        break;
      // For this page only: the next plan uses it, and it is never held for a later page.
      case 'next_page':
        goOnAsked = true;
        break;
      // Done right after this step, by `scroll_page`; the last one said wins.
      case 'scroll':
        scrollAsked = directive.to;
        break;
      case 'skip':
        all.push({ id: directive.id, kind: 'skip', label: directive.label });
        break;
      case 'value':
        if (neverKept(state.fill!, directive.label, directive.value, fieldFor(directive.label)))
          break;
        all.push({
          id: directive.id,
          kind: 'value',
          label: directive.label,
          value: directive.value,
          ...(directive.from && { from: directive.from }),
        });
        break;
    }
  }
  let { given, tries } = state;
  let retype = state.retype;
  const waiting: HeldDirective[] = [];
  for (const directive of all) {
    if (!fieldFor(directive.label)) {
      waiting.push(directive);
      continue;
    }
    const key = questionKey(directive.label);
    const value = directive.kind === 'value' ? directive.value.trim() || null : null;
    // A saved detail the person named ("my work phone") is logged as Your details, not as theirs.
    const source =
      directive.kind === 'value' && directive.from === 'personal' ? 'personal' : 'user';
    given = { ...given, [key]: { value, source } };
    // A new answer gets its own tries, as an answer at `ask_person` does.
    tries = { ...tries, [key]: 0 };
    // Typed even over what the field holds now: the user changed the answer.
    retype = value === null ? retype.filter((one) => one !== key) : [...new Set([...retype, key])];
  }
  const now = Date.now();
  return {
    directives: waiting.slice(-MAX_DIRECTIVES),
    given,
    tries,
    retype,
    uploaded,
    skipOptional,
    pauseAsked,
    goOnAsked,
    scrollAsked,
    // Waiting at the pause isn't counted toward the minutes limit.
    ...(pauseAsked
      ? {
          workedMs:
            state.workedMs +
            (state.activeSince === null ? 0 : Math.max(0, now - state.activeSince)),
          activeSince: null,
        }
      : {}),
  };
}

/** Whether the run filled anything yet, on any page. */
const filledSoFar = (fills: readonly { status: string }[]) =>
  fills.some(({ status }) => status === 'filled');

/**
 * Where the run goes once it took what the user said (and scrolled): back to the review or the
 * pause it was asked at, to the pause the user asked for, or on with the page.
 */
const afterDirectives = ({ back, pauseAsked }: State) => {
  if (back === 'review') return 'review_before_submit';
  return pauseAsked ? 'paused' : 'plan_step';
};

/** The plan's route, for the edges. */
const ROUTES = {
  act: 'guard_action',
  classify: 'classify_fields',
  draft: 'draft_answer',
  review_drafts: 'review_drafts',
  ask: 'ask_person',
  choose: 'choose_next',
  review: 'review_before_submit',
  takeover: 'takeover',
  budget: 'budget',
  await: 'await_directive',
} as const;

const chooseSchema = z.object({
  next: z.enum(['click', 'finished', 'stuck']),
  ref: z.string().optional(),
});
const answerSchema = z.object({ answer: z.string().trim().min(1).max(5_000) });

/**
 * By hand:
 *   START ─► ⏸ choose_apply_mode ─► open_job_in_browser ─► ⏸ await_manual_outcome ─► record_outcome
 *
 * With the browser agent:
 *   check_browser ─► (⏸ ask_download ─► download_browser) ─► open_page ─► snapshot_page
 *   snapshot_page ─► take_directives ─► (scroll_page) ─► plan_step
 *                                    ─► ⏸ paused ─► snapshot_page | review_before_submit
 *   ⏸ paused, ⏸ review_before_submit ─► take_directives ─► (scroll_page) ─► back to the question
 *   plan_step ─► guard_action ─► execute_action ─► verify_step ─► guard_action | snapshot_page
 *            ─► classify_fields ─► plan_step
 *            ─► draft_answer ─► plan_step        ─► ⏸ review_drafts ─► plan_step
 *            ─► ⏸ ask_person ─► plan_step        ─► choose_next ─► guard_action
 *            ─► ⏸ takeover ─► snapshot_page      ─► ⏸ budget ─► plan_step
 *            ─► ⏸ await_directive ─► snapshot_page | review_before_submit
 *            ─► ⏸ review_before_submit ─► record_outcome ─► close_browser ─► END
 *
 * Alex never clicks Submit (rule 4): the guard refuses it, and only the user says it was sent.
 */
export function buildApply({
  openJob,
  browser,
  modelFor,
  retry,
  spent,
  secrets,
  takeDirectives,
}: GraphContext) {
  const spentSoFar = () => spent?.() ?? 0;

  return (
    new StateGraph(State)
      .addNode('choose_apply_mode', ({ fill, url }: State) => {
        const agent = fill !== null && url !== null;
        const answer = answerTo({ kind: 'choose_apply_mode', agent }, ['myself', 'agent'] as const);
        if (!answer || (answer.action === 'agent' && !agent)) return {};
        // "Let's fill it together": the pace for this run, whatever the setup says.
        if (answer.action === 'agent' && answer.pace === 'together') {
          return { mode: answer.action, pace: 'together' as const };
        }
        return { mode: answer.action };
      })
      .addNode('open_job_in_browser', async ({ url }: State) => {
        if (url) {
          if (!openJob) throw new Error('Jobs cannot be opened here');
          await openJob(url);
        }
        return {};
      })
      .addNode('await_manual_outcome', ({ url }: State) => {
        const answer = answerTo({ kind: 'await_manual_outcome', url }, APPLY_OUTCOMES);
        return answer ? { outcome: answer.action } : {};
      })

      // The browser agent.
      .addNode('check_browser', async ({ fill, pace }: State) => ({
        browserReady: await needBrowser(browser).ready(),
        // Chosen at `choose_apply_mode`, or the setup's.
        pace: pace === 'together' ? pace : (fill?.pace ?? 'auto'),
      }))
      .addNode('ask_download', () => {
        const answer = answerTo({ kind: 'download_browser' }, ['download', 'myself'] as const);
        if (!answer) return {};
        return answer.action === 'myself' ? { mode: 'myself' as const } : { next: 'download' };
      })
      .addNode('download_browser', async (_: State, { signal }) => {
        await needBrowser(browser).download(signal);
        return { browserReady: true };
      })
      .addNode('open_page', async ({ pageUrl, url, uploaded, uploads }: State, config) => {
        const { signal } = config;
        const run = runOf(config);
        const open = needBrowser(browser);
        const address = pageUrl ?? url!;
        const call = openCall(address, url!);
        // A page Alex may not go to is left to the user, as one the agent was led to. It is
        // forgotten, so opening again after the takeover goes to the job's page.
        if (!call)
          return { plan: [], pageUrl: null, takeoverReason: 'domain' as const, next: 'takeover' };
        // Another job's form may be in the browser: this run goes to its own tab. Still there with
        // its page, nothing it holds is lost.
        const kept = (await takeTab(open, run, signal)) === 'kept';
        if (!kept) {
          await open.call(call, signal);
          openedIn(open, run, address);
        }
        return {
          // Time while Alex was closed or the browser was down isn't counted.
          activeSince: Date.now(),
          next: '',
          session: open.session(),
          // A page opened again has lost its uploads, and gets them again.
          uploaded: kept ? uploaded : uploaded.filter((done) => !done.startsWith(`${address}|`)),
          uploads: kept ? uploads : uploads.filter((done) => done.url !== address),
          plan: [],
        };
      })
      .addNode('snapshot_page', async ({ url, pageUrl, session, pages }: State, config) => {
        const open = needBrowser(browser);
        const run = runOf(config);
        // A new browser since the page was opened, after a restart or a crash, or another job's
        // tab in front: open it again, or go back to its tab.
        if (!holdsTab(open, session, run)) return { next: 'reopen', plan: [] };
        const page = await readPage(open, config.signal, pageUrl ?? url!);
        // The user closed this run's tab, and the page read may be another job's: not kept.
        if (!(await inFront(open, run, config.signal))) return { next: 'reopen', plan: [] };
        tabRead(open, run, page.url);
        if (!isAllowedAddress(page.url, url!))
          return { page, takeoverReason: 'domain' as const, next: 'takeover' };
        return {
          page,
          pageUrl: page.url,
          plan: [],
          ...(page.fields.length > 0 && !pages.includes(page.url)
            ? { pages: [...pages, page.url] }
            : {}),
          // "Next page" was said for the page it was said on, never a later one.
          ...(pageUrl !== null && page.url !== pageUrl ? { goOnAsked: false } : {}),
        };
      })
      .addNode('take_directives', (state: State, config) => {
        // The mailbox is read once, and what it held is saved with this step: a run that goes
        // on after a crash reads it from the state, never from the mailbox again. A directive
        // taken by a step that crashed before it was saved is lost; the user says it again.
        const runId = config.configurable?.thread_id as string | undefined;
        const taken = takeDirectives && runId ? takeDirectives(runId) : [];
        // At the review nothing is filled any more: only a scroll is used there. Anything else
        // that reached the mailbox on the way is dropped, and main tells the person so.
        const usable =
          state.back === 'review' ? taken.filter(({ kind }) => kind === 'scroll') : taken;
        const applied = applyDirectives(state, usable);
        // Taken at the review: the run goes back there, and nothing it took moves it on.
        // `next` is cleared, so a later answer the question doesn't take comes straight back.
        if (state.back === 'review')
          return { ...applied, pauseAsked: false, goOnAsked: false, next: '' };
        // Taken at the pause: still paused.
        if (state.back === 'paused') return { ...applied, pauseAsked: true, next: '' };
        return applied;
      })
      .addNode('scroll_page', async (state: State, config) => {
        const { signal } = config;
        const to = state.scrollAsked;
        const open = needBrowser(browser);
        const done = (shown: boolean) => ({ scrollAsked: null, scrolled: shown });
        // A new browser since the page was read knows none of its elements, and another job's tab
        // isn't this form: nothing to scroll.
        if (!to || !state.page || !holdsTab(open, state.session, runOf(config))) return done(false);
        if (!(await inFront(open, runOf(config), signal))) return done(false);
        const { page } = state;
        // The Submit control, found by the submit blocker's own words: brought into view, never
        // clicked, focused or pressed. With none found, the bottom of the page, where it usually is.
        const filledOnPage = filledSoFar(state.fills) || page.fields.some(({ filled }) => filled);
        const control = to === 'submit' ? submitControl(page.buttons, filledOnPage) : null;
        const call =
          to === 'submit'
            ? control
              ? scrollCall({ ref: control.ref, name: control.name })
              : scrollCall('bottom')
            : scrollCall(to);
        if (!call) return done(false);
        try {
          // An element of the page as read: only while that page is still the one open (the
          // person may have gone on by hand since, at the review). Reading changes nothing.
          if (control) {
            const now = readSnapshot(await open.call(readCall('browser_snapshot', {}), signal));
            if (now.url !== null && now.url !== page.url) return done(false);
          }
          await open.call(call, signal);
          return done(true);
        } catch (error) {
          // A scroll is never worth stopping the fill for. Stopping the run still stops it.
          if (signal.aborted) throw error;
          console.warn('Alex could not scroll the page.');
          return done(false);
        }
      })
      .addNode('paused', () => {
        const answer = answerTo({ kind: 'paused' }, ['continue', 'stop', 'direct'] as const);
        if (!answer) return {};
        // `direct`: main put what the user said in the mailbox (such as "where is Submit?"); the
        // run takes it and comes back here, still paused.
        if (answer.action === 'direct') return { back: 'paused' as const, next: 'directives' };
        // Stop ends as Stop does at a takeover: at the review, where the user decides.
        if (answer.action === 'stop')
          return { pauseAsked: false, back: null, review: 'stopped' as const, next: 'review' };
        // The page is read again first: the user may have filled fields or said more meanwhile.
        return { pauseAsked: false, back: null, next: 'snapshot', activeSince: Date.now() };
      })
      .addNode('plan_step', (state: State) => {
        // The time worked so far is saved with every plan, whichever way it goes.
        const now = Date.now();
        const workedMs =
          state.workedMs + (state.activeSince === null ? 0 : Math.max(0, now - state.activeSince));
        const step = planStep(state, workedMs / 60_000);
        // Waiting for the user to say what to fill isn't counted toward the minutes limit.
        return { ...step, workedMs, activeSince: step.next === 'await' ? null : now };
      })
      .addNode('await_directive', ({ remaining }: State) => {
        const answer = answerTo({ kind: 'await_directive', remaining }, [
          'direct',
          'continue',
          'stop',
        ] as const);
        if (!answer) return {};
        // Stop ends as Stop does at a pause: at the review, where the user decides.
        if (answer.action === 'stop') return { review: 'stopped' as const, next: 'review' };
        const now = Date.now();
        // The automatic pace fills the rest, for the rest of the run.
        if (answer.action === 'continue')
          return { pace: 'auto' as const, next: 'plan', activeSince: now };
        // `direct`: main put what the user said in the mailbox before this answer, so it never
        // passes through the interrupt, whose answers are saved with the run (rule 4g).
        // `take_directives` takes it after the page is read again, since the user may have
        // changed the page meanwhile.
        return { next: 'plan', activeSince: now };
      })
      .addNode('guard_action', (state: State) => {
        const [planned, ...rest] = state.plan;
        const setup = state.fill!;
        const page = state.page as PageState;
        if (!planned) return { next: 'snapshot' };
        if (planned.check) {
          const fill = checkFill(planned.check as Fill, {
            items: setup.items as PersonalItem[],
            answers: setup.answers,
            company: setup.company,
            language: setup.language,
            jobCountry: setup.jobCountry ?? null,
          });
          if (!fill.ok) {
            const field = page.fields.map(asAsked).find(({ label }) => label === planned.label);
            return {
              plan: [],
              fills: logged(state.fills, [
                { label: planned.label, value: '', source: planned.source, status: 'blocked' },
              ]),
              asking: {
                label: planned.label,
                type: field?.type ?? 'text',
                ...(field?.options ? { options: field.options } : {}),
                reason: 'blocked' as const,
              },
              next: 'ask',
            };
          }
        }
        const check = checkAction(planned.action, {
          jobUrl: state.url!,
          fields: page.fields,
          buttons: page.buttons,
          filledOnPage: filledSoFar(state.fills) || page.fields.some(({ filled }) => filled),
          files: setup.files,
          secrets: secrets?.() ?? [],
        });
        if (check.ok) return { next: 'execute' };
        switch (check.reason) {
          case 'submit':
            return { plan: [], review: 'final' as const, next: 'review' };
          case 'password':
            return { plan: [], takeoverReason: 'sign_in' as const, next: 'takeover' };
          case 'unknown_button':
          case 'domain':
            return {
              plan: [],
              takeoverReason:
                check.reason === 'domain' ? ('domain' as const) : ('unknown_button' as const),
              next: 'takeover',
            };
          case 'secret':
          case 'no_element':
          case 'wrong_field':
          case 'not_an_option':
          case 'no_file': {
            // Left out, and shown in the review. A key is never typed: the field stays empty
            // for the rest of the run. Anything else counts as a try, so Alex asks in the end.
            const key = questionKey(planned.label);
            const secret = check.reason === 'secret';
            return {
              plan: rest,
              ...(secret
                ? { given: { ...state.given, [key]: { value: null, source: 'user' as const } } }
                : { tries: { ...state.tries, [key]: (state.tries[key] ?? 0) + 1 } }),
              fills: logged(state.fills, [
                {
                  label: planned.label,
                  value: '',
                  source: planned.source,
                  status: secret ? 'blocked' : 'failed',
                },
              ]),
              next: rest.length > 0 ? 'guard' : 'snapshot',
            };
          }
        }
      })
      .addNode('execute_action', async (state: State, config) => {
        const { signal } = config;
        // The plan was made in a browser that is gone, or in a tab that isn't in front any more.
        if (
          !holdsTab(needBrowser(browser), state.session, runOf(config)) ||
          !(await inFront(needBrowser(browser), runOf(config), signal))
        )
          return { plan: [], next: 'reopen' };
        const [planned] = state.plan;
        const setup = state.fill!;
        const page = state.page as PageState;
        const check = checkAction(planned!.action, {
          jobUrl: state.url!,
          fields: page.fields,
          buttons: page.buttons,
          filledOnPage: filledSoFar(state.fills) || page.fields.some(({ filled }) => filled),
          files: setup.files,
          secrets: secrets?.() ?? [],
        });
        if (!check.ok) return {};
        const calls: GuardedCall[] = check.calls;
        const key = questionKey(planned!.label);
        const { action } = planned!;
        for (const call of calls) {
          if (call.tool === 'browser_click') {
            const stopped = await recheckClick(
              needBrowser(browser),
              call.args.target as string,
              planned!,
              page,
              filledSoFar(state.fills),
              signal,
            );
            if (stopped) return { plan: [], ...stopped };
          }
          try {
            await needBrowser(browser).call(call, signal);
          } catch (error) {
            // The page was drawn again since it was read, and the field has a new reference: read
            // it again. It counts as a try, so a field that never stays ends as a question.
            if (signal.aborted || !isGone(error)) throw error;
            return {
              plan: [],
              steps: state.steps + 1,
              tries: { ...state.tries, [key]: (state.tries[key] ?? 0) + 1 },
              next: 'snapshot',
            };
          }
        }
        const isValue = action.kind === 'fill' || action.kind === 'choose';
        return {
          next: 'done',
          steps: state.steps + 1,
          ...(isValue ? { tries: { ...state.tries, [key]: (state.tries[key] ?? 0) + 1 } } : {}),
          ...(action.kind === 'upload'
            ? {
                uploaded: [...state.uploaded, `${page.url}|${key}`],
                uploads: [
                  ...state.uploads.filter(
                    (done) => done.url !== page.url || done.label !== planned!.label,
                  ),
                  { url: page.url, label: planned!.label, file: action.file },
                ],
              }
            : {}),
          ...(action.kind === 'click' ? { pageUrl: page.url } : {}),
          fills:
            action.kind === 'click'
              ? state.fills
              : logged(state.fills, [
                  {
                    label: planned!.label,
                    value: planned!.shown,
                    source: planned!.source,
                    ...(planned!.via ? { via: planned!.via } : {}),
                    status: 'filled',
                  },
                ]),
        };
      })
      .addNode('verify_step', ({ plan }: State) => {
        const rest = plan.slice(1);
        return { plan: rest, next: rest.length > 0 ? 'guard' : 'snapshot' };
      })
      .addNode(
        'draft_answer',
        async (state: State, { signal }) => {
          const setup = state.fill!;
          const question = state.questions[0]!;
          // A question Alex never drafts reaches no model: an empty draft the person writes.
          if (draftRefusal(question, setup.jobCountry ?? null))
            return {
              drafted: { ...state.drafted, [questionKey(question)]: { text: '', problems: [] } },
              questions: state.questions.slice(1),
            };
          const items = setup.items as PersonalItem[];
          const details = draftDetails(items);
          const before = spentSoFar();
          const { value: input, restore } = hideForModel(
            {
              question,
              company: setup.company,
              language: setup.language,
              resume: setup.resume?.resume ?? null,
              details,
            },
            knownValues(items),
          );
          const { answer } = restore(
            await modelFor('cover_letter').ask({
              prompt: prompts.draftAnswer,
              input,
              schema: answerSchema,
              signal,
              temperature: 0.5,
              answerTokens: 700,
            }),
          );
          const facts = [...(setup.resume ? textsIn(setup.resume.resume) : []), ...details].join(
            '\n',
          );
          const problems = [
            ...checkClaims(answer.replace(NOTE, ' '), {
              resume: facts,
              job: [question, setup.company ?? ''].join('\n'),
              keywords: [],
              language: setup.language,
            }).map(({ text }) => text),
            // Alex knows nothing about the company but its name.
            ...companyClaims(answer, setup.company, setup.language),
          ];
          return {
            drafted: { ...state.drafted, [questionKey(question)]: { text: answer, problems } },
            questions: state.questions.slice(1),
            cost: state.cost + (spentSoFar() - before),
          };
        },
        { retryPolicy: retry },
      )
      .addNode(
        'classify_fields',
        async (state: State, { signal }) => {
          const setup = state.fill!;
          const page = state.page as PageState;
          const keys = state.classifying.slice(0, MAX_CLASSIFY);
          // One field per key, its section and question: the answer for it places every field
          // with the same question in the same section.
          const fields = page.fields.map(asAsked);
          const asked = keys.flatMap((key) => {
            const field = fields.find((candidate) => placementKey(candidate) === key);
            return field ? [{ key, field }] : [];
          });
          const before = spentSoFar();
          let answers: z.infer<typeof classifiedSchema> = [];
          // A key of an older run (a label alone) finds no field: nothing to ask, so no request.
          if (asked.length > 0) {
            try {
              // Labels, types, options and the page's headings only: never a value (rule 4g).
              const { value: view } = pageForModel({
                page: { url: page.url, title: page.title, outline: page.outline, elements: [] },
                fields: page.fields,
                buttons: [],
                known: knownValues(setup.items as PersonalItem[]),
              });
              const answer = await modelFor('apply').ask({
                prompt: prompts.classifyFields,
                input: {
                  page: view,
                  ask: asked.map(({ field }) => field.ref),
                  language: setup.language,
                  jobCountry: setup.jobCountry ?? null,
                },
                schema: classifyAnswerSchema,
                signal,
                temperature: 0,
                answerTokens: 100 + 40 * asked.length,
              });
              answers = answer.fields;
            } catch (error) {
              // Stopped, or worth another try by itself: as any model node. Anything else, such
              // as no model or an answer that stayed invalid after its retry, leaves every field
              // to the person, as before.
              if (signal.aborted || isPassing(error)) throw error;
            }
          }
          const classified = { ...state.classified };
          for (const key of keys) {
            const ref = asked.find((one) => one.key === key)?.field.ref;
            const answer = answers.find(({ id }) => id === ref);
            classified[key] = answer
              ? { key: answer.key, whose: answer.whose }
              : { key: null, whose: 'unsure' };
          }
          return {
            classified,
            classifying: [],
            cost: state.cost + (spentSoFar() - before),
          };
        },
        { retryPolicy: retry },
      )
      .addNode('review_drafts', ({ questions, drafted, given }: State) => {
        const drafts = questions.map((label) => ({
          label,
          text: drafted[questionKey(label)]!.text,
          problems: drafted[questionKey(label)]!.problems,
        }));
        const answer = answerTo({ kind: 'review_drafts', drafts }, ['drafts'] as const);
        if (!answer) return {};
        const next = { ...given };
        for (const label of questions) {
          const reviewed = answer.answers.find((entry) => entry.label === label);
          const text = reviewed?.text?.trim();
          next[questionKey(label)] = { value: text ? text : null, source: 'draft' };
        }
        return { given: next, questions: [], activeSince: Date.now() };
      })
      .addNode('ask_person', ({ asking, given, tries, fill, fills }: State) => {
        const field = asking!;
        const answer = answerTo(
          {
            kind: 'ask_person',
            field: {
              label: field.label,
              type: field.type,
              ...(field.options ? { options: field.options } : {}),
            },
            reason: field.reason,
            canSave: mayKeep(field.label),
          },
          ['answer', 'skip'] as const,
        );
        if (!answer) return {};
        const key = questionKey(field.label);
        const value = answer.action === 'answer' ? answer.value.trim() || null : null;
        // Something Alex never keeps, such as an ID number, never reaches the state, which is
        // saved with the run (rule 4g). Main takes it out of the answer first (`refused`).
        if (
          answer.action === 'answer' &&
          (answer.refused || (value !== null && neverKept(fill!, field.label, value, field)))
        )
          return {
            asking: { ...field, reason: 'blocked' as const },
            fills: logged(fills, [
              { label: field.label, value: '', source: 'user', status: 'blocked' },
            ]),
            activeSince: Date.now(),
          };
        return {
          given: { ...given, [key]: { value, source: 'user' as const } },
          tries: { ...tries, [key]: 0 },
          asking: null,
          activeSince: Date.now(),
        };
      })
      .addNode(
        'choose_next',
        async (state: State, { signal }) => {
          const setup = state.fill!;
          const page = state.page as PageState;
          const before = spentSoFar();
          const { value: view } = pageForModel({
            page: { url: page.url, title: page.title, outline: page.outline, elements: [] },
            fields: page.fields,
            buttons: page.buttons,
            known: knownValues(setup.items as PersonalItem[]),
          });
          const choice = await modelFor('apply').ask({
            prompt: prompts.chooseNext,
            input: { page: view },
            schema: chooseSchema,
            signal,
            temperature: 0,
            answerTokens: 200,
          });
          const cost = state.cost + (spentSoFar() - before);
          const button = page.buttons.find(({ ref, inMain }) => ref === choice.ref && inMain);
          if (choice.next === 'click' && button) {
            return {
              cost,
              plan: [
                {
                  action: { kind: 'click' as const, ref: button.ref },
                  label: button.name,
                  shown: '',
                  source: null,
                  check: null,
                },
              ],
              next: 'act',
            };
          }
          if (choice.next === 'finished')
            return { cost, review: 'finished' as const, next: 'review' };
          return { cost, takeoverReason: 'stuck' as const, next: 'takeover' };
        },
        { retryPolicy: retry },
      )
      .addNode('takeover', ({ takeoverReason, pageUrl }: State) => {
        const answer = answerTo({ kind: 'takeover', reason: takeoverReason!, url: pageUrl }, [
          'continue',
          'stop',
        ] as const);
        if (!answer) return {};
        if (answer.action === 'stop')
          return { takeoverReason: null, review: 'stopped' as const, next: 'review' };
        // The user did it in the browser: Alex reads the page again.
        return { takeoverReason: null, tries: {}, next: 'snapshot', activeSince: Date.now() };
      })
      .addNode('budget', ({ cost, fill }: State) => {
        const answer = answerTo({ kind: 'budget', spent: cost, limit: fill!.limits.maxCost }, [
          'continue',
          'stop',
        ] as const);
        if (!answer) return {};
        if (answer.action === 'stop')
          return { budgetAsked: true, review: 'stopped' as const, next: 'review' };
        return { budgetAsked: true, next: 'plan', activeSince: Date.now() };
      })
      .addNode('review_before_submit', ({ review, fills, yourself }: State) => {
        const answer = answerTo(
          { kind: 'review_before_submit', reason: review ?? 'final', fills, yourself },
          [...APPLY_OUTCOMES, 'direct'] as const,
        );
        if (!answer) return {};
        // `direct`: main put a scroll in the mailbox ("where is Submit?"). The run takes it and
        // comes back to this review; nothing else goes on, and only the user sends.
        if (answer.action === 'direct') return { back: 'review' as const, next: 'directives' };
        return { outcome: answer.action };
      })
      // What no page used is dropped with the run.
      .addNode('record_outcome', () => ({ directives: [] }))
      .addNode('close_browser', async ({ mode }: State, config) => {
        // Another job's form may still wait for the user in its own tab.
        if (mode === 'agent' && browser && forgetTab(browser, runOf(config))) await browser.close();
        return {};
      })

      // Edges.
      .addConditionalEdges(
        START,
        ({ mode, fill, url }: State) => {
          if (mode === 'myself') return 'open_job_in_browser';
          if (mode === 'agent' && fill && url) return 'check_browser';
          return 'choose_apply_mode';
        },
        ['choose_apply_mode', 'open_job_in_browser', 'check_browser'],
      )
      .addConditionalEdges(
        'choose_apply_mode',
        ({ mode }: State) => {
          if (mode === 'myself') return 'open_job_in_browser';
          if (mode === 'agent') return 'check_browser';
          return 'choose_apply_mode';
        },
        ['choose_apply_mode', 'open_job_in_browser', 'check_browser'],
      )
      .addEdge('open_job_in_browser', 'await_manual_outcome')
      .addConditionalEdges(
        'await_manual_outcome',
        ({ outcome }: State) => (outcome ? 'record_outcome' : 'await_manual_outcome'),
        ['await_manual_outcome', 'record_outcome'],
      )
      .addConditionalEdges(
        'check_browser',
        ({ browserReady }: State) => (browserReady ? 'open_page' : 'ask_download'),
        ['open_page', 'ask_download'],
      )
      .addConditionalEdges(
        'ask_download',
        ({ mode, next }: State) => {
          if (mode === 'myself') return 'open_job_in_browser';
          return next === 'download' ? 'download_browser' : 'ask_download';
        },
        ['open_job_in_browser', 'download_browser', 'ask_download'],
      )
      .addEdge('download_browser', 'open_page')
      .addConditionalEdges(
        'open_page',
        ({ next }: State) => (next === 'takeover' ? 'takeover' : 'snapshot_page'),
        ['takeover', 'snapshot_page'],
      )
      .addConditionalEdges(
        'snapshot_page',
        ({ next }: State) =>
          next === 'takeover' ? 'takeover' : next === 'reopen' ? 'open_page' : 'take_directives',
        ['takeover', 'open_page', 'take_directives'],
      )
      .addConditionalEdges(
        'take_directives',
        (state: State) => (state.scrollAsked ? 'scroll_page' : afterDirectives(state)),
        ['scroll_page', 'review_before_submit', 'paused', 'plan_step'],
      )
      .addConditionalEdges('scroll_page', afterDirectives, [
        'review_before_submit',
        'paused',
        'plan_step',
      ])
      .addConditionalEdges(
        'paused',
        ({ pauseAsked, next }: State) => {
          if (next === 'directives') return 'take_directives';
          if (pauseAsked) return 'paused';
          return next === 'review' ? 'review_before_submit' : 'snapshot_page';
        },
        ['take_directives', 'paused', 'review_before_submit', 'snapshot_page'],
      )
      .addConditionalEdges('plan_step', ({ next }: State) => ROUTES[next as keyof typeof ROUTES], [
        ...new Set(Object.values(ROUTES)),
      ])
      .addConditionalEdges(
        'await_directive',
        ({ next }: State) => {
          if (next === 'await') return 'await_directive';
          return next === 'review' ? 'review_before_submit' : 'snapshot_page';
        },
        ['await_directive', 'review_before_submit', 'snapshot_page'],
      )
      .addConditionalEdges(
        'guard_action',
        ({ next }: State) =>
          ({
            execute: 'execute_action',
            guard: 'guard_action',
            snapshot: 'snapshot_page',
            ask: 'ask_person',
            review: 'review_before_submit',
            takeover: 'takeover',
          })[next] ?? 'snapshot_page',
        [
          'execute_action',
          'guard_action',
          'snapshot_page',
          'ask_person',
          'review_before_submit',
          'takeover',
        ],
      )
      .addConditionalEdges(
        'execute_action',
        ({ next }: State) =>
          next === 'review'
            ? 'review_before_submit'
            : next === 'takeover'
              ? 'takeover'
              : next === 'reopen'
                ? 'open_page'
                : next === 'snapshot'
                  ? 'snapshot_page'
                  : 'verify_step',
        ['review_before_submit', 'takeover', 'open_page', 'snapshot_page', 'verify_step'],
      )
      .addConditionalEdges(
        'verify_step',
        ({ next }: State) => (next === 'guard' ? 'guard_action' : 'snapshot_page'),
        ['guard_action', 'snapshot_page'],
      )
      .addEdge('classify_fields', 'plan_step')
      .addConditionalEdges(
        'draft_answer',
        ({ questions }: State) => (questions.length > 0 ? 'draft_answer' : 'plan_step'),
        ['draft_answer', 'plan_step'],
      )
      .addConditionalEdges(
        'review_drafts',
        ({ questions }: State) => (questions.length > 0 ? 'review_drafts' : 'plan_step'),
        ['review_drafts', 'plan_step'],
      )
      .addConditionalEdges(
        'ask_person',
        ({ asking }: State) => (asking ? 'ask_person' : 'plan_step'),
        ['ask_person', 'plan_step'],
      )
      .addConditionalEdges(
        'choose_next',
        ({ next }: State) =>
          next === 'act' ? 'guard_action' : next === 'review' ? 'review_before_submit' : 'takeover',
        ['guard_action', 'review_before_submit', 'takeover'],
      )
      .addConditionalEdges(
        'takeover',
        ({ next, takeoverReason }: State) => {
          if (takeoverReason) return 'takeover';
          return next === 'review' ? 'review_before_submit' : 'snapshot_page';
        },
        ['takeover', 'review_before_submit', 'snapshot_page'],
      )
      .addConditionalEdges(
        'budget',
        ({ budgetAsked, next }: State) => {
          if (!budgetAsked) return 'budget';
          return next === 'review' ? 'review_before_submit' : 'plan_step';
        },
        ['budget', 'review_before_submit', 'plan_step'],
      )
      .addConditionalEdges(
        'review_before_submit',
        ({ outcome, next }: State) => {
          if (outcome) return 'record_outcome';
          return next === 'directives' ? 'take_directives' : 'review_before_submit';
        },
        ['review_before_submit', 'record_outcome', 'take_directives'],
      )
      .addEdge('record_outcome', 'close_browser')
      .addEdge('close_browser', END)
  );
}

export type { FillSetup };
