import { useQuery } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PersonalInput, PersonalKind } from '@shared/personal';
import { fieldClass } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { usePersonal, useResumes } from '@/lib/queries';
import { isolate } from '@/lib/words';
import { itemName } from './field-specs';

/** The parts that describe a kind together, where its name alone says too little. */
const PARTS: Partial<Record<PersonalKind, string[]>> = {
  person: ['firstName', 'lastName'],
  address: ['street', 'city', 'region', 'postalCode', 'country'],
  job: ['title', 'company'],
  school: ['school', 'degree', 'field'],
};

/** What one thing found in a resume is, in a few words. */
function useDescribe() {
  const { language } = useAppearance();
  const parts = new Intl.ListFormat(language, { style: 'short', type: 'unit' });
  // The parts of a name go side by side, without commas.
  const name = new Intl.ListFormat(language, { style: 'narrow', type: 'unit' });
  return (input: PersonalInput): string => {
    const data = input.data as Record<string, unknown>;
    const texts = (keys: string[]) =>
      (input.kind === 'person' ? name : parts).format(
        keys
          .map((key) => data[key])
          .filter((value): value is string => typeof value === 'string' && value.trim() !== ''),
      );
    const keys = PARTS[input.kind];
    return keys ? texts(keys) : itemName(input.kind, input.data);
  };
}

/**
 * What Alex found in a resume and isn't in Your details yet. Nothing is kept until the user
 * agrees, and they can leave out anything.
 */
export function FromResume() {
  const { t } = useTranslation('personal');
  const resumes = (useResumes().data ?? []).filter((resume) => resume.ready);
  const [chosen, setChosen] = useState<string | null>(null);
  const id = useId();
  if (resumes.length === 0) return <p className="mt-3">{t('import.noResume')}</p>;
  const resume =
    resumes.find((one) => one.id === chosen) ?? resumes.find((one) => one.isDefault) ?? resumes[0]!;
  return (
    <div className="mt-3">
      {resumes.length > 1 && (
        <div className="max-w-md">
          <label htmlFor={id} className="font-semibold">
            {t('import.resume')}
          </label>
          <select
            id={id}
            value={resume.id}
            onChange={(event) => setChosen(event.target.value)}
            className={`mt-1 ${fieldClass}`}
          >
            {resumes.map((one) => (
              <option key={one.id} value={one.id}>
                {one.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <Found resumeId={resume.id} resumeName={resume.name} />
    </div>
  );
}

function Found({ resumeId, resumeName }: { resumeId: string; resumeName: string }) {
  const { t } = useTranslation('personal');
  // Asked again whenever Your details change, so what is already there isn't offered.
  const changed = usePersonal().dataUpdatedAt;
  // What the user left out, by content, so it stays left out when the list is read again.
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
  const found = useQuery({
    queryKey: ['personal:fromResume', resumeId, changed],
    queryFn: () => window.api.personal.fromResume(resumeId) as Promise<PersonalInput[]>,
  }).data;
  if (!found) return null;
  if (found.length === 0) return <p className="mt-3">{t('import.nothing')}</p>;
  return (
    <Choices
      resumeId={resumeId}
      resumeName={resumeName}
      found={found}
      left={left}
      onLeftChange={setLeft}
    />
  );
}

const keyOf = (input: PersonalInput) => JSON.stringify(input);

function Choices(props: {
  resumeId: string;
  resumeName: string;
  found: PersonalInput[];
  left: ReadonlySet<string>;
  onLeftChange: (left: ReadonlySet<string>) => void;
}) {
  const { t } = useTranslation('personal');
  const describe = useDescribe();
  const announce = useAnnounce();
  const { left } = props;
  const [busy, setBusy] = useState(false);
  const items = props.found.filter((input) => !left.has(keyOf(input)));
  const add = async () => {
    setBusy(true);
    try {
      const count = await window.api.personal.addFromResume({ resumeId: props.resumeId, items });
      announce(t('import.added', { count }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <fieldset className="mt-4">
        <legend className="font-semibold">
          {t('import.found', { name: isolate(props.resumeName) })}
        </legend>
        <ul className="mt-2 space-y-1">
          {props.found.map((input) => (
            <li key={keyOf(input)}>
              <label className="flex min-h-6 items-start gap-2">
                <input
                  type="checkbox"
                  checked={!left.has(keyOf(input))}
                  onChange={(event) => {
                    const next = new Set(left);
                    if (event.target.checked) next.delete(keyOf(input));
                    else next.add(keyOf(input));
                    props.onLeftChange(next);
                  }}
                  className="mt-1 size-5 shrink-0 accent-primary"
                />
                <span dir="auto">
                  {t(`import.item.${input.kind}` as never, { value: isolate(describe(input)) })}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <Button className="mt-4" disabled={busy || items.length === 0} onClick={() => void add()}>
        {t('import.add')}
      </Button>
    </>
  );
}
