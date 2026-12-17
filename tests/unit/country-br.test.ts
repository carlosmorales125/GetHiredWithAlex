import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile } from '../fixtures/forms/common-fields';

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

  it('still answers the US equal-opportunity questions on US forms', () => {
    for (const label of ['Gender', 'Race/Ethnicity', 'Disability status'])
      expect(yourselfReason(label, 'en', 'US'), label).toBeNull();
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
