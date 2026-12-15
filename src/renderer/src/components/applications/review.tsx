import { useMutation } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  REWRITTEN_SECTIONS,
  type ApplicationAnswer,
  type ApplicationQuestion,
  type ClaimProblem,
  type Letter,
  type TailoredResume,
} from '@shared/application';
import { SECTIONS, type Resume } from '@shared/resume';
import { useResumeNames } from '@/components/applications/fit';
import { EditingForm, Field, Points } from '@/components/editing';
import { SectionForm } from '@/components/resumes/editor';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useDocuments, useResume } from '@/lib/queries';
import { sectionsToSave, type Entry } from '@/lib/resume-edit';
import { isolate } from '@/lib/words';

type Review = Extract<ApplicationQuestion, { kind: 'review_documents' }>;
interface Documents {
  resume: TailoredResume;
  letter: Letter;
}

const cleaned = ({ resume, letter }: Documents): Documents => ({
  resume: sectionsToSave(resume),
  letter: { ...letter, paragraphs: letter.paragraphs.filter((text) => text.trim() !== '') },
});

function Problems({ review }: { review: Review }) {
  const { t } = useTranslation('applications');
  const id = useId();
  const parts = [
    ['resume', review.resumeProblems],
    ['letter', review.letterProblems],
  ] as const;
  if (parts.every(([, problems]) => problems.length === 0)) return null;
  const line = ({ kind, text }: ClaimProblem) =>
    t(`review.problems.${kind}`, { text: isolate(text) });
  return (
    <section aria-labelledby={id} className="mt-6 border-s-4 border-primary bg-background p-5">
      <h3 id={id} className="text-xl font-bold">
        {t('review.problems.heading')}
      </h3>
      <p className="mt-1">{t('review.problems.lead')}</p>
      {parts.map(
        ([part, problems]) =>
          problems.length > 0 && (
            <div key={part} className="mt-3">
              <p className="font-semibold">{t(`review.problems.${part}`)}</p>
              <ul className="list-disc ps-6">
                {problems.map((problem) => (
                  <li key={`${problem.kind}:${problem.text}`}>{line(problem)}</li>
                ))}
              </ul>
            </div>
          ),
      )}
    </section>
  );
}

