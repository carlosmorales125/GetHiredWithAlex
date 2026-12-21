import { useMutation, useQuery } from '@tanstack/react-query';
import { CircleCheck } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import {
  checkAddress,
  DEFAULT_ADDRESSES,
  LOCAL_SERVER_KINDS,
  type LocalServerKind,
} from '@shared/local-server';
import { problemsFor, TASKS, type ModelInfo } from '@shared/models';
import { CONTEXT_SIZES } from '@shared/settings';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ExternalLink } from '@/components/external-link';
import { Choice, fieldClass, ProblemText, Select, Toggle } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useModels, useRefreshModels, useSaveSettings } from '@/lib/queries';
import { wordsFor } from '@/lib/words';

function ServerForm({ hasKey, needsKey }: { hasKey: boolean; needsKey: boolean }) {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const refresh = useRefreshModels();
  const id = useId();
  const saved = settings.local_server;
  const [kind, setKind] = useState<LocalServerKind>(saved.kind);
  const [address, setAddress] = useState(saved.address);
  const [key, setKey] = useState('');
  // Alex tidies the address when it is saved. The form stays, so the button keeps the focus.
  const [shown, setShown] = useState(saved);
  if (shown.kind !== saved.kind || shown.address !== saved.address) {
    setShown(saved);
    setKind(saved.kind);
    setAddress(saved.address);
  }
  const connect = useMutation({
    mutationFn: async () => {
      const result = await window.api.models.setLocalServer({
        kind,
        address,
        ...(key ? { key } : {}),
      });
      if (result !== 'ok') throw new Error(result);
    },
    onSuccess: async () => {
      setKey('');
      await refresh();
    },
  });
  const checked = checkAddress(address);
  const scope = checked.ok ? checked.scope : null;
  const problem = connect.error
    ? t(
        `local.addressProblem.${connect.error.message === 'needs_https' ? 'needs_https' : 'invalid'}`,
        {
          example: DEFAULT_ADDRESSES[kind],
        },
      )
    : null;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        connect.mutate();
      }}
    >
      <Choice
        legend={t('local.server')}
        value={kind}
        options={LOCAL_SERVER_KINDS.map((value) => [value, t(`local.kind.${value}`)])}
        onChange={(next) => {
          setKind(next);
          setAddress(next === saved.kind ? saved.address : DEFAULT_ADDRESSES[next]);
          connect.reset();
        }}
      />
      {kind === 'custom' && <p className="mt-2 text-muted-foreground">{t('local.customHint')}</p>}
      <div className="mt-4 max-w-md">
        <label htmlFor={id} className="font-semibold">
          {t('local.address')}
        </label>
        <input
          id={id}
          dir="ltr"
          required
          spellCheck={false}
          value={address}
          aria-invalid={problem !== null}
          aria-describedby={problem ? `${id}-problem` : `${id}-scope`}
          onChange={(event) => {
            setAddress(event.target.value);
            connect.reset();
          }}
          className={`mt-1 ${fieldClass}`}
        />
      </div>
      <div id={`${id}-scope`} className="mt-2">
        {scope === 'local_network' && <ProblemText>{t('local.networkWarning')}</ProblemText>}
        {scope === 'internet' && <ProblemText>{t('local.internetWarning')}</ProblemText>}
      </div>
      {problem && (
        <div className="mt-2" role="alert">
          <ProblemText id={`${id}-problem`}>{problem}</ProblemText>
        </div>
      )}
      {(kind === 'custom' || needsKey || hasKey) && (
        <div className="mt-4 max-w-md">
          <label htmlFor={`${id}-key`} className="font-semibold">
            {t('local.key')}
          </label>
          <input
            id={`${id}-key`}
            type="password"
            autoComplete="off"
            dir="ltr"
            value={key}
            aria-describedby={hasKey ? `${id}-keep` : undefined}
            onChange={(event) => setKey(event.target.value)}
            className={`mt-1 ${fieldClass}`}
          />
          {hasKey && (
            <p id={`${id}-keep`} className="mt-1 text-muted-foreground">
              {t('local.keepKey')}
            </p>
          )}
        </div>
      )}
      <Button type="submit" className="mt-4">
        {t('local.save')}
      </Button>
    </form>
  );
}

