import type { QueueView } from '@shared/queue';

/** Texts for notifications. They name the company only, never anything about the user. */
export interface AttentionTexts {
  title: string;
  /** `company` is null while the posting isn't read. */
  question: (company: string | null) => string;
  documents: (company: string | null) => string;
  problem: (company: string | null) => string;
}

interface AttentionSystem {
  notify: (title: string, body: string, onClick: () => void) => void;
  keepAwake: (active: boolean) => void;
  setBadge: (count: number) => void;
}

interface AttentionOptions {
  system: AttentionSystem;
  /** Whether the user looks at Alex's window. */
  focused: () => boolean;
  companyOf: (jobId: string) => string | null;
  /** Asked each time, since the language can change. */
  texts: () => AttentionTexts;
  /** Shows the window on the queue. */
  open: () => void;
}

/**
 * Tells the user what the queue needs from them while they look elsewhere: a notification for each
 * new question, the count of jobs waiting for them on the app's badge, and the computer kept awake
 * while Alex works.
 */
export class AttentionService {
  private awake = false;
  private badge: number | null = null;
  /** What each job waited for at the last update. */
  private told = new Map<string, string>();

  constructor(private readonly options: AttentionOptions) {}

  /** `quiet` notes what waits already without telling, as at start. */
  update(view: QueueView, { quiet = false } = {}): void {
    const { system } = this.options;
    const running = view.items.some(({ state }) => state === 'running');
    if (running !== this.awake) {
      this.awake = running;
      system.keepAwake(running);
    }
    const waiting = view.items.filter(({ state }) => state === 'needs_you');
    if (waiting.length !== this.badge) {
      this.badge = waiting.length;
      system.setBadge(waiting.length);
    }
    const told = new Map<string, string>();
    for (const { jobId, waitingFor } of waiting) {
      const kind = waitingFor ?? 'problem';
      told.set(jobId, kind);
      if (quiet || this.told.get(jobId) === kind || this.options.focused()) continue;
      const texts = this.options.texts();
      const company = this.options.companyOf(jobId);
      const body =
        kind === 'review_documents'
          ? texts.documents(company)
          : kind === 'problem' || kind === 'read_problem'
            ? texts.problem(company)
            : texts.question(company);
      system.notify(texts.title, body, this.options.open);
    }
    this.told = told;
  }

  /** On quit: the computer may sleep again. */
  stop(): void {
    if (this.awake) this.options.system.keepAwake(false);
    this.awake = false;
  }
}
