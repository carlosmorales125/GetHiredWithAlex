import type { KnownValue } from '@shared/personal';
import { interrupt } from '@langchain/langgraph';
import { z } from 'zod';
import {
  claimSchema,
  letterSchema,
  REWRITTEN_SECTIONS,
  runAnswerSchema,
  tailoredResumeSchema,
  type ApplicationQuestion,
  type ClaimProblem,
  type Letter,
  type ResumeForRun,
  type RewrittenSection,
  type TailoredResume,
} from '@shared/application';
import type { Job } from '@shared/job';
import { checkLetter, letterNotIn } from '../../guards/letter';
import { hideForModel } from '../../guards/private-details';
import {
  assemble,
  checkTailored,
  entriesOf,
  resumeNotIn,
  tailoredAnswerSchema,
} from '../../guards/tailored';
import { prompts } from '../../prompts';
import { estimateTokens } from '../../tokens';
import { knownStyle, styleForModel, styleOf, type LetterStyleState } from './letter-style';
import type { GraphContext } from '../context';
import { languageForModel } from '@shared/languages';

/** One first try and up to two to fix what the checks found. */
export const MAX_ATTEMPTS = 3;

const draftResumeSchema = z.object({
  resume: tailoredResumeSchema,
  changes: z.array(z.string()),
  gaps: z.array(z.string()),
  problems: z.array(claimSchema),
});
const draftLetterSchema = z.object({ letter: letterSchema, problems: z.array(claimSchema) });
const wishSchema = z.object({
  part: z.enum(['resume', 'letter']),
  section: z.enum(REWRITTEN_SECTIONS).optional(),
  text: z.string(),
});

/** The parts of the application state for writing the documents. */
export const documentFields = {
  /** The latest try, with what the checks found in it. */
  draftResume: draftResumeSchema.nullable().default(null),
  resumeAttempts: z.number().default(0),
  /** The best try so far: the one with the fewest problems. */
  tailored: tailoredResumeSchema.nullable().default(null),
  changes: z.array(z.string()).default([]),
  gaps: z.array(z.string()).default([]),
  resumeProblems: z.array(claimSchema).default([]),
  draftLetter: draftLetterSchema.nullable().default(null),
  letterAttempts: z.number().default(0),
  letter: letterSchema.nullable().default(null),
  letterProblems: z.array(claimSchema).default([]),
  /** What the user asked to change, and the version they asked about. */
  wish: wishSchema.nullable().default(null),
  rewriteFrom: tailoredResumeSchema.nullable().default(null),
  letterFrom: letterSchema.nullable().default(null),
  round: z.number().default(0),
  approved: z.boolean().default(false),
};

interface DocumentState extends LetterStyleState {
  job: Job | null;
  language: string;
  resumes: ResumeForRun[];
  known: KnownValue[];
  resumeId: string | null;
  draftResume: z.infer<typeof draftResumeSchema> | null;
  resumeAttempts: number;
  tailored: TailoredResume | null;
  changes: string[];
  gaps: string[];
  resumeProblems: ClaimProblem[];
  draftLetter: z.infer<typeof draftLetterSchema> | null;
  letterAttempts: number;
  letter: Letter | null;
  letterProblems: ClaimProblem[];
  wish: { part: 'resume' | 'letter'; section?: RewrittenSection | undefined; text: string } | null;
  rewriteFrom: TailoredResume | null;
  letterFrom: Letter | null;
  round: number;
  approved: boolean;
}
type Update = Partial<DocumentState>;

const baseOf = ({ resumes, resumeId }: DocumentState) =>
  resumes.find(({ id }) => id === resumeId)!.resume;

/** What the model needs to know about the job. */
const aboutJob = (job: Job) => ({
  title: job.title,
  company: job.company,
  responsibilities: job.responsibilities,
  requirementsMust: job.requirementsMust,
  requirementsNice: job.requirementsNice,
  keywords: job.keywords,
});

const texts = (problems: ClaimProblem[]) => problems.map(({ text }) => text);

/** What the model hears about its last try: facts it made up, and a wrong language by name. */
function retryHints(problems: ClaimProblem[], language: string) {
  const claims = problems.filter(({ kind }) => kind !== 'language');
  return {
    ...(claims.length > 0 ? { notBackedUp: texts(claims) } : {}),
    ...(claims.length < problems.length ? { rewriteIn: languageForModel(language) } : {}),
  };
}

