import { contextBridge, ipcRenderer } from 'electron';
// Types only: a sandboxed preload should stay small, and main checks everything anyway.
import type {
  Appearance,
  ExternalLink,
  IpcChannel,
  IpcEvent,
  IpcEventPayload,
  IpcInput,
  IpcOutput,
  IpcSend,
  IpcSendPayload,
} from '@shared/ipc-contract';

type Reply<T> = { ok: true; data: T } | { ok: false; code: string };

async function invoke<C extends IpcChannel>(
  channel: C,
  input?: IpcInput<C>,
): Promise<IpcOutput<C>> {
  const reply = (await ipcRenderer.invoke(channel, input)) as Reply<IpcOutput<C>>;
  if (!reply.ok) throw new Error(reply.code);
  return reply.data;
}

function subscribe<E extends IpcEvent>(event: E) {
  return (listener: (payload: IpcEventPayload<E>) => void): (() => void) => {
    const forward = (_event: unknown, payload: IpcEventPayload<E>) => listener(payload);
    ipcRenderer.on(event, forward);
    return () => void ipcRenderer.off(event, forward);
  };
}

/** Messages that need no answer, such as microphone audio. Main checks and may drop them. */
function send<S extends IpcSend>(channel: S, payload: IpcSendPayload<S>): void {
  ipcRenderer.send(channel, payload);
}

function readInitialAppearance(): Appearance {
  const prefix = '--alex-appearance=';
  const argument = process.argv.find((value) => value.startsWith(prefix)) ?? '';
  return JSON.parse(decodeURIComponent(argument.slice(prefix.length))) as Appearance;
}

