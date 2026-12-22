import { useMutation, useQuery } from '@tanstack/react-query';
import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationStatus, ApplicationSummary } from '@shared/application';
import { createFormatters } from '@shared/format';
import { periodStarts, periodTotals, toCsv, type PeriodTotal } from '@shared/history';
import type { JobSummary } from '@shared/job';
import { intlLocale } from '@shared/languages';
import { Screen } from '@/components/screen';
import { fieldClass, ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { jobName } from '@/lib/job-name';
import { useNavigate } from '@/lib/navigation';
import { useApplications, useJobs } from '@/lib/queries';
import { ScrollX } from '@/components/scroll-x';

/** The statuses the filter offers, with what each one covers. */
const FILTERS = {
  all: null,
  in_progress: ['waiting', 'working', 'documents_ready', 'applying'],
  submitted: ['submitted'],
  interviewing: ['interviewing'],
  offer: ['offer'],
  rejected: ['rejected'],
  not_a_match: ['not_a_match'],
} as const satisfies Record<string, readonly ApplicationStatus[] | null>;
type Filter = keyof typeof FILTERS;

interface Row {
  application: ApplicationSummary;
  job: JobSummary | undefined;
  name: string;
  company: string;
  total: number;
}

/** The locale's first day of the week, 1 for Monday to 7 for Sunday. */
function firstDayOf(locale: string): number {
  const info = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  return info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay ?? 1;
}

function Totals({ applications }: { applications: ApplicationSummary[] }) {
  const { t } = useTranslation('history');
  const { language } = useAppearance();
  const id = useId();
  const format = createFormatters(language);
  // The time the screen opened: totals don't need to change while the user looks at them.
  const [now] = useState(() => Date.now());
  const firstDay = firstDayOf(intlLocale(language));
  const totals = periodTotals(applications, now, firstDay);
  // Voice mode and Ask Alex belong to no application: their own line, once they cost anything.
  const { data: voice } = useQuery({
    queryKey: ['history:voiceSpend', now, firstDay],
    queryFn: () => window.api.history.voiceSpend(periodStarts(now, firstDay)),
  });
  const show = (key: 'week' | 'month', total: PeriodTotal) => (
    <div key={key} className="rounded-md border border-border p-4">
      <h3 className="font-semibold">{t(`totals.${key}`)}</h3>
      <dl className="mt-2 grid grid-cols-[auto_auto] gap-x-6">
        <dt>{t('totals.added')}</dt>
        <dd className="text-end">{format.number(total.added)}</dd>
        <dt>{t('totals.sent')}</dt>
        <dd className="text-end">{format.number(total.sent)}</dd>
        <dt>{t('totals.cost')}</dt>
        <dd className="text-end">{format.currency(total.cost, 'USD')}</dd>
        {voice && voice.month > 0 && (
          <>
            <dt>{t('totals.voice')}</dt>
            <dd className="text-end">{format.currency(voice[key], 'USD')}</dd>
          </>
        )}
      </dl>
    </div>
  );
  return (
    <section aria-labelledby={id} className="mt-6">
      <h2 id={id} className="sr-only">
        {t('totals.title')}
      </h2>
      <div className="flex flex-wrap gap-4">
        {show('week', totals.week)}
        {show('month', totals.month)}
      </div>
    </section>
  );
}

function SaveCsv({ rows }: { rows: Row[] }) {
  const { t } = useTranslation('history');
  const announce = useAnnounce();
  // Dates as YYYY-MM-DD and costs as plain numbers, which every spreadsheet reads.
  const day = (time: number | null) =>
    time === null ? '' : new Date(time).toLocaleDateString('sv-SE');
  const save = useMutation({
    mutationFn: () =>
      window.api.history.saveCsv({
        text: toCsv([
          [
            t('column.job'),
            t('column.company'),
            t('column.status'),
            t('column.added'),
            t('column.sent'),
            t('column.cost'),
            t('column.notes'),
          ],
          ...rows.map(({ application, name, company, total }) => [
            name,
            company,
            t(`status.${application.status}`),
            day(application.createdAt),
            day(application.submittedAt),
            Math.round(total * 10_000) / 10_000,
            application.notes,
          ]),
        ]),
      }),
    onSuccess: (result) => {
      if (result === 'saved') announce(t('csv.saved'));
    },
  });
  return (
    <div className="mt-4">
      <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate()}>
        {t('csv.button')}
      </Button>
      {(save.isError || save.data === 'failed') && (
        <div className="mt-2" role="alert">
          <ProblemText>{t('csv.error')}</ProblemText>
        </div>
      )}
    </div>
  );
}