function Notes({ title, hint, items }: { title: string; hint?: string; items: string[] }) {
  const id = useId();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="text-xl font-bold">
        {title}
      </h3>
      {hint && <p className="mt-1 text-muted-foreground">{hint}</p>}
      <ul className="mt-2 list-disc ps-6">
        {items.map((item, index) => (
          <li key={index} dir="auto">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The resume Alex started from, to compare. Read only, and closed until the user wants it. */
function BaseResume({ id }: { id: string }) {
  const { t } = useTranslation(['applications', 'resumes']);
  const { data } = useResume(id);
  const resume: Resume | null | undefined = data?.resume;
  return (
    <details className="mt-4">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {t('review.base')}
      </summary>
      {resume === undefined ? null : resume === null ? (
        <p className="mt-2">{t('review.baseGone')}</p>
      ) : (
        <div className="mt-3 space-y-3 border-s-4 border-border ps-4">
          {resume.basics.label && (
            <p dir="auto" className="font-semibold">
              {resume.basics.label}
            </p>
          )}
          {resume.basics.summary && <p dir="auto">{resume.basics.summary}</p>}
          {resume.work.map((job, index) => (
            <div key={index}>
              <p dir="auto" className="font-semibold">
                {[job.position, job.company].filter(Boolean).join(', ')}
              </p>
              <ul className="list-disc ps-6">
                {job.highlights.map((point, at) => (
                  <li key={at} dir="auto">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {resume.skills.length > 0 && (
            <div>
              <p className="font-semibold">{t('resumes:section.skills')}</p>
              <ul className="list-disc ps-6">
                {resume.skills.map((group, index) => (
                  <li key={index} dir="auto">
                    {[group.name, group.keywords.join(', ')].filter(Boolean).join(': ')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </details>
  );
}

function Rewrite({
  part,
  onSend,
  busy,
}: {
  part: 'resume' | 'letter';
  onSend: (answer: ApplicationAnswer) => void;
  busy: boolean;
}) {
  const { t } = useTranslation('applications');
  const id = useId();
  const [wish, setWish] = useState('');
  const [section, setSection] = useState<'whole' | (typeof REWRITTEN_SECTIONS)[number]>('whole');
  return (
    <form
      aria-labelledby={id}
      className="mt-6 rounded-md border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSend({
          action: 'rewrite',
          part,
          wish,
          ...(part === 'resume' && section !== 'whole' ? { section } : {}),
        });
      }}
    >
      <h3 id={id} className="text-xl font-bold">
        {t(`review.rewrite.${part}Title`)}
      </h3>
      <div className="mt-3 grid gap-3">
        {part === 'resume' && (
          <div>
            <label htmlFor={`${id}-part`} className="font-semibold">
              {t('review.rewrite.part')}
            </label>
            <select
              id={`${id}-part`}
              value={section}
              onChange={(event) => setSection(event.target.value as typeof section)}
              className="mt-1 block min-h-10 rounded-md border border-input bg-background px-3"
            >
              {(['whole', ...REWRITTEN_SECTIONS] as const).map((option) => (
                <option key={option} value={option}>
                  {t(`review.rewrite.${option}`)}
                </option>
              ))}
            </select>
          </div>
        )}
        <Field
          id={`${id}-wish`}
          label={t('review.rewrite.wish')}
          multiline
          value={wish}
          onChange={setWish}
        />
      </div>
      <p className="mt-2 text-muted-foreground">{t('review.rewrite.keeps')}</p>
      <Button type="submit" variant="outline" className="mt-3" disabled={busy}>
        {t(`review.rewrite.${part}`)}
      </Button>
    </form>
  );
}

function Editor({ id, review, start }: { id: string; review: Review; start: Documents }) {
  const { t } = useTranslation(['applications', 'resumes']);
  const nameOf = useResumeNames();
  const [documents, setDocuments] = useState(start);
  const { resume, letter } = documents;
  const changeResume = (patch: Partial<TailoredResume>) =>
    setDocuments({ letter, resume: { ...resume, ...patch } });
  const changeLetter = (patch: Partial<Letter>) =>
    setDocuments({ resume, letter: { ...letter, ...patch } });
  const answer = useMutation({
    mutationFn: (given: ApplicationAnswer) => window.api.applications.answer({ id, answer: given }),
  });
  const send = (given: ApplicationAnswer) => {
    const now = cleaned(documents);
    answer.mutate(
      given.action === 'rewrite' ? { ...given, ...now } : { action: 'approve', ...now },
    );
  };

  return (
    <section aria-labelledby="review-title" className="mt-8 border-t border-border pt-6">
      <h2 id="review-title" className="text-2xl font-bold">
        {t('review.title')}
      </h2>
      <p className="mt-2">{t('review.lead', { resume: isolate(nameOf(review.resumeId)) })}</p>
      <Problems review={review} />
      <div className="mt-6 grid gap-6 @3xl:grid-cols-2">
        <Notes title={t('review.changes')} items={review.changes} />
        <Notes title={t('review.gaps')} hint={t('review.gapsHint')} items={review.gaps} />
      </div>
      <EditingForm
        value={documents}
        onSave={(value) => window.api.applications.saveDocuments({ id, ...cleaned(value) })}
      >
        <section aria-labelledby="tailored-title" className="mt-10">
          <h2 id="tailored-title" className="text-2xl font-bold">
            {t('review.resume')}
          </h2>
          <BaseResume id={review.resumeId} />
          <div className="mt-4">
            <div>
              <div className="grid gap-3">
                <Field
                  label={t('review.label')}
                  value={resume.label}
                  onChange={(label) => changeResume({ label })}
                />
                <Field
                  label={t('review.summary')}
                  multiline
                  value={resume.summary}
                  onChange={(summary) => changeResume({ summary })}
                />
              </div>
              {SECTIONS.map((section) => (
                <SectionForm
                  key={section}
                  heading="h3"
                  section={section}
                  entries={resume[section] as Entry[]}
                  onChange={(entries) => changeResume({ [section]: entries })}
                />
              ))}
            </div>
          </div>
          <Rewrite part="resume" onSend={send} busy={answer.isPending} />
        </section>
        <section aria-labelledby="letter-title" className="mt-10 border-t border-border pt-6">
          <h2 id="letter-title" className="text-2xl font-bold">
            {t('review.letter')}
          </h2>
          <div className="mt-4 grid max-w-prose gap-3">
            <Field
              label={t('review.greeting')}
              value={letter.greeting}
              onChange={(greeting) => changeLetter({ greeting })}
            />
          </div>
          <div className="max-w-prose">
            <Points
              list="letter-paragraphs"
              label={t('review.paragraphs')}
              itemLabel={(number) => t('review.paragraph', { number })}
              addLabel={t('review.addParagraph')}
              max={8}
              items={letter.paragraphs}
              onChange={(paragraphs) => changeLetter({ paragraphs })}
            />
          </div>
          <div className="mt-4 grid max-w-prose gap-3">
            <Field
              label={t('review.closing')}
              value={letter.closing}
              onChange={(closing) => changeLetter({ closing })}
            />
          </div>
          <Rewrite part="letter" onSend={send} busy={answer.isPending} />
        </section>
      </EditingForm>
      <div className="mt-8 border-t border-border pt-6">
        <Button
          disabled={answer.isPending}
          onClick={() => send({ action: 'approve', ...documents })}
        >
          {t('review.approve')}
        </Button>
        {answer.isError && (
          <div className="mt-3" role="alert">
            <ProblemText>{t('error')}</ProblemText>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * The documents Alex wrote, to read, change, have written again or approve. Starts from the latest
 * saved version, so changes made before a restart are still there.
 */
export function ReviewDocuments({ id, review }: { id: string; review: Review }) {
  const { data: versions, isPending } = useDocuments(id, review.round);
  if (isPending) return null;
  const latest = <K extends 'resume' | 'letter'>(kind: K) =>
    versions?.findLast((version) => version.kind === kind)?.content as
      (K extends 'resume' ? TailoredResume : Letter) | undefined;
  const start = {
    resume: latest('resume') ?? review.resume,
    letter: latest('letter') ?? review.letter,
  };
  return <Editor key={review.round} id={id} review={review} start={start} />;
}
