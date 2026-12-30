import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { resumeConventions } from '@shared/countries/resume';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { labelKey } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import type { PageField } from '../../src/main/mcp/snapshot';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const reason = (label: string, language: LanguageCode = 'de') =>
  yourselfReason(label, language, 'DE');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', countries: string[] = []) =>
  isNeverKept(question, answer, { countries });

/**
 * The Steuer-ID's check digit, ISO/IEC 7064 MOD 11,10 over the first ten digits (sources in
 * `de.ts`).
 */
function steuerId(ten: string): string {
  let product = 10;
  for (const digit of ten) {
    let sum = (Number(digit) + product) % 10;
    if (sum === 0) sum = 10;
    product = (sum * 2) % 11;
  }
  const check = 11 - product;
  return ten + String(check === 10 ? 0 : check);
}

/**
 * The social insurance number's check digit: the letter as its place in the alphabet (two
 * digits), the twelve digits weighed 2 1 2 5 7 1 2 1 2 1 2 1, the digit sums of the products
 * added, modulo 10 (§ 2 VKVV, sources in `de.ts`).
 */
function svNumber(first: string, letter: string, serial: string): string {
  const digits = `${first}${String(letter.charCodeAt(0) - 64).padStart(2, '0')}${serial}`;
  const weights = [2, 1, 2, 5, 7, 1, 2, 1, 2, 1, 2, 1];
  const sum = [...digits].reduce((total, digit, at) => {
    const product = Number(digit) * weights[at]!;
    return total + Math.floor(product / 10) + (product % 10);
  }, 0);
  return `${first}${letter}${serial}${sum % 10}`;
}

