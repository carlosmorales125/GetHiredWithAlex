/**
 * Public settings of the site. Nothing here is secret: Turnstile's site key is meant for pages.
 *
 * The site key of the Turnstile widget for gethiredwithalex.com comes from the repository variable
 * SITE_TURNSTILE_SITE_KEY (worker/README.md, step 4). Without it (local builds), the email form
 * explains that sharing isn't open yet.
 */
export const TURNSTILE_SITE_KEY = process.env.SITE_TURNSTILE_SITE_KEY || '';

/** The email Worker. Tests point the site at a stand-in on this computer. */
export { EMAIL_API, EMAIL_CONSENT_VERSION } from '../../src/shared/email';
export const emailApi = (fallback: string) => process.env.SITE_EMAIL_API || fallback;
