import { describe, expect, it } from 'vitest';
import { isNeverKept } from '../../src/main/harness/guards/private-details';

const never = (answer: string, question = 'Anything', countries: (string | null)[] = []) =>
  isNeverKept(question, answer, { countries });

describe('pay amounts are never read as ID numbers (deferred minor)', () => {
  it('keeps a nine-digit amount that passes the NIF check in a pay field, in any country', () => {
    for (const question of ['Pretensión salarial', 'Expected salary', 'Gaji yang diharapkan'])
      for (const countries of [[], ['CO'], ['ID'], ['PT'], ['VN']])
        for (const answer of ['130000000', '130 000 000', 'COP 130000000', '$130.000.000'])
          expect(never(answer, question, countries), `${question} ${answer}`).toBe(false);
  });
  it('keeps every round amount and range in ARS, CLP and COP, however written', () => {
    const written = (amount: number) => [
      String(amount),
      amount.toLocaleString('de-DE'),
      amount.toLocaleString('en-US'),
      amount.toLocaleString('de-DE').replaceAll('.', ' '),
      `${amount}.00`,
      `${amount.toLocaleString('de-DE')},00`,
    ];
    const refused: string[] = [];
    for (let amount = 500_000; amount <= 300_000_000; amount += amount < 1e7 ? 500_000 : 5e6) {
      const more = Math.round((amount * 1.2) / 1e4) * 1e4;
      const ranges = written(amount).flatMap((low, at) =>
        ['-', ' - ', ' a '].map((between) => `${low}${between}${written(more)[at]!}`),
      );
      for (const answer of [...written(amount), ...ranges])
        if (never(answer, 'Pretensión de renta o salario')) refused.push(answer);
    }
    expect(refused).toEqual([]);
  });
  it('keeps ordinary amounts', () => {
    for (const answer of [
      'Q 8,000',
      'Q12000',
      '₡1.500.000',
      '1.500.000 colones',
      '8000 quetzales',
      'GTQ 130000000',
      '1.500.000',
      '45000',
      '45.000,00',
      '45,000.00',
      '$ 1.500.000 - 2.000.000',
    ])
      expect(never(answer, 'Salario'), answer).toBe(false);
  });
  it('still refuses the same digits outside a pay field, and IDs inside one', () => {
    expect(never('130000000', 'Número')).toBe(true);
    for (const answer of [
      'NIF 130000000',
      'CC 130000000',
      '384.915.726-19',
      '38491572619',
      '4827 1905 3615',
      '4111 1111 1111 1111',
      '4111111111111111',
      '123-45-6789',
      '529.982.247.25',
      '529982247,25',
      '123456789',
      '123 456 789',
      '42424242-42424242',
      '4242424-24242424',
      'CC 1012345678',
    ])
      expect(never(answer, 'Salario'), answer).toBe(true);
    // A field that asks an ID too is no pay field.
    expect(never('130000000', 'Salario o NIF')).toBe(true);
  });
});

describe('"BI" and "CC" beside a count of things (deferred minor)', () => {
  it('keeps ordinary lines with a number elsewhere', () => {
    for (const line of [
      'Led a BI migration of 12000000 records',
      'BI dashboards for 250000000 rows',
      'Emails with 12000000 people in CC',
      'cc 12000000 people',
      'Power BI para 12000000 de usuarios',
      'Processed 900000000 rows with Power BI',
      'Equipo de BI: migración de 12000000 registros',
    ])
      expect(never(line), line).toBe(false);
  });
  it('still refuses any other number on the line', () => {
    for (const line of [
      'BI 12345678',
      'BI: 12345678',
      'B.I. n.º 12345678',
      'CC 12345678',
      'C.C. n.º 123456789',
      'CC nº 12345678 9 ZZ4',
      'BI/CC: 12345678',
      'CC/BI n.º 12345678',
      'Número de BI: 12345678',
      'N.º de CC 12345678',
      'BI (Lisboa): 12345678',
      'BI número: 123456789012A',
      'CNI 12345678',
      'BI nº. 12345678',
      'BI n.º: 12345678',
      'BI = 12345678',
      '12345678 (BI)',
      '12345678 (B.I.)',
      '12345678 (C.C.)',
      '12345678 - BI',
      '12345678 BI',
      'BI NÚMERO 12345678',
      'CC NUMERO 12345678',
      'BI NÚMERO 1234567',
      'BI nr 12345678',
      'BI Nr. 1234567',
      'BI válido: 12345678',
      'BI emitido em Lisboa: 12345678',
      'o meu BI tem o número 12345678',
      'BI 12345678 emitido em Lisboa',
      'BI 12345678 records',
      'Projeto BI com 12345678 9 ZZ4 registos',
      '123456789012A users, CC',
      'Tenho BI, 12345678, válido até 2030',
      'CC 1012345678',
      'CC No. 1012345678',
      'BI\n12345678',
    ])
      expect(never(line), line).toBe(true);
  });
});