/** Every application the user started, how it went and what it cost. */
export function History({ takeFocus }: { takeFocus: boolean }) {
  const { t } = useTranslation(['history', 'jobs']);
  const { language } = useAppearance();
  const navigate = useNavigate();
  const applications = useApplications().data;
  const jobs = useJobs().data;
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const filterId = useId();
  const searchId = useId();
  const tableId = useId();
  const format = createFormatters(language);

  const rows = useMemo((): Row[] => {
    if (!applications || !jobs) return [];
    return applications
      .map((application) => {
        const job = jobs.find(({ id }) => id === application.jobId);
        const { reading, documents, agent } = application.cost;
        return {
          application,
          job,
          name: (job && jobName(job)) ?? t('jobs:list.untitled'),
          company: job?.company ?? '',
          total: reading + documents + agent,
        };
      })
      .sort((one, other) => other.application.createdAt - one.application.createdAt);
  }, [applications, jobs, t]);

  const needle = search.trim().toLocaleLowerCase();
  const covered = FILTERS[filter] as readonly string[] | null;
  const shown = rows.filter(
    ({ application, name, company }) =>
      (covered === null || covered.includes(application.status)) &&
      (needle === '' || `${name} ${company}`.toLocaleLowerCase().includes(needle)),
  );

  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <p className="mt-4 text-lg">{t('lead')}</p>
      {applications && <Totals applications={applications} />}
      {rows.length === 0 ? (
        <p className="mt-6">{t('empty')}</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor={filterId} className="font-semibold">
                {t('filter')}
              </label>
              <select
                id={filterId}
                value={filter}
                onChange={(event) => setFilter(event.target.value as Filter)}
                className={`mt-1 ${fieldClass}`}
              >
                {(Object.keys(FILTERS) as Filter[]).map((key) => (
                  <option key={key} value={key}>
                    {t(`filters.${key}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grow">
              <label htmlFor={searchId} className="font-semibold">
                {t('search')}
              </label>
              <input
                id={searchId}
                type="search"
                dir="auto"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-controls={tableId}
                className={`mt-1 ${fieldClass}`}
              />
            </div>
          </div>
          <p className="mt-3" aria-live="polite">
            {t('count', { shown: shown.length, total: rows.length })}
          </p>
          <ScrollX labelledBy={`${tableId}-caption`} className="mt-3">
            <table id={tableId} className="w-full text-start">
              <caption id={`${tableId}-caption`} className="sr-only">
                {t('caption')}
              </caption>
              <thead>
                <tr className="border-b border-border">
                  {(['job', 'company', 'status', 'added', 'sent', 'cost'] as const).map((key) => (
                    <th
                      key={key}
                      scope="col"
                      className={`py-2 pe-4 font-semibold ${key === 'cost' ? 'text-end' : 'text-start'}`}
                    >
                      {t(`column.${key}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map(({ application, name, company, total }) => (
                  <tr key={application.id} className="border-b border-border align-top">
                    <th scope="row" className="py-2 pe-4 text-start font-normal">
                      <Button
                        variant="link"
                        className="h-auto min-h-6 p-0 text-start whitespace-normal"
                        onClick={() => navigate({ screen: 'jobs', application: application.id })}
                      >
                        <bdi>{name}</bdi>
                      </Button>
                    </th>
                    <td className="py-2 pe-4">
                      <bdi>{company}</bdi>
                    </td>
                    <td className="py-2 pe-4">{t(`status.${application.status}`)}</td>
                    <td className="py-2 pe-4">{format.date(new Date(application.createdAt))}</td>
                    <td className="py-2 pe-4">
                      {application.submittedAt === null
                        ? t('notSent')
                        : format.date(new Date(application.submittedAt))}
                    </td>
                    <td className="py-2 pe-4 text-end">{format.currency(total, 'USD')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollX>
          <SaveCsv rows={shown} />
        </>
      )}
    </Screen>
  );
}
