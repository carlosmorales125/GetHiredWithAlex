import { knownValueSchema, type KnownValue } from '@shared/personal';
import { interrupt } from '@langchain/langgraph';
import { z } from 'zod';
import {
  requirementCheckSchema,
  resumeFitSchema,
  resumeForRunSchema,
  runAnswerSchema,
  type ApplicationQuestion,
  type ResumeFit,
  type ResumeForRun,
} from '@shared/application';
import type { Job } from '@shared/job';
import { bestFit, judgeFit, type Assessment } from '../../guards/fit';
import { hideForModel } from '../../guards/private-details';
import { prompts } from '../../prompts';
import type { GraphContext } from '../context';

const assessmentSchema = z.object({
  resumeId: z.string(),
  requirements: z.array(requirementCheckSchema),
  transferable: z.array(z.string()),
});

/** The parts of the application state that the fit check uses. */
export const fitFields = {
  resumes: z.array(resumeForRunSchema).default([]),
  /** Values from Your details that no model may see. */
  known: z.array(knownValueSchema).default([]),
  /** What the model found, one resume at a time, so a restart doesn't ask again. */
  assessments: z.array(assessmentSchema).default([]),
  fits: z.array(resumeFitSchema).default([]),
  resumeId: z.string().nullable().default(null),
  declined: z.boolean().default(false),
};

interface FitState {
  job: Job | null;
  resumes: ResumeForRun[];
  known: KnownValue[];
  assessments: Assessment[];
  fits: ResumeFit[];
  resumeId: string | null;
  declined: boolean;
}

/** What the model answers. The requirements themselves are taken from the posting. */
const answerSchema = z.object({
  requirements: z
    .array(
      z.object({
        number: z.number().int(),
        met: z.enum(['yes', 'partly', 'no']),
        evidence: z.string().max(1_000).default(''),
        hard: z.boolean().default(false),
      }),
    )
    .max(200),
  transferable: z.array(z.string().max(500)).max(10).default([]),
});

const requirementsOf = ({ requirementsMust, requirementsNice }: Job) => [
  ...requirementsMust.map((text) => ({ text, must: true })),
  ...requirementsNice.map((text) => ({ text, must: false })),
];

/** Compares the next resume with the job's requirements. One model request per resume. */
export function assessFit({ modelFor }: GraphContext) {
  return async (
    { job, resumes, known, assessments }: FitState,
    { signal }: { signal?: AbortSignal },
  ): Promise<Partial<FitState>> => {
    const resume = resumes.find(({ id }) => !assessments.some((done) => done.resumeId === id))!;
    const listed = requirementsOf(job!);
    const assessment: Assessment = { resumeId: resume.id, requirements: [], transferable: [] };
    if (listed.length > 0) {
      const { value: hidden, restore } = hideForModel(resume.resume, known);
      const answer = await modelFor('resume').ask({
        prompt: prompts.assessFit,
        input: {
          requirements: listed.map(({ text, must }, index) => ({
            number: index + 1,
            text,
            kind: must ? 'must' : 'nice',
          })),
          resume: hidden,
        },
        schema: answerSchema,
        signal: signal!,
        temperature: 0,
        answerTokens: listed.length * 80 + 300,
      });
      const said = restore(answer);
      assessment.requirements = listed.map(({ text, must }, index) => {
        const found = said.requirements.find(({ number }) => number === index + 1);
        return {
          requirement: text,
          must,
          hard: found?.hard ?? false,
          met: found?.met ?? 'no',
          evidence: found?.evidence ?? '',
        };
      });
      assessment.transferable = said.transferable;
    }
    return { assessments: [...assessments, assessment] };
  };
}

export const allAssessed = ({ resumes, assessments }: FitState) =>
  assessments.length >= resumes.length;

/** Plain code: checks what the model found against each resume, and scores it. */
export const judge = ({ resumes, assessments }: FitState): Partial<FitState> => ({
  fits: assessments.map((assessment) =>
    judgeFit(
      assessment,
      resumes.find(({ id }) => id === assessment.resumeId)!,
    ),
  ),
});

/** Asks only when no resume has what the job requires. A weak fit is shown later, not asked. */
export const needsUser = ({ fits }: FitState) => fits.every(({ fit }) => fit === 'mismatch');

/** Asks the user what to do about a job that no resume fits. Nothing may come before this. */
export const fitCheck = ({ fits }: FitState): Partial<FitState> => {
  const question: ApplicationQuestion = { kind: 'fit_check', fits };
  const answer = runAnswerSchema.parse(interrupt(question));
  switch (answer.action) {
    case 'continue':
      return { resumeId: answer.resumeId };
    case 'reassess':
      return { resumes: answer.resumes, assessments: [], fits: [], resumeId: null };
    case 'decline':
      return { declined: true };
    case 'approve':
    case 'rewrite':
    case 'switch':
    case 'style':
      // Answers to another question change nothing here.
      return {};
  }
};

/** Where to go after the user answered. */
export const afterFitCheck = ({ declined, assessments }: FitState) => {
  if (declined) return 'end';
  return assessments.length === 0 ? 'assess_fit' : 'select_resumes';
};

/** The resume to start from: the user's choice, or the one that fits best. */
export const selectResumes = ({ fits, resumes, resumeId }: FitState): Partial<FitState> => ({
  resumeId: resumes.some(({ id }) => id === resumeId)
    ? resumeId
    : (bestFit(fits)?.resumeId ?? resumes[0]!.id),
});
