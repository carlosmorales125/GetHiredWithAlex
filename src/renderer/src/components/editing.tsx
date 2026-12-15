import { useMutation } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Trash2, type LucideIcon } from 'lucide-react';
import {
  createContext,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { fieldClass, ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { insertAt, moveItem, removeAt, replaceAt } from '@/lib/resume-edit';

/** The same limits as in the schemas. */
const MAX_TEXT = 5_000;
export const MAX_ENTRIES = 100;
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

export function Field(props: {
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
export function useList<T>(list: string, items: readonly T[], onChange: (items: T[]) => void) {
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

export function RowButtons(props: {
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

export function ListFooter(props: {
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

/** A list of texts. Each has a field of its own and can be moved. */
export function Points(props: {
  list: string;
  label: string;
  itemLabel: (number: number) => string;
  addLabel: string;
  /** How many the schema allows. */
  max?: number;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const { list, items } = props;
  const { add, move, remove, undo } = useList(list, items, props.onChange);
  return (
    <div role="group" aria-labelledby={`${list}-label`} className="mt-4">
      <p id={`${list}-label`} className="font-semibold">
        {props.label}
      </p>
      <ul>
        {items.map((item, index) => {
          const row = `${list}-${index}`;
          return (
            <li key={index} className="mt-2 flex max-w-none flex-wrap items-start gap-2">
              <label id={`${row}-label`} htmlFor={row} className="sr-only">
                {props.itemLabel(index + 1)}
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
        addLabel={props.addLabel}
        full={items.length >= (props.max ?? MAX_POINTS)}
        onAdd={() => add('')}
        onUndo={undo}
      />
    </div>
  );
}

/** Saves a moment after the last change, and at once when the user leaves. */
export function useAutosave<T>(value: T, onSave: (value: T) => Promise<unknown>) {
  const save = useMutation({ mutationFn: onSave });
  const { mutate } = save;
  const unsaved = useRef<T | null>(null);
  const saved = useRef(value);

  useEffect(() => {
    if (value === saved.current) return;
    unsaved.current = value;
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
  }, [value, mutate]);
  useEffect(
    () => () => {
      if (unsaved.current) mutate(unsaved.current);
      unsaved.current = null;
    },
    [mutate],
  );
  return save.isError;
}

/** Around the fields of one document. Saves as the user types. */
export function EditingForm<T>(props: {
  value: T;
  onSave: (value: T) => Promise<unknown>;
  children: ReactNode;
}) {
  const { t } = useTranslation('resumes');
  const [removed, setRemoved] = useState<Removed | null>(null);
  const nextFocus = useRef<string | null>(null);
  const failed = useAutosave(props.value, props.onSave);

  useLayoutEffect(() => {
    if (nextFocus.current === null) return;
    document.getElementById(nextFocus.current)?.focus();
    nextFocus.current = null;
  });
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
      {props.children}
    </EditingContext>
  );
}

/** The text that a document was made from, closed until the user wants to compare. */
export function SourceText({ title, text }: { title: string; text: string }) {
  return (
    <details className="mt-6">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {title}
      </summary>
      <div dir="auto" className="mt-3 border border-border p-4 break-words whitespace-pre-wrap">
        {text}
      </div>
    </details>
  );
}