describe('the check digits the tests use', () => {
  it('match the worked examples', () => {
    // python-stdnum's de.idnr: 36 574 261 809. Wikipedia "Versicherungsnummer": 15 070649 C 103.
    expect(steuerId('3657426180')).toBe('36574261809');
    expect(svNumber('15070649', 'C', '10')).toBe('15070649C103');
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const STEUER_ID = steuerId('8609574271');
const STEUER_ID_GROUPED = `${STEUER_ID.slice(0, 2)} ${STEUER_ID.slice(2, 5)} ${STEUER_ID.slice(5, 8)} ${STEUER_ID.slice(8)}`;
const SV_NUMBER = svNumber('65120585', 'M', '52');
const SV_GROUPED = `${SV_NUMBER.slice(0, 2)} ${SV_NUMBER.slice(2, 8)} ${SV_NUMBER[8]} ${SV_NUMBER.slice(9)}`;

describe('the Germany pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('DE')!;
    expect(pack.code).toBe('DE');
    expect(pack.languages).toEqual(['de']);
    expect(pack.formLanguages).toEqual(['de', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: true, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'common', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(8);
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('DE')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('notes the photo and date of birth at the review, without an empty spot for them', () => {
    expect(resumeConventions('DE')).toEqual({ note: true, spots: [] });
  });

  it('asks for a five-digit PLZ', () => {
    const { postalPattern } = addressLayout('DE');
    expect(postalPattern?.test('10115')).toBe(true);
    expect(postalPattern?.test('1011')).toBe(false);
  });
});

describe('German ID numbers and payment details, by their labels', () => {
  it('hands them over on any form', () => {
    for (const label of [
      'Steuer-ID',
      'Steueridentifikationsnummer',
      'Steuerliche Identifikationsnummer',
      'Steuer-IdNr.',
      'Sozialversicherungsnummer',
      'SV-Nummer',
      'Rentenversicherungsnummer',
      'Personalausweisnummer',
      'Ausweisnummer',
      'Reisepassnummer',
      'Führerscheinnummer',
      'IBAN',
      'BIC',
      'Bankverbindung',
      'Kontonummer',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['Tax ID', 'Social insurance number', 'Passport number', 'IBAN'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('Steueridentifikationsnummer', 'de', 'US')).toBe('id');
  });

  it('never keeps them', () => {
    for (const label of ['Steuer-ID', 'Sozialversicherungsnummer', 'IBAN', 'Bankverbindung']) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverKept(label, ''), label).toBe(true);
    }
  });

  it('asks a yes or no driving licence question and its class', () => {
    expect(reason('Führerschein')).toBeNull();
    expect(reason('Führerscheinklasse')).toBeNull();
  });
});

describe('sensitive questions on German forms (Global Constraints)', () => {
  it('leaves them to the person', () => {
    for (const label of [
      'Geburtsdatum',
      'Geburtsort',
      'Alter',
      'Geschlecht',
      'Familienstand',
      'Kinder',
      'Anzahl der Kinder',
      'Staatsangehörigkeit',
      'Nationalität',
      'Aufenthaltstitel',
      'Aufenthaltserlaubnis',
      'Religion',
      'Konfession',
      'Kirchensteuer',
      'Kirchensteuermerkmal',
      'Schwerbehinderung',
      'Grad der Behinderung',
      'GdB',
      'Gesundheitszustand',
      'Foto',
      'Bewerbungsfoto',
      'Notfallkontakt',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of [
      'Date of Birth',
      'Nationality',
      'Marital Status',
      'Religion',
      'Church tax',
    ])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never keeps religion, church tax or a severe disability, on any form', () => {
    for (const label of [
      'Konfession',
      'Kirchensteuer',
      'Schwerbehinderung',
      'Grad der Behinderung',
    ])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(isNeverKept('Geburtsdatum', '')).toBe(true);
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'Vorname',
      'Nachname',
      'Name',
      'E-Mail',
      'Telefon',
      'Straße',
      'Hausnummer',
      'PLZ',
      'Ort',
      'Gehaltsvorstellung',
      'Kündigungsfrist',
      'Frühestmöglicher Eintrittstermin',
      'Berufserfahrung',
      'Hochschule',
      'Akademischer Titel',
      'Titel',
      'Führerschein',
    ])
      expect(reason(label), label).toBeNull();
  });
});

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const max = item('person', { firstName: 'Max', lastName: 'Mustermann', country: 'DE' });
const home = item('address', {
  street: 'Musterstraße',
  number: '12a',
  unit: '3. OG',
  city: 'Berlin',
  postalCode: '10115',
  country: 'DE',
});
function withItems(
  items: PersonalItem[],
  language: LanguageCode = 'de',
  jobCountry: string | null = 'DE',
): Profile {
  return {
    items,
    bank: () => null,
    language,
    now: new Date('2026-12-19T12:00:00Z'),
    jobCountry,
  };
}
const fill = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  return result.kind === 'fill' ? result.value : result;
};
const guarded = (field: FormField, profile: Profile) => {
  const result = resolveField(field, profile);
  expect(result.kind, field.label).toBe('fill');
  if (result.kind !== 'fill') return;
  expect(
    checkFill(
      { field, value: result.value, source: result.source },
      {
        items: profile.items,
        answers: [],
        jobCountry: profile.jobCountry,
        language: profile.language,
      },
    ),
    field.label,
  ).toEqual({ ok: true });
};

describe('the salutation and the academic title (Review Focus 3)', () => {
  it('leaves the salutation to the person on every form, and never keeps it', () => {
    for (const label of ['Anrede', 'Titel/Anrede', 'Anrede *', 'Briefanrede']) {
      expect(reason(label), label).toBe('sensitive');
      expect(yourselfReason(label, 'de', 'US'), label).not.toBeNull();
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(mayKeep(label, 'Herr'), label).toBe(false);
    }
    expect(reason('Salutation', 'en')).toBe('sensitive');
    for (const [label, language] of [
      ['Herr / Frau', 'de'],
      ['Herr/Frau/Divers', 'de'],
      ['Frau/Herr', 'de'],
      ['Frau / Herr / Divers', 'de'],
      ['Anrede (Herr/Frau)', 'de'],
      ['Salutation (Mr/Ms)', 'en'],
      ['Mr/Ms', 'en'],
    ] as const) {
      expect(yourselfReason(label, language, 'DE'), label).toBe('sensitive');
      expect(yourselfReason(label, language, 'US'), label).toBe('sensitive');
      expect(mayKeep(label, 'Herr'), label).toBe(false);
      expect(mayPlace(label, language), label).toBe(false);
    }
    // Not even a list of Herr and Frau is chosen from the US answers.
    const field: FormField = {
      label: 'Anrede',
      type: 'select',
      options: ['Herr', 'Frau', 'Divers'],
    };
    expect(resolveField(field, withItems(fullProfile, 'de', 'US')).kind).toBe('yourself');
  });

  it('asks the academic title, never from the salutation and never placed by a model', () => {
    for (const label of ['Akademischer Titel', 'Titel', 'Akademischer Grad']) {
      expect(resolveField({ label, type: 'text' }, withItems([...others, max])).kind, label).toBe(
        'ask',
      );
      expect(mayPlace(label, 'de'), label).toBe(false);
    }
  });

  it('still answers the US equal-opportunity questions on US forms, with the Germany pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('DE');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) guarded(field, withItems(fullProfile, 'en', 'US'));
  });
});

describe('names on German forms (Review Focus 3)', () => {
  it('fills Vorname and Nachname', () => {
    const profile = withItems([...others, max, home]);
    expect(fill({ label: 'Vorname', type: 'text' }, profile)).toBe('Max');
    expect(fill({ label: 'Nachname', type: 'text' }, profile)).toBe('Mustermann');
    expect(fill({ label: 'Familienname', type: 'text' }, profile)).toBe('Mustermann');
  });

  it('reads a bare "Name" as the family name only beside "Vorname"', () => {
    const items = [...others, max, home];
    const beside = {
      ...withItems(items),
      page: { streetNumber: false, unit: false, firstName: true },
    };
    expect(fill({ label: 'Name', type: 'text' }, beside)).toBe('Mustermann');
    expect(fill({ label: 'Name*', type: 'text' }, beside)).toBe('Mustermann');
    guarded({ label: 'Name', type: 'text' }, beside);
    const alone = {
      ...withItems(items),
      page: { streetNumber: false, unit: false, firstName: false },
    };
    expect(fill({ label: 'Name', type: 'text' }, alone)).toBe('Max Mustermann');
    expect(fill({ label: 'Name', type: 'text' }, withItems(items))).toBe('Max Mustermann');
    guarded({ label: 'Name', type: 'text' }, alone);
    // "Vollständiger Name" is always the whole name.
    expect(fill({ label: 'Vollständiger Name', type: 'text' }, beside)).toBe('Max Mustermann');
  });

  it('reads a bare "Name" beside "Vorname" as the family name when the document language is English', () => {
    const page = { streetNumber: false, unit: false, firstName: true };
    const profile = { ...withItems([...others, max, home], 'en', 'DE'), page };
    expect(fill({ label: 'Name', type: 'text' }, profile)).toBe('Mustermann');
    // Not on a US form, where "First name" beside "Name" stays the whole name.
    const us = { ...withItems([...others, max, home], 'en', 'US'), page };
    expect(fill({ label: 'Name', type: 'text' }, us)).toBe('Max Mustermann');
  });

  it('sees "Vorname" on the same page when planning it', () => {
    const field = (label: string, ref: string): PageField => ({
      ref,
      label,
      kind: 'value',
      type: 'text',
      required: true,
      filled: false,
    });
    const plan = (labels: string[]) =>
      planPage({
        page: {
          url: 'https://jobs.example.de/apply',
          title: 'Bewerbung',
          outline: [],
          fields: labels.map((label, at) => field(label, `e${at}`)),
          buttons: [],
        },
        setup: {
          items: [...others, max, home],
          answers: [],
          company: 'Beispiel GmbH',
          language: 'de',
          jobCountry: 'DE',
          files: { resume: null, cover_letter: null },
        } as never,
        given: {},
        drafted: {},
        tries: {},
        uploaded: [],
      });
    const shown = (labels: string[]) => {
      const result = plan(labels);
      return result.next === 'act'
        ? Object.fromEntries(result.plan.map(({ label, shown }) => [label, shown]))
        : result;
    };
    expect(shown(['Vorname', 'Name'])).toEqual({ Vorname: 'Max', Name: 'Mustermann' });
    expect(shown(['Name', 'E-Mail'])).toEqual(expect.objectContaining({ Name: 'Max Mustermann' }));
  });
});

describe('addresses on German forms (Review Focus 4)', () => {
  const profile = withItems([...others, max, home]);

  it('fills Straße and Hausnummer apart where the form splits them', () => {
    const page = { streetNumber: true, unit: false };
    expect(labelKey('Hausnummer', 'de')).toBe('streetNumber');
    expect(fill({ label: 'Straße', type: 'text' }, { ...profile, page })).toBe('Musterstraße');
    expect(fill({ label: 'Hausnummer', type: 'text' }, { ...profile, page })).toBe('12a');
    expect(fill({ label: 'Hausnr.', type: 'text' }, { ...profile, page })).toBe('12a');
    expect(fill({ label: 'Nr.', type: 'text' }, { ...profile, page })).toBe('12a');
    guarded({ label: 'Hausnummer', type: 'text' }, { ...profile, page });
  });

  it('fills them together, street first, in one "Straße und Hausnummer" field', () => {
    for (const label of ['Straße und Hausnummer', 'Straße und Hausnr.', 'Straße, Hausnummer'])
      expect(fill({ label, type: 'text' }, profile), label).toBe('Musterstraße 12a');
    guarded({ label: 'Straße und Hausnummer', type: 'text' }, profile);
    // A one-line address holds the rest of the street line too.
    expect(fill({ label: 'Anschrift', type: 'text' }, profile)).toBe('Musterstraße 12a, 3. OG');
  });

  it('fills PLZ and Ort', () => {
    expect(fill({ label: 'PLZ', type: 'text' }, profile)).toBe('10115');
    expect(fill({ label: 'Postleitzahl', type: 'text' }, profile)).toBe('10115');
    expect(fill({ label: 'Ort', type: 'text' }, profile)).toBe('Berlin');
    expect(fill({ label: 'Wohnort', type: 'text' }, profile)).toBe('Berlin');
  });

  it('fills an address supplement from the unit, and asks a c/o line', () => {
    expect(fill({ label: 'Adresszusatz', type: 'text' }, profile)).toBe('3. OG');
    for (const label of ['c/o', 'c/o (falls zutreffend)', 'Adresszusatz (c/o)', 'Zu Händen']) {
      expect(labelKey(label, 'de'), label).toBeNull();
      const result = resolveField({ label, type: 'text' }, profile);
      expect(result.kind, label).not.toBe('fill');
      expect(mayPlace(label, 'de'), label).toBe(false);
    }
  });
});

describe('pay, notice and start on German forms', () => {
  const withPay = withItems([
    ...fullProfile.filter(({ kind }) => kind !== 'availability'),
    item('availability', { salaryAmount: 65000, noticePeriod: '3 Monate zum Quartalsende' }),
  ]);

  it('fills the pay wanted, and never puts it in a current pay field', () => {
    for (const label of ['Gehaltsvorstellung', 'Gehaltswunsch', 'Gehaltsvorstellungen'])
      expect(resolveField({ label, type: 'text' }, withPay), label).toEqual(
        expect.objectContaining({ kind: 'fill', key: 'salary', value: '65000' }),
      );
    for (const label of ['Aktuelles Gehalt', 'Derzeitiges Gehalt'])
      expect(resolveField({ label, type: 'text' }, withPay), label).toEqual({
        kind: 'ask',
        key: 'salary',
        reason: 'missing',
      });
  });

  it('fills Kündigungsfrist from the notice period, as India’s notice period', () => {
    expect(resolveField({ label: 'Kündigungsfrist', type: 'text' }, withPay)).toEqual(
      expect.objectContaining({
        kind: 'fill',
        key: 'noticePeriod',
        value: '3 Monate zum Quartalsende',
      }),
    );
  });

  it('asks the earliest start date, or keeps it as an ordinary answer', () => {
    const label = 'Frühestmöglicher Eintrittstermin';
    expect(reason(label)).toBeNull();
    expect(mayKeep(label, '01.04.2027')).toBe(true);
    const none = withItems([...others.filter(({ kind }) => kind !== 'availability'), max]);
    expect(resolveField({ label, type: 'text' }, none)).toEqual({
      kind: 'ask',
      key: 'startDate',
      reason: 'missing',
    });
  });
});

describe('German labels in text before a model reads it', () => {
  it('takes out the labels', () => {
    for (const line of [
      `Steuer-ID: ${STEUER_ID_GROUPED}`,
      `Sozialversicherungsnummer: ${SV_GROUPED}`,
      'Geburtsdatum: 01.02.1990',
      'Familienstand: verheiratet',
      'Konfession: evangelisch',
      'Staatsangehörigkeit: deutsch',
      'IBAN: DE89 3704 0044 0532 0130 00',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines', () => {
    for (const line of ['Berufserfahrung: 5 Jahre', 'Kenntnisse: Python, SQL', 'Ort: Berlin'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('German ID numbers by their shape (Review Focus 2)', () => {
  it('refuses a Steuer-ID with its check digit, bare or labelled', () => {
    for (const answer of [
      STEUER_ID,
      STEUER_ID_GROUPED,
      `Steuer-ID ${STEUER_ID}`,
      `Meine Steuer-ID ist ${STEUER_ID_GROUPED}`,
    ])
      expect(never(answer), answer).toBe(true);
    expect(
      checkFill(
        {
          field: { label: 'Bemerkungen', type: 'text' },
          value: STEUER_ID_GROUPED,
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'DE', language: 'de' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('refuses a social insurance number with its check digit, bare or labelled', () => {
    for (const answer of [
      SV_NUMBER,
      SV_GROUPED,
      SV_NUMBER.toLowerCase(),
      `SV-Nummer: ${SV_GROUPED}`,
      `Rentenversicherungsnummer ${SV_NUMBER}`,
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('refuses a social insurance number with dashes, dots, slashes or the date spaced', () => {
    const [area, date, letter, serial, check] = [
      SV_NUMBER.slice(0, 2),
      SV_NUMBER.slice(2, 8),
      SV_NUMBER[8]!,
      SV_NUMBER.slice(9, 11),
      SV_NUMBER[11]!,
    ];
    const spacedDate = `${date.slice(0, 2)} ${date.slice(2, 4)} ${date.slice(4)}`;
    for (const answer of [
      [area, date, letter, serial, check].join('-'),
      [area, date, letter, serial + check].join('-'),
      [area, spacedDate, letter, serial, check].join(' '),
      [area, spacedDate, letter, serial + check].join(' '),
      [area, date, letter, serial, check].join('.'),
      [area, date, letter, serial, check].join('/'),
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('never refuses numbers whose check digits are wrong', () => {
    const badSteuer = STEUER_ID.slice(0, 10) + String((Number(STEUER_ID[10]) + 1) % 10);
    const badSv = SV_NUMBER.slice(0, 11) + String((Number(SV_NUMBER[11]) + 1) % 10);
    for (const answer of [badSteuer, badSv]) expect(never(answer), answer).toBe(false);
  });

  it('never refuses a Steuer-ID-shaped number whose digits break its pattern', () => {
    // A digit three times in a row, or no digit twice: never given as a Steuer-ID.
    for (const ten of ['1112345678', '1234567890']) expect(never(steuerId(ten)), ten).toBe(false);
  });

  it('refuses an ID card or passport number next to its name only', () => {
    for (const answer of [
      'Personalausweis: LZ6311T47',
      'Ausweisnummer LZ6311T47',
      'Reisepass C4J7R2K91',
      'Passnummer: C4J7R2K91',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of ['LZ6311T47', 'Bestellung C4J7R2K91'])
      expect(never(answer), answer).toBe(false);
  });

  it('never refuses German phones written in their usual ways', () => {
    // In a phone field on a German job (or for a person in Germany), in any usual form.
    for (const answer of ['+49 151 23456789', '0151 23456789', '030 1234567', '+49 30 1234567'])
      for (const question of ['Telefon', 'Mobilnummer', 'Handynummer', 'Phone'])
        expect(never(answer, question, ['DE']), `${answer} ${question}`).toBe(false);
    // After +49 a mobile is a phone in any field.
    for (const answer of ['+49 151 23456789', '+49 170 73141211'])
      expect(never(answer), answer).toBe(false);
  });

  it('never lets another country’s ID off as a German phone (rule 4g)', () => {
    // A Kazakh ИИН split after its birth date, and a Vietnamese CCCD split after its first
    // groups: both look like 0, a code and a number.
    const ids = ['050312 500008', '050312-500008', '079203 012345', '079 203012345'];
    for (const id of ids) {
      expect(never(id.replace(/\D/g, '')), `${id} bare`).toBe(true);
      for (const countries of [[], ['DE']])
        for (const question of ['Anything', 'Telefon', 'Phone'])
          expect(never(id, question, countries), `${id} ${question} ${countries.join()}`).toBe(
            true,
          );
    }
    expect(never('Số CCCD của tôi là 079203 012345')).toBe(true);
    expect(never('Số CCCD của tôi là 079203 012345', 'Anything', ['DE'])).toBe(true);
  });

  it('refuses a bare twelve-digit mobile outside a phone field, where it is shaped like a CCCD', () => {
    // Security first: without the field or the job's country it may be a Vietnamese ID.
    expect(never('015123456789')).toBe(true);
    expect(never('015123456789', 'Mobilnummer', ['DE'])).toBe(false);
  });

  it('lets a German landline of twelve digits off in a German phone field only', () => {
    // Shaped like a CCCD (provinces 022 and 062), and like Bangladesh's labelled numbers.
    for (const answer of ['0221 12345678', '06221 1234567']) {
      for (const question of ['Telefon', 'Phone'])
        expect(never(answer, question, ['DE']), `${answer} ${question}`).toBe(false);
      expect(never(answer, 'Anything', ['DE']), answer).toBe(true);
      expect(never(answer), answer).toBe(true);
    }
    // Never when an ID's name comes before the number, or the question names one.
    for (const answer of ['ИИН 0503 12500008', 'ИИН: 0221 12345678', 'CCCD 0221 12345678'])
      expect(never(answer, 'Telefon', ['DE']), answer).toBe(true);
    for (const question of [
      'Telefon oder Ausweisnummer',
      'Phone or ID number',
      'Telefon / Steuer-ID',
      'Phone (ИИН)',
    ])
      expect(never('0221 12345678', question, ['DE']), question).toBe(true);
  });

  it('never lets a card off after +, but a German mobile is a phone there', () => {
    for (const answer of ['Card +4111 1111 1111 1111', '+4111111111111111', '+4111 1111 1111 1111'])
      for (const countries of [[], ['DE']])
        expect(never(answer, 'Anything', countries), answer).toBe(true);
    expect(never('+49 170 73141211')).toBe(false);
  });

  it(
    'never refuses random German mobiles in a phone field, nor after +49 anywhere',
    () => {
      let seed = 20261220;
      const random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };
      const digits = (count: number) =>
        Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
      const refused: string[] = [];
      for (let round = 0; round < 300; round++) {
        const prefix = ['151', '152', '157', '160', '162', '170', '171', '176', '177'][round % 9]!;
        // 015x numbers have eight digits after the code; 016x and 017x seven or eight.
        const rest = digits(prefix.startsWith('15') || round % 2 === 1 ? 8 : 7);
        const home = `0${prefix} ${rest}`;
        const international = `+49 ${prefix} ${rest}`;
        for (const [answer, question] of [
          [home, 'Telefon'],
          [home.replace(' ', ''), 'Mobilnummer'],
          [international, 'Telefon'],
          [international, 'Anything'],
          [international.replace(/ /g, ''), 'Anything'],
        ] as const)
          if (never(answer, question, ['DE'])) refused.push(`${answer} (${question})`);
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );

  it('never refuses postal codes', () => {
    for (const answer of ['10115', '80331', 'PLZ 10115', 'D-10115 Berlin'])
      for (const question of ['PLZ', 'Postleitzahl', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('refuses a valid IBAN in every answer, whatever the question (rule 4g)', () => {
    // The IBAN of the standard's own documentation (ECBS), no person's account.
    for (const iban of ['DE89 3704 0044 0532 0130 00', 'DE89370400440532013000'])
      for (const question of ['Bankdaten', 'Bank', 'Konto', 'Anything else?', 'Referenz'])
        expect(never(iban, question), `${iban} ${question}`).toBe(true);
    expect(never('Meine Bankverbindung: DE89 3704 0044 0532 0130 00, danke')).toBe(true);
    expect(
      checkFill(
        {
          field: { label: 'Weitere Angaben', type: 'textarea' },
          value: 'DE89 3704 0044 0532 0130 00',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'DE', language: 'de' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
    for (const label of ['Bankdaten', 'Kontodaten', 'Bankverbindungsdaten', 'Bank', 'Konto'])
      expect(mayKeep(label, 'X'), label).toBe(false);
  });

  it('refuses a valid IBAN followed by a word or number on the same line', () => {
    // The examples of the IBAN registry (SWIFT), no person's accounts.
    const gb = 'GB82 WEST 1234 5698 7654 32';
    for (const after of [' please', ' bitte', ' ok', ' BIC ABNANL2A', ' 2027'])
      for (const countries of [[], ['DE']])
        for (const question of ['Anything', 'Weitere Angaben'])
          expect(never(gb + after, question, countries), `${gb}${after} ${question}`).toBe(true);
    for (const answer of [
      'NL91ABNA0417164300 bitte',
      'NL91 ABNA 0417 1643 00 BIC ABNANL2A',
      'Meine IBAN lautet NL91ABNA0417164300 und die BIC ABNANL2A',
      'Account NL91 ABNA 0417 1643 00 at ABN AMRO',
      'GB82WEST12345698765432 2027',
      'IBAN: FR14 2004 1010 0505 0001 3M02 606 merci',
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('refuses a valid IBAN in lower case, or with a word glued on after it', () => {
    for (const answer of [
      'nl91abna0417164300',
      'gb82 west 1234 5698 7654 32 please',
      'de89 3704 0044 0532 0130 00',
      'de89370400440532013000',
      'NL91ABNA0417164300bitte',
      'iban: nl91abna0417164300bitte',
    ])
      for (const countries of [[], ['DE']])
        expect(never(answer, 'Anything', countries), answer).toBe(true);
  });

  it('refuses a valid IBAN after an earlier token shaped like the start of one', () => {
    for (const answer of [
      'ab12 NL91ABNA0417164300',
      'AB12 3456 NL91 ABNA 0417 1643 00',
      'Ref de12 GB82 WEST 1234 5698 7654 32',
      'x1 99 DE89370400440532013000',
    ])
      for (const countries of [[], ['DE']])
        expect(never(answer, 'Anything', countries), answer).toBe(true);
  });

  it('reads a long mixed answer quickly', () => {
    const answer = Array.from(
      { length: 400 },
      (_, at) => ['ab12', 'CD34 EFGH', 'x1', '99', 'Wort'][at % 5],
    )
      .join(' ')
      .slice(0, 5000)
      .padEnd(5000, ' a');
    // Once to build the label tables every first call builds, then timed.
    never(answer);
    const start = performance.now();
    for (let round = 0; round < 5; round++) never(answer);
    expect((performance.now() - start) / 5).toBeLessThan(within(50));
  });

  it('never refuses lower-case codes and words shaped like an IBAN that fail its check', () => {
    for (const answer of [
      'de12abcdefghijk',
      'de12 abcd efgh ijkl mnop qr',
      'ab12cdefghijklmnop',
      'my order is xy12abcdefghijklmn thanks',
      'nl92abna0417164300',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('still refuses an ID or card number inside IBAN-like text', () => {
    expect(never('XX00 4111 1111 1111 1111')).toBe(true);
    expect(never(`DE00 ${STEUER_ID}`)).toBe(true);
  });

  it('never refuses an IBAN-shaped order code whose check digits are wrong', () => {
    const code = 'AB12 CDEF GHIJ KLMN OP';
    expect(never(code)).toBe(false);
  });
});

describe('the salutation by any name, and other things never kept (final review)', () => {
  const COUNTRIES = ['DE', 'AT', 'CH', 'LU', 'BE'] as const;
  const kind = (field: FormField, country: string, language: LanguageCode = 'en') =>
    resolveField(field, withItems(fullProfile, language, country)).kind;

  it('leaves "Form of address" and its German names to the person, as text or a list', () => {
    for (const country of COUNTRIES) {
      expect(kind({ label: 'Form of address', type: 'text' }, country), country).toBe('yourself');
      expect(
        kind({ label: 'Form of address', type: 'select', options: ['Mr', 'Ms'] }, country),
        country,
      ).toBe('yourself');
    }
    for (const [label, language] of [
      ['Form of address', 'en'],
      ['Anredeform', 'de'],
      ['Ansprache', 'de'],
    ] as const) {
      expect(yourselfReason(label, language, 'DE'), label).toBe('sensitive');
      expect(mayKeep(label, 'Mr'), label).toBe(false);
      expect(mayPlace(label, language), label).toBe(false);
    }
  });

  it('leaves a list of only forms of address to the person, whatever its label', () => {
    for (const country of COUNTRIES)
      for (const field of [
        { label: 'Title', type: 'select', options: ['Mr', 'Ms', 'Mrs'] },
        { label: 'Prefix', type: 'select', options: ['', 'Mr.', 'Mrs.'] },
        { label: 'Title', type: 'radio', options: ['Herr', 'Frau'] },
      ] satisfies FormField[])
        expect(kind(field, country), `${field.label} ${country}`).toBe('yourself');
    // Never kept as an answer either.
    for (const answer of ['Mr', 'Mrs.', 'Herr', 'Frau'])
      expect(mayKeep('Title', answer), answer).toBe(false);
  });

  it('still asks an academic title', () => {
    for (const country of COUNTRIES) {
      expect(kind({ label: 'Title', type: 'text' }, country), country).toBe('ask');
      expect(
        kind({ label: 'Title', type: 'select', options: ['Dr.', 'Prof.', 'Prof. Dr.'] }, country),
        country,
      ).toBe('ask');
    }
    expect(mayKeep('Title', 'Dr.')).toBe(true);
  });

  it('leaves US forms as they were', () => {
    expect(yourselfReason('Form of address', 'en', 'US')).toBe('sensitive');
    expect(yourselfReason('Title', 'en', 'US')).toBeNull();
    expect(yourselfReason('Gender', 'en', 'US')).toBeNull();
  });

  it('never keeps a c/o line, which names someone else', () => {
    for (const label of ['c/o', 'C/O', 'c/o (optional)', 'Care of', 'zu Händen'])
      expect(mayKeep(label, 'Erika Muster'), label).toBe(false);
  });

  it('leaves the tax class and pregnancy to the person on German, Austrian and Swiss forms', () => {
    for (const country of ['DE', 'AT', 'CH'] as const)
      for (const label of ['Steuerklasse', 'Schwanger', 'Schwangerschaft']) {
        expect(yourselfReason(label, 'de', country), `${label} ${country}`).toBe('sensitive');
        expect(mayKeep(label, 'III'), label).toBe(false);
      }
  });
});
