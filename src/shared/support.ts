/**
 * "Support Alex": Stripe Payment Links, one per suggested amount and one where the person
 * types any amount. `null` until Quanhex creates them; Alex hides what has no link.
 * Only `custom` ("Customers choose what to pay", no maximum) exists so far.
 */
export const SUPPORT_LINKS: Record<SupportChoice, string | null> = {
  three: null,
  five: null,
  ten: null,
  custom: 'https://buy.stripe.com/aFa14meRQfShaOqfKy7wA00',
};

export const SUPPORT_CHOICES = ['three', 'five', 'ten', 'custom'] as const;
export type SupportChoice = (typeof SUPPORT_CHOICES)[number];

/** US dollars, for the buttons. */
export const SUPPORT_AMOUNTS = { three: 3, five: 5, ten: 10 } as const;

/** Only Stripe's payment pages may be opened as tips. */
export const isSupportUrl = (url: string): boolean =>
  /^https:\/\/buy\.stripe\.com\/[\w-]+$/.test(url);

/** After this many applications sent, Alex mentions tips once. */
export const SUPPORT_PROMPT_AFTER = 3;
/** And never again sooner than this. */
export const SUPPORT_PROMPT_EVERY_MS = 90 * 24 * 60 * 60 * 1000;