/** Everything the interface can do outside its own page. Rejections carry an error code. */
const api = {
  initialAppearance: readInitialAppearance(),
  /** Test builds started with ALEX_TEST_HOOKS=1 only. */
  testHooks: process.argv.includes('--alex-test-hooks'),
  app: {
    info: () => invoke('app:info'),
    ping: () => invoke('app:ping'),
    openLink: (link: ExternalLink) => invoke('app:openLink', link),
    reportTranslation: (report: { subject: string; body: string }) =>
      invoke('app:reportTranslation', report),
  },
  settings: {
    get: () => invoke('settings:get'),
    set: (patch: IpcInput<'settings:set'>) => invoke('settings:set', patch),
    onChanged: subscribe('settings:changed'),
  },
  openRouter: {
    status: () => invoke('openrouter:status'),
    connect: (input: IpcInput<'openrouter:connect'>) => invoke('openrouter:connect', input),
    cancelConnect: () => invoke('openrouter:cancelConnect'),
    saveKey: (input: IpcInput<'openrouter:saveKey'>) => invoke('openrouter:saveKey', input),
    check: () => invoke('openrouter:check'),
    removeKey: () => invoke('openrouter:removeKey'),
    onChanged: subscribe('openrouter:changed'),
  },
  models: {
    overview: () => invoke('models:overview'),
    detectLocal: () => invoke('models:detectLocal'),
    setLocalServer: (input: IpcInput<'models:setLocalServer'>) =>
      invoke('models:setLocalServer', input),
    test: (model: string) => invoke('models:test', model),
    cancelTest: () => invoke('models:cancelTest'),
    suggestions: () => invoke('models:suggestions'),
    download: (model: string) => invoke('models:download', model),
    cancelDownload: () => invoke('models:cancelDownload'),
    onDownloadProgress: subscribe('models:downloadProgress'),
  },
  harness: {
    runs: () => invoke('harness:runs'),
    resume: (id: string) => invoke('harness:resume', id),
    cancel: (id: string) => invoke('harness:cancel', id),
    discard: (id: string) => invoke('harness:discard', id),
    onChanged: subscribe('harness:changed'),
  },
  applications: {
    list: () => invoke('applications:list'),
    prepare: (jobId: string) => invoke('applications:prepare', jobId),
    answer: (input: IpcInput<'applications:answer'>) => invoke('applications:answer', input),
    remove: (id: string) => invoke('applications:remove', id),
    setStatus: (input: IpcInput<'applications:setStatus'>) =>
      invoke('applications:setStatus', input),
    setNotes: (input: IpcInput<'applications:setNotes'>) => invoke('applications:setNotes', input),
    documents: (id: string) => invoke('applications:documents', id),
    openFile: (input: IpcInput<'applications:openFile'>) => invoke('applications:openFile', input),
    saveCopy: (input: IpcInput<'applications:saveCopy'>) => invoke('applications:saveCopy', input),
    showFiles: (id: string) => invoke('applications:showFiles', id),
    exportFiles: (id: string) => invoke('applications:exportFiles', id),
    edit: (id: string) => invoke('applications:edit', id),
    saveDocuments: (input: IpcInput<'applications:saveDocuments'>) =>
      invoke('applications:saveDocuments', input),
    onChanged: subscribe('applications:changed'),
  },
  documents: {
    edit: (input: IpcInput<'documents:edit'>) => invoke('documents:edit', input),
    undo: (input: IpcInput<'documents:undo'>) => invoke('documents:undo', input),
    keepTyping: (input: IpcInput<'documents:keepTyping'>) => invoke('documents:keepTyping', input),
    addStated: (input: IpcInput<'documents:addStated'>) => invoke('documents:addStated', input),
    redo: (input: IpcInput<'documents:redo'>) => invoke('documents:redo', input),
    onChanged: subscribe('documents:changed'),
  },
  apply: {
    start: (id: string) => invoke('apply:start', id),
    answer: (input: IpcInput<'apply:answer'>) => invoke('apply:answer', input),
    stop: (id: string) => invoke('apply:stop', id),
    openJob: (id: string) => invoke('apply:openJob', id),
    forgetSignIns: () => invoke('apply:forgetSignIns'),
  },
  jobs: {
    list: () => invoke('jobs:list'),
    get: (id: string) => invoke('jobs:get', id),
    addLinks: (input: IpcInput<'jobs:addLinks'>) => invoke('jobs:addLinks', input),
    addText: (input: IpcInput<'jobs:addText'>) => invoke('jobs:addText', input),
    giveText: (input: IpcInput<'jobs:giveText'>) => invoke('jobs:giveText', input),
    save: (input: IpcInput<'jobs:save'>) => invoke('jobs:save', input),
    readAgain: (id: string) => invoke('jobs:readAgain', id),
    fillInByHand: (id: string) => invoke('jobs:fillInByHand', id),
    openPage: (id: string) => invoke('jobs:openPage', id),
    remove: (id: string) => invoke('jobs:remove', id),
    allowDuplicate: (id: string) => invoke('jobs:allowDuplicate', id),
    onChanged: subscribe('jobs:changed'),
  },
  history: {
    saveCsv: (input: IpcInput<'history:saveCsv'>) => invoke('history:saveCsv', input),
    voiceSpend: (input: IpcInput<'history:voiceSpend'>) => invoke('history:voiceSpend', input),
  },
  updates: {
    status: () => invoke('updates:status'),
    check: () => invoke('updates:check'),
    install: () => invoke('updates:install'),
    onChanged: subscribe('updates:changed'),
  },
  voice: {
    get: () => invoke('voice:get'),
    set: (on: boolean) => invoke('voice:set', { on }),
    onChanged: subscribe('voice:changed'),
    reportContext: (input: IpcInput<'context:report'>) => invoke('context:report', input),
    micAccess: () => invoke('voice:micAccess'),
    micStatus: (status: IpcInput<'voice:micStatus'>['status']) =>
      invoke('voice:micStatus', { status }),
    sendFrames: (samples: IpcSendPayload<'voice:frames'>['samples']) =>
      send('voice:frames', { samples }),
    status: () => invoke('voice:getStatus'),
    onStatus: subscribe('voice:status'),
    stopSpeaking: () => invoke('voice:stopSpeaking'),
    onPlay: subscribe('voice:play'),
    onSpeakSystem: subscribe('voice:speakSystem'),
    onStopSpeaking: subscribe('voice:stopSpeaking'),
    played: (id: string) => send('voice:played', { id }),
    /** Hold to talk: the key or the bar's button went down (true) or up (false). */
    ptt: (held: boolean) => send('voice:ptt', { held }),
    recordingShortcut: (recording: boolean) => send('voice:recordingShortcut', { recording }),
    /** The shortcut was pressed before the first-time notice was read. */
    onAskNotice: subscribe('voice:askNotice'),
    speechModels: () => invoke('voice:speechModels'),
    preview: () => invoke('voice:preview'),
  },
  voiceModels: {
    list: () => invoke('voiceModels:list'),
    onChanged: subscribe('voiceModels:changed'),
    download: (ids: IpcInput<'voiceModels:download'>['ids']) =>
      invoke('voiceModels:download', { ids }),
    pause: () => invoke('voiceModels:pause'),
    resume: () => invoke('voiceModels:resume'),
    remove: (id: IpcInput<'voiceModels:remove'>['id']) => invoke('voiceModels:remove', { id }),
    removeAll: () => invoke('voiceModels:removeAll'),
  },
  /** What a request asks of the review of documents. */
  review: {
    /** Save what was typed now; answer with `flushed`. */
    onFlush: subscribe('review:flush'),
    flushed: (id: string, ok: boolean) => send('review:flushed', { id, ok }),
    onShowChanges: subscribe('review:showChanges'),
  },
  commands: {
    send: (text: string) => invoke('commands:send', { text }),
    confirm: (input: IpcInput<'commands:confirm'>) => invoke('commands:confirm', input),
    stopEdit: (runId: string) => invoke('commands:stopEdit', { runId }),
    list: () => invoke('commands:list'),
    onChanged: subscribe('commands:changed'),
  },
  queue: {
    get: () => invoke('queue:get'),
    pause: () => invoke('queue:pause'),
    resume: () => invoke('queue:resume'),
    online: () => invoke('queue:online'),
    move: (input: IpcInput<'queue:move'>) => invoke('queue:move', input),
    remove: (id: string) => invoke('queue:remove', id),
    onChanged: subscribe('queue:changed'),
    onOpen: subscribe('app:open'),
  },
  resumes: {
    list: () => invoke('resumes:list'),
    get: (id: string) => invoke('resumes:get', id),
    import: (file: IpcInput<'resumes:import'>) => invoke('resumes:import', file),
    save: (input: IpcInput<'resumes:save'>) => invoke('resumes:save', input),
    rename: (input: IpcInput<'resumes:rename'>) => invoke('resumes:rename', input),
    setDefault: (id: string) => invoke('resumes:setDefault', id),
    duplicate: (id: string) => invoke('resumes:duplicate', id),
    remove: (input: IpcInput<'resumes:remove'>) => invoke('resumes:remove', input),
    readAgain: (id: string) => invoke('resumes:readAgain', id),
    fillInByHand: (id: string) => invoke('resumes:fillInByHand', id),
    dismissChecks: (id: string) => invoke('resumes:dismissChecks', id),
    onChanged: subscribe('resumes:changed'),
  },
  personal: {
    list: () => invoke('personal:list'),
    add: (input: IpcInput<'personal:add'>) => invoke('personal:add', input),
    update: (input: IpcInput<'personal:update'>) => invoke('personal:update', input),
    remove: (id: string) => invoke('personal:remove', id),
    fromResume: (resumeId: string) => invoke('personal:fromResume', resumeId),
    addFromResume: (input: IpcInput<'personal:addFromResume'>) =>
      invoke('personal:addFromResume', input),
    move: (input: IpcInput<'personal:move'>) => invoke('personal:move', input),
    years: () => invoke('personal:years'),
    draft: (input: IpcInput<'personal:draft'>) => invoke('personal:draft', input),
    onChanged: subscribe('personal:changed'),
  },
  legal: {
    status: () => invoke('legal:status'),
    accept: (input: IpcInput<'legal:accept'>) => invoke('legal:accept', input),
    seenPrivacy: () => invoke('legal:seenPrivacy'),
    openLink: (input: IpcInput<'legal:openLink'>) => invoke('legal:openLink', input),
  },
  support: {
    info: () => invoke('support:info'),
    open: (input: IpcInput<'support:open'>) => invoke('support:open', input),
  },
  email: {
    share: (input: IpcInput<'email:share'>) => invoke('email:share', input),
    skip: () => invoke('email:skip'),
    remove: () => invoke('email:remove'),
  },
  data: {
    info: () => invoke('data:info'),
    export: () => invoke('data:export'),
    deleteAll: (input: IpcInput<'data:delete'>) => invoke('data:delete', input),
    startOver: () => invoke('data:startOver'),
  },
  answers: {
    list: () => invoke('answers:list'),
    save: (input: IpcInput<'answers:save'>) => invoke('answers:save', input),
    remove: (id: string) => invoke('answers:remove', id),
    onChanged: subscribe('answers:changed'),
  },
  letters: {
    list: () => invoke('letters:list'),
    import: (file: IpcInput<'letters:import'>) => invoke('letters:import', file),
    rename: (input: IpcInput<'letters:rename'>) => invoke('letters:rename', input),
    edit: (input: IpcInput<'letters:edit'>) => invoke('letters:edit', input),
    setDefault: (id: string) => invoke('letters:setDefault', id),
    removeStyle: (id: string) => invoke('letters:removeStyle', id),
    removeLetter: (id: string) => invoke('letters:removeLetter', id),
    readAgain: () => invoke('letters:readAgain'),
    onChanged: subscribe('letters:changed'),
  },
  worker: {
    status: () => invoke('worker:status'),
    onStatusChanged: subscribe('worker:statusChanged'),
  },
};

export type AlexApi = typeof api;

contextBridge.exposeInMainWorld('api', api);
