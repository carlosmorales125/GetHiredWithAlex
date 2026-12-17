import { describe, expect, it } from 'vitest';
import { csvCell, toCsv, periodTotals, periodStarts, sentCounts } from '../../src/shared/history';

describe('CSV', () => {
  it('keeps a formula hidden after a semicolon or spaces from running', () => {
    // Spreadsheets in many languages split CSV on semicolons.
    expect(csvCell('Acme;=HYPERLINK("http://evil")')).toBe('"Acme;=HYPERLINK(""http://evil"")"');
    expect(csvCell('  =1+1')).toBe(`"'  =1+1"`);
    expect(csvCell('\u00a0@SUM(A1)')).toBe(`"'\u00a0@SUM(A1)"`);
  });

  it('quotes every text cell and doubles quotes', () => {
    expect(csvCell('Nurse')).toBe('"Nurse"');
    expect(csvCell('Smith, Jones & Co')).toBe('"Smith, Jones & Co"');
    expect(csvCell('The "best" clinic')).toBe('"The ""best"" clinic"');
    expect(csvCell('two\nlines')).toBe('"two\nlines"');
  });

  it('keeps spreadsheets from running a cell as a formula', () => {
    for (const start of ['=', '+', '-', '@', '\t', '\r']) {
      expect(csvCell(`${start}HYPERLINK("http://evil")`)).toMatch(/^"'/);
    }
    expect(csvCell('=1+1')).toBe(`"'=1+1"`);
    // Numbers Alex writes itself stay numbers.
    expect(csvCell(-0.5)).toBe('-0.5');
  });

  it('joins rows with CRLF, as spreadsheets expect', () => {
    expect(
      toCsv([
        ['a', 1],
        ['c', 'd'],
      ]),
    ).toBe('"a",1\r\n"c","d"\r\n');
  });
});

describe('totals', () => {
  // Wednesday 2026-12-16, noon, local time.
  const now = new Date(2026, 11, 16, 12).getTime();

  it('starts the week on the locale’s first day and the month on its first', () => {
    const monday = periodStarts(now, 1);
    expect(new Date(monday.week)).toEqual(new Date(2026, 11, 14));
    expect(new Date(monday.month)).toEqual(new Date(2026, 11, 1));
    expect(new Date(periodStarts(now, 7).week)).toEqual(new Date(2026, 11, 13));
  });

  it('counts added and sent applications, and what they cost, this week and this month', () => {
    const day = (date: number) => new Date(2026, 11, date, 9).getTime();
    const cost = (total: number) => ({ reading: 0, documents: total, agent: 0 });
    const totals = periodTotals(
      [
        { createdAt: day(15), submittedAt: day(16), cost: cost(0.25) },
        { createdAt: day(2), submittedAt: day(14), cost: cost(1) },
        { createdAt: day(3), submittedAt: null, cost: cost(0.5) },
        { createdAt: new Date(2026, 10, 30).getTime(), submittedAt: day(1), cost: cost(2) },
      ],
      now,
      1,
    );
    expect(totals.week).toEqual({ added: 1, sent: 2, cost: 0.25 });
    expect(totals.month).toEqual({ added: 3, sent: 3, cost: 1.75 });
  });
});

describe('sentCounts', () => {
  it('counts sent applications, those with no answer yet, and those turned down', () => {
    const statuses = [
      'waiting',
      'working',
      'not_a_match',
      'documents_ready',
      'applying',
      'submitted',
      'submitted',
      'interviewing',
      'offer',
      'rejected',
    ] as const;
    expect(sentCounts(statuses.map((status) => ({ status })))).toEqual({
      applied: 5,
      pending: 2,
      rejected: 1,
    });
  });

  it('is all zeros with nothing sent', () => {
    expect(sentCounts([{ status: 'documents_ready' }])).toEqual({
      applied: 0,
      pending: 0,
      rejected: 0,
    });
  });
});
