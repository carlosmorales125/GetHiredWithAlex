import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { PORTUGUESE_FORM_QUESTIONS } from '@shared/countries/pt';
import { resumeConventions } from '@shared/countries/resume';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { labelKey } from '../../src/main/fill/field-labels';
import {
  mayPlace,
  resolveField,
  unusableAnswer,
  type FormField,
  type Profile,
} from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import {
  hideDetails,
  isNeverKept,
  removeForbidden,
} from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const reason = (label: string, language: LanguageCode = 'pt-PT') =>
  yourselfReason(label, language, 'PT');
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';
const never = (answer: string, question = 'Anything', countries: (string | null)[] = []) =>
  isNeverKept(question, answer, { countries });

/**
 * The NIF's check digit: the first eight digits weighed 9 to 2, 11 less the sum modulo 11, 10 and
 * 11 written 0 (python-stdnum pt.nif; sources in `pt.ts`).
 */
function nif(eight: string): string {
  const sum = [...eight].reduce((total, digit, at) => total + Number(digit) * (9 - at), 0);
  const check = 11 - (sum % 11);
  return eight + String(check >= 10 ? 0 : check);
}

/**
 * The Cartão de Cidadão's check: letters as 10 to 35, every second value from the right doubled
 * (less 9 from 10 up), the sum modulo 10 is 0 (AMA; sources in `pt.ts`).
 */
function ccValid(number: string): boolean {
  let sum = 0;
  [...number.replace(/ /g, '')].reverse().forEach((char, at) => {
    let value = parseInt(char, 36);
    if (at % 2 === 1) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
  });
  return sum % 10 === 0;
}

