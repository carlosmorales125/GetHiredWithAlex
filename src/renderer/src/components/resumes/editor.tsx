import { ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SECTIONS, type Resume, type ResumeDetails, type SectionName } from '@shared/resume';
import {
  EditingForm,
  Field,
  ListFooter,
  MAX_ENTRIES,
  Points,
  RowButtons,
  SourceText,
  useList,
} from '@/components/editing';
import { BASICS, SECTION_FIELDS } from '@/components/resumes/section-fields';
import { Screen } from '@/components/screen';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@/lib/navigation';
import { useResume } from '@/lib/queries';
import { newEntry, replaceAt, toSave, type Entry } from '@/lib/resume-edit';

export function SectionForm(props: {
  section: SectionName;
  entries: Entry[];
  onChange: (entries: Entry[]) => void;
  /** `h3` when the form is part of a bigger document. */
  heading?: 'h2' | 'h3';
}) {
  const Heading = props.heading ?? 'h2';
  const { t } = useTranslation('resumes');
  const { section, entries } = props;
  const { fields, ...lists } = SECTION_FIELDS[section];
  const { lines, points } = { lines: undefined, points: undefined, ...lists };
  const { add, move, remove, undo } = useList(section, entries, props.onChange);
  return (
    <section aria-labelledby={`${section}-title`} className="mt-10">
      <Heading id={`${section}-title`} className="border-b border-border pb-2 text-2xl font-bold">
        {t(`section.${section}`)}
      </Heading>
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
                label={t(`points.${points}.label`)}
                itemLabel={(number) => t(`points.${points}.item`, { number })}
                addLabel={t(`points.${points}.add`)}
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

function Form({ details, start }: { details: ResumeDetails; start: Resume }) {
  const { t } = useTranslation('resumes');
  const [resume, setResume] = useState(start);
  const { basics } = resume;
  const changeBasics = (patch: Partial<Resume['basics']>) =>
    setResume({ ...resume, basics: { ...basics, ...patch } });

  return (
    <EditingForm
      value={resume}
      onSave={(value) => window.api.resumes.save({ id: details.id, resume: toSave(value) })}
    >
      <Checks details={details} />
      <SourceText title={t('editor.original')} text={details.text} />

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
    </EditingForm>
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
