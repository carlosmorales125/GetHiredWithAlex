import {
  DEFAULT_SETTINGS,
  settingsPatchSchema,
  settingsSchema,
  type SettingKey,
  type Settings,
} from '@shared/settings';
import type { AlexDatabase } from '../db';
import { settings as table } from '../db/schema';

/** Reads and saves the user's settings. Without a database it keeps them in memory. */
export class SettingsService {
  private current: Settings;
  private readonly listeners = new Set<(settings: Settings) => void>();

  constructor(
    private readonly database: AlexDatabase | null,
    defaults: Partial<Settings> = {},
  ) {
    this.current = { ...DEFAULT_SETTINGS, ...defaults, ...this.load() };
  }

  get(): Settings {
    return this.current;
  }

  update(patch: Partial<Settings>): Settings {
    const changes = settingsPatchSchema.parse(patch);
    this.database?.db.transaction((tx) => {
      for (const [key, value] of Object.entries(changes)) {
        const valueJson = JSON.stringify(value);
        tx.insert(table)
          .values({ key, valueJson })
          .onConflictDoUpdate({ target: table.key, set: { valueJson } })
          .run();
      }
    });
    this.current = { ...this.current, ...changes } as Settings;
    for (const listener of this.listeners) listener(this.current);
    return this.current;
  }

  onChange(listener: (settings: Settings) => void): void {
    this.listeners.add(listener);
  }

  /** Skips rows that are damaged or come from a newer version, so one bad value can't break the app. */
  private load(): Partial<Settings> {
    const loaded: Record<string, unknown> = {};
    for (const { key, valueJson } of this.database?.db.select().from(table).all() ?? []) {
      if (!Object.hasOwn(settingsSchema.shape, key)) continue;
      try {
        const result = settingsSchema.shape[key as SettingKey].safeParse(JSON.parse(valueJson));
        if (result.success) loaded[key] = result.data;
      } catch {
        // Not JSON: keep the default.
      }
    }
    return loaded;
  }
}
