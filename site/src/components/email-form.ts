/**
 * The website's email sign-up: posts to the Worker (`worker/`) with a Turnstile token. Turnstile's
 * script loads only when someone starts using this form, and nothing is sent without the box ticked.
 */
const TURNSTILE = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/u;

interface Turnstile {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  getResponse: (id: string) => string | undefined;
  reset: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

function loadTurnstile(): Promise<Turnstile> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) {
      resolve(window.turnstile);
      return;
    }
    const script = document.createElement('script');
    script.src = TURNSTILE;
    script.async = true;
    script.addEventListener('load', () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('no turnstile')),
    );
    script.addEventListener('error', () => reject(new Error('turnstile failed')));
    document.head.append(script);
  });
}

export function setUpEmailForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-email-form]');
  if (!form) return;
  const { api, consentVersion, locale, siteKey } = form.dataset;
  const messages = JSON.parse(form.dataset.messages ?? '{}') as Record<string, string>;
  const status = form.querySelector<HTMLElement>('[role=status]')!;
  const email = form.querySelector<HTMLInputElement>('input[name=email]')!;
  const consent = form.querySelector<HTMLInputElement>('input[name=consent]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const say = (key: string) => {
    status.textContent = messages[key] ?? '';
  };

  let widget: Promise<{ turnstile: Turnstile; id: string } | null> | null = null;
  const startTurnstile = () => {
    widget ??= siteKey
      ? loadTurnstile()
          .then((turnstile) => ({
            turnstile,
            id: turnstile.render(form.querySelector<HTMLElement>('[data-turnstile]')!, {
              sitekey: siteKey,
              language: locale,
              appearance: 'interaction-only',
            }),
          }))
          .catch(() => null)
      : Promise.resolve(null);
    return widget;
  };
  form.addEventListener('focusin', () => void startTurnstile(), { once: true });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void (async () => {
      const address = email.value.trim();
      if (!EMAIL.test(address) || address.length > 254) {
        email.setAttribute('aria-invalid', 'true');
        say('invalid');
        email.focus();
        return;
      }
      email.removeAttribute('aria-invalid');
      if (!consent.checked) {
        say('needConsent');
        consent.focus();
        return;
      }
      const current = await startTurnstile();
      const token = current?.turnstile.getResponse(current.id);
      if (!token) {
        say('robot');
        return;
      }
      button.disabled = true;
      say('sending');
      try {
        const reply = await fetch(`${api}/signup`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            email: address,
            consent_version: consentVersion,
            source: 'site',
            locale,
            turnstile: token,
          }),
        });
        if (reply.ok) {
          form.reset();
          say('shared');
        } else if (reply.status === 400) {
          say('invalid');
        } else {
          say('failed');
        }
      } catch {
        say('failed');
      } finally {
        current?.turnstile.reset(current.id);
        button.disabled = false;
      }
    })();
  });
}
