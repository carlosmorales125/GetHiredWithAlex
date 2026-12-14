import { useMutation } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, ChevronLeft, Trash2, type LucideIcon } from 'lucide-react';
import { createContext, use, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SECTIONS, type Resume, type ResumeDetails, type SectionName } from '@shared/resume';
import { BASICS, SECTION_FIELDS, type PointsKey } from '@/components/resumes/section-fields';
import { Screen } from '@/components/screen';
import { fieldClass, ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useNavigate } from '@/lib/navigation';
import { useResume } from '@/lib/queries';
import {
  insertAt,
  moveItem,
  newEntry,
  removeAt,
  replaceAt,
  toSave,
  type Entry,
} from '@/lib/resume-edit';

/** The same limits as in the resume schema. */
const MAX_TEXT = 5_000;
const MAX_ENTRIES = 100;
const MAX_POINTS = 200;
const SAVE_DELAY_MS = 500;

/** What was removed last, and the list it came from, so it can be put back. */
interface Removed {
  list: string;
  index: number;
  item: unknown;
}
interface Editing {
  removed: Removed | null;
  setRemoved: (removed: Removed | null) => void;
  /** Moves the focus once the change is on the page. */
  focusNext: (id: string) => void;
}
const EditingContext = createContext<Editing>(null!);

function Field(props: {
  id?: string | undefined;
  label: string;
  value: string;
  multiline?: boolean;
  wide?: boolean;
  onChange: (value: string) => void;
}) {
  const ownId = useId();
  const id = props.id ?? ownId;
  const shared = {
    id,
    dir: 'auto',
    maxLength: MAX_TEXT,
    value: props.value,
    onChange: (event: { target: { value: string } }) => props.onChange(event.target.value),
  } as const;
  return (
    <div className={props.wide || props.multiline ? '@xl:col-span-2' : undefined}>
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      {props.multiline ? (
        <textarea {...shared} rows={2} className={`mt-1 field-sizing-content ${fieldClass}`} />
      ) : (
        <input {...shared} className={`mt-1 ${fieldClass}`} />
      )}
    </div>
  );
}

/** Adding, moving and removing in one list, with the focus always somewhere sensible. */
function useList<T>(list: string, items: readonly T[], onChange: (items: T[]) => void) {
  const { t } = useTranslation('resumes');
  const { removed, setRemoved, focusNext } = use(EditingContext);
  const announce = useAnnounce();
  const change = (next: T[]) => {
    // A place in the list means something else after any other change.
    setRemoved(null);
    onChange(next);
  };
  return {
    add: (item: T) => {
      change([...items, item]);
      focusNext(`${list}-${items.length}`);
    },
    move: (index: number, step: 1 | -1) => {
      const target = index + step;
      change(moveItem(items, index, step));
      const atEnd = step === 1 ? target === items.length - 1 : target === 0;
      focusNext(`${list}-${target}-${(step === 1) === atEnd ? 'up' : 'down'}`);
    },
    remove: (index: number) => {
      change(removeAt(items, index));
      setRemoved({ list, index, item: items[index] });
      focusNext(`${list}-undo`);
      announce(t('editor.removed'));
    },
    undo:
      removed?.list === list
        ? () => {
            change(insertAt(items, removed.index, removed.item as T));
            focusNext(`${list}-${removed.index}`);
          }
        : null,
  };
}