/** Rewrites the base resume for this job. Facts are copied from it by code. */
export function tailorResume({ modelFor }: GraphContext) {
  return async (state: DocumentState, { signal }: { signal?: AbortSignal }): Promise<Update> => {
    const { job, language, wish, rewriteFrom, draftResume, resumeAttempts, known } = state;
    const base = baseOf(state);
    const forResume = wish?.part === 'resume' ? wish : null;
    // Everything in the request is hidden at once, with one way back for the answer.
    const { value: input, restore } = hideForModel(
      {
        job: aboutJob(job!),
        language: languageForModel(language),
        resume: entriesOf(base),
        ...(resumeAttempts > 0 && draftResume ? retryHints(draftResume.problems, language) : {}),
        ...(forResume
          ? {
              wish: forResume.text,
              ...(forResume.section ? { section: forResume.section } : {}),
            }
          : {}),
      },
      known,
    );
    const answer = restore(
      await modelFor('resume').ask({
        prompt: prompts.tailorResume,
        input,
        schema: tailoredAnswerSchema,
        signal: signal!,
        temperature: 0.3,
        answerTokens: Math.ceil(estimateTokens(JSON.stringify(input.resume)) * 1.2) + 800,
      }),
    );
    const only =
      forResume?.section && rewriteFrom
        ? { previous: rewriteFrom, section: forResume.section }
        : undefined;
    const { resume: written, unknown } = assemble(base, answer, only);
    const problems: ClaimProblem[] = unknown.map((id) => ({ kind: 'entry', text: id }));
    return {
      draftResume: { resume: written, changes: answer.changes, gaps: answer.gaps, problems },
      resumeAttempts: resumeAttempts + 1,
    };
  };
}

/** Plain code: what the new resume claims that the base resume doesn't show. Keeps the best try. */
export const checkResumeTruth = (state: DocumentState): Update => {
  const draft = state.draftResume!;
  const problems = [
    ...draft.problems.filter(({ kind }) => kind === 'entry'),
    ...checkTailored(draft.resume, baseOf(state), state.job!, state.language),
  ];
  const better = state.tailored === null || problems.length <= state.resumeProblems.length;
  return {
    draftResume: { ...draft, problems },
    ...(better
      ? {
          tailored: draft.resume,
          changes: draft.changes,
          gaps: draft.gaps,
          resumeProblems: problems,
        }
      : {}),
  };
};

export const afterResumeCheck = (state: DocumentState) => {
  if (state.draftResume!.problems.length > 0 && state.resumeAttempts < MAX_ATTEMPTS) {
    return 'tailor_resume';
  }
  return state.letter ? 'review_documents' : 'pick_letter_style';
};

/** Writes the cover letter from the tailored resume. */
export function writeCoverLetter({ modelFor }: GraphContext) {
  return async (state: DocumentState, { signal }: { signal?: AbortSignal }): Promise<Update> => {
    const { job, language, wish, letterFrom, draftLetter, letterAttempts, tailored, known } = state;
    const forLetter = wish?.part === 'letter' ? wish : null;
    // The earlier letter and the wish can hold the user's details too.
    const { value: input, restore } = hideForModel(
      {
        job: aboutJob(job!),
        language: languageForModel(language),
        resume: tailored!,
        style: styleForModel(styleOf(state), language),
        ...(letterAttempts > 0 && draftLetter ? retryHints(draftLetter.problems, language) : {}),
        ...(forLetter
          ? { wish: forLetter.text, ...(letterFrom ? { previous: letterFrom } : {}) }
          : {}),
      },
      known,
    );
    const letter = restore(
      await modelFor('cover_letter').ask({
        prompt: prompts.writeLetter,
        input,
        schema: letterSchema,
        signal: signal!,
        temperature: 0.6,
        answerTokens: 1_200,
      }),
    );
    return { draftLetter: { letter, problems: [] }, letterAttempts: letterAttempts + 1 };
  };
}

/** Plain code: what the letter claims that the resume and the posting don't back up. */
export const checkLetterTruth = (state: DocumentState): Update => {
  const draft = state.draftLetter!;
  const problems = checkLetter(
    draft.letter,
    baseOf(state),
    state.job!,
    state.language,
    state.letterSamples,
  );
  const better = state.letter === null || problems.length <= state.letterProblems.length;
  return {
    draftLetter: { ...draft, problems },
    ...(better ? { letter: draft.letter, letterProblems: problems } : {}),
  };
};

