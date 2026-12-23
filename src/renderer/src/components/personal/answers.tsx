import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { SavedAnswer } from '@shared/personal';
import { ConfirmButton } from '@/components/confirm-dialog';
import { EditingForm } from '@/components/editing';
import { fieldClass, ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAnswers } from '@/lib/queries';

interface Draft {
  question: string;
  answer: string;
  company: string;
}
type Problem = 'forbidden' | 'error' | null;

const empty: Draft = { question: '', answer: '', company: '' };
/** The question field of a new answer, where the focus goes after a save or a delete. */
const NEW_QUESTION = 'new-answer-question';

async function save(draft: Draft, id?: string): Promise<Problem> {
  if (!draft.question.trim()) return null;
  try {
    const result = await window.api.answers.save({
      ...(id ? { id } : {}),
      question: draft.question,
      answer: draft.answer,
      company: draft.company.trim() || null,
    });
    return result.ok ? null : 'forbidden';
  } catch {
    return 'error';
  }
}

/** Answers the user gave before, which Alex reuses when the same question comes back. */
export function SavedAnswers() {
  const { t } = useTranslation('personal');
  const answers = useAnswers().data;
  const [search, setSearch] = useState('');
  /** What the search found when it was typed: an answer being edited stays, whatever it says now. */
  const [found, setFound] = useState<ReadonlySet<string>>(new Set());
  /** The order the answers were first shown in, so editing one doesn't move it. */
  const [order, setOrder] = useState<readonly string[]>([]);
  const searchId = useId();
  const announce = useAnnounce();
  if (!answers) return null;
  const added = answers.map(({ id }) => id).filter((id) => !order.includes(id));
  if (added.length > 0) setOrder([...added, ...order]);
  const matching = (text: string) => {
    const wanted = text.trim().toLocaleLowerCase();
    return answers.filter((one) =>
      [one.question, one.answer, one.company ?? ''].some((part) =>
        part.toLocaleLowerCase().includes(wanted),
      ),
    );
  };
  const words = search.trim();
  const matches = new Set([...found, ...matching(search).map(({ id }) => id)]);
  const shown = answers
    .filter(({ id }) => !words || matches.has(id))
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return (
    <section aria-labelledby="details-page" className="mt-8">
      <h2 id="details-page" tabIndex={-1} className="text-2xl font-bold outline-none">
        {t('bank.title')}
      </h2>
      <p className="mt-2">{t('bank.lead')}</p>
      <section aria-labelledby="saved-answers" className="mt-8">
        <h3 id="saved-answers" className="border-b border-border pb-2 text-xl font-bold">
          {t('bank.saved')}
        </h3>
        {answers.length === 0 ? (
          <p className="mt-4">{t('bank.none')}</p>
        ) : (
          <>
            <div className="mt-4 max-w-md">
              <label htmlFor={searchId} className="font-semibold">
                {t('bank.search')}
              </label>
              <input
                id={searchId}
                type="search"
                dir="auto"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setFound(new Set(matching(event.target.value).map(({ id }) => id)));
                }}
                className={`mt-1 ${fieldClass}`}
              />
            </div>
            <p role="status" className="mt-2 text-muted-foreground">
              {words ? t('bank.showing', { count: shown.length, total: answers.length }) : ''}
            </p>
            <ul>
              {shown.map((answer) => (
                <li key={answer.id} className="border-b border-border py-5">
                  <AnswerCard
                    answer={answer}
                    onRemoved={() => {
                      announce(t('delete.done'));
                      document.getElementById(NEW_QUESTION)?.focus();
                    }}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <NewAnswer />
    </section>
  );
}

function AnswerFields(props: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  /** The id of the question field, when something else moves the focus there. */
  questionId?: string;
}) {
  const { t } = useTranslation('personal');
  const id = useId();
  const field = (key: keyof Draft, label: string, long = false) => (
    <div className={long ? '@xl:col-span-2' : undefined}>
      <label
        htmlFor={key === 'question' && props.questionId ? props.questionId : `${id}-${key}`}
        className="font-semibold"
      >
        {label}
      </label>
      {long ? (
        <textarea
          id={`${id}-${key}`}
          dir="auto"
          rows={3}
          maxLength={10_000}
          value={props.draft[key]}
          onChange={(event) => props.onChange({ ...props.draft, [key]: event.target.value })}
          className={`mt-1 field-sizing-content ${fieldClass}`}
        />
      ) : (
        <input
          id={key === 'question' && props.questionId ? props.questionId : `${id}-${key}`}
          dir="auto"
          maxLength={key === 'company' ? 300 : 1_000}
          value={props.draft[key]}
          onChange={(event) => props.onChange({ ...props.draft, [key]: event.target.value })}
          className={`mt-1 ${fieldClass}`}
        />
      )}
    </div>
  );
  return (
    <div className="mt-3 grid gap-4 @xl:grid-cols-2">
      {field('question', t('field.answer.question'))}
      {field('company', t('bank.company'))}
      {field('answer', t('field.answer.answer'), true)}
    </div>
  );
}

function ProblemLine({ problem }: { problem: Problem }) {
  const { t } = useTranslation('personal');
  if (!problem) return null;
  return (
    <div className="mt-3" role="alert">
      <ProblemText>{t(problem === 'forbidden' ? 'forbidden' : 'saveError')}</ProblemText>
    </div>
  );
}

function AnswerCard({ answer, onRemoved }: { answer: SavedAnswer; onRemoved: () => void }) {
  const { t } = useTranslation('personal');
  const [draft, setDraft] = useState<Draft>({
    question: answer.question,
    answer: answer.answer,
    company: answer.company ?? '',
  });
  const [problem, setProblem] = useState<Problem>(null);
  const heading = `${answer.id}-heading`;
  return (
    <article aria-labelledby={heading}>
      <h4 id={heading} className="text-lg font-bold">
        <bdi>{answer.question}</bdi>
      </h4>
      <div className="mt-1 text-muted-foreground">
        <p>{t(answer.source === 'user' ? 'bank.byYou' : 'bank.approved')}</p>
        <p>{t('bank.used', { count: answer.timesUsed })}</p>
      </div>
      <EditingForm value={draft} onSave={async (next) => setProblem(await save(next, answer.id))}>
        <ProblemLine problem={problem} />
        {!draft.question.trim() && <p className="mt-3">{t('bank.needsQuestion')}</p>}
        <AnswerFields draft={draft} onChange={setDraft} />
      </EditingForm>
      <div className="mt-4">
        <ConfirmButton
          tone="danger"
          about={heading}
          title={t('delete.title')}
          message={t('bank.deleteMessage')}
          confirmLabel={t('delete.confirm')}
          cancelLabel={t('delete.cancel')}
          onConfirm={() => {
            void window.api.answers.remove(answer.id).then(onRemoved);
          }}
        >
          {t('delete.button')}
        </ConfirmButton>
      </div>
    </article>
  );
}

function NewAnswer() {
  const { t } = useTranslation('personal');
  const announce = useAnnounce();
  const [draft, setDraft] = useState<Draft>(empty);
  const [problem, setProblem] = useState<Problem>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.question.trim()) {
      setProblem(null);
      return;
    }
    setBusy(true);
    const result = await save(draft);
    setBusy(false);
    setProblem(result);
    if (result) return;
    setDraft(empty);
    announce(t('bank.added'));
    document.getElementById(NEW_QUESTION)?.focus();
  };
  return (
    <section aria-labelledby="new-answer" className="mt-10">
      <h3 id="new-answer" className="border-b border-border pb-2 text-xl font-bold">
        {t('bank.add')}
      </h3>
      <form onSubmit={(event) => void submit(event)}>
        <ProblemLine problem={problem} />
        <AnswerFields draft={draft} onChange={setDraft} questionId={NEW_QUESTION} />
        <Button type="submit" className="mt-4" disabled={busy || !draft.question.trim()}>
          {t('bank.save')}
        </Button>
      </form>
    </section>
  );
}
