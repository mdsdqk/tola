import { and, eq, isNull, sql } from "drizzle-orm";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";

import { holdings, members, portfolios } from "./schema";

/** The phone's driver is synchronous and the tests' is not, so everything awaits. */
export type Db = BaseSQLiteDatabase<"sync" | "async", unknown>;

const tables = { portfolios, members, holdings };
type TableName = keyof typeof tables;
type Stamp = "createdAt" | "updatedAt" | "deletedAt";
type NewRow<N extends TableName> = Omit<(typeof tables)[N]["$inferInsert"], Stamp>;
type Changes<N extends TableName> = Partial<Omit<NewRow<N>, "id">>;

export interface Tx {
  insert<N extends TableName>(table: N, row: NewRow<N>): Promise<void>;
  /** Pass only the fields that changed. */
  update<N extends TableName>(table: N, id: string, changes: Changes<N>): Promise<void>;
  softDelete(table: TableName, id: string): Promise<void>;
  /** Brings back a row that was soft-deleted. */
  restore(table: TableName, id: string): Promise<void>;
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * One transaction at a time on the single connection. Drizzle's own transaction()
 * can't be used: the Expo driver commits before an async callback has finished.
 * Never call this from inside `fn`, which would wait for itself.
 */
export function transaction<T>(db: Db, fn: () => Promise<T>): Promise<T> {
  const result = queue.then(async () => {
    await db.run(sql`begin immediate`);
    try {
      const value = await fn();
      await db.run(sql`commit`);
      return value;
    } catch (error) {
      try {
        await db.run(sql`rollback`);
      } catch {
        // SQLite may have rolled back already. The first error is the one that matters.
      }
      throw error;
    }
  });
  queue = result.catch(() => undefined);
  return result;
}

// Drizzle can't type a statement over a union of tables. Tx has already checked
// the row against the named table, so treating each as the smallest one is safe.
function tableNamed(name: TableName): typeof portfolios {
  return tables[name] as unknown as typeof portfolios;
}

/** The only way user data changes. */
export function write<T>(
  db: Db,
  fn: (tx: Tx) => Promise<T>,
  now: () => string = () => new Date().toISOString(),
): Promise<T> {
  return transaction(db, () => {
    const at = now();

    async function change(name: TableName, id: string, values: object): Promise<void> {
      const table = tableNamed(name);
      await db
        .update(table)
        .set({ ...values, updatedAt: at })
        .where(and(eq(table.id, id), isNull(table.deletedAt)));
    }

    return fn({
      async insert(name, row) {
        const values = { ...row, createdAt: at, updatedAt: at };
        await db.insert(tableNamed(name)).values(values as unknown as typeof portfolios.$inferInsert);
      },
      async update(name, id, changes) {
        if (Object.values(changes).every((value) => value === undefined)) return;
        await change(name, id, changes);
      },
      async softDelete(name, id) {
        await change(name, id, { deletedAt: at });
      },
      async restore(name, id) {
        const table = tableNamed(name);
        await db.update(table).set({ deletedAt: null, updatedAt: at }).where(eq(table.id, id));
      },
    });
  });
}
