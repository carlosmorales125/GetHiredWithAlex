import type { Job } from '@shared/job';
import { factsOf } from './truth';

function languageCode(given: string): string {
  try {
    const [code = ''] = Intl.getCanonicalLocales(given.trim());
    return new Intl.DisplayNames('en', { type: 'language', fallback: 'none' }).of(code) ? code : '';
  } catch {
    return '';
  }
}

/** Removes whatever the posting doesn't say. People are measured against this, so it has to be true. */
export function keepStated(job: Job, posting: string): Job {
  const { hasFact, hasPassage } = factsOf(posting);
  const fact = (text: string) => (hasFact(text) ? text.trim() : '');
  const list = (texts: string[], isStated: (text: string) => boolean) => [
    ...new Set(texts.map((text) => text.trim()).filter((text) => text && isStated(text))),
  ];
  return {
    company: fact(job.company),
    title: fact(job.title),
    location: fact(job.location),
    employmentType: fact(job.employmentType),
    responsibilities: list(job.responsibilities, hasPassage),
    requirementsMust: list(job.requirementsMust, hasPassage),
    requirementsNice: list(job.requirementsNice, hasPassage),
    keywords: list(job.keywords, hasFact),
    questions: list(job.questions, hasPassage),
    language: languageCode(job.language),
  };
}
