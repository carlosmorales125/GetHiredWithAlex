import { useMutation } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LETTER_BODIES,
  LETTER_LENGTHS,
  LETTER_OPENINGS,
  LETTER_TONES,
  type LetterSample,
  type LetterStyle,
  type LetterStyleSummary,
} from '@shared/letters';
import type { Settings } from '@shared/settings';
import { AddFiles } from '@/components/add-files';
import { ConfirmButton } from '@/components/confirm-dialog';
import { EditingForm, Field } from '@/components/editing';
import { StyleSummary, useStyleName } from '@/components/letters/style-text';
import { Choice, fieldClass, ProblemText, Section, Select } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useLetters, useSaveSettings } from '@/lib/queries';

function Pick<T extends string>(props: {
  label: string;
  value: T;
  options: readonly T[];
  text: (value: T) => string;
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      <select
        id={id}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value as T)}
        className={`mt-1 ${fieldClass}`}
      >
        {props.options.map((value) => (
          <option key={value} value={value}>
            {props.text(value)}
          </option>
        ))}
      </select>
    </div>
  );
}

function Count(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  // What is being typed, which may be outside the limits until it is finished.
  const [typed, setTyped] = useState<string | null>(null);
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
        value={typed ?? props.value}
        onChange={(event) => {
          setTyped(event.target.value);
          const value = Math.round(Number(event.target.value));
          if (value >= props.min && value <= props.max) props.onChange(value);
        }}
        onBlur={() => {
          if (typed === null) return;
          setTyped(null);
          const value = Math.round(Number(typed));
          if (typed.trim() !== '' && Number.isFinite(value)) {
            props.onChange(Math.min(props.max, Math.max(props.min, value)));
          }
        }}
        className={`mt-1 ${fieldClass}`}
      />
    </div>
  );
}

/** What the user can change in a style, saved as they type. */
function StyleFields({
  value,
  onChange,
}: {
  value: LetterStyle;
  onChange: (style: LetterStyle) => void;
}) {
  const { t } = useTranslation('letters');
  const set = <K extends keyof LetterStyle>(key: K, next: LetterStyle[K]) =>
    onChange({ ...value, [key]: next });
  return (
    <div className="mt-3 grid gap-4 @xl:grid-cols-2">
      <Pick
        label={t('field.tone')}
        value={value.tone}
        options={LETTER_TONES}
        text={(tone) => t(`tone.${tone}`)}
        onChange={(tone) => set('tone', tone)}
      />
      <Pick
        label={t('field.opening')}
        value={value.opening}
        options={LETTER_OPENINGS}
        text={(opening) => t(`opening.${opening}`)}
        onChange={(opening) => set('opening', opening)}
      />
      <Pick
        label={t('field.body')}
        value={value.body}
        options={LETTER_BODIES}
        text={(body) => t(`body.${body}`)}
        onChange={(body) => set('body', body)}
      />
      <Count
        label={t('field.words')}
        value={value.words}
        min={50}
        max={1000}
        onChange={(words) => set('words', words)}
      />
      <Count
        label={t('field.paragraphs')}
        value={value.paragraphs}
        min={1}
        max={8}
        onChange={(paragraphs) => set('paragraphs', paragraphs)}
      />
      <div>
        <Field
          label={t('field.greeting')}
          value={value.greeting}
          onChange={(greeting) => set('greeting', greeting.slice(0, 80))}
        />
        <p className="mt-1 text-muted-foreground">{t('field.greetingHint')}</p>
      </div>
      <Field
        label={t('field.signOff')}
        value={value.signOff}
        onChange={(signOff) => set('signOff', signOff.slice(0, 80))}
      />
    </div>
  );
}

function StyleCard({ style, number }: { style: LetterStyleSummary; number: number }) {
  const { t } = useTranslation('letters');
  const announce = useAnnounce();
  const nameOf = useStyleName();
  const heading = useId();
  const [draft, setDraft] = useState({ name: style.name ?? '', style: style.style });
  const name = nameOf({ name: draft.name }, number);
  const makeDefault = useMutation({
    mutationFn: () => window.api.letters.setDefault(style.id),
    onSuccess: () => announce(t('styles.madeDefault', { name })),
  });
  const remove = useMutation({
    mutationFn: () => window.api.letters.removeStyle(style.id),
    onSuccess: () => announce(t('styles.removed', { name })),
  });
  return (
    <li className="border-t border-border py-5 first:border-t-0">
      <article aria-labelledby={heading}>
        <h4 id={heading} className="text-lg font-bold">
          <bdi>{name}</bdi>
        </h4>
        {style.isDefault && <p className="font-semibold">{t('styles.default')}</p>}
        <StyleSummary style={draft.style} />
        <p className="mt-1 text-muted-foreground">
          {t('styles.letters', { count: style.letters })}
        </p>
        <EditingForm
          value={draft}
          onSave={async (next) => {
            await window.api.letters.rename({ id: style.id, name: next.name.slice(0, 100) });
            await window.api.letters.edit({ id: style.id, style: next.style });
          }}
        >
          <div className="mt-3 max-w-md">
            <Field
              label={t('styles.name')}
              value={draft.name}
              onChange={(value) => setDraft({ ...draft, name: value.slice(0, 100) })}
            />
          </div>
          <details className="mt-4">
            <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
              {t('styles.change')}
            </summary>
            <StyleFields
              value={draft.style}
              onChange={(next) => setDraft({ ...draft, style: next })}
            />
          </details>
        </EditingForm>
        <div className="mt-4 flex flex-wrap gap-3">
          {!style.isDefault && (
            <Button
              variant="outline"
              id={`${heading}-default`}
              aria-labelledby={`${heading}-default ${heading}`}
              onClick={() => makeDefault.mutate()}
            >
              {t('styles.makeDefault')}
            </Button>
          )}
          <ConfirmButton
            about={heading}
            tone="danger"
            title={t('styles.removeTitle')}
            message={t('styles.removeMessage', { name, count: style.letters })}
            confirmLabel={t('styles.remove')}
            cancelLabel={t('keep')}
            onConfirm={() => remove.mutate()}
          >
            {t('styles.remove')}
          </ConfirmButton>
        </div>
      </article>
    </li>
  );
}

