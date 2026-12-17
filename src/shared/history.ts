import type { ApplicationCost, ApplicationStatus } from './application';

/** A cell a spreadsheet would read as a formula, even after spaces. */
const FORMULA_START = /^\s*[=+\-@\t\r]/;

/**
 * One CSV cell. Every text cell is quoted, so no separator inside it can start a new cell, whether
 * the spreadsheet splits on commas or semicolons. Text that a spreadsheet would run as a formula
 * starts with an apostrophe, so a posting can't put a formula in the user's spreadsheet. Numbers
 * Alex writes itself stay numbers.
 */
export function csvCell(value: string | number): string {
  if (typeof value === 'number') return String(value);
  const text = FORMULA_START.test(value) ? `'${value}` : value;
  return `"${text.replaceAll('"', '""')}"`;
}

/** Rows joined with CRLF, as spreadsheets expect. */
export const toCsv = (rows: readonly (readonly (string | number)[])[]) =>
  rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';

/**
 * When this week and this month began, in local time. `firstDay` is the locale's first day of the
 * week, 1 for Monday to 7 for Sunday, as `Intl.Locale` gives it.
 */
export function periodStarts(now: number, firstDay: number): { week: number; month: number } {
  const today = new Date(now);
  const day = today.getDay() || 7;
  const back = (day - firstDay + 7) % 7;
  return {
    week: new Date(today.getFullYear(), today.getMonth(), today.getDate() - back).getTime(),
    month: new Date(today.getFullYear(), today.getMonth(), 1).getTime(),
  };
}

interface Counted {
  createdAt: number;
  submittedAt: number | null;
  cost: ApplicationCost;
}

export interface PeriodTotal {
  /** Applications started. */
  added: number;
  /** Applications the user said they sent. */
  sent: number;
  /** What the applications started cost, in US dollars. */
  cost: number;
}

/** Applications started and sent this week and this month, and what they cost. */
export function periodTotals(
  applications: readonly Counted[],
  now: number,
  firstDay: number,
): { week: PeriodTotal; month: PeriodTotal } {
  const starts = periodStarts(now, firstDay);
  const total = (since: number): PeriodTotal => {
    const added = applications.filter(({ createdAt }) => createdAt >= since);
    return {
      added: added.length,
      sent: applications.filter(({ submittedAt }) => submittedAt !== null && submittedAt >= since)
        .length,
      cost: added.reduce((sum, { cost }) => sum + cost.reading + cost.documents + cost.agent, 0),
    };
  };
  return { week: total(starts.week), month: total(starts.month) };
}

/** Statuses of an application the user said they sent. */
const SENT: ReadonlySet<ApplicationStatus> = new Set([
  'submitted',
  'interviewing',
  'offer',
  'rejected',
]);

/**
 * Applications the user sent, those still waiting for an answer, and those turned down. An
 * application waits for an answer while it is only "submitted": interviewing, an offer and a
 * rejection are all answers.
 */
export function sentCounts(applications: readonly { status: ApplicationStatus }[]): {
  applied: number;
  pending: number;
  rejected: number;
} {
  const count = (test: (status: ApplicationStatus) => boolean) =>
    applications.filter(({ status }) => test(status)).length;
  return {
    applied: count((status) => SENT.has(status)),
    pending: count((status) => status === 'submitted'),
    rejected: count((status) => status === 'rejected'),
  };
}
