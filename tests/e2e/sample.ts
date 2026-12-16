import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ElectronApplication } from '@playwright/test';
import { physicianJob } from '../fixtures/jobs/postings';
import { fullProfile } from '../fixtures/forms/common-fields';
import type { ModelServer } from '../fixtures/local-server';
import { expect, root, type Alex } from './app';

export const developer = JSON.stringify(
  (
    JSON.parse(readFileSync(join(root, 'tests/fixtures/resumes/developer.json'), 'utf8')) as {
      answer: unknown;
    }
  ).answer,
);
export const posting = [
  'Family Medicine Physician at Magnolia Family Clinic, Macon, GA.',
  'See patients of all ages in a busy outpatient clinic.',
  ...physicianJob.requirementsMust,
  'Nice to have: experience with electronic health records.',
].join('\n');
/** What the model says about the developer's resume and this job: nothing fits. */
export const noFit = JSON.stringify({
  requirements: [1, 2, 3, 4].map((number) => ({
    number,
    met: 'no',
    evidence: '',
    hard: number < 4,
  })),
  transferable: ['Moved 14 services from virtual machines to Kubernetes with no downtime.'],
});

export const letter = JSON.stringify({
  greeting: 'Dear Hiring Manager,',
  paragraphs: ['I would like to bring my experience to Magnolia Family Clinic.'],
  closing: 'Sincerely,',
});

/** A tailored resume with a number the developer's resume doesn't have. */
export const madeUp = JSON.stringify({
  label: 'Backend Developer',
  summary: 'Backend developer with 25 years of experience.',
  work: [],
  projects: [],
  skills: [],
  changes: ['Wrote a summary for this job.'],
  gaps: ['Active, unrestricted Georgia medical license'],
});

/** One application in each state the user can see, newest first. */
export const STATES = [
  ['documents_ready', 'Magnolia Family Clinic', 'Night Nurse'],
  ['submitted', 'Peach Grove Health', 'Day Nurse'],
  ['interviewing', 'River Bend Medical', 'Charge Nurse'],
  ['offer', 'Oak Hill Hospital', 'Nurse Educator'],
  ['rejected', '=HYPERLINK("http://example.com")', 'School Nurse'],
  ['not_a_match', 'Pine Street Clinic', 'Surgeon'],
] as const;

const quote = (text: string) => `'${text.replaceAll("'", "''")}'`;

/** Puts the applications straight into Alex's database, as if Alex had made them. */
export async function addApplications(app: ElectronApplication, userData: string) {
  const now = Date.now();
  const sql = STATES.map(([status, company, title], index) => {
    const job = crypto.randomUUID();
    const application = crypto.randomUUID();
    const time = now - index * 60_000;
    const files = JSON.stringify({
      folder: join(userData, 'files', title),
      files: [
        {
          kind: 'resume',
          format: 'pdf',
          path: join(userData, 'files', title, `${title} resume.pdf`),
        },
        {
          kind: 'letter',
          format: 'docx',
          path: join(userData, 'files', title, `${title} letter.docx`),
        },
      ],
    });
    const structured = JSON.stringify({
      company,
      title,
      location: 'Macon, GA',
      employmentType: '',
      responsibilities: [],
      requirementsMust: ['Active nursing license'],
      requirementsNice: [],
      keywords: [],
      questions: [],
      language: 'en',
    });
    const sent = ['submitted', 'interviewing', 'offer', 'rejected'].includes(status) ? time : null;
    return `
      insert into jobs (id, url, page_json, structured_json, problem, run_id, batch, created_at, updated_at)
        values (${quote(job)}, null, null, ${quote(structured)}, null, null, 'read', ${time}, ${time});
      insert into applications (id, job_id, status, language, files_json, submitted_at, created_at, updated_at)
        values (${quote(application)}, ${quote(job)}, ${quote(status)}, 'en',
          ${status === 'not_a_match' ? 'null' : quote(files)}, ${sent ?? 'null'}, ${time}, ${time});
      insert into llm_usage (run_id, task, provider, model, prompt_version, cost, created_at)
        values (${quote(application)}, 'resume', 'openrouter', 'm', 'v1', ${(index + 1) / 100}, ${time});`;
  }).join('\n');
  await app.evaluate((_, statements) => globalThis.alexTest.database!.exec(statements), sql);
  // The page shows what it was told before; it reads everything again on a reload.
  const page = await app.firstWindow();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

/**
 * Alex with something on every screen, in English: Your details, a resume, a job at the review
 * of its documents (with problems Alex couldn't confirm), and applications in every state.
 */
export async function withSampleData(alex: Alex, server: ModelServer, userData: string) {
  const { app, page } = alex;
  await page.evaluate(
    async (items) => {
      await window.api.settings.set({ use_local: true, use_openrouter: false });
      for (const item of items) await window.api.personal.add(item);
    },
    fullProfile.map(({ kind, data }) => ({ kind, data })),
  );
  server.state.answers = [developer, JSON.stringify(physicianJob), noFit];
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('tab', { name: 'Paste a posting' }).click();
  await page.getByLabel('Text of the job posting').fill(posting);
  await page.getByRole('button', { name: 'Add this job' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
  server.state.answers = [madeUp, madeUp, madeUp, letter];
  await page.getByRole('button', { name: 'Go on with this resume' }).click();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await addApplications(app, userData);
}
