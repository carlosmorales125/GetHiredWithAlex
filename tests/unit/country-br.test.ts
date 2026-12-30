import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField, unusableAnswer } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { commonFields, fullProfile } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const reason = (label: string, language: LanguageCode = 'pt-BR') =>
  yourselfReason(label, language, 'BR');

describe('the Brazil pack', () => {
  it('is registered, unchecked, with its form languages and conventions', () => {
    const pack = packFor('BR')!;
    expect(pack.code).toBe('BR');
    expect(pack.formLanguages).toEqual(['pt-BR', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: true, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    // A state guide and Robert Half: no photo unless asked; the state guide lists the date of
    // birth or age; ABNT paper is A4.
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(7);
  });

  it('hands over Brazilian ID numbers, on any form', () => {
    for (const label of [
      'CPF',
      'RG',
      'PIS',
      'PIS/PASEP',
      'NIS',
      'CTPS',
      'Título de eleitor',
      'CNH',
      'Certificado de reservista',
      'Passaporte',
      'Número do CPF',
      'Nº do RG',
      'Número da CNH',
      'Número do passaporte',
      'Número da CTPS',
      'Carteira de Trabalho e Previdência Social',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['CPF number', 'RG number', 'PIS number'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('CPF', 'pt-BR', 'US')).toBe('id');
    expect(yourselfReason('Número do CPF', 'en', null)).toBe('id');
  });

  it('reads a bare driving licence or passport only as the whole label', () => {
    for (const label of ['Categoria da CNH', 'Possui CNH?', 'Possui passaporte válido?'])
      expect(reason(label), label).toBeNull();
  });

  it('leaves a yes or no question about an ID to Alex', () => {
    const field = { type: 'radio' as const, options: ['Sim', 'Não'] };
    expect(yourselfReason('CNH', 'pt-BR', 'BR', { field })).not.toBe('id');
  });

  it('hands over the sensitive questions of Brazilian forms', () => {
    for (const label of [
      'Cor/raça',
      'Raça/cor',
      'Cor ou raça',
      'Etnia',
      'PcD',
      'Pessoa com deficiência',
      'Você é PcD?',
      'Nome social',
      'Nome da mãe',
      'Nome do pai',
      'Nome completo da mãe',
      'Estado civil',
      'Data de nascimento',
      'Naturalidade',
      'Nacionalidade',
      'Religião',
      'Gênero',
      'Sexo',
      'Identidade de gênero',
      'Orientação sexual',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Social name', "Mother's name", 'Sexual orientation'])
      expect(reason(label, 'en'), label).toBe('sensitive');
  });

  it('never takes a name or an address part for a sensitive question', () => {
    for (const label of [
      'Nome',
      'Nome completo',
      'Sobrenome',
      'Nome da empresa',
      'Número',
      'Complemento',
      'Bairro',
      'CEP',
      'Pretensão salarial',
    ])
      expect(reason(label), label).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('BR')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer or a date of birth', () => {
    for (const label of ['Cor/raça', 'Nome social', 'Nome da mãe', 'Religião', 'Orientação sexual'])
      expect(mayKeep(label), label).toBe(false);
    expect(isSensitiveLabel('Estado civil')).toBe(true);
    expect(isNeverKept('Data de nascimento', '')).toBe(true);
    expect(isNeverKept('CPF', '')).toBe(true);
  });

  it('never fills a social name from the preferred name', () => {
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'pt-BR' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'BR',
    };
    expect(resolveField({ label: 'Nome social', type: 'text' }, profile)).toEqual({
      kind: 'yourself',
      reason: 'sensitive',
    });
    expect(
      checkFill(
        {
          field: { label: 'Cor/raça', type: 'select', options: ['Branca', 'Parda', 'Preta'] },
          value: 'Parda',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'BR', language: 'pt-BR' },
      ),
    ).toEqual({ ok: false, reason: 'left_to_person' });
  });

  it('still answers the US equal-opportunity questions on US forms, with the Brazil pack loaded', () => {
    expect(Object.keys(COUNTRY_PACKS)).toContain('BR');
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'en' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'US',
    };
    const eeo = commonFields.filter(({ key }) =>
      ['gender', 'ethnicity', 'disability'].includes(key ?? ''),
    );
    expect(eeo.map(({ label }) => label)).toEqual([
      'Gender',
      'Race/Ethnicity',
      'Disability Status',
    ]);
    for (const field of [...eeo, { ...eeo[0]!, label: 'Gender identity' }]) {
      const result = resolveField(field, profile);
      expect(result.kind, field.label).toBe('fill');
      if (result.kind !== 'fill') continue;
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: fullProfile, answers: [], jobCountry: 'US', language: 'en' },
        ),
        field.label,
      ).toEqual({ ok: true });
    }
  });

  it('leaves sexual orientation to the person on a US form, and never keeps it', () => {
    expect(yourselfReason('Sexual orientation', 'en', 'US', { packs: COUNTRY_PACKS })).toBeNull();
    expect(
      resolveField(
        { label: 'Sexual orientation', type: 'text' },
        {
          items: fullProfile,
          bank: () => null,
          language: 'en',
          now: new Date('2026-12-17T12:00:00Z'),
          jobCountry: 'US',
        },
      ),
    ).toEqual({ kind: 'yourself', reason: 'sensitive' });
    expect(mayKeep('Sexual orientation', 'Straight')).toBe(false);
    expect(unusableAnswer('Sexual orientation', 'Straight')).toBe(true);
  });
});

describe('Brazil, fix round 1', () => {
  const removed = (line: string) => removeForbidden(`Manter\n${line}\nE isto`) === 'Manter\nE isto';

  it('hands over, takes out and never keeps a disability', () => {
    for (const label of ['Deficiência', 'Tipo de deficiência', 'Possui deficiência?'])
      expect(reason(label), label).toBe('sensitive');
    for (const line of ['Deficiência: auditiva', 'Tipo de deficiência: visual'])
      expect(removed(line), line).toBe(true);
    for (const label of ['Deficiência', 'Tipo de deficiência'])
      expect(mayKeep(label, 'auditiva'), label).toBe(false);
    expect(unusableAnswer('Deficiência', 'auditiva')).toBe(true);
  });

  it('reads labels written without accents, and N° as Nº', () => {
    for (const label of ['Religiao', 'Nome da mae', 'Orientacao sexual', 'Raca', 'Genero'])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Titulo de eleitor', 'N° da CNH', 'N° do RG', 'Numero do passaporte'])
      expect(reason(label), label).toBe('id');
    for (const line of ['Religiao: catolica', 'Titulo de eleitor: 1234', 'Nome da mae: Maria'])
      expect(removed(line), line).toBe(true);
    expect(mayKeep('Orientacao sexual')).toBe(false);
  });

  it('still reads labels in other scripts as they are', () => {
    expect(yourselfReason('आधार संख्या', 'hi', 'IN')).toBe('id');
    expect(yourselfReason('पिता का नाम', 'hi', 'IN')).toBe('sensitive');
    expect(yourselfReason('マイナンバー', 'ja', 'JP')).toBe('id');
    expect(yourselfReason('本籍（フリガナ）', 'ja', 'JP')).toBe('sensitive');
    expect(yourselfReason('ジェンダー', 'ja', 'JP')).toBeNull();
    expect(yourselfReason('والد کا نام', 'ur', 'IN')).toBe('sensitive');
    expect(removed('マイナンバー：123456789012')).toBe(true);
    expect(removed('धर्म: हिंदू')).toBe(true);
  });

  it('hands over political opinion and union or party membership', () => {
    for (const label of [
      'Filiação sindical',
      'Filiação partidária',
      'Filiação política',
      'Partido político',
      'Opinião política',
      'Sindicalizado',
      'Filiacao sindical',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Political opinion', 'Political affiliation', 'Union membership'])
      expect(reason(label, 'en'), label).toBe('sensitive');
    for (const label of ['Filiação partidária', 'Political affiliation', 'Union membership'])
      expect(mayKeep(label, 'X'), label).toBe(false);
    expect(removed('Filiação sindical: Sindicato dos Bancários')).toBe(true);
  });
});

describe('Brazilian form fields Alex fills', () => {
  it('reads the postal code, neighbourhood and salary wish', () => {
    expect(labelKey('CEP', 'pt-BR')).toBe('postalCode');
    expect(labelKey('Bairro', 'pt-BR')).toBe('area');
    expect(labelKey('Pretensão salarial', 'pt-BR')).toBe('salary');
    expect(labelKey('Expectativa salarial', 'pt-BR')).toBe('salary');
  });
});

describe('Brazilian labels in text before a model reads it', () => {
  const removed = (line: string) => removeForbidden(`Manter\n${line}\nE isto`) === 'Manter\nE isto';

  it('takes out the labels', () => {
    for (const line of [
      'CPF: 123.456.789-09',
      'RG: 12.345.678-9',
      'PIS: 123.45678.90-1',
      'CTPS: 1234567 série 0001-SP',
      'Título de eleitor: 1234 5678 9012',
      'Sexo: Feminino',
      'Gênero: Feminino',
      'Cor/raça: Parda',
      'Raça: Parda',
      'Estado civil: Solteira',
      'Naturalidade: Recife/PE',
      'Nacionalidade: Brasileira',
      'Data de nascimento: 01/02/1990',
      'Nome da mãe: Maria da Silva',
      'Nome do pai: José da Silva',
      'Filiação: Maria e José da Silva',
      'PcD: Não',
      'Religião: Católica',
      'Orientação sexual: X',
      'Nome social: Ana',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary resume lines that only mention such a word', () => {
    for (const line of [
      'Pesquisa sobre raça no mercado de trabalho: mestrado',
      'Estudos de gênero: disciplina optativa',
      'Comitê de diversidade racial: coordenadora',
      'Nome da empresa: Acme',
      'Cargo: Analista',
      'Inglês: fluente',
      'Projeto de inclusão de PcD na empresa: 40 contratações',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('Brazil, fix round 2: a degree sign is an ordinal only after a number abbreviation', () => {
  const removed = (line: string) => removeForbidden(`Manter\n${line}\nE isto`) === 'Manter\nE isto';

  it('takes out labels after a stray degree sign or an ordinal list mark', () => {
    for (const line of [
      '° Religion: X',
      '1° CPF: X',
      '1º Religião: X',
      '2ª Religião: X',
      '1 ° CPF: X',
      'Religion°: X',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary lines with a degree sign or an ordinal', () => {
    for (const line of ['Temperature 20° C: stable', '1º lugar: maratona', '2° lugar: 10 km'])
      expect(removeForbidden(line), line).toBe(line);
  });

  it('still reads N° as Nº', () => {
    for (const label of ['N° da CNH', 'n° do RG', 'N.° do passaporte'])
      expect(reason(label), label).toBe('id');
    expect(removed('N° da CNH: 12345678900')).toBe(true);
  });
});

describe('Brazil, fix round 3: symbols that NFKC turns into letters never hide a label', () => {
  const removed = (line: string) => removeForbidden(`Manter\n${line}\nE isto`) === 'Manter\nE isto';

  it('takes out a label after a mid-line ordinal or with a symbol glued to it', () => {
    for (const line of [
      'Q1: 1º Religião: X',
      '(a) 1º Religião: X',
      '1) 1º CPF: X',
      'Religionº: X',
      'Religionª: X',
      'Religion¹: X',
      'Religion™: X',
      'ºReligião: X',
      'Ｒｅｌｉｇｉｏｎ: X',
      '1.º Religião: X',
      '2.ª Religião: X',
      'Dados pessoais: 1º Religião: X',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary lines, and still reads Nº as a number', () => {
    for (const line of [
      'Temperature 20° C: stable',
      '1º lugar: maratona',
      'Sales™ team lead: 5 years',
    ])
      expect(removeForbidden(line), line).toBe(line);
    for (const label of ['N° da CNH', 'Nº do passaporte']) expect(reason(label), label).toBe('id');
  });

  it('still reads labels in other scripts', () => {
    expect(yourselfReason('आधार संख्या', 'hi', 'IN')).toBe('id');
    expect(yourselfReason('ﾏｲﾅﾝﾊﾞｰ', 'ja', 'JP')).toBe('id');
    expect(removed('धर्म™: हिंदू')).toBe(true);
    expect(removed('本籍¹：東京都')).toBe(true);
    expect(removed('مذہب: اسلام')).toBe(true);
  });

  it(
    'takes out every pack label with any such symbol before or after it',
    () => {
      const symbols = ['º', 'ª', '¹', '²', '™', '℃', '°'];
      // Removal reads no country, so each label is tried once, whichever packs share it.
      const every = new Set<string>();
      for (const pack of Object.values(COUNTRY_PACKS))
        // A form-only question's words are ordinary resume entries, never taken out (`formOnly`).
        for (const { labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions].filter(
          ({ formOnly }) => !formOnly,
        ))
          for (const list of [...Object.values(labels), ...Object.values(exact ?? {})])
            for (const label of (list ?? []).filter(
              (one) =>
                !/^(?:licen[cs]e number|número de licencia|date of issue|issue date|дата выдачи)$/i.test(
                  one,
                ),
            ))
              every.add(label);
      for (const label of every)
        for (const symbol of symbols)
          for (const line of [`${label}${symbol}: X`, `${symbol}${label}: X`])
            expect(removed(line), line).toBe(true);
    },
    within(60_000),
  );
});

describe('Brazil, fix round 4: labels in both readings, without a sentinel, through invisible characters', () => {
  const removed = (line: string) => removeForbidden(`Manter\n${line}\nE isto`) === 'Manter\nE isto';

  it('takes out labels written in circled, modifier or compatibility letters', () => {
    for (const line of [
      'Ⓡⓔⓛⓘⓖⓘⓞⓝ: X',
      'ᴿᵉˡⁱᵍⁱᵒⁿ: X',
      'Ⓐadhaar: X',
      'ⒸⓅⒻ: X',
      'ʳeligion: X',
      '\uE000Religion: X',
      'Religion\uE000: X',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('takes out labels with an invisible character inside them', () => {
    for (const line of [
      'Data de nas\u00ADcimento: X',
      'Reli\u200Bgion: X',
      'Aad\u2060haar: X',
      '\uFEFFCPF: X',
      'Reli\u200Dgion: X',
      'Reli\u200Cgion: X',
      'Reli\u200Egion: X',
      'مذ\u200Fہب: اسلام',
      'Reli\u180Egion: X',
      '本\u200B籍：東京都',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary lines, and still reads Nº as a number', () => {
    for (const line of [
      'Temperature 20° C: stable',
      '1º lugar: maratona',
      'Sales™ team lead: 5 years',
      'Weight loss coaching: 3 years',
    ])
      expect(removeForbidden(line), line).toBe(line);
    for (const label of ['N° da CNH', 'Nº do passaporte', 'N.º do passaporte'])
      expect(reason(label), label).toBe('id');
  });

  it('leaves invisible and letter-like characters to no form label either', () => {
    expect(reason('Reli\u00ADgião')).toBe('sensitive');
    expect(reason('Ⓡⓔⓛⓘⓖⓘãⓞ')).toBe('sensitive');
    expect(reason('C\u200BPF')).toBe('id');
  });

  it(
    'takes out every pack label with a symbol or an invisible character around or inside it',
    () => {
      const symbols = ['º', 'ª', '¹', '™', '°', '\u00AD', '\u200B'];
      const invisible = new Set(['\u00AD', '\u200B']);
      // Countries share many labels; each line is read once.
      const seen = new Set<string>();
      for (const pack of Object.values(COUNTRY_PACKS))
        // A form-only question's words are ordinary resume entries, never taken out (`formOnly`).
        for (const { labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions].filter(
          ({ formOnly }) => !formOnly,
        ))
          for (const list of [...Object.values(labels), ...Object.values(exact ?? {})])
            for (const label of (list ?? []).filter(
              (one) =>
                !/^(?:licen[cs]e number|número de licencia|date of issue|issue date|дата выдачи)$/i.test(
                  one,
                ),
            ))
              for (const symbol of symbols) {
                const chars = [...label];
                const middle = Math.floor(chars.length / 2);
                const lines = [`${label}${symbol}: X`, `${symbol}${label}: X`];
                if (invisible.has(symbol))
                  lines.push(
                    `${chars.slice(0, middle).join('')}${symbol}${chars.slice(middle).join('')}: X`,
                  );
                for (const line of lines.filter((one) => !seen.has(one))) {
                  seen.add(line);
                  expect(removed(line), `${pack.code} ${JSON.stringify(line)}`).toBe(true);
                }
              }
    },
    within(120_000),
  );

  it('reads a long line with many colons, symbols and invisible characters quickly', () => {
    const line = Array.from({ length: 200 }, (_, i) => `part\u00AD${i}º: value ${i}`).join(' ');
    const plain = Array.from({ length: 200 }, (_, i) => `part ${i}: value ${i}`).join(' ');
    const started = performance.now();
    removeForbidden(Array.from({ length: 20 }, (_, i) => (i % 2 ? line : plain)).join('\n'));
    expect(performance.now() - started).toBeLessThan(within(5000));
  });
});

describe('Brazil, fix round 5: every reading of a label, invisible gaps, colon look-alikes', () => {
  const removed = (line: string) => removeForbidden(`Manter\n${line}\nE isto`) === 'Manter\nE isto';
  const circled = (char: string) =>
    /[A-Z]/.test(char)
      ? String.fromCodePoint(0x24b6 + char.charCodeAt(0) - 65)
      : /[a-z]/.test(char)
        ? String.fromCodePoint(0x24d0 + char.charCodeAt(0) - 97)
        : char;

  it('takes out labels with an invisible character as the gap between words', () => {
    for (const line of [
      'Date\u200Bof\u200Bbirth: X',
      'Your\u200Breligion: X',
      'Data\u2060de\u2060nascimento: X',
      'Nome\u00ADda\u00ADmãe: X',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('takes out labels mixing letter-like symbols and glued symbols, or with one inside a word', () => {
    for (const line of [
      'Ⓡeligion™: X',
      'ʳeligionº: X',
      'Ⓒⓟⓕ¹: X',
      'Ⓡeli¹gion: X',
      'Reli¹gion: X',
      'Religºion: X',
      'CºPF: X',
      'Aadh²aar: X',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('reads colon look-alikes as colons', () => {
    for (const colon of ['∶', '꞉', 'ː', '։', '׃', '፡', 'ꓽ', '⁚'])
      for (const line of [
        `Religion${colon} X`,
        `CPF${colon} 123.456.789-00`,
        `Date of birth${colon} 1990`,
      ])
        expect(removed(line), JSON.stringify(line)).toBe(true);
  });

  it('takes out a "born" line in any reading', () => {
    expect(removed('Born\u200B1990')).toBe(true);
    expect(removed('Bo\u00ADrn 1990')).toBe(true);
  });

  it('keeps ordinary lines, and still reads Nº as a number and other scripts', () => {
    for (const line of [
      'Temperature 20° C: stable',
      '1º lugar: maratona',
      'Sales™ team lead: 5 years',
      'Weight loss coaching: 3 years',
      'Microsoft® Office: 5 years',
      'Python³: 4 years',
      'Nº de projetos: 12',
      'Ⓒ 2020 Acme: lead',
    ])
      expect(removeForbidden(line), line).toBe(line);
    for (const label of ['N° da CNH', 'N.º do passaporte']) expect(reason(label), label).toBe('id');
    expect(yourselfReason('आधार संख्या', 'hi', 'IN')).toBe('id');
    expect(yourselfReason('धर्म', 'hi', 'IN')).toBe('sensitive');
    expect(yourselfReason('マイナンバー', 'ja', 'JP')).toBe('id');
    expect(yourselfReason('本籍', 'ja', 'JP')).toBe('sensitive');
    expect(removed('धर्म: हिंदू')).toBe(true);
    expect(removed('本籍：東京都')).toBe(true);
  });

  it(
    'takes out every pack label with invisible gaps or a circled first letter and a glued ™',
    () => {
      // Countries share many labels; each line is read once.
      const seen = new Set<string>();
      for (const pack of Object.values(COUNTRY_PACKS))
        // A form-only question's words are ordinary resume entries, never taken out (`formOnly`).
        for (const { labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions].filter(
          ({ formOnly }) => !formOnly,
        ))
          for (const list of [...Object.values(labels), ...Object.values(exact ?? {})])
            for (const label of (list ?? []).filter(
              (one) =>
                !/^(?:licen[cs]e number|número de licencia|date of issue|issue date|дата выдачи)$/i.test(
                  one,
                ),
            )) {
              const lines: string[] = [];
              if (label.includes(' ')) lines.push(`${label.replaceAll(' ', '\u200B')}: X`);
              if (/^[A-Za-z]/.test(label)) lines.push(`${circled(label[0]!)}${label.slice(1)}™: X`);
              for (const line of lines.filter((one) => !seen.has(one))) {
                seen.add(line);
                expect(removed(line), `${pack.code} ${JSON.stringify(line)}`).toBe(true);
              }
            }
    },
    within(30_000),
  );

  it('reads a long line with many colons quickly', () => {
    const plain = Array.from({ length: 200 }, (_, i) => `part ${i}: value ${i}`).join(' ');
    const marked = Array.from({ length: 200 }, (_, i) => `Ⓟart\u200B${i}™º: value ${i}`).join(' ');
    const started = performance.now();
    removeForbidden(Array.from({ length: 20 }, (_, i) => (i % 2 ? marked : plain)).join('\n'));
    expect(performance.now() - started).toBeLessThan(within(5000));
  });
});