function SampleRow({ sample }: { sample: LetterSample }) {
  const { t } = useTranslation('letters');
  const announce = useAnnounce();
  const id = useId();
  const remove = useMutation({
    mutationFn: () => window.api.letters.removeLetter(sample.id),
    onSuccess: () => announce(t('letters.removed', { file: sample.sourceName })),
  });
  const status = sample.failed
    ? t('letters.failed')
    : sample.reading
      ? t('letters.reading')
      : t('letters.learned');
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
      <span id={id} className="min-w-0 flex-1 basis-48 break-all font-semibold">
        <bdi>{sample.sourceName}</bdi>
      </span>
      {sample.failed ? <ProblemText>{status}</ProblemText> : <span>{status}</span>}
      <ConfirmButton
        about={id}
        tone="danger"
        title={t('letters.removeTitle')}
        message={t('letters.removeMessage', { file: sample.sourceName })}
        confirmLabel={t('letters.remove')}
        cancelLabel={t('keep')}
        onConfirm={() => remove.mutate()}
      >
        {t('letters.remove')}
      </ConfirmButton>
    </li>
  );
}

/** Settings → Cover letters: past letters, the styles learned from them, and how to pick one. */
export function LetterSettings() {
  const { t } = useTranslation(['letters', 'settings']);
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const { data } = useLetters();
  const readAgain = useMutation({ mutationFn: () => window.api.letters.readAgain() });
  const styles = data?.styles ?? [];
  const samples = data?.samples ?? [];
  const unnamed = styles.length > 1 && styles.some(({ name }) => !name);
  return (
    <Section id="letters" title={t('title')}>
      <p className="mt-3">{t('about')}</p>
      <AddFiles kind="letters" />

      {samples.length > 0 && (
        <>
          <h3 className="mt-8 text-xl font-bold">{t('letters.title')}</h3>
          <ul className="mt-2 divide-y divide-border">
            {samples.map((sample) => (
              <SampleRow key={sample.id} sample={sample} />
            ))}
          </ul>
          {samples.some(({ failed }) => failed) && (
            <Button className="mt-3" variant="outline" onClick={() => readAgain.mutate()}>
              {t('letters.readAgain')}
            </Button>
          )}
        </>
      )}

      <h3 className="mt-8 text-xl font-bold">{t('styles.title')}</h3>
      {styles.length === 0 ? (
        <p className="mt-2">{t('styles.none')}</p>
      ) : (
        <>
          {unnamed && (
            <p className="mt-3 rounded-md border border-primary p-4">
              {t('styles.nameThem', { count: styles.length })}
            </p>
          )}
          <ul className="@container">
            {styles.map((style, index) => (
              <StyleCard key={style.id} style={style} number={index + 1} />
            ))}
          </ul>
        </>
      )}

      {styles.length > 1 && (
        <Choice
          legend={t('choice.legend')}
          value={settings.letter_style_choice}
          options={(['default', 'suggest', 'ask'] as const).map(
            (value) => [value, t(`choice.${value}`)] as const,
          )}
          onChange={(value) => save.mutateAsync({ letter_style_choice: value })}
        />
      )}

      <h3 className="mt-8 text-xl font-bold">{t('builtIn.title')}</h3>
      <p className="mt-2">{t('builtIn.about')}</p>
      <Select
        label={t('builtIn.tone')}
        value={settings.letter_tone}
        options={LETTER_TONES.map((value) => ({ value, label: t(`tone.${value}`) }))}
        onChange={(value) => save.mutateAsync({ letter_tone: value as Settings['letter_tone'] })}
      />
      <Select
        label={t('builtIn.length')}
        value={settings.letter_length}
        options={LETTER_LENGTHS.map((value) => ({ value, label: t(`length.${value}`) }))}
        onChange={(value) =>
          save.mutateAsync({ letter_length: value as Settings['letter_length'] })
        }
      />
      {save.isError && (
        <div className="mt-4">
          <ProblemText>{t('settings:saveError')}</ProblemText>
        </div>
      )}
    </Section>
  );
}
