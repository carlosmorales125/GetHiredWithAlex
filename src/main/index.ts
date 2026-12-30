import { rm } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { totalmem } from 'node:os';
import type { BrowserWindow } from 'electron';
import {
  app,
  clipboard,
  dialog,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  nativeTheme,
  net,
  powerMonitor,
  session as electronSession,
  shell,
  systemPreferences,
  Tray,
  type WebContents,
} from 'electron';
import electronUpdater from 'electron-updater';
import type { Appearance, IpcEvent, IpcEventPayload } from '@shared/ipc-contract';
import { formLanguageOf, PSEUDO_RTL, resolveUiLanguage } from '@shared/languages';
import { DEFAULT_ADDRESSES } from '@shared/local-server';
import { RpcError } from '@shared/rpc';
import { registerAppScheme, serveApp } from './app-protocol';
import { openDatabase, type AlexDatabase } from './db';
import { looksEncrypted } from './db/encryption';
import { readEnvironment, type Environment } from './environment';
import { availableLanguages, createMainI18n, documentWords } from './i18n';
import { registerHandlers } from './ipc/handlers';
import { createIpcRegistrar, createSendRegistrar } from './ipc/register';
import { createAudioRelay } from './voice/audio-relay';
import { micAccess } from './voice/mic-permission';
import { buildMenuTemplate } from './menu';
import { APP_URL, isAppUrl } from './security';
import { callbackPage } from './services/callback-page';
import { createCapabilityStore } from './services/capability-store';
import { electronVault } from './services/electron-vault';
import { exportPdf } from './services/export-service';
import { documentFontCss } from './templates/font-files';
import { exportDocuments } from './documents/export';
import { jobCountryOf } from './jobs/country';
import { homeCountryFor } from '@shared/countries/home';
import { pageSizeFor } from './documents/page-size';
import { resumeConventions } from '@shared/countries/resume';
import { LetterService } from './services/letter-service';
import { JobService } from './services/job-service';
import { LocalModels } from './services/local-models';
import { ModelCatalog } from './services/model-catalog';
import { ModelService } from './services/model-service';
import { OpenRouterService } from './services/openrouter-service';
import { PageReader } from './jobs/page-reader';
import { ApplyService } from './services/apply-service';
import { DocumentEditService, type RequestedEdits } from './services/document-edit-service';
import { EditRunService } from './services/edit-run-service';
import type { DocumentKind } from '@shared/document-edits';
import { ApplicationService } from './services/application-service';
import { ResumeService } from './services/resume-service';
import type { Settings } from '@shared/settings';
import { batchFor } from '@shared/queue';
import { AttentionService } from './services/attention-service';
import { InterruptService } from './services/interrupt-service';
import { keepsRunningInTray, showsTray, trayIconFile, trayMenuTemplate } from './tray';
import { QueueService } from './services/queue-service';
import { startsOn, VoiceModeService } from './voice/voice-mode';
import { VoiceSession } from './voice/voice-session';
import { replyText } from '@shared/reply-text';
import { ScreenContextStore } from './voice/screen-context-store';
import { RunService } from './services/run-service';
import { CommandExecutor } from './services/command-executor';
import { CommandLogService } from './services/command-log-service';
import { commandExecuteHandler, CommandService } from './services/command-service';
import { AnswerBankService } from './services/answer-bank-service';
import { contactFor } from './personal/contact';
import { rirekishoPersonFor } from './personal/rirekisho';
import { knownValues } from './personal/known';
import { PersonalDataService } from './services/personal-data-service';
import { EmailService } from './services/email-service';
import { LegalService } from './services/legal-service';
import { SupportService } from './services/support-service';
import { EMAIL_API } from '@shared/email';
import { SecretsService, type DatabaseKey } from './services/secrets-service';
import { SettingsService } from './services/settings-service';
import { spawnWorker } from './services/spawn-worker';
import { SystemService } from './services/system-service';
import { FakeUpdater } from './services/fake-updater';
import { buildExport } from './services/data-export';
import { applyReset, requestReset } from './services/data-reset';
import { canInstallUpdates, UpdateService, updaterKind } from './services/update-service';
import { WorkerHost } from './services/worker-host';
import { runStartup } from './startup';
import {
  background,
  createWindow,
  decorateTitle,
  focusWindow,
  guardPermissions,
  lockDownWebContents,
} from './window';
import { createAutoOff } from './voice/auto-off';
import { PillWindow } from './voice/pill-window';
import { createNetworkLog } from './network-log';
import { createShortcutRecording, createVoiceShortcuts, toggleVoiceMode } from './voice/shortcuts';
import { mayKeep } from './personal/draft';
import { noticeReadFor, providerNoticeOf } from '@shared/provider-notice';
import { ModelDownloads } from './voice/model-downloads';
import { LastEdited } from './voice/last-edited';
import { ReviewFlush } from './voice/review-flush';

/** Opens the saved data. If that fails, the app still works, but keeps settings in memory only. */
function openStorage(
  environment: Environment,
  key: DatabaseKey,
): {
  database: AlexDatabase | null;
  settings: SettingsService;
} {
  let database: AlexDatabase | null = null;
  const defaults = {
    local_server: { kind: 'ollama' as const, address: environment.ollamaUrl },
  };
  // The key can't be read now, so the saved data stays closed and untouched.
  if (key.state === 'locked' || key.state === 'missing')
    return { database: null, settings: new SettingsService(null, defaults) };
  try {
    database = openDatabase({
      file: environment.databaseFile,
      migrationsFolder: environment.migrationsFolder,
      key: key.state === 'key' ? key.key : null,
    });
    return { database, settings: new SettingsService(database, defaults) };
  } catch (error) {
    // The home screen tells the user. Only the code goes to the log.
    const code = error instanceof Error && 'code' in error ? String(error.code) : 'unknown';
    console.error(`Could not open the database (${code})`);
    database?.close();
    return { database: null, settings: new SettingsService(null, defaults) };
  }
}

