import i18n from 'i18next';
import { expect, it } from 'vitest';
import { setLanguage, startI18n } from '../../src/renderer/src/i18n';

it('drops a language change that a newer one replaced while its texts loaded', async () => {
  await startI18n('en');
  await setLanguage('de', () => false);
  expect(i18n.language).toBe('en');
  await setLanguage('de', () => true);
  expect(i18n.language).toBe('de');
});
