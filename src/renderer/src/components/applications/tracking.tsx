import { useMutation } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  NOTES_MAX,
  USER_STATUSES,
  type ApplicationSummary,
  type UserStatus,
} from '@shared/application';
import { createFormatters } from '@shared/format';
import { useAutosave } from '@/components/editing';
import { fieldClass, ProblemText } from '@/components/settings/fields';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useJob } from '@/lib/queries';
import { ScrollX } from '@/components/scroll-x';

/** Alex works on these, so the user can't change their status yet. */
const BUSY = new Set(['waiting', 'working', 'applying']);
const isUserStatus = (status: string): status is UserStatus =>
  (USER_STATUSES as readonly string[]).includes(status);

function StatusPicker({ application }: { application: ApplicationSummary }) {
  const { t } = useTranslation('applications');
  const id = useId();
  const hint = useId();
  const announce = useAnnounce();
  const set = useMutation({
    mutationFn: (status: UserStatus) =>
      window.api.applications.setStatus({ id: application.id, status }),
    onSuccess: (done, status) => {
      if (done) announce(t('track.statusSaved', { status: t(`track.status.${status}`) }));
    },
  });
  const busy = BUSY.has(application.status);
  const current = isUserStatus(application.status) ? application.status : 'none';
  return (
    <div className="mt-4 max-w-md">
      <label htmlFor={id} className="font-semibold">
        {t('track.statusLabel')}
      </label>
      <select
        id={id}
        value={current}
        disabled={busy || set.isPending}
        aria-describedby={busy ? hint : undefined}
        onChange={(event) => {
          if (isUserStatus(event.target.value)) set.mutate(event.target.value);
        }}
        className={`mt-1 ${fieldClass}`}
      >
        {current === 'none' && (
          <option value="none" disabled>
            {t('track.status.none')}
          </option>
        )}
        {USER_STATUSES.map((status) => (
          <option key={status} value={status}>
            {t(`track.status.${status}`)}
          </option>
        ))}
      </select>
      {busy && (
        <p id={hint} className="mt-1 text-muted-foreground">
          {t('track.statusBusy')}
        </p>
      )}
      {(set.isError || set.data === false) && (
        <div className="mt-2" role="alert">
          <ProblemText>{t('track.statusError')}</ProblemText>
        </div>
      )}
    </div>
  );
}

function Notes({ application }: { application: ApplicationSummary }) {
  const { t } = useTranslation('applications');
  const id = useId();
  // Kept here while the user types; the saved notes only start it.
  const [notes, setNotes] = useState(application.notes);
  const failed = useAutosave(notes, (value) =>
    window.api.applications.setNotes({ id: application.id, notes: value }),
  );
  return (
    <div className="mt-5">
      <label htmlFor={id} className="font-semibold">
        {t('track.notes')}
      </label>
      <p className="text-muted-foreground">{t('track.notesHint')}</p>
      <textarea
        id={id}
        dir="auto"
        rows={3}
        maxLength={NOTES_MAX}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        className={`mt-1 field-sizing-content ${fieldClass}`}
      />
      {failed && (
        <div className="mt-2" role="alert">
          <ProblemText>{t('track.notesError')}</ProblemText>
        </div>
      )}
    </div>
  );
}

function Cost({ application }: { application: ApplicationSummary }) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const { reading, documents, agent } = application.cost;
  const total = reading + documents + agent;
  const money = (value: number) => createFormatters(language).currency(value, 'USD');
  return (
    <div className="mt-5">
      <h3 className="font-semibold">{t('track.cost')}</h3>
      {total === 0 ? (
        <p>{t('track.costNone')}</p>
      ) : (
        <dl className="mt-1 grid w-fit grid-cols-[auto_auto] gap-x-6">
          {(
            [
              ['costReading', reading],
              ['costDocuments', documents],
              ['costAgent', agent],
              ['costTotal', total],
            ] as const
          ).map(([key, value]) => (
            <div key={key} className="contents">
              <dt className={key === 'costTotal' ? 'font-semibold' : undefined}>
                {t(`track.${key}`)}
              </dt>
              <dd className={`text-end ${key === 'costTotal' ? 'font-semibold' : ''}`}>
                {money(value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** What the user said while Alex filled, with its values as words saying where they came from. */
function heardText(heard: string, t: (key: string) => string): string {
  return heard.replace(/\{\{([^{}]+)\}\}/g, (_, name: string) =>
    t(/^dictated\.\d+$/.test(name) ? 'voice:placeholder.dictated' : 'voice:placeholder.known'),
  );
}

function FillLog({ application }: { application: ApplicationSummary }) {
  const { t } = useTranslation('applications');
  const caption = useId();
  if (application.fillLog.length === 0) return null;
  const fields = application.fillLog.filter((entry) => 'status' in entry).length;
  return (
    <details className="mt-5">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {t('track.fillLog', { count: fields })}
      </summary>
      <ScrollX labelledBy={caption} className="mt-2">
        <table className="w-full text-start">
          <caption id={caption} className="sr-only">
            {t('track.fillLogCaption')}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="pe-4 text-start">
                {t('track.field')}
              </th>
              <th scope="col" className="pe-4 text-start">
                {t('track.source')}
              </th>
              <th scope="col" className="text-start">
                {t('track.result')}
              </th>
            </tr>
          </thead>
          <tbody>
            {application.fillLog.map((entry, index) =>
              'status' in entry ? (
                <tr key={index} className="border-t border-border">
                  <td className="pe-4 align-top">
                    <bdi>{entry.label}</bdi>
                  </td>
                  <td className="pe-4 align-top">{t(`track.sources.${entry.source ?? 'none'}`)}</td>
                  <td className="align-top">{t(`track.results.${entry.status}`)}</td>
                </tr>
              ) : (
                <tr key={index} className="border-t border-border">
                  <td className="pe-4 align-top">
                    {entry.label === null ? t('track.voice.form') : <bdi>{entry.label}</bdi>}
                  </td>
                  <td className="pe-4 align-top">
                    {t('track.voice.said', {
                      heard: `\u2068${heardText(entry.heard, (key) => t(key as never))}\u2069`,
                    })}
                  </td>
                  <td className="align-top">{t(`track.voice.did.${entry.did}`)}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </ScrollX>
    </details>
  );
}

function JobSummary({ jobId }: { jobId: string }) {
  const { t } = useTranslation('applications');
  const job = useJob(jobId).data?.job;
  if (!job) return null;
  const facts = [job.location, job.employmentType].filter(Boolean);
  return (
    <details className="mt-5">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {t('track.job')}
      </summary>
      {facts.map((fact) => (
        <p key={fact} dir="auto" className="mt-2">
          {fact}
        </p>
      ))}
      {job.requirementsMust.length > 0 && (
        <>
          <h3 className="mt-3 font-semibold">{t('track.requirements')}</h3>
          <ul className="mt-1 list-disc ps-6">
            {job.requirementsMust.map((requirement) => (
              <li key={requirement} dir="auto">
                {requirement}
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}

/** How the application went on: its status, the user's notes, what it cost and what Alex filled. */
export function Tracking({ application }: { application: ApplicationSummary }) {
  const { t } = useTranslation('applications');
  const id = useId();
  return (
    <section aria-labelledby={id} className="mt-8 border-t border-border pt-6">
      <h2 id={id} className="text-2xl font-bold">
        {t('track.title')}
      </h2>
      <StatusPicker application={application} />
      <Notes application={application} />
      <Cost application={application} />
      <FillLog application={application} />
      <JobSummary jobId={application.jobId} />
    </section>
  );
}