async function start(environment: Environment): Promise<void> {
  const { devServerUrl } = environment;
  let mainWindow: BrowserWindow | null = null;
  // Test builds note every address asked for: main's own requests and every session's, such as
  // the window's and job pages'. Packaged apps never do.
  const network = createNetworkLog();
  const netFetch = environment.testHooks
    ? network.wrap((url, init) => net.fetch(url, init))
    : (url: string, init?: RequestInit) => net.fetch(url, init);
  if (environment.testHooks) {
    const watch = (watched: Electron.Session) =>
      watched.webRequest.onSendHeaders((details) => network.record(details.url));
    watch(electronSession.defaultSession);
    app.on('session-created', watch);
  }
  const secrets = await SecretsService.open(environment.secretsFile, electronVault);
  const databaseKey = await secrets.databaseKey({
    canMake: ![environment.databaseFile, environment.checkpointsFile].some(looksEncrypted),
  });
  const { database, settings } = openStorage(environment, databaseKey);
  const system = new SystemService({
    platform: process.platform,
    window: () => mainWindow,
    badge: {
      image: () => nativeImage.createFromPath(join(environment.iconsFolder, 'badge.png')),
      text: (count) => i18n.t('notifications:badge', { count }),
    },
  });

  const legal = new LegalService({
    update: (patch) => settings.update(patch),
    // Legal documents hold email addresses; those open the user's email app.
    open: (url) => (url.startsWith('mailto:') ? shell.openExternal(url) : system.openExternal(url)),
    versions: environment.legalVersions,
  });
  const email = new EmailService({
    api: environment.emailApi ?? EMAIL_API,
    update: (patch) => settings.update(patch),
    shared: () => settings.get().email_optin?.status === 'shared',
    token: { get: () => secrets.emailToken, set: (token) => secrets.setEmailToken(token) },
  });
  const support = new SupportService({
    open: (url) => system.openExternal(url),
    testUrl: environment.supportUrl,
  });

  if (environment.skipOnboarding) {
    settings.update({ onboarding: 'done' });
    // Once, as a user would: a later start may bring a newer version to accept or read.
    if (settings.get().legal_accepted === null) legal.accept(legal.current().terms);
  }
  if (environment.queueBatch) settings.update({ queue_batch: environment.queueBatch });

  const appearance = (): Appearance => ({
    settings: settings.get(),
    homeCountry: homeCountryFor(settings.get().home_country, app.getLocaleCountryCode()),
    language:
      environment.forcedLanguage ??
      resolveUiLanguage({
        setting: settings.get().ui_language,
        system: app.getPreferredSystemLanguages(),
        available: availableLanguages,
      }),
  });

  const pageReader = new PageReader({
    fetch: (url, init) => netFetch(url, init),
    allowPrivate: environment.allowPrivatePages,
  });
  // Made once the services it steers are there.
  // eslint-disable-next-line prefer-const -- set below, once the services it steers exist.
  let commands: CommandService | undefined;
  /** Set once ApplyService exists; ApplicationService, made first, reads it. */
  // eslint-disable-next-line prefer-const -- set below, once the browser agent's service exists.
  let applyReady: ApplyService | undefined;
  // eslint-disable-next-line prefer-const -- set below, once the command service exists.
  let voiceSession: VoiceSession | undefined;
  /** Set once the browser agent's service exists: a lost worker loses its mailbox too. */
  let mailboxLost = () => {};
  // eslint-disable-next-line prefer-const -- set below, once the document services exist.
  let editRuns: EditRunService | undefined;
  const hostServices = {
    'page:read': ({ url }: { url: string }) => pageReader.read(url),
    'page:cancel': () => pageReader.cancel(),
    'pdf:export': ({ html, fileName }: { html: string; fileName: string }) =>
      exportPdf({ html, fileName, folder: environment.documentsFolder }),
    notify: ({ title, body }: { title: string; body: string }) => system.notify(title, body),
    'power:keepAwake': ({ active }: { active: boolean }) => system.keepAwake(active),
    'external:open': ({ url }: { url: string }) => system.openExternal(url),
    // Held values are used only there, at the moment of use, and never kept or logged.
    'command:execute': commandExecuteHandler(() => commands),
    // Only for the document an edit run was started for; checked and kept by the edit service.
    'documents:forEdit': (input: { applicationId: string; kind: DocumentKind }) =>
      editRuns?.forEdit(input) ?? { ok: false as const, reason: 'busy' as const },
    'documents:applyEdits': (input: Omit<RequestedEdits, 'key'> & { commandRunId: string }) =>
      editRuns?.applyEdits(input) ?? { ok: false as const, reason: 'busy' as const },
  };
  const worker = new WorkerHost({
    spawn: () =>
      spawnWorker(environment.workerFile, {
        ...environment.workerEnv,
        // Saved runs can't be opened either: the worker keeps them in memory, away from the file.
        ...(databaseKey.state === 'locked' || databaseKey.state === 'missing'
          ? { ALEX_CHECKPOINTS_FILE: ':memory:' }
          : {}),
      }),
    handlers: hostServices,
    secrets: () => ({
      openRouterKey: secrets.openRouterKey,
      localServerKey: secrets.localServerKey,
      databaseKey: databaseKey.state === 'key' ? databaseKey.key : null,
    }),
  });

  // Made once the services it steers are there.
  // eslint-disable-next-line prefer-const -- set below, once the services it steers exist.
  let queue: QueueService | undefined;
  const send = <E extends IpcEvent>(event: E, payload: IpcEventPayload<E>) => {
    // Never to all windows: one of them can be showing a job page.
    mainWindow?.webContents.send(event, payload);
  };
  worker.onStatus((status) => {
    // A crashed worker can't release this itself.
    if (status.state !== 'running') attention.stop();
    if (status.state === 'running') {
      voiceSession?.workerStarted();
      // Now, before the new worker takes any request.
      const lost = commands?.taken();
      void runs
        .workerStarted()
        .then(() => commands?.workerStarted(lost))
        .then(() => queue?.next());
    } else {
      runs.workerStopped();
      mailboxLost();
    }
    send('worker:statusChanged', status);
  });

  const i18n = await createMainI18n(appearance().language);
  /** Set once the voice session exists: a new key may let OpenRouter listening start. */
  let voiceSecretsChanged = () => {};
  const openRouter = new OpenRouterService({
    baseUrl: environment.openRouterUrl,
    fetch: (url, init) => netFetch(url, init),
    secrets,
    openBrowser: (url) => system.openExternal(url),
    callbackPage: (outcome) =>
      callbackPage(outcome, i18n.getFixedT(null, 'callback'), appearance().language),
    onChange: () => {
      void worker.refreshSecrets().then(() => voiceSecretsChanged());
      send('openrouter:changed', openRouter.status());
    },
  });
  const fetchFromMain = (url: string, init: RequestInit) => netFetch(url, init);
  const capabilities = createCapabilityStore(database);
  const local = new LocalModels({
    fetch: fetchFromMain,
    totalMemory: totalmem(),
    tested: (server, model) => capabilities.read(server, model),
    defaults: { ollama: environment.ollamaUrl, lmstudio: DEFAULT_ADDRESSES.lmstudio },
  });
  const catalog = new ModelCatalog({ baseUrl: environment.openRouterUrl, fetch: fetchFromMain });
  const models = new ModelService({
    openRouterUrl: environment.openRouterUrl,
    settings,
    isConnected: () => openRouter.status().connected,
    catalog,
    local,
    secrets,
    // With the key in the worker, OpenRouter listening that had no key may start (Voice mode on).
    onSecretsChange: () =>
      void worker.refreshSecrets().then(() => {
        voiceSecretsChanged();
        void letters.modelsChanged();
      }),
  });
  const runs: RunService = new RunService({
    database,
    targets: () => models.targets(),
    call: (method, input, options) => worker.call(method, input, options),
    ready: () => worker.ready(),
    onChange: () => {
      send('harness:changed', runs.list());
      resumes.runsChanged();
      letters.runsChanged();
      jobs.runsChanged();
      applications.runsChanged();
      apply.runsChanged();
      editRuns?.runsChanged();
      queue?.runsChanged();
      sendQueue();
    },
    onPage: (runId, page) => jobs.pageRead(runId, page),
    // An apply run's id is its application's.
    onForm: (runId, form, uploads) => apply.formRead(runId, form, uploads),
    onTaken: (runId, ids) => apply.taken(runId, ids),
    onScrolled: (runId, shown) => apply.scrolled(runId, shown),
    // An edit run's requests count toward its application's documents, as History shows them.
    chargeTo: (runId) => editRuns?.applicationOf(runId) ?? null,
    // Commands run in their own lane, and one waiting for a yes keeps its progress.
    keep: () => commands?.keep() ?? [],
  });
  const resumes: ResumeService = new ResumeService({
    database,
    folder: environment.documentsFolder,
    runs,
    read: (file) => worker.callWhenReady('documents:read', file, { timeoutMs: 60_000 }),
    onChange: () => {
      send('resumes:changed', resumes.list());
      queue?.resumesChanged();
    },
  });
  const letters: LetterService = new LetterService({
    database,
    folder: environment.documentsFolder,
    runs,
    read: async (file) => {
      const reply = await worker.callWhenReady(
        'documents:read',
        { ...file, letter: true },
        { timeoutMs: 60_000 },
      );
      return reply.ok ? { ok: true, text: reply.text, layout: reply.layout ?? null } : reply;
    },
    settings: () => settings.get(),
    onChange: () => send('letters:changed', letters.list()),
  });
  // Without the saved data, changes are kept in memory until Alex closes.
  const personalDatabase =
    database ?? openDatabase({ file: ':memory:', migrationsFolder: environment.migrationsFolder });
  // The home country, whose phones a phone saved as an answer may be.
  const homeCountry = () => homeCountryFor(settings.get().home_country, app.getLocaleCountryCode());
  const personal: PersonalDataService = new PersonalDataService({
    database: personalDatabase,
    onChange: () => send('personal:changed', personal.list()),
    homeCountry,
  });
  const answers: AnswerBankService = new AnswerBankService({
    database: personalDatabase,
    onChange: () => send('answers:changed', answers.list()),
    homeCountry,
  });
  const next = () => queue?.next();
  // The queue is made of jobs, applications and runs: it changes with each of them.
  const attention = new AttentionService({
    system,
    focused: () => mainWindow?.isFocused() ?? false,
    companyOf: (jobId) => jobs.get(jobId)?.company || null,
    texts: () => {
      const t = i18n.getFixedT(null, 'notifications');
      const company = (name: string | null) => ({ company: name ?? 'none' });
      return {
        title: t('title'),
        question: (name) => t('question', company(name)),
        documents: (name) => t('documents', company(name)),
        problem: (name) => t('problem', company(name)),
      };
    },
    open: () => {
      void openWindow().then(() => send('app:open', { screen: 'jobs' }));
    },
  });
  let attentionStarted = false;
  const sendQueue = () => {
    if (!queue) return;
    const view = queue.view();
    send('queue:changed', view);
    queueChanged();
    // What already waits when Alex starts was told before.
    attention.update(view, { quiet: !attentionStarted });
    attentionStarted = true;
  };
  const jobs: JobService = new JobService({
    database,
    runs,
    queueMax: () => settings.get().queue_max,
    next,
    onChange: () => {
      send('jobs:changed', jobs.list());
      sendQueue();
    },
  });
  // `formLanguage`: the posting's language tag as given ("pt", "pt-AO"), which names a single
  // country only when it is one of Alex's codes that only one country speaks.
  const jobCountryFor = (job: { location: string }, url: string | null, formLanguage: string) =>
    jobCountryOf({
      location: job.location,
      url: url ?? '',
      formLanguage,
      home: homeCountryFor(settings.get().home_country, app.getLocaleCountryCode()),
    });
  // The document each application last changed by request, for "make it shorter" next.
  const lastEdited = new LastEdited();
  const applications: ApplicationService = new ApplicationService({
    database,
    onRemoved: (id) => lastEdited.forget(id),
    // ApplyService comes later; until then no run went on with old files.
    oldFiles: (id) => applyReady?.oldFiles(id) ?? false,
    runs,
    job: (id) => jobs.get(id)?.job ?? null,
    resumes: () => resumes.forRun(),
    letterStyles: () => letters.forApplication(),
    next,
    toFront: (jobId) => jobs.toFront(jobId, 'documents'),
    dequeue: (jobId) => jobs.dequeue(jobId),
    known: () => knownValues(personal.list()),
    // Settings → Documents wins. Else the posting's language, with the job's country choosing the
    // Portuguese (a job in Angola is written in pt-PT whatever the tag), and the interface's
    // language when the posting's isn't known.
    languageFor: (job, jobId) => {
      const chosen = settings.get().document_language;
      if (chosen) return chosen;
      const country = jobCountryFor(job, jobs.get(jobId)?.url ?? null, job.language);
      return formLanguageOf(job.language, country) ?? (job.language || appearance().language);
    },
    countryOf: (jobId, language) => {
      const details = jobs.get(jobId);
      return details?.job
        ? jobCountryFor(details.job, details.url ?? null, details.job.language || language)
        : null;
    },
    exportDocuments: ({ id, jobId, resumeId, language, letterStyleId }, { resume, letter }) => {
      const details = jobs.get(jobId);
      const job = details?.job;
      // The contact details come from Your details, or else the base resume, on this computer.
      // No model saw them.
      const basics = (resumeId ? resumes.get(resumeId)?.resume?.basics : null) ?? null;
      const current = settings.get();
      const jobCountry = job
        ? jobCountryFor(job, details?.url ?? null, job.language || language)
        : null;
      const items = personal.list();
      const { contact, used } = contactFor(items, basics, language, { jobCountry });
      // A job in Japan gets the Japanese resume form too, filled from the same details.
      const rirekisho =
        jobCountry === 'JP' ? rirekishoPersonFor(items, answers.list(), basics) : null;
      personal.markUsed([...new Set([...used, ...(rirekisho?.used ?? [])])]);
      return exportDocuments(
        {
          id,
          job: { title: job?.title ?? '', company: job?.company ?? '' },
          contact,
          resume,
          letter,
          language,
          template: current.document_template,
          pageSize: pageSizeFor(current.page_size, app.getLocaleCountryCode(), jobCountry),
          letterLayout: letters.layoutOf(letterStyleId),
          spots: resumeConventions(jobCountry).spots,
          rirekisho: rirekisho?.person ?? null,
        },
        {
          folder: environment.documentsFolder,
          words: documentWords,
          fontCss: documentFontCss,
          printPdf: async (html, path) => {
            await exportPdf({ html, fileName: basename(path), folder: dirname(path) });
          },
        },
      );
    },
    onChange: () => {
      send('applications:changed', applications.list());
      sendQueue();
    },
  });
  const documentEdits = new DocumentEditService({
    database,
    applications,
    runs,
    job: (id) => jobs.get(id)?.job ?? null,
    resumes: () => resumes.forRun(),
    letterSamples: () => letters.forApplication().letterSamples,
    onChange: (id) => send('documents:changed', { id }),
    known: () => knownValues(personal.list()),
    // While the browser agent waits at one of its questions, the documents may change: the form
    // is offered the new file.
    fillWaiting: (id) => apply.fillWaiting(id),
  });
  // Requests such as "make the summary shorter": a run each, in the applications' lane.
  editRuns = new EditRunService({
    runs,
    documents: documentEdits,
    versions: (id) => applications.documents(id),
    lastEdited,
    language: () => appearance().language,
    next,
    onEnded: (commandRunId, reply, versionId) => commands?.followUp(commandRunId, reply, versionId),
    // The form being filled holds the document's old file: the reply offers the new one.
    uploadedFile: (id, kind) => apply.uploadedFile(id, kind),
  });

  const apply: ApplyService = new ApplyService({
    database,
    runs,
    browserAgent: () => settings.get().browser_agent,
    openJob: (url) => system.openExternal(url),
    noticeRead: async () => {
      const notice = providerNoticeOf(await models.overview(), settings.get(), [
        'apply',
        'cover_letter',
      ]);
      return notice.kind !== 'notice' || notice.acknowledged;
    },
    fillSetup: (id) => {
      const application = applications.get(id);
      const details = application && jobs.get(application.jobId);
      const job = details?.job;
      if (!application || !job) return null;
      const current = settings.get();
      // The job's country first, from the posting's tag as given (else the documents' language).
      // Then the form's language: the posting's, with the country choosing the Portuguese (a form
      // for a job in Luanda is pt-PT, one in São Paulo pt-BR), else the documents', else English.
      const tag = job.language || application.language;
      const jobCountry = jobCountryFor(job, details.url, tag);
      const language =
        formLanguageOf(job.language, jobCountry) ??
        formLanguageOf(application.language, jobCountry) ??
        'en';
      return {
        company: job.company || null,
        language,
        jobCountry,
        files: {
          resume: applications.fileOf(id, 'resume', 'pdf'),
          cover_letter: applications.fileOf(id, 'letter', 'pdf'),
        },
        items: personal.list(),
        answers: answers.list(),
        resume:
          resumes.forRun().find(({ id: resumeId }) => resumeId === application.resumeId) ?? null,
        limits: {
          maxSteps: current.agent_max_steps,
          maxMinutes: current.agent_max_minutes,
          maxCost: current.agent_max_cost,
        },
      };
    },
    forgetSignIns: async () => {
      // A stopped run leaves the browser open for the user. It must close first, or it writes
      // the sign-ins back.
      await worker.call('agent:closeBrowser', undefined, { timeoutMs: 15_000 });
      await rm(join(app.getPath('userData'), 'browser-profile'), { recursive: true, force: true });
    },
    keep: (where, question, answer) => {
      // Demographic answers, pay and work permits are kept only in their own part of Your details.
      if (!mayKeep(question, answer)) return false;
      try {
        if (where === 'answers') {
          answers.save({ question, answer, company: null });
          return true;
        }
        return personal.add({ kind: 'custom', data: { question, answer } }).ok;
      } catch {
        // Alex never keeps such answers.
        return false;
      }
    },
    next,
    toFront: (jobId) => jobs.toFront(jobId),
    exported: (id) => applications.exported(id),
    applied: (jobId) => jobs.setBatch(jobId, 'documents'),
    // What a command told the run, which ended before it used it: the command's follow-up.
    onDropped: (commandRunId) =>
      commands?.followUp(commandRunId, { key: 'reply.directive.dropped', params: {} }),
    // The page changed since Alex read it: nothing was shown, whatever the reply said. Submit is
    // named only when it was what the person asked for.
    onScrollMissed: (commandRunId, to) =>
      commands?.followUp(commandRunId, {
        key: to === 'submit' ? 'reply.directive.pageChanged' : 'reply.directive.notScrolled',
        params: {},
      }),
    onChange: () => {
      send('applications:changed', applications.list());
      sendQueue();
    },
  });
  applyReady = apply;
  mailboxLost = () => apply.workerStopped();
  // The one interrupt API; the command graph (voice V1) is its first user, so no IPC yet.
  const interrupts = new InterruptService({
    runs,
    applications,
    apply,
    resumeName: (id) => resumes.list().find((resume) => resume.id === id)?.name ?? null,
    styles: () => letters.forApplication().letterStyles.map(({ id, name }) => ({ id, name })),
  });
  queue = new QueueService({
    runs,
    jobs,
    applications,
    apply,
    // An edit by request first: the person waits for it at the review.
    before: [() => editRuns?.startNext(), () => resumes.startNext(), () => letters.startNext()],
    writingNoticeRead: async () => {
      const notice = providerNoticeOf(await models.overview(), settings.get(), [
        'resume',
        'cover_letter',
      ]);
      return notice.kind !== 'notice' || notice.acknowledged;
    },
    settings: () => settings.get(),
    saveSettings: (patch) => settings.update(patch),
    setTimer: (ms, run) => {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    },
    onChange: () => sendQueue(),
  });
  const voice = new VoiceModeService();
  voice.onChange((state) => send('voice:changed', state));
  /** The floating pill: shown exactly while Voice mode is on (rule V-7). */
  const pill = new PillWindow({
    preloadFile: environment.pillPreloadFile,
    url: new URL('pill.html', devServerUrl ?? APP_URL).toString(),
    title: () => i18n.t('voice:pill.title'),
    background,
    fontScale: () => settings.get().font_scale,
    status: () => {
      const { settings: current, language } = appearance();
      return {
        phase: voiceSession?.current().phase ?? 'off',
        theme: current.theme,
        highContrast: current.high_contrast,
        fontScale: current.font_scale,
        language,
      };
    },
    // Windows ends the session without `before-quit`: Voice mode goes off so the pill can close.
    onSessionEnd: () => voice.turnOff('quit'),
    voiceOn: () => voice.get().on,
  });
  const screenContext = new ScreenContextStore();
  /** The interface's language; the test pseudo-locale is English mirrored. */
  const voiceLanguage = () => {
    const { language } = appearance();
    return language === PSEUDO_RTL ? 'en' : language;
  };
  /** The first setup is done and the current User Agreement accepted. */
  const setUp = (current: Settings) =>
    current.onboarding === 'done' && current.legal_accepted?.version === legal.current().terms;
  const voiceModels = new ModelDownloads({
    database: personalDatabase,
    folder: environment.voiceModelsFolder,
    bundledDir: environment.bundledVoiceFolder,
    baseUrl: environment.voiceModelsUrl,
    fetch: (url, init) => netFetch(url, init),
    language: voiceLanguage,
    setUp: () => setUp(settings.get()),
    paused: () => settings.get().voice_downloads_paused,
    setPaused: (paused) => void settings.update({ voice_downloads_paused: paused }),
    onChange: (list) => {
      send('voiceModels:changed', list);
      voiceSession?.modelsChanged();
    },
  });
  const steered = queue;
  /** An application's job, for a request: its status and job name only. */
  const applicationFor = (id: string) => {
    const application = applications.get(id);
    if (!application) return null;
    const job = jobs.get(application.jobId);
    return { status: application.status, company: job?.company ?? '', title: job?.title ?? '' };
  };
  // The review saves what the person typed before a request approves or rewrites the documents.
  const reviewFlush = new ReviewFlush({
    send: (request) => {
      if (!mainWindow) return false;
      send('review:flush', request);
      return true;
    },
  });
  const executor = new CommandExecutor({
    open: (place) => send('app:open', place),
    queue: steered,
    companyOf: (jobId) => jobs.get(jobId)?.company || null,
    application: applicationFor,
    interrupts,
    clipboard: () => clipboard.readText(),
    addLink: (url) => {
      return jobs.addLinks([url], false, batchFor(settings.get()));
    },
    saveSettings: (patch) => settings.update(patch),
    voice,
    known: () => knownValues(personal.list()),
    documents: {
      edit: (...args) => documentEdits.edit(...args),
      undo: (...args) => documentEdits.undo(...args),
      redo: (...args) => documentEdits.redo(...args),
      canUndo: (...args) => documentEdits.canUndo(...args),
      canRedo: (...args) => documentEdits.canRedo(...args),
      versions: (id) => applications.documents(id),
      lastEdited,
      flush: (id) => reviewFlush.request(id),
      showChanges: (id) => send('review:showChanges', { applicationId: id }),
      exportFiles: (id) => applications.exportFiles(id),
      startEdit: (edit) => editRuns?.request(edit) ?? false,
      editing: (id) => editRuns?.editing(id) ?? false,
      cancelEdit: (id) => editRuns?.cancel(id) ?? false,
    },
    apply: {
      direct: (id, directive, note) => apply.direct(id, directive, note),
      together: (id, directives, note) => apply.together(id, directives, note),
      scroll: (id, directive, commandRunId) => apply.scroll(id, directive, commandRunId),
      lookup: (id, field, source) => apply.lookup(id, field, source),
      phone: (id, label) => apply.phone(id, label),
      uploadedFile: (id, kind) => apply.uploadedFile(id, kind),
      noteVoice: (id, entry) => apply.noteVoice(id, entry),
    },
    words: (key) => i18n.getFixedT(voiceLanguage(), 'voice')(key as never),
    reading: {
      readPersonalDetails: () => settings.get().read_personal_details,
      // OpenRouter chosen in Settings → Voice: no personal detail is read, even while a voice on
      // this computer stands in (no model chosen yet, or OpenRouter's voices not read yet).
      cloudVoice: () => settings.get().tts_engine === 'openrouter',
      // The header the files show, made on this computer as when they are written.
      header: (id) => {
        const application = applications.get(id);
        if (!application) return null;
        const details = jobs.get(application.jobId);
        const basics = application.resumeId
          ? (resumes.get(application.resumeId)?.resume?.basics ?? null)
          : null;
        const jobCountry = details?.job
          ? jobCountryFor(
              details.job,
              details.url ?? null,
              details.job.language || application.language,
            )
          : null;
        return contactFor(personal.list(), basics, application.language, { jobCountry }).contact;
      },
      language: voiceLanguage,
    },
  });
  commands = new CommandService({
    // A request can come before the worker runs, as in the moment after the window opens: it waits.
    call: (method, input, options) =>
      method === 'harness:start'
        ? worker.callWhenReady(method, input, options)
        : worker.call(method, input, options),
    targets: () => models.targets(),
    screen: () => screenContext.latest(),
    pending: (id) => interrupts.pending(id),
    queuePaused: () => steered.view().paused,
    hasDocuments: (id) => applications.hasDocuments(id),
    form: (openId) => apply.form(openId),
    openForms: () => apply.openForms(),
    applications: () => {
      const names = new Map(jobs.list().map(({ id, company, title }) => [id, { company, title }]));
      return applications
        .list()
        .toReversed()
        .map(({ id, jobId }) => ({ id, ...(names.get(jobId) ?? { company: '', title: '' }) }));
    },
    known: () => knownValues(personal.list()),
    language: () => appearance().language,
    spokenLanguage: () => {
      const chosen = settings.get().stt_language;
      return chosen === 'auto' ? null : chosen;
    },
    executor,
    log: database ? new CommandLogService({ database }) : null,
    costOf: (runId) => runs.costOf(runId),
    onChange: (history) => send('commands:changed', history),
    cancelEdit: (commandRunId) => editRuns?.cancelRequest(commandRunId) ?? false,
    // A request to a model off this computer waits for the notice, as Apply and Prepare do.
    noticeRead: async () => noticeReadFor(await models.overview(), settings.get(), ['voice']),
  });
  const commandService = commands;
  worker.onHarnessEvent((event) => {
    runs.hear(event);
    commandService.hear(event);
  });
  const session = new VoiceSession({
    voice,
    call: (method, input, options) => worker.call(method, input, options),
    commands: commandService,
    models: voiceModels,
    modelsDir: environment.voiceModelsFolder,
    bundledDir: environment.bundledVoiceFolder,
    settings: () => settings.get(),
    language: voiceLanguage,
    screenReader: () => app.isAccessibilitySupportEnabled(),
    // The panel's words, in the interface's language; placeholders said as "a saved detail".
    words: (reply) => {
      const language = voiceLanguage();
      const t = i18n.getFixedT(language);
      return replyText(
        reply,
        (key, values) => t(key as never, values as never) as unknown as string,
        (key) => i18n.exists(key, { lng: language }),
        language,
        { placeholders: 'spoken', inputKind: 'voice' },
      );
    },
    savedDetail: () => i18n.getFixedT(voiceLanguage(), 'voice')('speech.savedDetail'),
    speechVoices: (model) => catalog.speechVoices(model),
    loadSpeechModels: () => void catalog.speechModels(),
    send: (event, payload) => {
      send(event, payload);
      // The pill shows the same state as the listening bar.
      if (event === 'voice:status') pill.update();
    },
  });
  voiceSession = session;
  voiceSecretsChanged = () => session.secretsChanged();
  session.start();
  // Voice mode goes off by itself when the computer sleeps or locks, when Alex quits, and after
  // the chosen minutes of silence; nothing turns it on but the user (rule V-6).
  const autoOff = createAutoOff({
    voiceMode: voice,
    powerMonitor,
    app,
    now: Date.now,
    setTimer: (ms, run) => {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    },
    idleMinutes: () => settings.get().voice_idle_timeout_min,
  });
  worker.onVoiceEvent((event) => {
    session.hear(event);
    if (event.type === 'voice:activity') autoOff.activity(event.payload);
  });
  /** Set once the window opens: adds " (listening)" to its title while Voice mode is on. */
  let refreshTitle = () => {};
  /**
   * The Voice mode shortcut and menu item: the user's own toggle, like the button. Before the
   * first-time notice was read it brings Alex to the front and shows the notice instead.
   */
  /** Settings → Voice is recording a new shortcut: the keys are for the field, not a toggle. */
  const shortcutRecording = createShortcutRecording({
    suspend: (suspended) => shortcuts.suspend(suspended),
  });
  const toggleVoice = () => {
    if (shortcutRecording.active()) return;
    void toggleVoiceMode({
      voice,
      setUp: () => setUp(settings.get()),
      noticeSeen: () => settings.get().voice_notice_seen,
      openNotice: () => {
        app.focus({ steal: true });
        void runStartup(openWindow, startupFailure).then(() => send('voice:askNotice', null));
      },
      // The microphone lives in the window: with it closed, it opens first (not taking the focus
      // from another app when it is already there).
      openWindow: async () => {
        if (!mainWindow) await runStartup(openWindow, startupFailure);
        return mainWindow !== null;
      },
    });
  };
  const shortcuts = createVoiceShortcuts({
    globalShortcut,
    toggle: toggleVoice,
    settings: () => settings.get(),
    platform: process.platform,
  });
  shortcuts.apply();
  app.on('will-quit', () => shortcuts.dispose());
  const buildMenu = () => {
    const { language } = appearance();
    Menu.setApplicationMenu(
      Menu.buildFromTemplate(
        buildMenuTemplate({
          t: i18n.getFixedT(null, 'menu'),
          settings: () => settings.get(),
          languages: availableLanguages,
          platform: process.platform,
          development: devServerUrl !== undefined,
          updateSettings: (patch) => void settings.update(patch),
          openLink: (link) => void system.openLink(link, language),
          voice: { on: voice.get().on, setUp: setUp(settings.get()), toggle: toggleVoice },
        }),
      ),
    );
  };
  const applyAppearance = async () => {
    const { settings: current, language } = appearance();
    nativeTheme.themeSource = current.theme;
    await i18n.changeLanguage(language);
    buildMenu();
    refreshTitle();
    pill.update();
  };
  /**
   * The settings that pick models and servers, and the notice about them. A change may fix what
   * stopped the queue.
   */
  const modelChoice = (current: Settings) =>
    JSON.stringify([
      current.use_openrouter,
      current.use_local,
      current.local_server,
      current.model_resume,
      current.model_cover_letter,
      current.model_apply,
      current.model_voice,
      current.provider_notice,
    ]);
  let lastModelChoice = modelChoice(settings.get());
  let lastVoiceLanguage = voiceLanguage();
  let wasSetUp = setUp(settings.get());
  settings.onChange((current) => {
    session.settingsChanged();
    autoOff.settingsChanged();
    // Settings changed any other way (a reset, a voice command) register what they now ask for.
    shortcuts.apply();
    // The interface language's models: once setup is done, and again when the language changes.
    // Nothing before setup and the User Agreement, nor while downloads are paused.
    const nowSetUp = setUp(current);
    if (voiceLanguage() !== lastVoiceLanguage || (nowSetUp && !wasSetUp)) {
      lastVoiceLanguage = voiceLanguage();
      void voiceModels.startBackground().catch(() => console.warn('Voice model download failed'));
    }
    wasSetUp = nowSetUp;
    if (modelChoice(current) !== lastModelChoice) {
      lastModelChoice = modelChoice(current);
      queue?.settingsChanged();
      void letters.modelsChanged();
    }
    void applyAppearance();
    send('settings:changed', appearance());
  });
  await applyAppearance();

  // The pill's page is an app page too, but it may use only its own channel.
  const handle = createIpcRegistrar(
    ipcMain,
    (event) => isAppUrl(event.senderFrame?.url ?? '', devServerUrl) && !pill.isPill(event.sender),
  );
  const onSend = createSendRegistrar(
    ipcMain,
    (event) => isAppUrl(event.senderFrame?.url ?? '', devServerUrl) && !pill.isPill(event.sender),
  );
  const handlePill = createIpcRegistrar(ipcMain, (event) => pill.isPill(event.sender));
  handlePill('pill:turnOff', () => void voice.set(false, 'user'));
  const isMainContents = (contents: WebContents | null) =>
    mainWindow !== null && contents === mainWindow.webContents;
  const audio = createAudioRelay<WebContents>({
    isMainWindow: isMainContents,
    voice,
    holdToTalk: () => settings.get().listen_mode === 'hold_to_talk',
    emit: (event, payload) => worker.emit(event, payload),
    onMicStatus: (status) => session.micStatus(status),
  });
  onSend('voice:frames', ({ samples }, event) => audio.relayFrames(event.sender, samples));
  onSend('voice:ptt', ({ held }, event) => audio.ptt(event.sender, held));
  onSend('voice:recordingShortcut', ({ recording }, event) => {
    if (!isMainContents(event.sender)) return;
    shortcutRecording.set(recording);
  });
  onSend('voice:played', ({ id }, event) => {
    if (isMainContents(event.sender)) session.played(id);
  });
  onSend('review:flushed', ({ id, ok }, event) => {
    if (isMainContents(event.sender)) reviewFlush.flushed(id, ok);
  });
  // Test builds hear a file through Chromium's stand-in device; there is no system prompt.
  const fakeMic = !app.isPackaged && app.commandLine.hasSwitch('use-fake-device-for-media-stream');
  // A copy started from the source code never checks, so it never needs the real updater.
  const realUpdater = () =>
    updaterKind({ platform: process.platform, appImage: process.env.APPIMAGE }) === 'appimage'
      ? new electronUpdater.AppImageUpdater()
      : electronUpdater.autoUpdater;
  const updater =
    app.isPackaged && !environment.fakeUpdate
      ? realUpdater()
      : new FakeUpdater(environment.fakeUpdate === 'latest');
  // UpdateService logs what matters; electron-updater's own log repeats every failure.
  if ('logger' in updater) updater.logger = null;
  const updates = new UpdateService({
    updater,
    current: app.getVersion(),
    installed: app.isPackaged || environment.fakeUpdate !== undefined,
    install: environment.fakeUpdate
      ? environment.fakeUpdate === 'install'
      : canInstallUpdates({
          platform: process.platform,
          macSigned: environment.macSigned,
          appImage: process.env.APPIMAGE,
        }),
    automatic: () => settings.get().update_check,
    now: Date.now,
    every: (run) => {
      const timer = setInterval(() => void run(), 24 * 60 * 60 * 1000);
      return () => clearInterval(timer);
    },
    onChange: (status) => send('updates:changed', status),
    log: (message) => console.warn(message),
  });

  /** Quits the usual way, which stops the worker and closes the data, and starts Alex again. */
  const restart = () => {
    // Tests start the next copy themselves.
    // An AppImage runs from a mount that goes away when it quits: start the file itself again.
    const appImage = process.env.APPIMAGE;
    if (!environment.testHooks) app.relaunch(appImage ? { execPath: appImage } : undefined);
    keepRunning = () => false;
    app.quit();
  };

  registerHandlers(handle, {
    database: database ? 'ok' : databaseKey.state === 'locked' ? 'locked' : 'error',
    encrypted: database !== null && databaseKey.state === 'key',
    settings,
    system,
    worker,
    openRouter,
    models,
    local,
    capabilities,
    runs,
    resumes,
    letters,
    personal,
    answers,
    jobs,
    applications,
    documentEdits,
    apply,
    queue,
    voice,
    screenContext,
    commands: commandService,
    voiceModels,
    voiceSession: session,
    speechModels: () => catalog.speechModels(),
    previewText: () => i18n.getFixedT(voiceLanguage(), 'voice')('settings.sample'),
    audio,
    micAccess: () =>
      fakeMic ? Promise.resolve({ ok: true }) : micAccess(systemPreferences, process.platform),
    isMainWindow: (event) => mainWindow !== null && event.sender === mainWindow.webContents,
    updates,
    legal,
    email,
    support,
    onDownloadProgress: (progress) => send('models:downloadProgress', progress),
    appearance,
    checkSettings: (patch) => {
      if (!('voice_shortcut' in patch) && !('global_shortcut_enabled' in patch)) return;
      if (!shortcuts.accept({ ...settings.get(), ...patch })) throw new RpcError('shortcut_taken');
      // A save that fails puts back what the saved settings ask for.
      return () => shortcuts.apply();
    },
    focusApp: () => {
      app.focus({ steal: true });
      if (mainWindow) focusWindow(mainWindow);
    },
    data: {
      info: () => ({
        documentsFolder: environment.documentsFolder,
        deleteIncomplete: resetResult === 'incomplete',
      }),
      export: async () => {
        if (!database) return 'unavailable';
        const date = new Date().toISOString().slice(0, 10);
        return system.saveMade(
          () =>
            buildExport({
              client: database.client,
              documents: environment.documentsFolder,
              version: app.getVersion(),
            }),
          {
            title: i18n.t('menu:saveData.title'),
            fileType: i18n.t('menu:saveData.fileType'),
            name: i18n.t('menu:saveData.name', { date }),
            extension: 'zip',
          },
        );
      },
      deleteAll: ({ documents }) => {
        requestReset(app.getPath('userData'), { mode: 'delete', documents });
        restart();
      },
      startOver: () => {
        requestReset(app.getPath('userData'), { mode: 'aside', documents: false });
        restart();
      },
    },
    saveCsvWords: () => ({
      title: i18n.t('menu:saveCsv.title'),
      fileType: i18n.t('menu:saveCsv.fileType'),
      name: i18n.t('menu:saveCsv.name'),
    }),
    saveCopyWords: (format) => ({
      title: i18n.t('menu:saveCopy.title'),
      fileType: i18n.t(`menu:saveCopy.${format}`),
    }),
  });

  serveApp(environment.rendererFolder);
  guardPermissions({
    isMainWindow: isMainContents,
    devServerUrl,
  });
  worker.start();
  // Voice models: old voices of other languages go, the interface language's come (only once the
  // first setup is done and the User Agreement accepted).
  void voiceModels
    .sweep(Date.now())
    .then(() => voiceModels.startBackground())
    .catch(() => console.warn('Voice model sweep or download failed'));

  const openWindow = async () => {
    if (mainWindow) return focusWindow(mainWindow);
    const { window, loaded } = createWindow(environment, appearance());
    mainWindow = window;
    // A reload or closing ends a shortcut recording the page can no longer stop.
    shortcutRecording.watch(window);
    // Nor can it end a hold-to-talk hold.
    audio.watch(window);
    system.refreshBadge();
    refreshTitle = decorateTitle(window, (title) =>
      voice.get().on ? i18n.t('menu:window.listening', { title }) : title,
    );
    // Windows logs off or shuts down without `before-quit`.
    window.on('session-end', () => voice.turnOff('quit'));
    window.once('closed', () => {
      mainWindow = null;
      refreshTitle = () => {};
      // The microphone lived in the window: closing it is the user turning Voice mode off.
      voice.set(false, 'user');
    });
    await loaded;
  };
  const reopenWindow = () => void runStartup(openWindow, startupFailure);

  // Closing the window can leave Alex working in the tray, if the user chose so.
  let tray: Tray | null = null;
  const trayMenu = (voiceOn: boolean) =>
    Menu.buildFromTemplate(
      trayMenuTemplate({
        t: (key) => i18n.t(`menu:${key}`),
        paused: queue?.view().paused ?? false,
        voiceOn,
        turnOffVoice: () => void voice.set(false, 'user'),
        show: reopenWindow,
        pause: () => void queue?.pause(),
        resume: () => queue?.resume(),
        quit: () => app.quit(),
      }),
    );
  /** What the tray shows, for end-to-end tests. */
  let trayView = { shown: false, icon: '', tooltip: '', items: [] as string[] };
  const updateTray = () => {
    // While Voice mode is on, on every system (the menu bar on macOS), so it is never on unseen.
    const voiceOn = voice.get().on;
    if (!showsTray(process.platform, { chosen: settings.get().tray, voiceOn })) {
      tray?.destroy();
      tray = null;
      trayView = { shown: false, icon: '', tooltip: '', items: [] };
      return;
    }
    // Electron picks the @2x image on screens that need it.
    const icon = trayIconFile(voiceOn);
    const image = nativeImage.createFromPath(join(environment.iconsFolder, icon));
    if (!tray) {
      tray = new Tray(image);
      tray.on('click', reopenWindow);
    } else if (trayView.icon !== icon) tray.setImage(image);
    const name = i18n.t('menu:tray.tooltip');
    const tooltip = voiceOn ? i18n.t('menu:window.listening', { title: name }) : name;
    tray.setToolTip(tooltip);
    const menu = trayMenu(voiceOn);
    tray.setContextMenu(menu);
    trayView = {
      shown: true,
      icon,
      tooltip,
      items: menu.items.filter((item) => item.type !== 'separator').map((item) => item.label),
    };
  };
  keepRunning = () => keepsRunningInTray(process.platform, settings.get().tray);
  settings.onChange(updateTray);
  queueChanged = updateTray;
  updateTray();
  // Every sign that Voice mode is on follows it: the pill, the title, the menu and the tray.
  voice.onChange((state) => {
    if (state.on) pill.show();
    else pill.hide();
    refreshTitle();
    buildMenu();
    updateTray();
  });
  app.on('second-instance', reopenWindow);
  app.on('activate', reopenWindow);

  let stopped = false;
  app.on('will-quit', (event) => {
    updates.stop();
    if (stopped) return;
    event.preventDefault();
    void worker.stop().finally(() => {
      stopped = true;
      database?.close();
      app.quit();
    });
  });

  if (environment.testHooks) {
    Object.assign(globalThis, {
      alexTest: {
        worker,
        hostServices,
        documentFontCss,
        database: database?.client ?? null,
        updater,
        tray: () => trayView,
        network: () => network.all(),
      },
    });
  }
  await openWindow();
  // "Start Alex with Voice mode on" is the user's own setting, so it takes the user's path, as the
  // button does (rule V-6); and only once the user read the first-time notice and accepted the
  // current User Agreement.
  const current = settings.get();
  if (startsOn(current, setUp(current))) voice.set(true, 'user');
  void updates.start();
}