function InstalledModels({ models }: { models: ModelInfo[] }) {
  const { t } = useTranslation('settings');
  const { language } = useAppearance();
  const announce = useAnnounce();
  const refresh = useRefreshModels();
  const format = createFormatters(language);
  const stopped = useRef(false);
  const test = useMutation({
    mutationFn: async (model: string) => {
      stopped.current = false;
      announce(t('local.testing', { model }));
      const tested = await window.api.models.test(model);
      if (!tested && !stopped.current) throw new Error('failed');
      return tested;
    },
    onSuccess: async (tested, model) => {
      if (!tested) return;
      await refresh();
      announce(t('local.testDone', { model }));
    },
    onError: (_error, model) => announce(t('local.testFailed', { model })),
  });
  return (
    <>
      <h4 className="mt-6 font-semibold">{t('local.models')}</h4>
      <ul className="mt-2 border-b border-border">
        {models.map((model) => {
          const problems = problemsFor(model, 'apply').filter((name) => name !== 'unknown_context');
          const testing = test.isPending && test.variables === model.id;
          return (
            <li
              key={model.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border py-3"
            >
              <div className="min-w-0">
                <p className="break-words" dir="auto">
                  {model.name}
                </p>
                {model.sizeBytes !== null && (
                  <p className="text-muted-foreground">{format.gigabytes(model.sizeBytes)}</p>
                )}
                {problems.map((problem) => (
                  <p key={problem}>{t(`models.problem.${problem}`, { words: '' })}</p>
                ))}
              </div>
              {problems.includes('untested') && (
                <Button
                  variant="outline"
                  aria-disabled={test.isPending && !testing}
                  onClick={() => {
                    if (testing) {
                      stopped.current = true;
                      void window.api.models.cancelTest();
                    } else if (!test.isPending) test.mutate(model.id);
                  }}
                >
                  {testing ? t('local.stopTest') : t('local.test')}{' '}
                  <span className="sr-only">{model.name}</span>
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {test.isError && (
        <div className="mt-3">
          <ProblemText>{t('local.testFailed', { model: test.variables })}</ProblemText>
        </div>
      )}
    </>
  );
}

function Downloads({ installed }: { installed: ModelInfo[] }) {
  const { t } = useTranslation('settings');
  const { language } = useAppearance();
  const announce = useAnnounce();
  const refresh = useRefreshModels();
  const format = createFormatters(language);
  const [fraction, setFraction] = useState<number | null>(null);
  const suggestions = useQuery({
    queryKey: ['models:suggestions'],
    queryFn: () => window.api.models.suggestions(),
  });
  useEffect(
    () => window.api.models.onDownloadProgress((progress) => setFraction(progress.fraction)),
    [],
  );
  const download = useMutation({
    mutationFn: async (model: string) => {
      setFraction(null);
      const result = await window.api.models.download(model);
      if (result === 'failed') throw new Error(result);
      return result;
    },
    onSuccess: async (result, model) => {
      await refresh();
      if (result === 'done') announce(t('local.downloadDone', { model }));
    },
    onError: (_error, model) => announce(t('local.downloadFailed', { model })),
  });
  const offered = (suggestions.data ?? []).filter(
    ({ model, fits }) => fits && !installed.some(({ id }) => id === model),
  );
  if (offered.length === 0 && !download.isPending) return null;

  return (
    <>
      <h4 className="mt-6 font-semibold">{t('local.downloads')}</h4>
      <p className="mt-1 text-muted-foreground">{t('local.downloadsHint')}</p>
      {download.isPending ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="flex flex-wrap items-center gap-3">
            {t('local.downloading', { model: download.variables })}
            <progress value={fraction ?? undefined} className="w-48 max-w-full accent-primary" />
          </label>
          {fraction !== null && <span aria-hidden>{format.percent(fraction)}</span>}
          <Button variant="outline" onClick={() => void window.api.models.cancelDownload()}>
            {t('local.stopDownload')}
          </Button>
        </div>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-3">
          {offered.map(({ model, sizeBytes }) => {
            const size = format.gigabytes(sizeBytes);
            return (
              <li key={model}>
                <ConfirmButton
                  tone="normal"
                  title={t('local.downloadTitle', { model })}
                  message={t('local.downloadMessage', { size })}
                  confirmLabel={t('local.downloadConfirm')}
                  cancelLabel={t('local.downloadCancel')}
                  onConfirm={() => download.mutate(model)}
                >
                  <span>
                    {t('local.download', { model })}
                    <span className="block font-normal">{t('local.downloadSize', { size })}</span>
                  </span>
                </ConfirmButton>
              </li>
            );
          })}
        </ul>
      )}
      {download.isError && (
        <div className="mt-3">
          <ProblemText>{t('local.downloadFailed', { model: download.variables })}</ProblemText>
        </div>
      )}
    </>
  );
}

function ContextSizes() {
  const { t } = useTranslation('settings');
  const { settings, language } = useAppearance();
  const save = useSaveSettings();
  const format = createFormatters(language);
  return (
    <details className="mt-6">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {t('local.context')}
      </summary>
      <p className="mt-2 text-muted-foreground">{t('local.contextHint')}</p>
      {TASKS.filter((task) => task !== 'voice').map((task) => (
        <Select
          key={task}
          label={t(`models.task.${task}`)}
          value={String(settings.local_context[task])}
          options={CONTEXT_SIZES[task].map((tokens) => ({
            value: String(tokens),
            label: t('local.words', { words: format.number(wordsFor(tokens)) }),
          }))}
          onChange={(value) =>
            save.mutateAsync({
              local_context: { ...settings.local_context, [task]: Number(value) },
            })
          }
        />
      ))}
    </details>
  );
}

export function LocalSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const models = useModels();
  const heading = useRef<HTMLHeadingElement>(null);
  const on = settings.use_local;
  const local = models.data?.local;
  const { kind } = settings.local_server;
  const server = t(`local.kind.${kind}`);
  const found = useQuery({
    queryKey: ['models:detectLocal'],
    queryFn: () => window.api.models.detectLocal(),
    enabled: !on,
  });
  const use = useMutation({
    mutationFn: (server: { kind: 'ollama' | 'lmstudio'; address: string }) =>
      window.api.models.setLocalServer(server),
    // The button that was pressed goes away.
    onSuccess: () => heading.current?.focus(),
  });

  return (
    <section aria-labelledby="local" className="mt-10">
      <h3 id="local" ref={heading} tabIndex={-1} className="text-lg font-bold outline-none">
        {t('local.title')}
      </h3>
      <p className="mt-2">{t('local.description')}</p>
      <Toggle
        label={t('local.use')}
        checked={on}
        onChange={(use_local) => save.mutateAsync({ use_local })}
      />
      {!on &&
        found.data?.map((running) => {
          const name = t(`local.kind.${running.kind}`);
          return (
            <div key={running.kind} className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <p>{t('local.found', { server: name })}</p>
              <Button variant="outline" onClick={() => use.mutate(running)}>
                {t('local.useFound', { server: name })}
              </Button>
            </div>
          );
        })}
      {!on && found.data?.length === 0 && (
        <>
          <p className="mt-4">{t('local.none')}</p>
          <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            <ExternalLink to="ollama">{t('local.getOllama')}</ExternalLink>
            <ExternalLink to="lmStudio">{t('local.getLmStudio')}</ExternalLink>
            <Button variant="link" onClick={() => void found.refetch()}>
              {t('local.lookAgain')}
            </Button>
          </p>
        </>
      )}
      {on && local && (
        <>
          <ServerForm hasKey={local.hasKey} needsKey={local.state === 'needs_key'} />
          <div role="status" className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            {models.isFetching && <p>{t('local.checking')}</p>}
            {!models.isFetching && local.state === 'running' && (
              <p className="flex items-start gap-2 font-semibold">
                <CircleCheck aria-hidden className="mt-1 size-4 shrink-0 text-success" />
                <span>{t('local.state.running', { count: local.models.length })}</span>
              </p>
            )}
            {!models.isFetching && local.state !== 'running' && local.state !== 'off' && (
              <ProblemText>{t(`local.state.${local.state}`, { server })}</ProblemText>
            )}
          </div>
          <Button variant="link" className="mt-2" onClick={() => void models.refetch()}>
            {t('local.checkAgain')}
          </Button>
          {local.models.length > 0 && <InstalledModels models={local.models} />}
          {kind === 'ollama' && local.state === 'running' && <Downloads installed={local.models} />}
          {kind === 'ollama' && <ContextSizes />}
        </>
      )}
    </section>
  );
}
