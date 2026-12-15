import type { FitLevel, RequirementCheck, ResumeFit, ResumeForRun } from '@shared/application';
import { factsOf, textsIn } from './truth';

/** What a model said about one resume, before it is checked. */
export interface Assessment {
  resumeId: string;
  requirements: RequirementCheck[];
  transferable: string[];
}

/**
 * Licenses, certifications and clearances, which nobody gets on the job. Small models don't always
 * flag them, so these words count too. Degrees are left to the model: many postings take
 * experience instead.
 */
const HARD = new RegExp(
  [
    '(?<![\\p{L}])(?:licen[cs]e[ds]?|licensure|certified|certification|clearance|cdl)(?![\\p{L}])',
    '(?<![\\p{L}])(?:licencia|colegiad[oa]|cédula profesional|licença|habilitação|permis|habilitation|approbation|führerschein|zulassung|lisensi|sertifikasi|giấy phép|chứng chỉ hành nghề|лицензи[яи]|водительск\\p{L}+ прав\\p{L}*|допуск)(?![\\p{L}])',
    '免許|執照|执照|资格证|رخصة|ترخيص|लाइसेंस|अनुज्ञप्ति|লাইসেন্স|లైసెన్స్|لائسنس',
  ].join('|'),
  'iu',
);

export const isHard = (requirement: string): boolean => HARD.test(requirement);

const WEIGHT = { must: 3, nice: 1 };
const CREDIT = { yes: 1, partly: 0.5, no: 0 };

function levelOf(score: number, requirements: RequirementCheck[]): FitLevel {
  if (requirements.some(({ must, hard, met }) => must && hard && met === 'no')) return 'mismatch';
  if (score >= 70) return 'strong';
  return score >= 40 ? 'partial' : 'weak';
}

/**
 * Decides how well a resume fits, from what the model found. Plain code: whatever the model
 * claims has to be in the resume, and the score and level are worked out here.
 */
export function judgeFit(assessment: Assessment, resume: ResumeForRun): ResumeFit {
  const { hasPassage } = factsOf(textsIn(resume.resume).join('\n'));
  const shown = (text: string) => text.trim() !== '' && hasPassage(text);
  const requirements = assessment.requirements.map((check) => {
    const hard = check.must && (check.hard || isHard(check.requirement));
    // Without words from the resume that show it, it isn't met.
    return shown(check.evidence)
      ? { ...check, hard }
      : { ...check, hard, met: 'no' as const, evidence: '' };
  });
  const transferable = assessment.transferable.filter(shown);
  if (requirements.length === 0) {
    return {
      resumeId: assessment.resumeId,
      fit: 'unknown',
      score: null,
      requirements,
      transferable,
    };
  }
  let total = 0;
  let earned = 0;
  for (const { must, met } of requirements) {
    const weight = must ? WEIGHT.must : WEIGHT.nice;
    total += weight;
    earned += weight * CREDIT[met];
  }
  const score = Math.round((100 * earned) / total);
  return {
    resumeId: assessment.resumeId,
    fit: levelOf(score, requirements),
    score,
    requirements,
    transferable,
  };
}

/** The resume to start from: one that has what is required, then the highest score. */
export function bestFit(fits: ResumeFit[]): ResumeFit | null {
  const rank = ({ fit, score }: ResumeFit) => (fit === 'mismatch' ? 0 : 1000) + (score ?? -1);
  return fits.reduce<ResumeFit | null>(
    (best, fit) => (best === null || rank(fit) > rank(best) ? fit : best),
    null,
  );
}