export const afterLetterCheck = (state: DocumentState) =>
  state.draftLetter!.problems.length > 0 && state.letterAttempts < MAX_ATTEMPTS
    ? 'write_cover_letter'
    : 'review_documents';

/** The user reads both documents. Nothing may come before this, and no file exists yet. */
export const reviewDocuments = (state: DocumentState): Update => {
  const question: ApplicationQuestion = {
    kind: 'review_documents',
    round: state.round,
    resumeId: state.resumeId!,
    language: state.language,
    resume: state.tailored!,
    letter: state.letter!,
    changes: state.changes,
    gaps: state.gaps,
    resumeProblems: state.resumeProblems,
    letterProblems: state.letterProblems,
    letterStyleId: state.letterStyleId,
    styleReason: state.styleReason,
  };
  const answer = runAnswerSchema.parse(interrupt(question));
  if (answer.action === 'approve') {
    return { approved: true, tailored: answer.resume, letter: answer.letter, wish: null };
  }
  if (answer.action === 'switch') {
    const resumeId = answer.resumeId ?? state.resumeId!;
    const styleId = answer.styleId === undefined ? state.letterStyleId : answer.styleId;
    // Only resumes and styles the run started with: nothing else reaches this application.
    if (!state.resumes.some(({ id }) => id === resumeId) || !knownStyle(state, styleId)) {
      return { wish: null };
    }
    const style =
      styleId === state.letterStyleId ? {} : { letterStyleId: styleId, styleReason: null };
    const language = answer.language ?? state.language;
    if (resumeId === state.resumeId && language === state.language) {
      // Only the style changed: the resume stays as the user left it.
      const resume = answer.resume ?? state.tailored!;
      return {
        ...style,
        wish: null,
        round: state.round + 1,
        tailored: resume,
        resumeProblems: stillIn(resume, state.resumeProblems, (language) =>
          resumeNotIn(resume, baseOf(state), language),
        ),
        letter: null,
        letterProblems: [],
        letterAttempts: 0,
        letterFrom: null,
      };
    }
    return { ...style, resumeId, language, wish: null, round: state.round + 1, ...afresh };
  }
  if (answer.action !== 'rewrite') return { wish: null };
  const wish = { part: answer.part, section: answer.section, text: answer.wish };
  const resume = answer.resume ?? state.tailored!;
  const letter = answer.letter ?? state.letter!;
  const next = { wish, round: state.round + 1 };
  return answer.part === 'resume'
    ? {
        ...next,
        rewriteFrom: resume,
        tailored: null,
        resumeProblems: [],
        resumeAttempts: 0,
        letter,
        letterProblems: stillIn(letter, state.letterProblems, (language) =>
          letterNotIn(letter, language),
        ),
      }
    : {
        ...next,
        letterFrom: letter,
        letter: null,
        letterProblems: [],
        letterAttempts: 0,
        tailored: resume,
        resumeProblems: stillIn(resume, state.resumeProblems, (language) =>
          resumeNotIn(resume, baseOf(state), language),
        ),
      };
};

/** Neither document written yet. */
const afresh = {
  tailored: null,
  changes: [],
  gaps: [],
  resumeProblems: [],
  resumeAttempts: 0,
  rewriteFrom: null,
  letter: null,
  letterProblems: [],
  letterAttempts: 0,
  letterFrom: null,
} satisfies Update;

/**
 * The problems the user hasn't taken out of the text. A wrong language is checked again, since
 * its text is the language's code, not words in the document.
 */
const stillIn = (
  document: unknown,
  problems: ClaimProblem[],
  notIn: (language: string) => boolean,
) => {
  const text = JSON.stringify(document);
  return problems.filter((problem) =>
    problem.kind === 'language' ? notIn(problem.text) : text.includes(problem.text),
  );
};

/** Writes what is missing, or asks again. */
export const afterReview = ({ approved, tailored, letter }: DocumentState) => {
  if (approved) return 'end';
  if (!tailored) return 'tailor_resume';
  return letter ? 'review_documents' : 'pick_letter_style';
};
