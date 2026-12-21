import { createHash } from 'node:crypto';
import {
  applicationAnswerSchema,
  applicationQuestionSchema,
  type ApplicationAnswer,
} from '../../shared/application';
import { applyAnswerSchema, applyQuestionSchema, type ApplyAnswer } from '../../shared/apply';
import type { RunView } from '../../shared/harness';
import type {
  InterruptAnswerResult,
  InterruptNeeds,
  InterruptOption,
  PendingInterrupt,
} from '../../shared/interrupts';
import type { ApplicationService } from './application-service';
import type { ApplyService } from './apply-service';

type Options = {
  runs: { list(): RunView[] };
  applications: Pick<ApplicationService, 'answer' | 'documents'>;
  apply: Pick<ApplyService, 'answer'>;
  /** A resume's name, so a request may pick one by it. */
  resumeName?: (id: string) => string | null;
};

const option = (kind: string, id: string, needsValue?: InterruptNeeds): InterruptOption => ({
  id,
  label: `interrupts.${kind}.${id}`,
  ...(needsValue ? { needsValue } : {}),
});

/**
 * Never `submitted`, for any kind (voice rule V-1): only the on-screen buttons send an
 * application. `review_drafts` and `review_before_submit` are reviewed on screen.
 */
function optionsFor(
  question: PendingInterrupt['question'],
  resumeName: (id: string) => string | null,
): InterruptOption[] {
  const o = (id: string, needs?: InterruptNeeds) => option(question.kind, id, needs);
  switch (question.kind) {
    case 'fit_check': {
      const choices = question.fits.map(({ resumeId }) => ({
        id: resumeId,
        name: resumeName(resumeId),
      }));
      return [{ ...o('continue', 'resume'), choices }, o('reassess'), o('decline')];
    }
    case 'review_documents':
      return [o('approve'), o('rewrite_resume', 'text'), o('rewrite_letter', 'text')];
    case 'choose_letter_style':
      return [
        { ...o('style', 'style'), choices: question.styles.map(({ id, name }) => ({ id, name })) },
      ];
    case 'choose_apply_mode':
      return question.agent ? [o('myself'), o('agent')] : [o('myself')];
    case 'download_browser':
      return [o('download'), o('myself')];
    case 'ask_person':
      return [o('answer', 'text'), o('skip')];
    case 'takeover':
    case 'budget':
    case 'paused':
      return [o('continue'), o('stop')];
    // Directives themselves come from commands, never from this list.
    case 'await_directive':
      return [o('continue'), o('stop')];
    case 'await_manual_outcome':
      return [o('not_now')];
    case 'review_drafts':
    case 'review_before_submit':
      return [];
  }
}

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

const keyOf = (question: unknown): string =>
  createHash('sha256').update(stable(question)).digest('hex').slice(0, 16);

/** The one place that lists Alex's pending question for an application and answers it. */
export class InterruptService {
  constructor(private readonly options: Options) {}

  pending(applicationId: string): PendingInterrupt | null {
    const view = this.options.runs.list().find((run) => run.id === applicationId);
    return view ? this.of(view) : null;
  }

  all(): PendingInterrupt[] {
    return this.options.runs.list().flatMap((view) => this.of(view) ?? []);
  }

  async answer(
    applicationId: string,
    key: string,
    optionId: string,
    value?: string,
  ): Promise<InterruptAnswerResult> {
    const pending = this.pending(applicationId);
    if (!pending) return 'gone';
    if (pending.key !== key) return 'changed';
    // `submitted` is never offered, so it is never found here.
    const chosen = pending.options.find(({ id }) => id === optionId);
    if (!chosen) return 'not_offered';
    if (chosen.needsValue === 'resume' || chosen.needsValue === 'text') {
      if (!value) return 'not_offered';
    }
    if (chosen.needsValue === 'style' && value === undefined) return 'not_offered';
    if (
      pending.question.kind === 'fit_check' &&
      optionId === 'continue' &&
      !pending.question.fits.some(({ resumeId }) => resumeId === value)
    ) {
      return 'not_offered';
    }
    const answer = this.map(pending, optionId, value);
    if (!answer) return 'not_offered';
    // Checked here, so a bad value (a wish that is too long) never reaches a service.
    const checked =
      pending.graph === 'application'
        ? applicationAnswerSchema.safeParse(answer)
        : applyAnswerSchema.safeParse(answer);
    if (!checked.success) return 'not_offered';
    const taken =
      pending.graph === 'application'
        ? await this.options.applications.answer(applicationId, checked.data as ApplicationAnswer)
        : await this.options.apply.answer(applicationId, checked.data as ApplyAnswer);
    return taken ? 'ok' : 'gone';
  }

  private map(
    pending: PendingInterrupt,
    id: string,
    value: string | undefined,
  ): ApplicationAnswer | ApplyAnswer | null {
    switch (id) {
      case 'continue':
        return pending.graph === 'application' && value
          ? { action: 'continue', resumeId: value }
          : { action: 'continue' };
      case 'style':
        return { action: 'style', styleId: value ? value : null };
      case 'rewrite_resume':
        return { action: 'rewrite', part: 'resume', wish: value ?? '' };
      case 'rewrite_letter':
        return { action: 'rewrite', part: 'letter', wish: value ?? '' };
      case 'approve': {
        const versions = this.options.applications.documents(pending.applicationId);
        const resume = versions.findLast((version) => version.kind === 'resume');
        const letter = versions.findLast((version) => version.kind === 'letter');
        if (resume?.kind !== 'resume' || letter?.kind !== 'letter') return null;
        return { action: 'approve', resume: resume.content, letter: letter.content };
      }
      case 'answer':
        return { action: 'answer', value: value ?? '', save: null };
      case 'reassess':
      case 'decline':
      case 'myself':
      case 'agent':
      case 'download':
      case 'not_now':
      case 'stop':
      case 'skip':
        return { action: id };
      default:
        return null;
    }
  }

  private of(view: RunView): PendingInterrupt | null {
    if (view.status !== 'question') return null;
    if (view.graph === 'application') {
      const parsed = applicationQuestionSchema.safeParse(view.question);
      if (!parsed.success) return null;
      return this.build(view.id, 'application', parsed.data);
    }
    if (view.graph === 'apply') {
      const parsed = applyQuestionSchema.safeParse(view.question);
      if (!parsed.success) return null;
      return this.build(view.id, 'apply', parsed.data);
    }
    return null;
  }

  private build(
    applicationId: string,
    graph: 'application' | 'apply',
    question: PendingInterrupt['question'],
  ): PendingInterrupt {
    return {
      applicationId,
      graph,
      kind: question.kind,
      key: keyOf(question),
      options: optionsFor(question, this.options.resumeName ?? (() => null)),
      ...(question.kind === 'ask_person' && !question.canSave ? { sensitive: true } : {}),
      question,
    };
  }
}
