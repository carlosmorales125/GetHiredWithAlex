import type { Settings } from '@shared/settings';
import type { SpeechModelList } from '@shared/speech-models';
import type { EmailService } from '../services/email-service';
import type { LegalService } from '../services/legal-service';
import type { SupportService } from '../services/support-service';
import { totalmem } from 'node:os';
import { app } from 'electron';
import type { Appearance } from '@shared/ipc-contract';
import { RpcError } from '@shared/rpc';
import { SUGGESTED_DOWNLOADS } from '../harness/model-defaults';
import type { createCapabilityStore } from '../services/capability-store';
import type { LocalModels } from '../services/local-models';
import type { ModelService } from '../services/model-service';
import type { OpenRouterService } from '../services/openrouter-service';
import type { ApplicationService } from '../services/application-service';
import type { DocumentEditService } from '../services/document-edit-service';
import type { ApplyService } from '../services/apply-service';
import type { JobService } from '../services/job-service';
import type { QueueService } from '../services/queue-service';
import { voiceSetHandler, type VoiceModeService } from '../voice/voice-mode';
import type { VoiceSession } from '../voice/voice-session';
import type { createAudioRelay } from '../voice/audio-relay';
import type { MicAccess } from '../voice/mic-permission';
import { contextReportHandler, type ScreenContextStore } from '../voice/screen-context-store';
import { commandHandlers, type CommandService } from '../services/command-service';
import { voiceModelHandlers, type ModelDownloads } from '../voice/model-downloads';
import type { IpcMainInvokeEvent, WebContents } from 'electron';
import type { LetterService } from '../services/letter-service';
import type { ResumeService } from '../services/resume-service';
import type { RunService } from '../services/run-service';
import type { SettingsService } from '../services/settings-service';
import { draftInput, draftRefusal } from '../personal/draft';
import { fromResume } from '../personal/from-resume';
import type { AnswerBankService } from '../services/answer-bank-service';
import type { PersonalDataService } from '../services/personal-data-service';
import type { SystemService } from '../services/system-service';
import type { UpdateService } from '../services/update-service';
import type { WorkerHost } from '../services/worker-host';
import type { HandleIpc } from './register';