function RowButtons(props: {
  /** The id of the row's first field. */
  row: string;
  labelledBy: string;
  index: number;
  count: number;
  onMove: (step: 1 | -1) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation('resumes');
  const { row, index, count } = props;
  const button = (
    key: 'up' | 'down' | 'remove',
    Icon: LucideIcon,
    disabled: boolean,
    onClick: () => void,
  ) => (
    <button
      type="button"
      id={`${row}-${key}`}
      aria-label={t(`editor.${key}`)}
      aria-labelledby={`${row}-${key} ${props.labelledBy}`}
      title={t(`editor.${key}`)}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md border border-input bg-card hover:bg-background disabled:cursor-default disabled:opacity-40"
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
  return (
    <div className="flex gap-1">
      {button('up', ArrowUp, index === 0, () => props.onMove(-1))}
      {button('down', ArrowDown, index === count - 1, () => props.onMove(1))}
      {button('remove', Trash2, false, props.onRemove)}
    </div>
  );
}

function ListFooter(props: {
  list: string;
  addLabel: string;
  full: boolean;
  onAdd: () => void;
  onUndo: (() => void) | null;
}) {
  const { t } = useTranslation('resumes');
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
      {!props.full && (
        <Button variant="outline" onClick={props.onAdd}>
          {props.addLabel}
        </Button>
      )}
      {props.onUndo && (
        <p>
          <span id={`${props.list}-removed`}>{t('editor.removed')}</span>{' '}
          <Button
            variant="link"
            id={`${props.list}-undo`}
            aria-describedby={`${props.list}-removed`}
            onClick={props.onUndo}
          >
            {t('editor.undo')}
          </Button>
        </p>
      )}
    </div>
  );
}

function Points(props: {
  list: string;
  kind: PointsKey;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const { t } = useTranslation('resumes');
  const { list, kind, items } = props;
  const { add, move, remove, undo } = useList(list, items, props.onChange);
  return (
    <div role="group" aria-labelledby={`${list}-label`} className="mt-4">
      <p id={`${list}-label`} className="font-semibold">
        {t(`points.${kind}.label`)}
      </p>
      <ul>
        {items.map((item, index) => {
          const row = `${list}-${index}`;
          return (
            <li key={index} className="mt-2 flex max-w-none flex-wrap items-start gap-2">
              <label id={`${row}-label`} htmlFor={row} className="sr-only">
                {t(`points.${kind}.item`, { number: index + 1 })}
              </label>
              <textarea
                id={row}
                dir="auto"
                rows={1}
                maxLength={MAX_TEXT}
                value={item}
                onChange={(event) => props.onChange(replaceAt(items, index, event.target.value))}
                className={`field-sizing-content flex-1 basis-60 ${fieldClass}`}
              />
              <RowButtons
                row={row}
                labelledBy={`${row}-label`}
                index={index}
                count={items.length}
                onMove={(step) => move(index, step)}
                onRemove={() => remove(index)}
              />
            </li>
          );
        })}
      </ul>
      <ListFooter
        list={list}
        addLabel={t(`points.${kind}.add`)}
        full={items.length >= MAX_POINTS}
        onAdd={() => add('')}
        onUndo={undo}
      />
    </div>
  );
}

function SectionForm(props: {
  section: SectionName;
  entries: Entry[];
  onChange: (entries: Entry[]) => void;
}) {
  const { t } = useTranslation('resumes');
  const { section, entries } = props;
  const { fields, ...lists } = SECTION_FIELDS[section];
  const { lines, points } = { lines: undefined, points: undefined, ...lists };
  const { add, move, remove, undo } = useList(section, entries, props.onChange);
  return (
    <section aria-labelledby={`${section}-title`} className="mt-10">
      <h2 id={`${section}-title`} className="border-b border-border pb-2 text-2xl font-bold">
        {t(`section.${section}`)}
      </h2>
      {entries.map((entry, index) => {
        const row = `${section}-${index}`;
        const change = (key: string, value: string | string[]) =>
          props.onChange(replaceAt(entries, index, { ...entry, [key]: value }));
        return (
          <div
            key={index}
            role="group"
            aria-labelledby={`${row}-label`}
            className="border-b border-border py-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 id={`${row}-label`} className="font-semibold text-muted-foreground">
                {t(`entry.${section}`, { number: index + 1 })}
              </h3>
              <RowButtons
                row={row}
                labelledBy={`${row}-label`}
                index={index}
                count={entries.length}
                onMove={(step) => move(index, step)}
                onRemove={() => remove(index)}
              />
            </div>
            <div className="mt-2 grid gap-x-5 gap-y-3 @xl:grid-cols-2">
              {fields.map(([key, label], position) => (
                <Field
                  key={key}
                  id={position === 0 ? row : undefined}
                  label={t(`field.${label}`)}
                  value={entry[key] as string}
                  wide={position === 0 && fields.length % 2 === 1}
                  onChange={(value) => change(key, value)}
                />
              ))}
              {lines && (
                <Field
                  label={t(`field.${lines}`)}
                  multiline
                  value={(entry[lines] as string[]).join('\n')}
                  onChange={(value) => change(lines, value.split('\n'))}
                />
              )}
            </div>
            {points && (
              <Points
                list={`${row}-${points}`}
                kind={points}
                items={entry[points] as string[]}
                onChange={(items) => change(points, items)}
              />
            )}
          </div>
        );
      })}
      <ListFooter
        list={section}
        addLabel={t(`addEntry.${section}`)}
        full={entries.length >= MAX_ENTRIES}
        onAdd={() => add(newEntry(section))}
        onUndo={undo}
      />
    </section>
  );
}

function Checks({ details }: { details: ResumeDetails }) {
  const { t } = useTranslation('resumes');
  const [open, setOpen] = useState(details.checks > 0);
  if (!open) return null;
  const list = (kind: 'unsupported' | 'missing') =>
    details[kind].length > 0 && (
      <>
        <p className="mt-3">{t(`checks.${kind}`)}</p>
        <ul className="mt-1 list-disc space-y-1 ps-6">
          {details[kind].map((text, index) => (
            <li key={index} dir="auto" className="break-words">
              {text}
            </li>
          ))}
        </ul>
      </>
    );
  return (
    <section
      aria-labelledby="checks-title"
      className="mt-6 border-s-4 border-primary bg-background p-5"
    >
      <h2 id="checks-title" className="text-xl font-bold">
        {t('checks.title')}
      </h2>
      {list('unsupported')}
      {list('missing')}
      <Button
        variant="outline"
        className="mt-4"
        onClick={() => {
          setOpen(false);
          document.querySelector('h1')?.focus({ preventScroll: true });
          void window.api.resumes.dismissChecks(details.id);
        }}
      >
        {t('checks.done')}
      </Button>
    </section>
  );
}

/** Saves a moment after the last change, and at once when the user leaves. */
function useAutosave(id: string, resume: Resume) {
  const save = useMutation({
    mutationFn: (value: Resume) => window.api.resumes.save({ id, resume: toSave(value) }),
  });
  const { mutate } = save;
  const unsaved = useRef<Resume | null>(null);
  const saved = useRef(resume);

  useEffect(() => {
    if (resume === saved.current) return;
    unsaved.current = resume;
    const flush = () => {
      if (!unsaved.current) return;
      saved.current = unsaved.current;
      mutate(unsaved.current);
      unsaved.current = null;
    };
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    window.addEventListener('pagehide', flush);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', flush);
    };
  }, [resume, mutate]);
  useEffect(
    () => () => {
      if (unsaved.current) mutate(unsaved.current);
      unsaved.current = null;
    },
    [mutate],
  );
  return save.isError;
}

function Form({ details, start }: { details: ResumeDetails; start: Resume }) {
  const { t } = useTranslation('resumes');
  const [resume, setResume] = useState(start);
  const [removed, setRemoved] = useState<Removed | null>(null);
  const nextFocus = useRef<string | null>(null);
  const failed = useAutosave(details.id, resume);

  useLayoutEffect(() => {
    if (nextFocus.current === null) return;
    document.getElementById(nextFocus.current)?.focus();
    nextFocus.current = null;
  });
  const { basics } = resume;
  const changeBasics = (patch: Partial<Resume['basics']>) =>
    setResume({ ...resume, basics: { ...basics, ...patch } });

  return (
    <EditingContext
      value={{
        removed,
        setRemoved,
        focusNext: (id) => {
          nextFocus.current = id;
        },
      }}
    >
      <p className="mt-2 text-muted-foreground">{t('editor.saving')}</p>
      {failed && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('editor.saveError')}</ProblemText>
        </div>
      )}
      <Checks details={details} />
      <details className="mt-6">
        <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
          {t('editor.original')}
        </summary>
        <div dir="auto" className="mt-3 border border-border p-4 break-words whitespace-pre-wrap">
          {details.text}
        </div>
      </details>

      <section aria-labelledby="basics-title" className="mt-10">
        <h2 id="basics-title" className="border-b border-border pb-2 text-2xl font-bold">
          {t('section.basics')}
        </h2>
        <div className="mt-4 grid gap-x-5 gap-y-3 @xl:grid-cols-2">
          {BASICS.map(([key, label]) => (
            <Field
              key={key}
              label={t(`field.${label}`)}
              value={basics[key]}
              wide={key === 'location'}
              onChange={(value) => changeBasics({ [key]: value })}
            />
          ))}
          <Field
            label={t('field.links')}
            multiline
            value={basics.links.join('\n')}
            onChange={(value) => changeBasics({ links: value.split('\n') })}
          />
          <Field
            label={t('field.summary')}
            multiline
            value={basics.summary}
            onChange={(summary) => changeBasics({ summary })}
          />
        </div>
      </section>
      {SECTIONS.map((section) => (
        <SectionForm
          key={section}
          section={section}
          entries={resume[section] as Entry[]}
          onChange={(entries) => setResume({ ...resume, [section]: entries })}
        />
      ))}
    </EditingContext>
  );
}

export function ResumeEditor({ id, takeFocus }: { id: string; takeFocus: boolean }) {
  const { t } = useTranslation(['resumes', 'common']);
  const navigate = useNavigate();
  const { data: details, isError } = useResume(id);
  const back = (
    <Button variant="link" className="mb-3" onClick={() => navigate({ screen: 'resumes' })}>
      <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
      {t('editor.back')}
    </Button>
  );
  if (details === undefined && !isError) return null;
  const name = details?.name ?? t('title');
  return (
    <div>
      {back}
      <Screen name={name} heading={<bdi>{name}</bdi>} takeFocus={takeFocus}>
        {details?.resume ? (
          <Form details={details} start={details.resume} />
        ) : (
          <div className="mt-4">
            <ProblemText>{isError ? t('common:loadError') : t('editor.gone')}</ProblemText>
          </div>
        )}
      </Screen>
    </div>
  );
}
