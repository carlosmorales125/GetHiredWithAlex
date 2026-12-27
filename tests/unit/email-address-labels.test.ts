import { describe, expect, it } from 'vitest';

import { fieldKey } from '../../src/main/fill/field-labels';
import { FORM_LANGUAGE_CODES } from '../../src/shared/languages';

describe('an email field that says "address"', () => {
  it.each([
    'E-mail address',
    'E-Mail Address *',
    'Your e-mail address',
    'E mail address',
    'Email address',
    'Confirm e-mail address',
    'Adresse e-mail',
    'E-Mail-Adresse',
  ])('reads "%s" as the email in every form language', (label) => {
    for (const language of FORM_LANGUAGE_CODES)
      expect([language, fieldKey(label, language)]).toEqual([language, 'email']);
  });

  it.each(['Web address', 'IP address', 'MAC address'])(
    'never reads "%s" as where the person lives',
    (label) => {
      for (const language of FORM_LANGUAGE_CODES)
        expect(['street', 'fullAddress']).not.toContain(fieldKey(label, language));
    },
  );

  it.each(['Address', 'Street address', 'Mailing address', 'Home address', 'Address line 1'])(
    'still reads "%s" as the street',
    (label) => {
      expect(fieldKey(label, 'en')).toBe('street');
    },
  );
});