export function registerHandlers(
  handle: HandleIpc,
  services: {
    database: 'ok' | 'error' | 'locked';
    /** Whether the saved data is encrypted. */
    encrypted: boolean;
    settings: SettingsService;
    system: SystemService;
    worker: WorkerHost;
    openRouter: OpenRouterService;
    models: ModelService;
    local: LocalModels;
    capabilities: ReturnType<typeof createCapabilityStore>;
    runs: RunService;
    resumes: ResumeService;
    letters: LetterService;
    personal: PersonalDataService;
    answers: AnswerBankService;
    jobs: JobService;
    applications: ApplicationService;
    documentEdits: DocumentEditService;
    apply: ApplyService;
    queue: QueueService;
    voice: VoiceModeService;
    /** Whether anything of voice shows; see `voice:uiShown`. */
    voiceUiShown: boolean;
    screenContext: ScreenContextStore;
    commands: CommandService;
    voiceModels: ModelDownloads;
    /** Voice mode's loop: where it is, and stopping Alex mid-reply. */
    voiceSession: Pick<VoiceSession, 'current' | 'stopSpeaking' | 'preview'>;
    /** OpenRouter's speech models with live prices (`ModelCatalog.speechModels`). */
    speechModels: () => Promise<SpeechModelList>;
    /** The sample line Preview says, in the interface's language. */
    previewText: () => string;
    /** Microphone frames and status from the main window. */
    audio: ReturnType<typeof createAudioRelay<WebContents>>;
    /** Asks the system for the microphone (macOS asks the person once). */
    micAccess: () => Promise<MicAccess>;
    /** Whether a request comes from the main window. */
    isMainWindow: (event: IpcMainInvokeEvent) => boolean;
    updates: UpdateService;
    legal: LegalService;
    email: EmailService;
    support: SupportService;
    onDownloadProgress: (progress: { model: string; fraction: number | null }) => void;
    appearance: () => Appearance;
    /**
     * Checks a settings change before it is saved; throws (`shortcut_taken`) for a Voice mode
     * shortcut Alex can't use.
     */
    checkSettings?: (patch: Partial<Settings>) => (() => void) | void;
    focusApp: () => void;
    /** Words for the save dialog, in the interface's language. */
    saveCopyWords: (format: 'pdf' | 'docx') => { title: string; fileType: string };
    saveCsvWords: () => { title: string; fileType: string; name: string };
    /** Export, "Delete all data" and "Start over" (`services/data-export.ts`, `data-reset.ts`). */
    data: {
      info: () => { documentsFolder: string; deleteIncomplete: boolean };
      export: () => Promise<'saved' | 'canceled' | 'unavailable'>;
      deleteAll: (input: { documents: boolean }) => void;
      startOver: () => void;
    };
  },
): void {
  const {
    settings,
    system,
    worker,
    openRouter,
    models,
    local,
    runs,
    resumes,
    jobs,
    applications,
    queue,
    appearance,
  } = services;

  handle('app:info', () => ({
    version: app.getVersion(),
    database: services.database,
    encrypted: services.encrypted,
    tray: process.platform !== 'darwin',
    screenReader: app.isAccessibilitySupportEnabled(),
  }));
  handle('app:ping', async () => {
    const start = performance.now();
    await worker.call('ping', undefined, { timeoutMs: 5_000 });
    return { roundTripMs: Math.max(1, Math.round(performance.now() - start)) };
  });
  handle('app:openLink', (link) => system.openLink(link, appearance().language));
  handle('app:reportTranslation', (report) => system.reportTranslation(report));
  handle('settings:get', () => appearance());
  handle('settings:set', (patch) => {
    // A shortcut is registered before it is saved; a failed save puts the old one back.
    const undo = services.checkSettings?.(patch as Partial<Settings>);
    try {
      settings.update(patch as Parameters<SettingsService['update']>[0]);
    } catch (error) {
      undo?.();
      throw error;
    }
    return appearance();
  });
  handle('worker:status', () => worker.status);

  handle('openrouter:status', () => openRouter.status());
  handle('openrouter:connect', async (input) => {
    const result = await openRouter.connect(input);
    // The user is still in the browser; bring them back to see how it went.
    if (result.ok || result.reason !== 'cancelled') services.focusApp();
    return result;
  });
  handle('openrouter:cancelConnect', () => openRouter.cancelConnect());
  handle('openrouter:saveKey', (input) => openRouter.saveKey(input));
  handle('openrouter:check', () => openRouter.check());
  handle('openrouter:removeKey', () => openRouter.removeKey());

  handle('models:overview', () => models.overview());
  handle('models:detectLocal', () => local.detect());
  handle('models:setLocalServer', (input) => models.setLocalServer(input));
  handle('models:test', async (model) => {
    const target = models.localTarget(model);
    const result = await runs.runToEnd('probe', {}, { resume: target });
    return services.capabilities.save(target.baseUrl, model, result);
  });
  handle('models:cancelTest', () => runs.cancelBackground());
  handle('models:suggestions', () =>
    SUGGESTED_DOWNLOADS.map(({ model, sizeBytes, memoryBytes }) => ({
      model,
      sizeBytes,
      // Systems report slightly less than the memory that was sold.
      fits: totalmem() >= memoryBytes * 0.95,
    })),
  );
  let download: AbortController | null = null;
  handle('models:download', async (model) => {
    const server = settings.get().local_server;
    const suggested = SUGGESTED_DOWNLOADS.some((suggestion) => suggestion.model === model);
    if (download || !suggested || server.kind !== 'ollama') return 'failed';
    const current = new AbortController();
    download = current;
    try {
      return await local.download(server, model, {
        key: models.localKey,
        signal: current.signal,
        onProgress: (fraction) => services.onDownloadProgress({ model, fraction }),
      });
    } finally {
      download = null;
    }
  });
  handle('models:cancelDownload', () => download?.abort());

  handle('jobs:list', () => jobs.list());
  handle('jobs:get', (id) => jobs.get(id));
  handle('jobs:allowDuplicate', (id) => jobs.allowDuplicate(id));
  handle('updates:status', () => services.updates.status());
  handle('updates:check', () => services.updates.check());
  handle('updates:install', () => services.updates.install());
  handle('voice:get', () => services.voice.get());
  handle('voice:uiShown', () => services.voiceUiShown);
  handle('context:report', contextReportHandler(services.screenContext, services.isMainWindow));
  handle(
    'voice:set',
    voiceSetHandler(services.voice, services.isMainWindow, services.voiceUiShown),
  );
  handle('voice:micAccess', (_input, event) => {
    if (!services.isMainWindow(event) || !services.voiceUiShown) throw new RpcError('forbidden');
    return services.micAccess();
  });
  handle('voice:micStatus', ({ status }, event) => services.audio.micStatus(event.sender, status));
  handle('voice:getStatus', (_input, event) => {
    if (!services.isMainWindow(event) || !services.voiceUiShown) throw new RpcError('forbidden');
    return services.voiceSession.current();
  });
  handle('voice:speechModels', (_input, event) => {
    if (!services.isMainWindow(event) || !services.voiceUiShown) throw new RpcError('forbidden');
    return services.speechModels();
  });
  handle('voice:preview', async (_input, event) => {
    if (!services.isMainWindow(event) || !services.voiceUiShown) throw new RpcError('forbidden');
    // The reply waits until the speech is made (so a failure shows), not until it has played.
    if (!(await services.voiceSession.preview(services.previewText()))) {
      throw new RpcError('failed');
    }
  });
  handle('voice:stopSpeaking', (_input, event) => {
    if (!services.isMainWindow(event)) throw new RpcError('forbidden');
    services.voiceSession.stopSpeaking();
  });
  const commands = commandHandlers(
    services.commands,
    services.isMainWindow,
    () => services.voiceUiShown,
  );
  handle('commands:send', commands.send);
  handle('commands:confirm', commands.confirm);
  handle('commands:list', commands.list);
  const voiceModels = voiceModelHandlers(services.voiceModels, services.isMainWindow);
  handle('voiceModels:list', voiceModels.list);
  handle('voiceModels:download', voiceModels.download);
  handle('voiceModels:pause', voiceModels.pause);
  handle('voiceModels:resume', voiceModels.resume);
  handle('voiceModels:remove', voiceModels.remove);
  handle('voiceModels:removeAll', voiceModels.removeAll);
  handle('queue:get', () => queue.view());
  handle('queue:pause', () => queue.pause());
  handle('data:info', () => services.data.info());
  handle('data:export', () => services.data.export().catch(() => 'failed' as const));
  handle('data:delete', (input) => services.data.deleteAll(input));
  handle('data:startOver', () => services.data.startOver());
  handle('legal:status', () => services.legal.current());
  handle('legal:accept', ({ version }) => services.legal.accept(version));
  handle('legal:seenPrivacy', () => services.legal.seenPrivacy());
  handle('legal:openLink', ({ url }) => services.legal.openLink(url));
  handle('support:info', () => ({ choices: services.support.choices() }));
  handle('support:open', ({ choice }) => services.support.open(choice));
  handle('email:share', ({ email }) =>
    services.email.share({ email, language: services.appearance().language }),
  );
  handle('email:skip', () => services.email.skip());
  handle('email:remove', () => services.email.remove());
  handle('queue:resume', () => queue.resume());
  handle('queue:online', () => queue.online());
  handle('queue:move', ({ jobId, direction }) => queue.move(jobId, direction));
  handle('queue:remove', (id) => queue.remove(id));
  handle('jobs:addLinks', ({ links, again, batch }) => jobs.addLinks(links, again, batch));
  handle('jobs:addText', ({ text, again, batch }) => jobs.addText(text, again, batch));
  handle('jobs:giveText', ({ id, text }) => jobs.giveText(id, text));
  handle('jobs:save', ({ id, job }) => jobs.save(id, job));
  handle('jobs:readAgain', (id) => jobs.readAgain(id));
  handle('jobs:fillInByHand', (id) => jobs.fillInByHand(id));
  handle('jobs:openPage', async (id) => {
    const url = jobs.get(id)?.url;
    if (url) await system.openExternal(url);
  });
  handle('jobs:remove', async (id) => {
    await applications.removeForJob(id);
    await jobs.remove(id);
  });
  handle('applications:list', () => applications.list());
  handle('apply:start', (id) => services.apply.start(id));
  handle('apply:answer', ({ id, answer }) => services.apply.answerFor(id, answer));
  handle('apply:stop', (id) => services.apply.stop(id));
  handle('apply:openJob', (id) => services.apply.openJob(id));
  handle('apply:forgetSignIns', () => services.apply.forgetSignIns());
  handle('applications:prepare', (jobId) => applications.prepare(jobId));
  handle('applications:answer', ({ id, answer }) => applications.answer(id, answer));
  handle('applications:setStatus', ({ id, status }) => applications.setStatus(id, status));
  handle('applications:setNotes', ({ id, notes }) => applications.setNotes(id, notes));
  handle('history:saveCsv', ({ text }) =>
    services.system.saveText(text, services.saveCsvWords()).catch(() => 'failed' as const),
  );
  handle('applications:remove', (id) => applications.remove(id));
  handle('applications:documents', (id) => applications.documents(id));
  handle('applications:openFile', async ({ id, kind, format }) => {
    const path = applications.fileOf(id, kind, format);
    return path !== null && (await services.system.openFile(path));
  });
  handle('applications:saveCopy', async ({ id, kind, format }) => {
    const path = applications.fileOf(id, kind, format);
    if (!path) return 'failed';
    return services.system
      .saveCopy(path, services.saveCopyWords(format))
      .catch(() => 'failed' as const);
  });
  handle('applications:showFiles', (id) => {
    // Shows the folder with the resume selected, so the user sees where the files are.
    const path = applications.fileOf(id, 'resume', 'pdf') ?? applications.folderOf(id);
    if (!path) return false;
    services.system.showInFolder(path);
    return true;
  });
  handle('applications:exportFiles', async (id) => {
    await applications.exportFiles(id);
  });
  handle('applications:edit', (id) => applications.edit(id));
  handle('applications:saveDocuments', ({ id, ...documents }) =>
    applications.saveDocuments(id, documents),
  );
  handle('documents:edit', ({ id, kind, edits, cause }) =>
    services.documentEdits.edit(id, kind, edits, cause),
  );
  handle('documents:keepTyping', ({ id, kind, ...typing }) =>
    services.documentEdits.keepTyping(id, kind, typing),
  );
  handle('documents:addStated', ({ id, versionId, path, text }) => {
    const fact = services.documentEdits.statedFact(id, versionId, path);
    return fact
      ? resumes.addStated(fact.resumeId, { ...fact, path, shown: text })
      : { ok: false, reason: 'gone' };
  });
  handle('documents:undo', ({ id, kind }) => services.documentEdits.undo(id, kind));
  handle('documents:redo', ({ id, kind }) => services.documentEdits.redo(id, kind));
  handle('resumes:list', () => resumes.list());
  handle('resumes:get', (id) => resumes.get(id));
  handle('resumes:import', (file) => resumes.import(file));
  handle('resumes:save', ({ id, resume }) => resumes.save(id, resume));
  handle('resumes:rename', ({ id, name }) => resumes.rename(id, name));
  handle('resumes:setDefault', (id) => resumes.setDefault(id));
  handle('resumes:duplicate', (id) => resumes.duplicate(id));
  handle('resumes:remove', ({ id, newDefault }) => resumes.remove(id, newDefault));
  handle('resumes:readAgain', (id) => resumes.readAgain(id));
  handle('resumes:fillInByHand', (id) => resumes.fillInByHand(id));
  handle('resumes:dismissChecks', (id) => resumes.dismissChecks(id));
  handle('personal:list', () => services.personal.list());
  handle('personal:add', (input) => services.personal.add(input));
  handle('personal:update', ({ id, data }) => {
    try {
      return services.personal.update(id, data);
    } catch {
      return { ok: false, problem: 'invalid' };
    }
  });
  handle('personal:remove', (id) => services.personal.remove(id));
  handle('personal:fromResume', (id) => {
    const resume = services.resumes.get(id)?.resume;
    return resume ? fromResume(resume, services.personal.list()) : [];
  });
  handle(
    'personal:addFromResume',
    ({ resumeId, items }) =>
      items.filter((item) => services.personal.add(item, `resume:${resumeId}`).ok).length,
  );
  handle('personal:move', ({ id, to }) => services.personal.move(id, to));
  handle('personal:years', () => services.personal.yearsOfExperience());
  handle('personal:draft', async ({ id, question }) => {
    const refusal = draftRefusal(question);
    if (refusal) return { ok: false, reason: refusal } as const;
    const items = services.personal.list();
    // The question as the user sees it, which may not be saved yet.
    const item = items.find((one) => one.id === id && one.kind === 'answer');
    const input = draftInput(
      item && { ...item, data: { ...item.data, question } },
      items,
      resumes.forRun()[0] ?? null,
      appearance().language,
    );
    if (!input) return { ok: false, reason: 'no_question' } as const;
    const run = await runs.start('draft_answer', input);
    return run ? ({ ok: true, runId: run.id } as const) : ({ ok: false, reason: 'busy' } as const);
  });
  handle('answers:list', () => services.answers.list());
  handle('answers:save', (input) => {
    try {
      return { ok: true, id: services.answers.save(input) };
    } catch {
      return { ok: false, problem: 'forbidden' };
    }
  });
  handle('answers:remove', (id) => services.answers.remove(id));
  handle('letters:list', () => services.letters.list());
  handle('letters:import', (file) => services.letters.import(file));
  handle('letters:rename', ({ id, name }) => services.letters.rename(id, name));
  handle('letters:edit', ({ id, style }) => services.letters.edit(id, style));
  handle('letters:setDefault', (id) => services.letters.setDefault(id));
  handle('letters:removeStyle', (id) => services.letters.removeStyle(id));
  handle('letters:removeLetter', (id) => services.letters.removeLetter(id));
  handle('letters:readAgain', () => services.letters.readAgain());

  handle('harness:runs', () => runs.list());
  handle('harness:resume', (id) => queue.goOn(id));
  // Stopped by the user: Alex doesn't go on with it by itself.
  handle('harness:cancel', (id) => queue.stopped(id));
  handle('harness:discard', (id) => runs.discard(id));
}
