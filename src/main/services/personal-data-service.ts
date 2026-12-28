import { yearsFromJobs } from '../personal/years';
import { randomUUID } from 'node:crypto';
import { asc, eq, inArray } from 'drizzle-orm';
import type { z } from 'zod';
import {
  isSingle,
  personalKinds,
  personalSourceSchema,
  type PersonalData,
  type PersonalInput,
  type PersonalItem,
  type PersonalKind,
} from '@shared/personal';
import type { AlexDatabase } from '../db';
import { personalItems } from '../db/schema';
import { isSensitiveLabel, namesReservation } from '../fill/yourself';
import { isNeverKept } from '../harness/guards/private-details';
import { asksOwnLife } from '../personal/private-topics';

type Row = typeof personalItems.$inferSelect;
export type PersonalResult =
  { ok: true; id: string } | { ok: false; problem: 'forbidden' | 'not_found' | 'invalid' };
type Source = z.infer<typeof personalSourceSchema>;

interface Options {
  database: AlexDatabase;
  onChange: () => void;
  /** The person's home country, whose phones a saved phone answer may be. */
  homeCountry?: () => string | null;
}

/**
 * Whether an item holds something Alex never keeps, such as an ID number in a custom field, or
 * answers any country's sensitive question, such as religion or a parent's name.
 */
function forbidden(
  kind: PersonalKind,
  data: PersonalData,
  homeCountry: string | null = null,
): boolean {
  if (kind === 'custom' || kind === 'answer') {
    const { question, answer } = data as PersonalData<'custom'>;
    return (
      // A phone saved as an answer ("WhatsApp") in the home country's shape is a phone.
      isNeverKept(question, answer, { countries: [homeCountry] }) ||
      isSensitiveLabel(question) ||
      asksOwnLife(question) ||
      namesReservation(question, answer)
    );
  }
  if (kind === 'certification')
    return isNeverKept('', (data as PersonalData<'certification'>).number, {
      certification: true,
    });
  return false;
}

/**
 * The item a new one of a single kind replaces. An address is single per mark: the one where the
 * person lives, and the one on their ID card where it differs (Indonesia, Vietnam).
 */
function sameSingle(
  kind: PersonalKind,
  data: PersonalData,
  existing: readonly PersonalItem[],
): PersonalItem | undefined {
  if (!isSingle(kind)) return undefined;
  if (kind !== 'address') return existing[0];
  const registered = (data as PersonalData<'address'>).registered;
  return existing.find((item) => (item.data as PersonalData<'address'>).registered === registered);
}

/** "2021-03" as a count of months, so spans add up exactly. "2021" is its January. */

/**
 * "Your details": the facts job applications ask for. Only main writes them, and they live in the
 * encrypted database.
 */
export class PersonalDataService {
  constructor(private readonly options: Options) {}

  /** All items, or those of one kind, in the user's order. */
  list(): PersonalItem[];
  list<K extends PersonalKind>(kind: K): PersonalItem<K>[];
  list(kind?: PersonalKind): PersonalItem[] {
    const { db } = this.options.database;
    const rows = (
      kind
        ? db.select().from(personalItems).where(eq(personalItems.kind, kind))
        : db.select().from(personalItems)
    )
      .orderBy(asc(personalItems.kind), asc(personalItems.position))
      .all();
    return rows.flatMap((row) => {
      const item = this.toItem(row);
      return item ? [item] : [];
    });
  }

  /** The one item of a kind there is one of, or its defaults, such as "decline" for EEO. */
  single<K extends PersonalKind>(kind: K): PersonalData<K> {
    return this.list(kind)[0]?.data ?? (personalKinds[kind].parse({}) as PersonalData<K>);
  }

  add(
    input: PersonalInput | { kind: PersonalKind; data: unknown },
    source: Source = 'typed',
  ): PersonalResult {
    const data = personalKinds[input.kind].parse(input.data);
    if (forbidden(input.kind, data, this.options.homeCountry?.() ?? null))
      return { ok: false, problem: 'forbidden' };
    const existing = this.list(input.kind);
    const same = sameSingle(input.kind, data, existing);
    if (same) return this.update(same.id, data);
    const id = randomUUID();
    const now = Date.now();
    const { db } = this.options.database;
    db.transaction((tx) => {
      const first = existing.length === 0;
      const primary = this.primaryOf(input.kind, data, first);
      if (primary) this.dropPrimary(tx, input.kind);
      tx.insert(personalItems)
        .values({
          id,
          kind: input.kind,
          dataJson: JSON.stringify(primary === null ? data : { ...data, primary }),
          source,
          position: existing.length,
          createdAt: now,
          updatedAt: now,
        })
        .run();
    });
    this.options.onChange();
    return { ok: true, id };
  }

