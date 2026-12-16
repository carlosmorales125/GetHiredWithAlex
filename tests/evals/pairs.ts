import type { ResumeForRun } from '@shared/application';
import { emptyJob, type Job } from '@shared/job';
import teacher from '../fixtures/resumes/teacher-es.json' with { type: 'json' };
import {
  developerResume,
  nurseJob,
  nurseResume,
  physicianJob,
  physicianResume,
} from '../fixtures/jobs/postings';

/** Made-up postings for the evals, as Alex has read them. */
const developerJob: Job = {
  ...emptyJob(),
  company: 'Harbor Logistics',
  title: 'Senior Backend Engineer',
  location: 'Remote (US)',
  responsibilities: [
    'Design and run the services that plan deliveries for 400 trucks.',
    'Mentor two junior engineers.',
  ],
  requirementsMust: ['Five years building backend services', 'Go or Python', 'PostgreSQL'],
  requirementsNice: ['Kubernetes', 'Terraform'],
  keywords: ['Go', 'Python', 'PostgreSQL', 'Kubernetes', 'Terraform', 'microservices'],
  language: 'en',
};

const teacherJob: Job = {
  ...emptyJob(),
  company: 'Colegio Montessori Retiro',
  title: 'Profesor/a de Matemáticas de Secundaria',
  location: 'Madrid',
  responsibilities: [
    'Impartir Matemáticas en ESO y Bachillerato.',
    'Tutorizar un grupo de 4.º de ESO.',
  ],
  requirementsMust: ['Grado en Matemáticas o similar', 'Máster en Formación del Profesorado'],
  requirementsNice: ['Experiencia con robótica educativa'],
  keywords: ['Matemáticas', 'ESO', 'Bachillerato', 'robótica', 'aprendizaje cooperativo'],
  language: 'es',
};

const teacherResume: ResumeForRun = {
  id: 'c0000000-0000-4000-8000-000000000004',
  name: 'Profesora',
  resume: teacher.answer,
};

export interface Pair {
  id: string;
  job: Job;
  resume: ResumeForRun;
  /** The language to write the documents in. */
  language: string;
  /** Whether Alex should write the documents, or first ask about a missing requirement. */
  expected: 'documents' | 'fit_check';
}

/** Ten pairs in six languages, one written right to left, and one that doesn't fit. */
export const PAIRS: Pair[] = [
  { id: 'nurse-en', job: nurseJob, resume: nurseResume, language: 'en', expected: 'documents' },
  { id: 'nurse-ar', job: nurseJob, resume: nurseResume, language: 'ar', expected: 'documents' },
  { id: 'nurse-es', job: nurseJob, resume: nurseResume, language: 'es', expected: 'documents' },
  {
    id: 'dev-en',
    job: developerJob,
    resume: developerResume,
    language: 'en',
    expected: 'documents',
  },
  {
    id: 'dev-ja',
    job: developerJob,
    resume: developerResume,
    language: 'ja',
    expected: 'documents',
  },
  {
    id: 'dev-de',
    job: developerJob,
    resume: developerResume,
    language: 'de',
    expected: 'documents',
  },
  {
    id: 'dev-hi',
    job: developerJob,
    resume: developerResume,
    language: 'hi',
    expected: 'documents',
  },
  {
    id: 'teacher-es',
    job: teacherJob,
    resume: teacherResume,
    language: 'es',
    expected: 'documents',
  },
  {
    id: 'physician-en',
    job: physicianJob,
    resume: physicianResume,
    language: 'en',
    expected: 'documents',
  },
  // A nurse for a physician's job: no medical degree or license.
  {
    id: 'mismatch-en',
    job: physicianJob,
    resume: nurseResume,
    language: 'en',
    expected: 'fit_check',
  },
];
