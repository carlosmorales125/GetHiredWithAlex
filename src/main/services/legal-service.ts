import { RpcError } from '@shared/rpc';
import { LEGAL, legalLinks } from '@shared/legal';
import type { Settings } from '@shared/settings';

export interface LegalVersions {
  terms: string;
  privacy: string;
  /** What changed in the User Agreement, shown when the user is asked to accept it again. */
  termsSummary: string;
}

/**
 * The User Agreement and Privacy Policy the user accepted and saw. Only this records acceptance,
 * and only of the version the app ships (or a test build sets).
 */
export class LegalService {
  constructor(
    private readonly options: {
      update: (patch: Partial<Settings>) => void;
      open: (url: string) => Promise<void>;
      now?: () => number;
      /** Test builds stand in a newer version, to see Alex ask again. */
      versions?: { terms?: string | undefined; privacy?: string | undefined };
    },
  ) {}

  current(): LegalVersions {
    return {
      terms: this.options.versions?.terms ?? LEGAL.terms.version,
      privacy: this.options.versions?.privacy ?? LEGAL.privacy.version,
      termsSummary: LEGAL.terms.summary,
    };
  }

  accept(version: string): void {
    const { terms, privacy } = this.current();
    if (version !== terms) throw new RpcError('invalid');
    const at = (this.options.now ?? Date.now)();
    this.options.update({ legal_accepted: { version, at }, privacy_seen: privacy });
  }

  seenPrivacy(): void {
    this.options.update({ privacy_seen: this.current().privacy });
  }

  /** A link in a legal document. Nothing else may be opened this way. */
  async openLink(url: string): Promise<void> {
    if (!legalLinks().includes(url)) throw new RpcError('forbidden');
    await this.options.open(url);
  }
}
