import { RpcError } from '@shared/rpc';
import { SUPPORT_CHOICES, SUPPORT_LINKS, isSupportUrl, type SupportChoice } from '@shared/support';

/** "Buy Me a Coffee": opens a Stripe payment page in the user's browser. Alex sees no payment. */
export class SupportService {
  constructor(
    private readonly options: {
      open: (url: string) => Promise<void>;
      links?: Record<SupportChoice, string | null>;
      /** Test builds stand in one link for every choice. */
      testUrl?: string | undefined;
    },
  ) {}

  private link(choice: SupportChoice): string | null {
    return this.options.testUrl ?? (this.options.links ?? SUPPORT_LINKS)[choice];
  }

  choices(): SupportChoice[] {
    return SUPPORT_CHOICES.filter((choice) => this.link(choice) !== null);
  }

  async open(choice: SupportChoice): Promise<void> {
    const url = this.link(choice);
    // A test build's link goes to a page on this computer.
    if (url === null || (!this.options.testUrl && !isSupportUrl(url))) {
      throw new RpcError('forbidden');
    }
    await this.options.open(url);
  }
}
