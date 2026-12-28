import { randomUUID } from 'node:crypto';
import { desc, eq, sql } from 'drizzle-orm';
import { answerInputSchema, type SavedAnswer } from '@shared/personal';
import type { AlexDatabase } from '../db';
import { answerBank } from '../db/schema';
import { isSensitiveLabel, namesReservation } from '../fill/yourself';
import { isNeverKept } from '../harness/guards/private-details';
import { asksOwnLife } from '../personal/private-topics';

type Row = typeof answerBank.$inferSelect;

/**
 * A question as forms word it, made comparable: small letters, no marks such as "*" or "?", and
 * single spaces. "Are you willing to work nights? *" and "are you willing to work nights" match.
 */
export function normalizeQuestion(question: string): string {
  return question
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\((?:optional|required)\)/g, ' ')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
    .trim();
}

const toAnswer = (row: Row): SavedAnswer => ({
  id: row.id,
  question: row.question,
  answer: row.answer,
  source: row.source === 'ai_approved' ? 'ai_approved' : 'user',
  company: row.company,
  timesUsed: row.timesUsed,
  updatedAt: row.updatedAt,
});

/** Answers to questions from earlier applications, for the next form that asks the same. */
export class AnswerBankService {
  constructor(
    private readonly options: {
      database: AlexDatabase;
      onChange: () => void;
      /** The person's home country, whose phones a saved phone answer may be. */
      homeCountry?: () => string | null;
    },
  ) {}

  list(): SavedAnswer[] {
    return this.options.database.db
      .select()
      .from(answerBank)
      .orderBy(desc(answerBank.updatedAt))
      .all()
      .map(toAnswer);
  }

  /** Adds an answer, or changes the one with the given id. Returns its id. */
  save(given: unknown, source: SavedAnswer['source'] = 'user'): string {
    const input = answerInputSchema.parse(given);
    if (
      isNeverKept(input.question, input.answer, {
        countries: [this.options.homeCountry?.() ?? null],
      }) ||
      isSensitiveLabel(input.question) ||
      asksOwnLife(input.question) ||
      namesReservation(input.question, input.answer)
    )
      throw new Error('Alex never keeps this');
    const { db } = this.options.database;
    const now = Date.now();
    const values = {
      question: input.question,
      questionNormalized: normalizeQuestion(input.question),
      answer: input.answer,
      company: input.company,
      updatedAt: now,
    };
    const id = input.id ?? randomUUID();
    if (input.id && db.select().from(answerBank).where(eq(answerBank.id, input.id)).get()) {
      db.update(answerBank).set(values).where(eq(answerBank.id, input.id)).run();
    } else {
      db.insert(answerBank)
        .values({ id, ...values, source, createdAt: now })
        .run();
    }
    this.options.onChange();
    return id;
  }

  remove(id: string): void {
    this.options.database.db.delete(answerBank).where(eq(answerBank.id, id)).run();
    this.options.database.forgetDeleted();
    this.options.onChange();
  }

  /** The answer to the same question: the one for this company first, then one for any. */
  match(question: string, company: string | null): SavedAnswer | null {
    const normalized = normalizeQuestion(question);
    if (!normalized) return null;
    const rows = this.options.database.db
      .select()
      .from(answerBank)
      .where(eq(answerBank.questionNormalized, normalized))
      .orderBy(desc(answerBank.updatedAt))
      .all();
    const same = (a: string | null, b: string | null) =>
      a !== null && b !== null && normalizeQuestion(a) === normalizeQuestion(b);
    const found =
      rows.find((row) => same(row.company, company)) ?? rows.find((row) => row.company === null);
    return found ? toAnswer(found) : null;
  }

  markUsed(id: string): void {
    this.options.database.db
      .update(answerBank)
      .set({ timesUsed: sql`${answerBank.timesUsed} + 1` })
      .where(eq(answerBank.id, id))
      .run();
    this.options.onChange();
  }
}
