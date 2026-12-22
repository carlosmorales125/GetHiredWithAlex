import { describe, expect, it } from 'vitest';
import { LegalService } from '../../src/main/services/legal-service';
import { LEGAL } from '../../src/shared/legal';
import type { Settings } from '../../src/shared/settings';

function setup(overrides: { terms?: string; privacy?: string } = {}) {
  const saved: Partial<Settings> = {};
  const opened: string[] = [];
  const service = new LegalService({
    update: (patch) => Object.assign(saved, patch),
    open: (url) => {
      opened.push(url);
      return Promise.resolve();
    },
    now: () => 1000,
    versions: overrides,
  });
  return { service, saved, opened };
}

describe('LegalService', () => {
  it('records the current User Agreement and Privacy Policy when the user accepts', () => {
    const { service, saved } = setup();
    service.accept(LEGAL.terms.version);
    expect(saved).toEqual({
      legal_accepted: { version: LEGAL.terms.version, at: 1000 },
      privacy_seen: LEGAL.privacy.version,
    });
  });

  it('refuses to record a version the user wasn’t shown', () => {
    const { service, saved } = setup();
    expect(() => service.accept('2000-01-01')).toThrow();
    expect(saved).toEqual({});
  });

  it('uses the versions a test build sets', () => {
    const { service, saved } = setup({ terms: '2099-01-01', privacy: '2099-01-02' });
    expect(service.current()).toMatchObject({ terms: '2099-01-01', privacy: '2099-01-02' });
    service.accept('2099-01-01');
    expect(saved.privacy_seen).toBe('2099-01-02');
  });

  it('opens only the links the documents hold', async () => {
    const { service, opened } = setup();
    await service.openLink('https://openrouter.ai/settings/privacy');
    await expect(service.openLink('https://evil.example')).rejects.toThrow();
    expect(opened).toEqual(['https://openrouter.ai/settings/privacy']);
  });

  it('marks the Privacy Policy as seen', () => {
    const { service, saved } = setup();
    service.seenPrivacy();
    expect(saved).toEqual({ privacy_seen: LEGAL.privacy.version });
  });

  it('has a newer Privacy Policy than 1.5.0 shipped, so an update shows the notice once', () => {
    // 1.5.0 recorded privacy_seen '2026-12-16'; the notice shows while it differs from current().
    const { service, saved } = setup();
    // The front matter's version: a valid date no older than the voice version.
    expect(service.current().privacy).toBe(LEGAL.privacy.version);
    expect(service.current().privacy >= '2026-12-22').toBe(true);
    expect(service.current().privacy).not.toBe('2026-12-16');
    service.seenPrivacy();
    expect(saved.privacy_seen).toBe(service.current().privacy);
  });
});
