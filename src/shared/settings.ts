import { z } from 'zod';
import { LANGUAGE_CODES } from './languages';

export const FONT_SCALE = { min: 100, max: 200, step: 10 } as const;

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
});

export type Settings = z.infer<typeof settingsSchema>;
export type SettingKey = keyof Settings;

export const settingsPatchSchema = settingsSchema.partial();

export const DEFAULT_SETTINGS: Settings = {
  ui_language: null,
  theme: 'system',
  high_contrast: false,
  font_scale: 100,
  font_family: 'hyperlegible',
  line_spacing: 'normal',
  reduce_motion: false,
};

export function stepFontScale(current: number, direction: 1 | -1): number {
  const next = current + direction * FONT_SCALE.step;
  return Math.min(FONT_SCALE.max, Math.max(FONT_SCALE.min, next));
}