/** Whether Alex keeps working in the tray once its window is closed. */
let keepRunning = () => false;
/** What a "Delete all data" or "Start over" asked for before the last quit did on this start. */
let resetResult: ReturnType<typeof applyReset> = null;

/** Keeps the tray's Pause or Resume up to date. */
let queueChanged = () => {};

const startupFailure = {
  report: async () => {
    const { t } = await createMainI18n(
      resolveUiLanguage({
        setting: null,
        system: app.getPreferredSystemLanguages(),
        available: availableLanguages,
      }),
    );
    dialog.showErrorBox(t('menu:startupFailed.title'), t('menu:startupFailed.message'));
  },
  exit: (code: number) => app.exit(code),
};

app.setAppUserModelId('com.quanhex.alex');
app.enableSandbox();
registerAppScheme();

if (app.requestSingleInstanceLock()) {
  const environment = readEnvironment();
  // Before the app is ready, when nothing has opened Alex's files yet.
  try {
    resetResult = applyReset({
      userData: app.getPath('userData'),
      documents: environment.documentsFolder,
    });
    if (resetResult === 'incomplete')
      console.error('Could not delete all data; trying again later');
  } catch (error) {
    const code = error instanceof Error && 'code' in error ? String(error.code) : 'unknown';
    console.error(`Could not reset the data (${code})`);
  }
  lockDownWebContents(environment.devServerUrl);
  app.on('window-all-closed', () => {
    // On macOS, apps stay open until the user quits them; elsewhere only with the tray on.
    if (process.platform !== 'darwin' && !keepRunning()) app.quit();
  });
  void app.whenReady().then(() => runStartup(() => start(environment), startupFailure));
} else {
  app.quit();
}