  update(id: string, given: unknown): PersonalResult {
    const row = this.row(id);
    if (!row) return { ok: false, problem: 'not_found' };
    const kind = row.kind as PersonalKind;
    const data = personalKinds[kind].parse(given);
    if (forbidden(kind, data, this.options.homeCountry?.() ?? null))
      return { ok: false, problem: 'forbidden' };
    // One address per mark, as `add` keeps them.
    const other = sameSingle(kind, data, this.list(kind));
    if (kind === 'address' && other && other.id !== id) return { ok: false, problem: 'invalid' };
    const { db } = this.options.database;
    db.transaction((tx) => {
      if (this.primaryOf(kind, data, false)) this.dropPrimary(tx, kind);
      tx.update(personalItems)
        .set({ dataJson: JSON.stringify(data), updatedAt: Date.now() })
        .where(eq(personalItems.id, id))
        .run();
    });
    this.options.onChange();
    return { ok: true, id };
  }

  remove(id: string): void {
    const row = this.row(id);
    if (!row) return;
    const { db } = this.options.database;
    db.delete(personalItems).where(eq(personalItems.id, id)).run();
    this.renumber(row.kind as PersonalKind);
    this.options.database.forgetDeleted();
    this.options.onChange();
  }

  /** Puts an item at another place among those of its kind. */
  move(id: string, to: number): void {
    const row = this.row(id);
    if (!row) return;
    const ids = this.list(row.kind as PersonalKind)
      .map((item) => item.id)
      .filter((other) => other !== id);
    ids.splice(Math.max(0, Math.min(to, ids.length)), 0, id);
    this.renumber(row.kind as PersonalKind, ids);
    this.options.onChange();
  }

  /** Called when items filled a form or a document. */
  markUsed(ids: readonly string[]): void {
    if (ids.length === 0) return;
    this.options.database.db
      .update(personalItems)
      .set({ lastUsedAt: Date.now() })
      .where(inArray(personalItems.id, [...ids]))
      .run();
    this.options.onChange();
  }

  /**
   * Years of professional experience: the user's own number, or the months covered by the jobs,
   * with overlapping jobs counted once.
   */
  yearsOfExperience(now = new Date()): { years: number; jobs: number } {
    const jobs = this.list('job').map(({ data }) => data);
    return {
      years: yearsFromJobs(jobs, this.single('employment').yearsOverride, now),
      jobs: jobs.length,
    };
  }

  /** For emails and phones: the primary flag to save, or null for kinds without one. */
  private primaryOf(kind: PersonalKind, data: PersonalData, first: boolean): boolean | null {
    if (kind !== 'email' && kind !== 'phone') return null;
    return first || (data as PersonalData<'email'>).primary;
  }

  private dropPrimary(
    tx: Parameters<Parameters<AlexDatabase['db']['transaction']>[0]>[0],
    kind: PersonalKind,
  ) {
    for (const row of tx.select().from(personalItems).where(eq(personalItems.kind, kind)).all()) {
      const data = JSON.parse(row.dataJson) as { primary?: boolean };
      if (!data.primary) continue;
      tx.update(personalItems)
        .set({ dataJson: JSON.stringify({ ...data, primary: false }) })
        .where(eq(personalItems.id, row.id))
        .run();
    }
  }

  private renumber(kind: PersonalKind, ids = this.list(kind).map((item) => item.id)): void {
    const { db } = this.options.database;
    db.transaction((tx) => {
      ids.forEach((id, position) => {
        tx.update(personalItems).set({ position }).where(eq(personalItems.id, id)).run();
      });
    });
  }

  private row(id: string): Row | undefined {
    return this.options.database.db
      .select()
      .from(personalItems)
      .where(eq(personalItems.id, id))
      .get();
  }

  private toItem(row: Row): PersonalItem | null {
    const kind = row.kind as PersonalKind;
    const schema = personalKinds[kind] as z.ZodType<PersonalData> | undefined;
    const data = schema?.safeParse(JSON.parse(row.dataJson));
    const source = personalSourceSchema.safeParse(row.source);
    if (!data?.success || !source.success) return null;
    return {
      id: row.id,
      kind,
      data: data.data,
      source: source.data,
      position: row.position,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      lastUsedAt: row.lastUsedAt,
    };
  }
}
