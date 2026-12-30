import { LETTER_LENGTHS, LETTER_TONES } from './letters';
import { z } from 'zod';
import { QUEUE_MAX, queueBatchSchema } from './queue';
import { LANGUAGE_CODES } from './languages';
import { DEFAULT_ADDRESSES, localServerSchema } from './local-server';
import { modelRefSchema } from './models';

export const FONT_SCALE = { min: 100, max: 200, step: 10 } as const;

/** Tokens. Each task starts at the least it needs. */
export const CONTEXT_SIZES = {
  resume: [16_384, 32_768, 65_536, 131_072],
  cover_letter: [16_384, 32_768, 65_536, 131_072],
  apply: [32_768, 65_536, 131_072],
} as const;

/** The User Agreement comes before these, and before the app itself (`legal_accepted`). */
export const ONBOARDING_STEPS = [
  'welcome',
  'ai',
  'resumes',
  'letters',
  'details',
  'email',
  'ready',
] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** Electron's modifier names (https://www.electronjs.org/docs/latest/api/accelerator). */
const MODIFIERS = [
  'Command',
  'Cmd',
  'Control',
  'Ctrl',
  'CommandOrControl',
  'CmdOrCtrl',
  'Alt',
  'Option',
  'AltGr',
  'Shift',
  'Super',
  'Meta',
] as const;

