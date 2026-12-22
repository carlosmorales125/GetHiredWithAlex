import { TriangleAlert } from 'lucide-react';
import { startTransition, useId, useOptimistic, type ReactNode } from 'react';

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

/** A promise when the change still has to be saved. */
type OnChange<T> = (value: T) => Promise<unknown> | void;

/**
 * Shows a choice at once, while it is being saved. Otherwise the control would jump back for a
 * moment, and screen readers could read out the old state. If saving fails, it does go back.
 */
function useAtOnce<T>(value: T, onChange: OnChange<T>): [T, (next: T) => void] {
  const [shown, show] = useOptimistic(value);
  const change = (next: T) => {
    const saving = onChange(next);
    if (!saving) return;
    startTransition(async () => {
      show(next);
      // Whoever saves it also says what went wrong.
      await saving.catch(() => {});
    });
  };
  return [shown, change];
}

export function Toggle(props: { label: string; checked: boolean; onChange: OnChange<boolean> }) {
  const [checked, change] = useAtOnce(props.checked, props.onChange);
  return (
    <label className="mt-4 flex min-h-6 w-fit items-center gap-3 font-semibold">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => change(event.target.checked)}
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
  onChange: OnChange<T>;
}) {
  const name = useId();
  const [chosen, change] = useAtOnce(props.value, props.onChange);
  return (
    <fieldset className="mt-5">
      <legend className="font-semibold">{props.legend}</legend>
      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
        {props.options.map(([value, label]) => (
          <label key={value} className="flex min-h-6 items-center gap-2">
            <input
              type="radio"
              name={name}
              checked={value === chosen}
              onChange={() => change(value)}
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
  onChange: OnChange<string>;
  /** The id of a text that says more about the choice. */
  describedBy?: string | undefined;
}) {
  const id = useId();
  const [chosen, change] = useAtOnce(props.value, props.onChange);
  return (
    <div className="mt-5 max-w-md">
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      <select
        id={id}
        value={chosen}
        aria-describedby={props.describedBy}
        onChange={(event) => change(event.target.value)}
        className={`mt-1 ${fieldClass}`}
      >
        {props.options.map(({ value, label, lang }) => (
          <option key={value} value={value} lang={lang}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** A number saved as the user types, kept between `min` and `max`. */
export function NumberField(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      <input
        id={id}
        type="number"
        min={props.min}
        max={props.max}
        step={props.step}
        defaultValue={props.value}
        onChange={(event) => {
          const value = Number(event.target.value);
          if (event.target.value === '' || !Number.isFinite(value)) return;
          const kept = Math.min(props.max, Math.max(props.min, value));
          props.onChange(props.step < 1 ? Math.round(kept * 100) / 100 : Math.round(kept));
        }}
        className={`mt-1 ${fieldClass}`}
      />
    </div>
  );
}
