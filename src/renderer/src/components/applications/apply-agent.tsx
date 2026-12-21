import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplyAnswer, ApplyQuestion, FillEntry } from '@shared/apply';
import { createFormatters } from '@shared/format';
import type { RunView } from '@shared/harness';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { ScrollX } from '@/components/scroll-x';

type Reply = (given: ApplyAnswer, news?: string) => void;
type Of<K extends ApplyQuestion['kind']> = Extract<ApplyQuestion, { kind: K }>;

/** The steps the user is told about while Alex fills the form. Others show as "working". */
const STEPS = [
  'download_browser',
  'open_page',
  'snapshot_page',
  'plan_step',
  'execute_action',
  'draft_answer',
  'choose_next',
] as const;

/** What Alex is doing now, and what it has spent. Announced politely as it changes. */
export function AgentProgress({ run, limit }: { run: RunView; limit: number | null }) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const money = (value: number) => createFormatters(language).currency(value, 'USD');
  const step = STEPS.find((name) => name === run.step);
  const cost = run.spent.cost ?? 0;
  return (
    <div className="mt-4">
      <p aria-live="polite">{t(step ? `agent.step.${step}` : 'agent.step.working')}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t('agent.dontType')}</p>
      {run.spent.requests > 0 && (
        <p className="mt-2">
          {limit
            ? t('agent.spent', { spent: money(cost), limit: money(limit) })
            : t('agent.spentNoLimit', { spent: money(cost) })}
        </p>
      )}
      {limit !== null && limit > 0 && run.spent.requests > 0 && (
        <meter
          className="mt-1 h-3 w-full max-w-sm"
          min={0}
          max={limit}
          high={limit * 0.8}
          value={Math.min(cost, limit)}
          aria-label={t('agent.meter')}
        />
      )}
    </div>
  );
}

export function DownloadQuestion({ reply }: { reply: Reply }) {
  const { t } = useTranslation('applications');
  return (
    <div className="mt-4">
      <p className="font-semibold">{t('agent.download.title')}</p>
      <p className="mt-1">{t('agent.download.text')}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={() => reply({ action: 'download' })}>{t('agent.download.yes')}</Button>
        <Button variant="outline" onClick={() => reply({ action: 'myself' })}>
          {t('apply.myself')}
        </Button>
      </div>
    </div>
  );
}

