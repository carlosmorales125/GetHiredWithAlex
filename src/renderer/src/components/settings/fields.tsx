import { TriangleAlert } from 'lucide-react';
import { useId, type ReactNode } from 'react';

/** One part of the settings page. The id is the target of the links at the top. */
export function Section(props: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={props.id} className="mt-12">
      <h2
        id={props.id}
        tabIndex={-1}
        className="border-b border-border pb-2 text-2xl font-bold outline-none"
      >
        {props.title}
      </h2>
      {props.children}
    </section>
  );
}

export function ProblemText({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-2">
      <TriangleAlert aria-hidden className="mt-1 size-4 shrink-0 text-destructive" />
      <span>{children}</span>
    </p>
  );
}

export function Toggle(props: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="mt-4 flex min-h-6 w-fit items-center gap-3 font-semibold">
      <input
        type="checkbox"
        checked={props.checked}
        onChange={(event) => props.onChange(event.target.checked)}
        className="size-5 shrink-0 accent-primary"
      />
      {props.label}
    </label>
  );
}

export function Choice<T extends string>(props: {
  legend: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="mt-5">
      <legend className="font-semibold">{props.legend}</legend>
      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
        {props.options.map(([value, label]) => (
          <label key={value} className="flex min-h-6 items-center gap-2">
            <input
              type="radio"
              name={name}
              checked={value === props.value}
              onChange={() => props.onChange(value)}
              className="size-5 shrink-0 accent-primary"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const fieldClass =
  'min-h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-foreground';

export function Select(props: {
  label: string;
  value: string;
  options: readonly { value: string; label: string; lang?: string }[];
  hint?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="mt-5 max-w-md">
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      <select
        id={id}
        value={props.value}
        aria-describedby={props.hint ? `${id}-hint` : undefined}
        onChange={(event) => props.onChange(event.target.value)}
        className={`mt-1 ${fieldClass}`}
      >
        {props.options.map(({ value, label, lang }) => (
          <option key={value} value={value} lang={lang}>
            {label}
          </option>
        ))}
      </select>
      {props.hint && (
        <p id={`${id}-hint`} className="mt-1 text-muted-foreground">
          {props.hint}
        </p>
      )}
    </div>
  );
}