/** Electron's key codes, without the media keys. */
const KEY =
  /^(?:[A-Z0-9]|F(?:[1-9]|1[0-9]|2[0-4])|[)!@#$%^&*(:;+=<,_>.?~{}|"'`\\[\]/-]|Plus|Space|Tab|Capslock|Numlock|Scrolllock|Backspace|Delete|Insert|Return|Enter|Up|Down|Left|Right|Home|End|PageUp|PageDown|Escape|Esc|PrintScreen|num[0-9]|numdec|numadd|numsub|nummult|numdiv)$/;

/** An Electron accelerator: modifiers, each at most once, then one key ("CommandOrControl+Shift+V"). */
export function isAccelerator(value: string, { modifier }: { modifier: boolean }): boolean {
  const parts = value.split('+');
  // "Plus" is the key "+", so a "+" in the string is always a separator.
  const key = parts.pop() ?? '';
  const modifiers = new Set<string>(MODIFIERS);
  if (parts.some((part) => !modifiers.has(part)) || new Set(parts).size !== parts.length) {
    return false;
  }
  if (modifier && parts.length === 0) return false;
  return KEY.test(key);
}

const acceleratorSchema = (options: { modifier: boolean }) =>
  z
    .string()
    .max(60)
    .refine((value) => isAccelerator(value, options));

/** Minutes of quiet before Voice mode turns itself off; `null` never. */
export const VOICE_IDLE_TIMEOUTS = [5, 15, 30, 60] as const;

/** Every setting, with the rule its value must follow. Later milestones add keys here. */
export const settingsSchema = z.strictObject({
  /** `null` follows the operating system. */
  ui_language: z.enum(LANGUAGE_CODES).nullable(),
  theme: z.enum(['system', 'light', 'dark']),
  high_contrast: z.boolean(),
  /** Percent of the base text size. */
  font_scale: z.number().min(FONT_SCALE.min).max(FONT_SCALE.max).multipleOf(FONT_SCALE.step),
  font_family: z.enum(['hyperlegible', 'system']),
  line_spacing: z.enum(['normal', 'relaxed', 'loose']),
  reduce_motion: z.boolean(),
  /** `null` writes in the language of the job posting. */
  document_language: z.enum(LANGUAGE_CODES).nullable(),
  /** The look of exported resumes and cover letters. */
  document_template: z.enum(['clear', 'compact']),
  /** `auto` follows the country this computer is set to. */
  page_size: z.enum(['auto', 'A4', 'Letter']),
  /** An ISO country code. `null` follows the region this computer is set to. */
  home_country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .nullable(),
  /** Which style a new cover letter is written in. */
  letter_style_choice: z.enum(['default', 'suggest', 'ask']),
  /** For the built-in style, used when there are no past letters. */
  letter_tone: z.enum(LETTER_TONES),
  letter_length: z.enum(LETTER_LENGTHS),
  use_openrouter: z.boolean(),
  use_local: z.boolean(),
  local_server: localServerSchema,
  /** How many tokens Ollama should hold for each task. More needs more memory. */
  local_context: z.strictObject({
    resume: z.literal(CONTEXT_SIZES.resume),
    cover_letter: z.literal(CONTEXT_SIZES.cover_letter),
    apply: z.literal(CONTEXT_SIZES.apply),
  }),
  /** `null` lets Alex choose a free model. */
  model_resume: modelRefSchema.nullable(),
  model_cover_letter: modelRefSchema.nullable(),
  model_apply: modelRefSchema.nullable(),
  /** For understanding typed and spoken requests. Its own, as the others: `null` lets Alex choose. */
  model_voice: modelRefSchema.nullable(),
  browser_agent: z.enum(['ask', 'always', 'off']),
  /** Limits of one run of the browser agent. Cost in US dollars; 0 for none. */
  agent_max_cost: z.number().min(0).max(100),
  agent_max_steps: z.number().int().min(10).max(500),
  agent_max_minutes: z.number().int().min(5).max(240),
  /**
   * When the user read the notice about AI providers outside this computer, which version, and
   * for which providers. A new version or another provider asks again.
   */
  provider_notice: z
    .strictObject({
      version: z.number().int().min(1),
      providers: z.string().max(100),
      at: z.number().int(),
    })
    .nullable(),
  /** The most jobs the queue holds at a time. */
  queue_max: z.number().int().min(1).max(QUEUE_MAX),
  /** After Alex starts again, whether the queue goes on by itself. */
  queue_on_start: z.enum(['resume', 'ask']),
  /** The last choice of how far Alex takes the jobs it is given. */
  queue_batch: queueBatchSchema,
  /** The user paused the queue. */
  queue_paused: z.boolean(),
  /** On Windows and Linux, closing the window keeps Alex working in the tray. */
  tray: z.boolean(),
  /** Look for a new version of Alex on start and once a day (GitHub Releases). */
  update_check: z.boolean(),
  /** The step of the first setup the user is at. */
  onboarding: z.enum([...ONBOARDING_STEPS, 'done']),
  /** Which version of the User Agreement the user accepted, and when. Set by `legal:accept` only. */
  legal_accepted: z.strictObject({ version: z.string(), at: z.number().int() }).nullable(),
  /** The version of the Privacy Policy the user was shown. A newer one shows a notice once. */
  privacy_seen: z.string().nullable(),
  /** The one-time "Support Alex" note after the third application sent. */
  support_prompt: z.strictObject({
    dismissed: z.boolean(),
    last_shown: z.number().int().nullable(),
  }),
  /** Whether this computer shared an email address with Quanhex, or skipped it. Set by `email:*`. */
  email_optin: z
    .strictObject({ status: z.enum(['shared', 'skipped']), at: z.number().int() })
    .nullable(),
  /** Voice mode is off at every start unless this is on. */
  voice_start_on: z.boolean(),
  voice_idle_timeout_min: z
    .union(VOICE_IDLE_TIMEOUTS.map((minutes) => z.literal(minutes)))
    .nullable(),
  /** Hears only what starts with "Alex". */
  voice_require_name: z.boolean(),
  /** The short sounds when Voice mode turns on or off and when Alex starts listening. */
  voice_sounds: z.boolean(),
  /** Turns Voice mode on and off. Needs a modifier, so it never takes a key away from typing. */
  voice_shortcut: acceleratorSchema({ modifier: true }),
  /** The shortcut works while Alex isn't in front, too. */
  global_shortcut_enabled: z.boolean(),
  listen_mode: z.enum(['hands_free', 'hold_to_talk']),
  /** Held down to talk in `hold_to_talk`. */
  ptt_shortcut: acceleratorSchema({ modifier: false }),
  /** `openrouter` sends what is said to OpenRouter: opt-in only. */
  stt_engine: z.enum(['local', 'openrouter']),
  /** The OpenRouter model that hears; `null`: none chosen, so speech is heard on this computer (rule 8). */
  stt_model: z.string().min(1).max(200).nullable(),
  /** `auto` follows the language of the interface. */
  stt_language: z.enum(['auto', ...LANGUAGE_CODES]),
  tts_engine: z.enum(['local', 'system', 'openrouter']),
  /** The OpenRouter model that speaks; `null` speaks on this computer instead (rule 8). */
  tts_model: z.string().min(1).max(200).nullable(),
  /**
   * The engine's voice: an OpenRouter voice id or a system voice's URI, shown only as "Voice 1",
   * "Voice 2"… (V-8); `null` is the first voice. Cleared when the engine changes.
   */
  tts_voice: z.string().min(1).max(200).nullable(),
  /** How fast Alex speaks, 1 being normal. */
  tts_rate: z.number().min(0.5).max(2),
  /** Alex speaks its replies. `null` is on, unless a screen reader is running. */
  voice_replies: z.boolean().nullable(),
  /** Reads personal details (email, phone, address) aloud. Off: Alex says they are on screen. */
  read_personal_details: z.boolean(),
  /** The microphone; `null` is the system's default. */
  mic_device_id: z.string().max(500).nullable(),
  /** The user read the first-time notice about Voice mode. */
  voice_notice_seen: z.boolean(),
  /** The user paused the downloads of voice models; none starts in the background then. */
  voice_downloads_paused: z.boolean(),
});

export type Settings = z.infer<typeof settingsSchema>;
export type SettingKey = keyof Settings;

export const settingsPatchSchema = settingsSchema.partial();

/**
 * What the interface may change directly. The local server has its own channel, which checks the
 * address and drops the key that belongs to the old one.
 */
export const interfacePatchSchema = settingsSchema
  .omit({ local_server: true, legal_accepted: true, privacy_seen: true, email_optin: true })
  .partial();

/** Raised when the notice about AI providers says something new, so everyone reads it again. */
export const PROVIDER_NOTICE_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  ui_language: null,
  theme: 'system',
  high_contrast: false,
  font_scale: 100,
  font_family: 'hyperlegible',
  line_spacing: 'normal',
  reduce_motion: false,
  document_language: null,
  document_template: 'clear',
  page_size: 'auto',
  home_country: null,
  letter_style_choice: 'default',
  letter_tone: 'warm',
  letter_length: 'medium',
  use_openrouter: true,
  use_local: false,
  local_server: { kind: 'ollama', address: DEFAULT_ADDRESSES.ollama },
  local_context: { resume: 16_384, cover_letter: 16_384, apply: 32_768 },
  model_resume: null,
  model_cover_letter: null,
  model_apply: null,
  model_voice: null,
  browser_agent: 'ask',
  agent_max_cost: 0.5,
  agent_max_steps: 80,
  agent_max_minutes: 20,
  provider_notice: null,
  queue_max: 25,
  queue_on_start: 'resume',
  queue_batch: 'documents',
  queue_paused: false,
  tray: false,
  update_check: true,
  onboarding: 'welcome',
  legal_accepted: null,
  privacy_seen: null,
  support_prompt: { dismissed: false, last_shown: null },
  email_optin: null,
  voice_start_on: false,
  voice_idle_timeout_min: 5,
  voice_require_name: false,
  voice_sounds: true,
  voice_shortcut: 'CommandOrControl+Shift+V',
  global_shortcut_enabled: false,
  listen_mode: 'hands_free',
  ptt_shortcut: 'Space',
  stt_engine: 'local',
  stt_model: null,
  stt_language: 'auto',
  tts_engine: 'local',
  tts_model: null,
  tts_voice: null,
  tts_rate: 1,
  voice_replies: null,
  read_personal_details: false,
  mic_device_id: null,
  voice_notice_seen: false,
  voice_downloads_paused: false,
};

export function stepFontScale(current: number, direction: 1 | -1): number {
  const next = current + direction * FONT_SCALE.step;
  return Math.min(FONT_SCALE.max, Math.max(FONT_SCALE.min, next));
}
