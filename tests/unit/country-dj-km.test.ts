import { describe, expect, it } from 'vitest';
import { asksUnkeptPart } from '../../src/main/fill/country-keys';
import { mayPlace } from '../../src/main/fill/resolve';
import { labelLanguage } from '../../src/main/fill/yourself';

const LANGUAGES = ['fr', 'ar', 'en'] as const;

describe('labels in Arabic that Alex can not read', () => {
  // Two of no known field, one of a part that isn't kept, one of somebody else, one in two languages.
  const UNKNOWN = ['كلمة مجهولة', 'المؤهل المطلوب', 'المحافظة', 'هاتف الكفيل', 'Bidule / كلمة'];

  it('are never placed by a model in Djibouti or the Comoros, as in Chad', () => {
    for (const country of ['DJ', 'KM', 'TD'])
      for (const label of UNKNOWN) {
        expect(asksUnkeptPart(label, country), `${country} ${label}`).toBe(true);
        for (const language of LANGUAGES)
          expect(
            mayPlace(label, labelLanguage(label, language, country), country),
            `${country} ${language} ${label}`,
          ).toBe(false);
      }
  });

  it('may still be placed in Egypt', () => {
    for (const label of ['كلمة مجهولة', 'المؤهل المطلوب', 'المحافظة'])
      expect(asksUnkeptPart(label, 'EG'), label).toBe(false);
    expect(mayPlace('كلمة مجهولة', 'ar', 'EG')).toBe(true);
  });
});