/** A field Alex has no answer for: use and save, use once, or skip. */
export function AskPerson({ question, reply }: { question: Of<'ask_person'>; reply: Reply }) {
  const { t } = useTranslation('applications');
  const id = useId();
  const { field } = question;
  const [value, setValue] = useState('');
  const long = field.type === 'textarea';
  const choices = field.options?.filter((option) => option.trim() !== '') ?? [];
  // Long answers are kept with saved answers; short facts in Your details.
  const save = long ? 'answers' : 'details';
  const empty = value.trim() === '';
  return (
    <fieldset className="mt-4">
      <legend className="font-semibold">{t(`agent.ask.${question.reason}`)}</legend>
      <label htmlFor={id} className="mt-3 block font-semibold" dir="auto">
        {field.label}
      </label>
      {choices.length > 0 ? (
        <select
          id={id}
          className="mt-1 min-h-10 w-full max-w-md rounded-md border border-input bg-background px-3"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        >
          <option value="">{t('agent.ask.pick')}</option>
          {choices.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : long ? (
        <textarea
          id={id}
          dir="auto"
          rows={5}
          className="mt-1 w-full max-w-2xl rounded-md border border-input bg-background p-3"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      ) : (
        <input
          id={id}
          dir="auto"
          className="mt-1 min-h-10 w-full max-w-md rounded-md border border-input bg-background px-3"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      )}
      {!question.canSave && <p className="mt-2">{t('agent.ask.saveInDetails')}</p>}
      <div className="mt-3 flex flex-wrap gap-3">
        {question.canSave && (
          <Button
            disabled={empty}
            onClick={() => reply({ action: 'answer', value, save }, t('agent.news.saved'))}
          >
            {t('agent.ask.useAndSave')}
          </Button>
        )}
        <Button
          variant="outline"
          disabled={empty}
          onClick={() => reply({ action: 'answer', value, save: null })}
        >
          {t('agent.ask.useOnce')}
        </Button>
        <Button variant="outline" onClick={() => reply({ action: 'skip' })}>
          {t('agent.ask.skip')}
        </Button>
      </div>
    </fieldset>
  );
}

/** Drafts for open questions: typed only after the user checked them. */
export function ReviewDrafts({ question, reply }: { question: Of<'review_drafts'>; reply: Reply }) {
  const { t } = useTranslation('applications');
  const id = useId();
  const [texts, setTexts] = useState(() => question.drafts.map(({ text }) => text));
  const [left, setLeft] = useState(() => question.drafts.map(() => false));
  return (
    <fieldset className="mt-4">
      <legend className="font-semibold">{t('agent.drafts.title')}</legend>
      <p className="mt-1">{t('agent.drafts.hint')}</p>
      {question.drafts.map((draft, index) => (
        <div key={draft.label} className="mt-4">
          <label htmlFor={`${id}-${index}`} className="block font-semibold" dir="auto">
            {draft.label}
          </label>
          {draft.problems.length > 0 && (
            <div className="mt-1">
              <p>{t('agent.drafts.unchecked')}</p>
              <ul className="mt-1 list-disc ps-6">
                {draft.problems.map((problem) => (
                  <li key={problem} dir="auto">
                    {problem}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <textarea
            id={`${id}-${index}`}
            dir="auto"
            rows={6}
            disabled={left[index]}
            className="mt-1 w-full max-w-2xl rounded-md border border-input bg-background p-3"
            value={texts[index]}
            onChange={(event) =>
              setTexts(texts.map((text, at) => (at === index ? event.target.value : text)))
            }
          />
          <label className="mt-1 flex min-h-6 items-center gap-2">
            <input
              type="checkbox"
              className="size-4"
              checked={left[index]}
              onChange={(event) =>
                setLeft(left.map((value, at) => (at === index ? event.target.checked : value)))
              }
            />
            {t('agent.drafts.leaveOut')}
          </label>
        </div>
      ))}
      <Button
        className="mt-4"
        onClick={() =>
          reply({
            action: 'drafts',
            answers: question.drafts.map(({ label }, index) => ({
              label,
              text: left[index] ? null : (texts[index] ?? null),
            })),
          })
        }
      >
        {t('agent.drafts.use')}
      </Button>
    </fieldset>
  );
}

/** Something only the user can do in the browser window. */
export function Takeover({ question, reply }: { question: Of<'takeover'>; reply: Reply }) {
  const { t } = useTranslation('applications');
  return (
    <div className="mt-4">
      <p className="font-semibold">{t('agent.takeover.title')}</p>
      <p className="mt-1">{t(`agent.takeover.${question.reason}`)}</p>
      {question.url && (
        <p className="mt-1 break-all text-sm" dir="ltr">
          {question.url}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={() => reply({ action: 'continue' })}>{t('agent.continue')}</Button>
        <Button variant="outline" onClick={() => reply({ action: 'stop' })}>
          {t('agent.stop')}
        </Button>
      </div>
    </div>
  );
}

/** The user asked Alex to pause. Continue goes on from the same page; Stop ends at the review. */
export function Paused({ reply }: { reply: Reply }) {
  const { t } = useTranslation('applications');
  return (
    <div className="mt-4">
      <p className="font-semibold">{t('agent.paused.title')}</p>
      <p className="mt-1">{t('agent.paused.text')}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={() => reply({ action: 'continue' })}>{t('agent.continue')}</Button>
        <Button variant="outline" onClick={() => reply({ action: 'stop' })}>
          {t('agent.stop')}
        </Button>
      </div>
    </div>
  );
}

/**
 * Filling together: Alex waits for the user to say what to fill next. The fields still empty on
 * this page, by their labels only; "Fill the rest for me" lets Alex fill the rest by itself.
 */
export function AwaitDirective({
  question,
  reply,
}: {
  question: Of<'await_directive'>;
  reply: Reply;
}) {
  const { t } = useTranslation('applications');
  const left = useId();
  return (
    <div className="mt-4">
      <p className="font-semibold">{t('agent.together.title')}</p>
      <p className="mt-1">{t('agent.together.text')}</p>
      {question.remaining.length > 0 ? (
        <section aria-labelledby={left} className="mt-3 max-w-3xl">
          <h3 id={left} className="font-semibold">
            {t('agent.together.remaining')}
          </h3>
          <ul aria-labelledby={left} className="mt-1 list-disc ps-6">
            {question.remaining.map((label) => (
              <li key={label} dir="auto">
                {label}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="mt-3">{t('agent.together.none')}</p>
      )}
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={() => reply({ action: 'continue' })}>
          {t('agent.together.fillRest')}
        </Button>
        <Button variant="outline" onClick={() => reply({ action: 'stop' })}>
          {t('agent.stop')}
        </Button>
      </div>
    </div>
  );
}

export function Budget({ question, reply }: { question: Of<'budget'>; reply: Reply }) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const money = (value: number) => createFormatters(language).currency(value, 'USD');
  return (
    <div className="mt-4">
      <p>
        {t('agent.budget.text', { spent: money(question.spent), limit: money(question.limit) })}
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={() => reply({ action: 'continue' })}>{t('agent.budget.goOn')}</Button>
        <Button variant="outline" onClick={() => reply({ action: 'stop' })}>
          {t('agent.budget.stop')}
        </Button>
      </div>
    </div>
  );
}

/** Alex stopped before sending: every value with where it came from. The user submits. */
export function ReviewBeforeSubmit({
  question,
  reply,
}: {
  question: Of<'review_before_submit'>;
  reply: Reply;
}) {
  const { t } = useTranslation('applications');
  const caption = useId();
  const yourself = useId();
  return (
    <div className="mt-4">
      <p className="font-semibold">{t(`agent.review.${question.reason}`)}</p>
      <p className="mt-1">{t('agent.review.check')}</p>
      {question.yourself.length > 0 && (
        <section aria-labelledby={yourself} className="mt-3 max-w-3xl">
          <h3 id={yourself} className="font-semibold">
            {t('apply.yourself.title')}
          </h3>
          <ul aria-labelledby={yourself} className="mt-1 list-disc ps-6">
            {question.yourself.map((label) => (
              <li key={label} dir="auto">
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-muted-foreground">{t('apply.yourself.why')}</p>
        </section>
      )}
      {question.fills.length > 0 && (
        <ScrollX labelledBy={caption} className="mt-3">
          <table className="w-full max-w-3xl text-start" aria-describedby={caption}>
            <caption id={caption} className="sr-only">
              {t('agent.review.caption')}
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pe-4 text-start">
                  {t('agent.review.field')}
                </th>
                <th scope="col" className="py-2 pe-4 text-start">
                  {t('agent.review.value')}
                </th>
                <th scope="col" className="py-2 text-start">
                  {t('agent.review.from')}
                </th>
              </tr>
            </thead>
            <tbody>
              {question.fills.map((entry, index) => (
                <tr key={`${entry.label}-${index}`} className="border-b border-border align-top">
                  <th scope="row" className="py-2 pe-4 text-start font-normal" dir="auto">
                    {entry.label}
                  </th>
                  <td className="py-2 pe-4" dir="auto">
                    <ValueOf entry={entry} />
                  </td>
                  <td className="py-2">
                    {entry.source ? t(`agent.source.${entry.source}`) : t('agent.source.none')}
                    {entry.via === 'ai' && (
                      <span className="block text-sm text-muted-foreground">
                        {t('agent.review.placedByAi')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollX>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => reply({ action: 'submitted' }, t('apply.news.sent'))}>
          {t('apply.sent')}
        </Button>
        <Button
          variant="outline"
          onClick={() => reply({ action: 'not_now' }, t('apply.news.notNow'))}
        >
          {t('apply.notNow')}
        </Button>
      </div>
    </div>
  );
}

function ValueOf({ entry }: { entry: FillEntry }) {
  const { t } = useTranslation('applications');
  if (entry.status === 'filled') {
    return <span className="whitespace-pre-wrap break-words">{entry.value}</span>;
  }
  return <span className="font-semibold">{t(`agent.status.${entry.status}`)}</span>;
}
