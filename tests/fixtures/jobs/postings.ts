import type { ResumeForRun } from '@shared/application';
import { emptyJob, type Job } from '@shared/job';
import developer from '../resumes/developer.json' with { type: 'json' };
import nurse from '../resumes/nurse.json' with { type: 'json' };

/** Made-up postings, as Alex has read them. */
export const physicianJob: Job = {
  ...emptyJob(),
  company: 'Magnolia Family Clinic',
  title: 'Family Medicine Physician',
  location: 'Macon, GA',
  responsibilities: ['See patients of all ages in a busy outpatient clinic.'],
  requirementsMust: [
    'Doctor of Medicine (MD) or Doctor of Osteopathic Medicine (DO)',
    'Active, unrestricted Georgia medical license',
    'Board certified in Family Medicine',
  ],
  requirementsNice: ['Experience with electronic health records'],
  keywords: ['family medicine', 'MD', 'board certified'],
  language: 'en',
};

export const nurseJob: Job = {
  ...emptyJob(),
  company: 'Peachtree Valley Hospital',
  title: 'Night Charge Nurse, Emergency',
  location: 'Atlanta, GA',
  responsibilities: ['Lead the night team in the emergency department.'],
  requirementsMust: ['Active RN license in Georgia', 'Three years of emergency nursing'],
  requirementsNice: ['ACLS certification'],
  keywords: ['RN', 'emergency', 'ACLS'],
  language: 'en',
};

const forRun = (id: string, name: string, answer: object): ResumeForRun => ({
  id,
  name,
  resume: answer as ResumeForRun['resume'],
});
export const developerResume = forRun(
  'd0000000-0000-4000-8000-000000000001',
  'Developer',
  developer.answer,
);
export const nurseResume = forRun('a0000000-0000-4000-8000-000000000002', 'Nurse', nurse.answer);

/** Meets everything the physician posting requires. */
export const physicianResume: ResumeForRun = {
  id: 'b0000000-0000-4000-8000-000000000003',
  name: 'Physician',
  resume: {
    label: 'Family Physician',
    summary: '',
    work: [
      {
        company: 'Oconee Health Partners',
        position: 'Family Medicine Physician',
        location: 'Athens, GA',
        start: '2019',
        end: '',
        highlights: ['See about 22 patients a day, from newborns to seniors.'],
      },
    ],
    education: [
      {
        institution: 'Medical College of Georgia',
        degree: 'Doctor of Medicine (MD)',
        field: '',
        start: '2011',
        end: '2015',
        details: [],
      },
    ],
    skills: [],
    projects: [],
    certifications: [
      { name: 'Georgia medical license, active and unrestricted', issuer: '', date: '2018' },
      { name: 'Board certified in Family Medicine', issuer: 'ABFM', date: '2019' },
    ],
    awards: [],
    languages: [],
    other: [],
  },
};