/** Other countries' checks, to make up IDs for the probes (sources in their packs). */
function cpf(nine: string): string {
  const digit = (digits: string) => {
    const sum = [...digits].reduce(
      (total, one, at) => total + Number(one) * (digits.length + 1 - at),
      0,
    );
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const ten = nine + String(digit(nine));
  return ten + String(digit(ten));
}
function snils(nine: string): string {
  const sum = [...nine].reduce((total, digit, at) => total + Number(digit) * (9 - at), 0);
  const rest = sum % 101;
  return nine + String(rest === 100 ? 0 : rest).padStart(2, '0');
}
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
function beNational(nine: string): string {
  return nine + String(97 - (Number(nine) % 97)).padStart(2, '0');
}
/** The ИИН's check digit, or null where its rule leaves the number unused. */
function iin(eleven: string): string | null {
  const weigh = (weights: number[]) =>
    [...eleven].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0) % 11;
  let check = weigh([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  if (check === 10) check = weigh([3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2]);
  return check === 10 ? null : eleven + String(check);
}

/** An Aadhaar's Verhoeff check digit after eleven digits (sources in `in.ts`). */
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];
function aadhaar(eleven: string): string {
  let check = 0;
  [...eleven].reverse().forEach((digit, at) => {
    check = VERHOEFF_D[check]![VERHOEFF_P[(at + 1) % 8]![Number(digit)]!]!;
  });
  return eleven + String(VERHOEFF_INV[check]);
}

describe('the check digits the tests use', () => {
  it('match the worked examples', () => {
    expect(nif('12345678')).toBe('123456789');
    expect(ccValid('00000000 0 ZZ4')).toBe(true);
    expect(ccValid('00000000 0 ZZ3')).toBe(false);
    expect(cpf('529982247')).toBe('52998224725');
    expect(steuerId('3657426180')).toBe('36574261809');
    // The Indian tests' Aadhaar, 2345 6789 0124.
    expect(aadhaar('23456789012')).toBe('234567890124');
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const NIFS = ['123456789', '200245678', '300921098'];
const CC = '12345678 4 ZX6';

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const joana = item('person', { firstName: 'Joana', lastName: 'Silva Santos', country: 'PT' });
const home = item('address', {
  street: 'Rua das Flores',
  number: '14',
  unit: '3.º Esq.',
  city: 'Lisboa',
  region: 'Lisboa',
  postalCode: '1000-001',
  country: 'PT',
});
function withItems(
  items: PersonalItem[],
  language: LanguageCode = 'pt-PT',
  jobCountry: string | null = 'PT',
): Profile {
  return {
    items,
    bank: () => null,
    language,
    now: new Date('2026-12-19T12:00:00Z'),
    jobCountry,
  };
}
const profile = withItems([...others, joana, home]);
const fill = (field: FormField, on: Profile = profile) => {
  const result = resolveField(field, on);
  return result.kind === 'fill' ? result.value : result;
};
const guarded = (field: FormField, on: Profile = profile) => {
  const result = resolveField(field, on);
  expect(result.kind, field.label).toBe('fill');
  if (result.kind !== 'fill') return;
  expect(
    checkFill(
      { field, value: result.value, source: result.source },
      { items: on.items, answers: [], jobCountry: on.jobCountry, language: on.language },
    ),
    field.label,
  ).toEqual({ ok: true });
};

describe('the Portugal pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('PT')!;
    expect(pack.code).toBe('PT');
    expect(pack.languages).toEqual(['pt-PT']);
    expect(pack.formLanguages).toEqual(['pt-PT', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: true, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'common', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sensitiveQuestions).toEqual(PORTUGUESE_FORM_QUESTIONS);
    expect(pack.sources.length).toBeGreaterThanOrEqual(7);
  });

  it('lists a label for every ID and sensitive item in each form language', () => {
    const pack = packFor('PT')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('notes the photo at the review, without an empty spot for it', () => {
    expect(resumeConventions('PT')).toEqual({ note: true, spots: [] });
  });

  it('asks the district as the region, as free text, and the postal code as NNNN-NNN', () => {
    const layout = addressLayout('PT');
    expect(layout.rows.flat()).toContain('region');
    expect(layout.labels.region).toBe('district');
    expect(layout.regions).toEqual([]);
    expect(layout.postalPattern?.test('1000-001')).toBe(true);
    expect(layout.postalPattern?.test('1000')).toBe(false);
  });
});

describe('Portuguese ID numbers and payment details, by their labels', () => {
  it('hands them over on any form', () => {
    for (const label of [
      'NIF',
      'Número de contribuinte',
      'N.º de contribuinte',
      'Contribuinte',
      'Número de identificação fiscal',
      'Cartão de Cidadão',
      'N.º do Cartão de Cidadão',
      'CC',
      'BI',
      'Bilhete de Identidade',
      'N.º do BI',
      'Documento de identificação',
      'NISS',
      'Número de Segurança Social',
      'Número de utente',
      'N.º de utente',
      'Passaporte',
      'N.º do passaporte',
      'N.º da carta de condução',
      'Título de residência',
      'Autorização de residência',
      'IBAN',
      'NIB',
      'Dados bancários',
    ])
      expect(reason(label), label).not.toBeNull();
    for (const label of ['NIF', 'N.º de utente', 'N.º da carta de condução', 'IBAN', 'NIB'])
      expect(reason(label), label).toBe('id');
    expect(yourselfReason('Número de contribuinte', 'en', 'US')).toBe('id');
  });

  it('never keeps them', () => {
    for (const label of ['NIF', 'Cartão de Cidadão', 'NISS', 'Número de utente', 'NIB']) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverKept(label, ''), label).toBe(true);
    }
  });

  it('answers a yes or no driving licence question, and never reads BI or CC inside a word', () => {
    expect(reason('Possui carta de condução?')).toBeNull();
    expect(reason('Carta de condução')).toBeNull();
    expect(reason('Categoria da carta de condução')).toBeNull();
    const field = { type: 'radio' as const, options: ['Sim', 'Não'] };
    expect(yourselfReason('Possui carta de condução?', 'pt-PT', 'PT', { field })).toBeNull();
    expect(reason('Experiência em BI (Business Intelligence)')).toBeNull();
    expect(reason('Possui passaporte válido?')).toBeNull();
  });
});

describe('sensitive questions on Portuguese forms (Global Constraints)', () => {
  it('leaves them to the person', () => {
    for (const label of [
      'Data de nascimento',
      'Naturalidade',
      'Natural de',
      'Idade',
      'Sexo',
      'Género',
      'Estado civil',
      'Número de filhos',
      'Agregado familiar',
      'Filiação',
      'Nome do pai',
      'Nome da mãe',
      'Nacionalidade',
      'Origem étnica',
      'Religião',
      'Filiação partidária',
      'Filiação sindical',
      'Grau de incapacidade',
      'Deficiência',
      'Estado de saúde',
      'Gravidez',
      'Registo criminal',
      'Serviço militar',
      'Situação militar',
      'Fotografia',
      'Contacto de emergência',
      'Tratamento',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Date of Birth', 'Nationality', 'Marital Status', 'Criminal record'])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'Nome',
      'Apelido',
      'Apelidos',
      'Nome completo',
      'E-mail',
      'Telemóvel',
      'Morada',
      'N.º de porta',
      'Andar',
      'Código Postal',
      'Localidade',
      'Distrito',
      'Expectativa salarial',
      'Habilitações literárias',
      'Disponibilidade',
      'Autorização de trabalho',
      'Carta de condução',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('never takes military service out of a resume, only off a form', () => {
    expect(removeForbidden('Serviço militar: Exército, 2004–2005')).toBe(
      'Serviço militar: Exército, 2004–2005',
    );
  });

  it('takes the labels out of text before a model reads it', () => {
    for (const line of [
      `NIF: ${NIFS[0]}`,
      'Data de nascimento: 01/02/1990',
      'Estado civil: casada',
      'Naturalidade: Braga',
      'IBAN: PT50 0002 0123 1234 5678 9015 4',
    ])
      expect(removed(line), line).toBe(true);
    for (const line of ['Experiência: 5 anos', 'Competências: Python, SQL', 'Localidade: Lisboa'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the salutation and the name (Review Focus 4)', () => {
  it('leaves the salutation to the person, as a label or a list', () => {
    for (const label of ['Tratamento', 'Sr./Sra.', 'Exmo./Exma.', 'Tratamento (Sr./Sra.)']) {
      expect(reason(label), label).toBe('sensitive');
      expect(yourselfReason(label, 'pt-PT', 'US'), label).not.toBeNull();
      expect(isSensitiveLabel(label), label).toBe(true);
      expect(mayKeep(label, 'Sra.'), label).toBe(false);
      expect(mayPlace(label, 'pt-PT'), label).toBe(false);
    }
    for (const field of [
      { label: 'Título', type: 'select', options: ['Sr.', 'Sra.', 'Dr.', 'Dra.'] },
      { label: 'Título', type: 'select', options: ['Seleccione', 'Sr.', 'Sra.'] },
      { label: 'Título', type: 'select', options: ['Selecione uma opção', 'Senhor', 'Senhora'] },
      { label: 'Tratamento', type: 'radio', options: ['Exmo.', 'Exma.'] },
    ] satisfies FormField[])
      expect(resolveField(field, profile).kind, field.options.join()).toBe('yourself');
    for (const answer of ['Sra.', 'Senhora', 'Exma.', 'Dra.'])
      expect(mayKeep('Título', answer), answer).toBe(false);
  });

  it('still keeps "Dr." alone as an academic title, and asks a list of titles', () => {
    expect(mayKeep('Title', 'Dr.')).toBe(true);
    expect(
      resolveField(
        { label: 'Title', type: 'select', options: ['Dr.', 'Prof.', 'Prof. Dr.'] },
        {
          ...profile,
          language: 'en',
        },
      ).kind,
    ).toBe('ask');
  });

  it('fills Nome and Apelido(s), and the whole name in Nome completo', () => {
    expect(fill({ label: 'Nome', type: 'text' })).toBe('Joana');
    expect(fill({ label: 'Nome próprio', type: 'text' })).toBe('Joana');
    for (const label of ['Apelido', 'Apelidos', 'Apelido(s)'])
      expect(fill({ label, type: 'text' }), label).toBe('Silva Santos');
    expect(fill({ label: 'Nome completo', type: 'text' })).toBe('Joana Silva Santos');
    guarded({ label: 'Apelidos', type: 'text' });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Portugal pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('PT');
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability', 'veteran'].includes(key ?? ''),
    );
    expect(eeo).toHaveLength(4);
    for (const field of eeo) guarded(field, withItems(fullProfile, 'en', 'US'));
  });
});

describe('the address on Portuguese forms (Review Focus 5)', () => {
  const split = { ...profile, page: { streetNumber: true, unit: true } };

  it('fills Morada, and the door number and floor apart where the form splits them', () => {
    expect(fill({ label: 'Morada', type: 'text' }, split)).toBe('Rua das Flores');
    for (const label of ['N.º de porta', 'N.º da porta', 'Número de porta', 'Nº'])
      expect(fill({ label, type: 'text' }, split), label).toBe('14');
    for (const label of ['Andar', 'Andar/Lado', 'Fração'])
      expect(fill({ label, type: 'text' }, split), label).toBe('3.º Esq.');
    guarded({ label: 'N.º de porta', type: 'text' }, split);
    expect(labelKey('N.º de porta', 'pt-PT')).toBe('streetNumber');
    expect(labelKey('Andar', 'pt-PT')).toBe('unit');
  });

  it('fills the postal code, the town and the district', () => {
    expect(fill({ label: 'Código Postal', type: 'text' })).toBe('1000-001');
    expect(fill({ label: 'Localidade', type: 'text' })).toBe('Lisboa');
    expect(fill({ label: 'Distrito', type: 'text' })).toBe('Lisboa');
    guarded({ label: 'Distrito', type: 'text' });
  });

  it('asks the municipality and the parish, whatever is saved', () => {
    const withArea = withItems([
      ...others,
      joana,
      item('address', {
        street: 'Rua das Flores',
        number: '14',
        city: 'Lisboa',
        area: 'Santa Maria Maior',
        region: 'Lisboa',
        postalCode: '1100-001',
        country: 'PT',
      }),
    ]);
    for (const on of [profile, withArea])
      for (const label of ['Concelho', 'Freguesia', 'Freguesia de residência'])
        expect(resolveField({ label, type: 'text' }, on).kind, label).toBe('ask');
    // Never placed by a model either.
    for (const label of ['Concelho', 'Freguesia'])
      expect(mayPlace(label, 'pt-PT'), label).toBe(false);
  });

  it('reads "Distrito", "Província", "Ilha" and "Região Autónoma" as the region', () => {
    for (const label of ['Distrito', 'Província', 'Ilha', 'Região Autónoma'])
      expect(labelKey(label, 'pt-PT'), label).toBe('region');
  });
});

describe('contact, pay and education on Portuguese forms', () => {
  const withPay = withItems([
    ...fullProfile.filter(({ kind }) => kind !== 'availability' && kind !== 'person'),
    joana,
    home,
    item('availability', { salaryAmount: 30000 }),
  ]);

  it('fills the pay wanted, and asks current pay', () => {
    for (const label of ['Expectativa salarial', 'Pretensão salarial', 'Remuneração pretendida'])
      expect(resolveField({ label, type: 'text' }, withPay), label).toEqual(
        expect.objectContaining({ kind: 'fill', key: 'salary', value: '30000' }),
      );
    for (const label of ['Remuneração actual', 'Vencimento atual', 'Remuneração atual'])
      expect(resolveField({ label, type: 'text' }, withPay), label).toEqual({
        kind: 'ask',
        key: 'salary',
        reason: 'missing',
      });
  });

  it('fills the degree, the phone and the email', () => {
    expect(labelKey('Habilitações literárias', 'pt-PT')).toBe('degree');
    expect(fill({ label: 'Habilitações literárias', type: 'text' })).toBe("Bachelor's");
    for (const label of ['Telemóvel', 'Celular', 'Telefone'])
      expect(fill({ label, type: 'text' }), label).toBe('+1 404 555 0142');
    for (const label of ['Correio electrónico', 'Correio eletrónico', 'E-mail'])
      expect(fill({ label, type: 'text' }), label).toBe('maya.okafor@example.com');
  });

  it('reads the spellings from before 1990', () => {
    expect(labelKey('Empresa actual', 'pt-PT')).toBe('currentCompany');
    expect(labelKey('Função actual', 'pt-PT')).toBe('currentTitle');
  });
});

describe('Portuguese ID numbers against ordinary numbers (Review Focus 3)', () => {
  it('refuses a NIF whole or in groups of three', () => {
    for (const one of NIFS) {
      const grouped = `${one.slice(0, 3)} ${one.slice(3, 6)} ${one.slice(6)}`;
      for (const answer of [one, grouped, `NIF: ${grouped}`, `O meu NIF é ${one}`])
        expect(never(answer), answer).toBe(true);
    }
    expect(nif('45000000')).toMatch(/^45/);
    expect(never(nif('45000000'))).toBe(true);
    expect(
      checkFill(
        {
          field: { label: 'Observações', type: 'textarea' },
          value: '123 456 789',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'PT', language: 'pt-PT' },
      ),
    ).toEqual({ ok: false, reason: 'never_kept' });
  });

  it('never refuses a NIF-shaped number outside the ranges of individuals, or with a wrong check', () => {
    // 5, 6, 7, 8 and 9 are companies, public bodies and others; 4 only as 45.
    for (const eight of ['50024567', '60024567', '70024567', '80024567', '40024567'])
      expect(never(nif(eight)), nif(eight)).toBe(false);
    const bad = NIFS[0]!.slice(0, 8) + String((Number(NIFS[0]![8]) + 1) % 10);
    expect(never(bad)).toBe(false);
  });

  it('refuses a NIF next to its name, whatever its check digit', () => {
    expect(never('NIF: 123456780')).toBe(true);
    expect(never('Contribuinte n.º 123 456 780')).toBe(true);
  });

  it('refuses a Cartão de Cidadão anywhere by its check, and next to its name', () => {
    expect(ccValid(CC)).toBe(true);
    for (const answer of [CC, CC.replace(/ /g, ''), `CC: ${CC}`, `Cartão de Cidadão ${CC}`])
      expect(never(answer), answer).toBe(true);
    expect(never('12345678 4 ZX7')).toBe(false);
    expect(never('Cartão de Cidadão: 12345678 4 ZX7')).toBe(true);
    expect(never('BI n.º 12345678')).toBe(true);
  });

  it('refuses NISS and the Utente number next to their names only', () => {
    for (const answer of ['NISS 12345678901', 'N.º de utente 123456789', 'Utente: 123 456 780'])
      expect(never(answer), answer).toBe(true);
    for (const answer of ['12345678901 encomenda', 'Referência 123456780'])
      expect(never(answer), answer).toBe(false);
  });

  it('never refuses Portuguese phones and postal codes in their usual forms', () => {
    // Its window "351910000" passes the NIF check.
    expect(nif('35191000')).toBe('351910000');
    for (const answer of ['+351 910 000 678', '+351910000678', '+351 213 456 702'])
      expect(never(answer), answer).toBe(false);
    for (const answer of ['912 345 678', '912345678', '+351 912 345 678'])
      for (const question of ['Telemóvel', 'Telefone', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
    for (const answer of ['1000-001', '7600', '2010', '2725-079 Mem Martins'])
      for (const question of ['Código Postal', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('lets a Lisbon landline that passes the NIF check off in a phone field for a Portuguese job only', () => {
    expect(nif('21345670')).toBe('213456702');
    for (const question of ['Telefone', 'Telemóvel', 'Phone'])
      expect(never('213 456 702', question, ['PT']), question).toBe(false);
    expect(never('213 456 702', 'Telefone', [null, 'PT'])).toBe(false);
    // Elsewhere, and in other fields, security first.
    expect(never('213 456 702', 'Observações', ['PT'])).toBe(true);
    expect(never('213 456 702', 'Telefone')).toBe(true);
    expect(never('213 456 702', 'Telefone', ['US'])).toBe(true);
    // Never when the question names an ID too.
    expect(never('213 456 702', 'Telefone ou NIF', ['PT'])).toBe(true);
    // Nor after an ID's name.
    expect(never('NIF 213 456 702', 'Telefone', ['PT'])).toBe(true);
  });

  it('refuses a bare valid NIF in a Portuguese phone field, and lets a landline written like a phone off (ruling)', () => {
    // 213456702 passes the NIF check: bare, it may be the person's NIF.
    for (const answer of ['213456702', 'NIF 213456702'])
      for (const question of ['Telefone', 'Telemóvel'])
        expect(never(answer, question, ['PT']), `${answer} ${question}`).toBe(true);
    for (const answer of [
      '213 456 702',
      '21 345 6702',
      '+351 213 456 702',
      '+351213456702',
      '00351 213 456 702',
    ])
      expect(never(answer, 'Telefone', ['PT']), answer).toBe(false);
    // The person's own saved phone is theirs, however it is written.
    expect(isNeverKept('Telefone', '213456702', { countries: ['PT'], phones: ['213456702'] })).toBe(
      false,
    );
    expect(
      isNeverKept('Telefone', '213456702', { countries: ['PT'], phones: ['+351 213 456 702'] }),
    ).toBe(false);
    // A mobile is never a NIF: bare is fine.
    expect(never('912345678', 'Telemóvel', ['PT'])).toBe(false);
  });

  it('refuses a bare valid NIF with punctuation around it in a Portuguese phone field (fix round 1)', () => {
    for (const answer of ['(213456702)', '213456702.', '213456702-', ' 213456702 '])
      expect(never(answer, 'Telefone', ['PT']), answer).toBe(true);
  });

  it(
    'never refuses random Portuguese phones in a Portuguese phone field, nor after +351 anywhere',
    () => {
      let seed = 20261219;
      const random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };
      const digits = (count: number) =>
        Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
      const refused: string[] = [];
      for (let round = 0; round < 400; round++) {
        const start = ['91', '92', '93', '96', '21', '22', '23', '25', '28', '29'][round % 10]!;
        const nine = start + digits(7);
        const grouped = `${nine.slice(0, 3)} ${nine.slice(3, 6)} ${nine.slice(6)}`;
        for (const [answer, question] of [
          [grouped, 'Telefone'],
          // Bare, only a mobile: a bare landline may be a NIF (the ruling's test above).
          [start.startsWith('9') ? nine : grouped, 'Telemóvel'],
          [`${nine.slice(0, 2)} ${nine.slice(2, 5)} ${nine.slice(5)}`, 'Telefone'],
          [`+351 ${grouped}`, 'Telefone'],
          [`+351 ${grouped}`, 'Anything'],
          [`+351${nine}`, 'Anything'],
        ] as const)
          if (never(answer, question, ['PT'])) refused.push(`${answer} (${question})`);
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );

  it('never refuses a US ZIP+4 that passes the NIF check, written 5-4', () => {
    expect(nif('30303000')).toBe('303030003');
    expect(never('30303-0003')).toBe(false);
    expect(never('Atlanta, GA 30303-0003', 'Address')).toBe(false);
  });

  it('never refuses the mobiles of the eight countries in their usual forms', () => {
    for (const answer of [
      '912 345 678',
      '923 123 456',
      '82 123 4567',
      '991 12 34',
      '955 012 345',
      '981 2345',
      '7721 2345',
      '222 123 456',
    ])
      for (const question of ['Telefone', 'Anything'])
        expect(never(answer, question), `${answer} ${question}`).toBe(false);
  });

  it('refuses a valid Portuguese IBAN everywhere (rule 4g)', () => {
    // The example of the IBAN registry (SWIFT), no person's account.
    for (const answer of ['PT50 0002 0123 1234 5678 9015 4', 'PT50000201231234567890154'])
      for (const countries of [[], ['PT']])
        for (const question of ['Telefone', 'Observações', 'Anything'])
          expect(never(answer, question, countries), `${answer} ${question}`).toBe(true);
  });
});

describe("Portugal's phone let-offs never weaken another country's ID (rulings)", () => {
  // Made-up numbers that pass each country's check.
  const ids = {
    cpf: cpf('912345670'),
    snils: snils('912345678'),
    steuerId: steuerId('9123456789'),
    be: beNational('850730033'),
  };

  it('keeps refusing eleven-digit IDs bare, and as before in Portuguese phone groupings', () => {
    for (const [name, id] of Object.entries(ids)) {
      expect(never(id), `${name} bare`).toBe(true);
      for (const question of ['Telemóvel', 'Telefone'])
        expect(never(id, question, ['PT']), `${name} ${question}`).toBe(true);
      for (const answer of [
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`,
        `${id.slice(0, 9)} ${id.slice(9)}`,
      ])
        for (const question of ['Telemóvel', 'Telefone', 'Anything'])
          expect(never(answer, question, ['PT']), `${name} ${answer} ${question}`).toBe(
            never(answer, question),
          );
    }
    expect(never('85.07.30-033.28', 'Telemóvel', ['PT'])).toBe(true);
  });

  it('keeps refusing twelve-digit IDs that start like +351, without the +', () => {
    // An ИИН for someone born on 1935-12-13, and an Aadhaar starting 3512.
    let found: string | null = null;
    for (let serial = 0; !found && serial < 10000; serial++)
      found = iin(`35121330${String(serial).padStart(3, '0')}`);
    const kz = found!;
    for (const answer of [
      kz,
      `${kz.slice(0, 3)} ${kz.slice(3, 6)} ${kz.slice(6, 9)} ${kz.slice(9)}`,
    ])
      for (const question of ['Telemóvel', 'Telefone', 'Anything'])
        expect(never(answer, question, ['PT']), `${answer} ${question}`).toBe(true);
    // A Vietnamese CCCD and an Aadhaar in 3-3-3-3 groups.
    for (const answer of ['079 203 012 345', '234 567 890 124'])
      expect(never(answer, 'Telemóvel', ['PT']), answer).toBe(true);
  });

  it('keeps refusing a twelve-digit ID that starts 3519, like a mobile after 351, without + or 00 (fix round 1)', () => {
    const india = aadhaar('35192788123');
    let found: string | null = null;
    for (let serial = 0; !found && serial < 10000; serial++)
      found = iin(`3519205${String(serial).padStart(4, '0')}`);
    const kz = found!;
    for (const id of [india, kz]) {
      for (const answer of [
        id,
        `${id.slice(0, 4)} ${id.slice(4, 8)} ${id.slice(8)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
      ])
        for (const question of ['Telemóvel', 'Telefone'])
          expect(never(answer, question, ['PT']), `${answer} ${question}`).toBe(true);
    }
    // With + or 00 before 351, a Portuguese mobile.
    for (const answer of ['+351 927 881 230', '00351 927 881 230', '+351927881230'])
      expect(never(answer, 'Telemóvel', ['PT']), answer).toBe(false);
  });

  it('keeps refusing them in phone fields of other countries', () => {
    for (const id of Object.values(ids))
      for (const countries of [[], ['US'], ['DE']])
        expect(never(id, 'Telefone', countries), `${id} ${countries.join()}`).toBe(true);
  });
});

// ── Final review: I1, I2 and I3 ─────────────────────────────────────────────────────────────

describe('ID numbers in an imported resume (final review I1)', () => {
  it('takes out a line holding a Portuguese-speaking ID number, by its shape or right after its name', () => {
    for (const line of [
      'B.I. n.º 12345678',
      'BI 12345678',
      'BI: 12345678',
      `NIF ${NIFS[0]}`,
      'NIF n.º 123456780',
      'Contribuinte n.º 123456780',
      'Contribuinte 123456780',
      'CC 12345678',
      'C.C. n.º 12345678',
      `CC: ${CC}`,
      CC,
      `Cartão de Cidadão n.º ${CC}`,
      'CNI-1234567',
      'C.N.I. 1234567',
      'DIP 1234567',
      'D.I.P. 1234567',
      'NUIT 400339910',
      'NISS 12345678901',
      'Utente 123456789',
      'N.º de utente: 123456789',
      'DIRE 12AB34567C',
      'Passaporte n.º J123456',
      'Pasaporte P1234567',
      'Passeport n° 12AB34567',
      'Passport C1234567',
      'Passport no. C123456',
      'BI 004512345LA042',
      'Bilhete de Identidade n.º 004512345LA042',
      '004512345LA042',
      'Nacionalidade: angolana, 004512345 LA 042',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('takes out the ID lines of a "Dados pessoais" block, and keeps the rest', () => {
    const cv = [
      'Maria Silva',
      'Analista de dados',
      'Dados pessoais',
      'B.I. n.º 12345678',
      `NIF ${NIFS[0]}`,
      'Contribuinte n.º 123456780',
      'Localidade: Lisboa',
      'Experiência: 2015–2020',
    ].join('\n');
    expect(removeForbidden(cv)).toBe(
      [
        'Maria Silva',
        'Analista de dados',
        'Dados pessoais',
        'Localidade: Lisboa',
        'Experiência: 2015–2020',
      ].join('\n'),
    );
  });

  it("never takes such a number as the resume's phone", () => {
    const without = [
      'Maria Silva',
      'Dados pessoais',
      'B.I. n.º 12345678',
      'NIF 123456789',
      'BI 004512345LA042',
    ];
    for (const lines of [without, [...without.slice(0, 2), 'NUIT 400339910', 'CC 12345678']]) {
      const { text, details } = hideDetails(removeForbidden(lines.join('\n')));
      expect(details.phone, lines.join()).toBe('');
      for (const id of ['12345678', '123456789', '004512345LA042', '400339910'])
        expect(text, id).not.toContain(id);
    }
    const { details } = hideDetails(
      removeForbidden(['Maria Silva', 'B.I. n.º 12345678', 'Telemóvel: 912 345 678'].join('\n')),
    );
    expect(details.phone).toBe('912 345 678');
  });

  it('keeps ordinary lines, also with these names but no number right after them', () => {
    for (const line of [
      'CC: Maria Silva',
      'Gestão de NIF de clientes',
      'Experiência: 2015–2020',
      'Built BI dashboards for 250000 users',
      'Passport photo attached',
      'Carta de condução: categoria B',
      'Telemóvel: 912 345 678',
      'Utente satisfeito em 98% dos casos',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the dotted names B.I., C.C., C.N.I. and D.I.P. (final review I2)', () => {
  const probes = [
    'B.I. n.º 12345678',
    'B.I.: 12345678',
    'portador do B.I. n.º 12345678, emitido em Lisboa',
    'O meu B.I. é o 12345678',
    'C.C. n.º 12345678',
    'C.N.I. 1234567',
    'D.I.P. 1234567',
  ];

  it('never keeps the number after them', () => {
    for (const answer of probes)
      for (const countries of [[], ['PT'], ['AO'], ['CV'], ['GQ']])
        expect(never(answer, 'Observações', countries), `${answer} ${countries.join()}`).toBe(true);
  });

  it('never saves them with "Use and save"', () => {
    for (const answer of probes) {
      expect(unusableAnswer('Observações', answer), answer).toBe(true);
      expect(mayKeep(answer), answer).toBe(false);
    }
  });

  it('keeps dotted letters inside other abbreviations, and the names without a number', () => {
    for (const answer of ['M.B.I. 2019', 'B.I. e análise de dados', 'C.C. Maria Silva'])
      expect(never(answer), answer).toBe(false);
  });
});

describe('passport and driving licence numbers in English and other languages (final review I3)', () => {
  it('never keeps a passport number right after "Passport"', () => {
    for (const answer of [
      'Passport: 1234567',
      'Passport number 1234567',
      'Passport number: C123456',
      'Passport no. C123456',
      'Passport n.º C123456',
    ])
      for (const countries of [[], ['GQ'], ['TL'], ['US']])
        expect(never(answer, 'Anything', countries), `${answer} ${countries.join()}`).toBe(true);
  });

  it('never keeps a driving licence number right after its name', () => {
    for (const answer of [
      'Carta de condução n.º 1234567',
      'Carta de conducao: 1234567',
      'Licença de condução n.º 1234567',
      'Licencia de conducir: 1234567',
      'Permiso de conducir n.º 1234567',
      'Carné de conducir 12345678',
      'Permis de conduire n° 123456789012',
      'Driving licence: DL1234567',
      'Driving license number 1234567',
      "Driver's license: D1234567",
      'Driver’s license no. 1234567',
      'Carta de condução: L-1234567',
      'Carta de condução n.º AV-123456 7',
      'Passaporte: CA-123456',
    ])
      expect(never(answer), answer).toBe(true);
    expect(removed('Carta de condução n.º 1234567')).toBe(true);
    expect(removed('Carta de condução: L-1234567')).toBe(true);
    expect(removed("Driver's license: D1234567")).toBe(true);
  });

  it('keeps them without a number right after the name', () => {
    for (const answer of [
      'Passport photo attached',
      'Passport valid, renewed in 2024',
      'Carta de condução: categoria B, desde 2010',
      "Driver's license: Class C",
      'Driving licence, own car; 1234567 km driven',
      'Permis de conduire B',
    ])
      expect(never(answer), answer).toBe(false);
  });
});
