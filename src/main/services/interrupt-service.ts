import { createHash } from 'node:crypto';
import {
  applicationAnswerSchema,
  applicationQuestionSchema,
  type ApplicationAnswer,
  type RewrittenSection,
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
  /** The user's letter styles, to write the letter again in one of them at the review. */
  styles?: () => { id: string; name: string | null }[];
};

/** The built-in letter style, as a choice: it has no id of its own. */
export const BUILT_IN_STYLE = 'built-in';

/** More than the option's value: the part of the resume to write again. */
export interface AnswerDetails {
  section?: RewrittenSection;
}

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
  styles: () => { id: string; name: string | null }[],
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
    case 'review_documents': {
      // Numbered as Settings lists them: the user's styles, then the built-in one.
      const choices = [...styles(), { id: BUILT_IN_STYLE, name: null }];
      return [
        o('approve'),
        o('rewrite_resume', 'text'),
        o('rewrite_letter', 'text'),
        { ...o('switch_style', 'style'), choices },
      ];
    }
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
    details: AnswerDetails = {},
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
    if (optionId === 'switch_style' && !chosen.choices?.some(({ id }) => id === value)) {
      return 'not_offered';
    }
    const answer = this.map(pending, optionId, value, details);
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
    { section }: AnswerDetails,
  ): ApplicationAnswer | ApplyAnswer | null {
    // The documents as last saved: the user's own changes count as true, as on screen.
    const latest = () => {
      const versions = this.options.applications.documents(pending.applicationId);
      const resume = versions.findLast((version) => version.kind === 'resume');
      const letter = versions.findLast((version) => version.kind === 'letter');
      return {
        resume: resume?.kind === 'resume' ? resume.content : undefined,
        letter: letter?.kind === 'letter' ? letter.content : undefined,
      };
    };
    const saved = () => {
      const { resume, letter } = latest();
      return { ...(resume ? { resume } : {}), ...(letter ? { letter } : {}) };
    };
    switch (id) {
      case 'continue':
        return pending.graph === 'application' && value
          ? { action: 'continue', resumeId: value }
          : { action: 'continue' };
      case 'style':
        return { action: 'style', styleId: value ? value : null };
      case 'rewrite_resume':
        return {
          action: 'rewrite',
          part: 'resume',
          wish: value ?? '',
          ...(section ? { section } : {}),
          ...saved(),
        };
      case 'rewrite_letter':
        return { action: 'rewrite', part: 'letter', wish: value ?? '', ...saved() };
      case 'switch_style': {
        // A new style writes only the letter: the resume goes on as the user left it.
        const { resume } = latest();
        return {
          action: 'switch',
          styleId: value === BUILT_IN_STYLE ? null : (value ?? null),
          ...(resume ? { resume } : {}),
        };
      }
      case 'approve': {
        const { resume, letter } = latest();
        if (!resume || !letter) return null;
        return { action: 'approve', resume, letter };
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
      options: optionsFor(
        question,
        this.options.resumeName ?? (() => null),
        this.options.styles ?? (() => []),
      ),
      ...(question.kind === 'ask_person' && !question.canSave ? { sensitive: true } : {}),
      question,
    };
  }
}
