import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/expo-sqlite/driver";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { portfolios } from "./schema";
import { migrationsFolder, openTestDb } from "./test-db";
import { write, type Db } from "./write";

// The migrator imports React only for its hook, which isn't used here.
vi.mock("react", () => ({ useEffect: () => undefined, useReducer: () => undefined }));

const ids = async (db: Db) => (await db.select().from(portfolios)).map((row) => row.id);
const pause = () => new Promise((resolve) => setTimeout(resolve, 5));

describe("write", () => {
  it("rolls back on a throw, and the next write still runs", async () => {
    const { db } = await openTestDb();
    const failed = write(db, async (tx) => {
      await tx.insert("portfolios", { id: "a" });
      throw new Error("stop");
    });
    const next = write(db, (tx) => tx.insert("portfolios", { id: "b" }));
    await expect(failed).rejects.toThrow("stop");
    await next;
    expect(await ids(db)).toEqual(["b"]);
  });

  it("rolls back when the database refuses a row", async () => {
    const { db } = await openTestDb();
    await expect(
      write(db, async (tx) => {
        await tx.insert("portfolios", { id: "a" });
        await tx.insert("members", { id: "m", portfolioId: "missing", name: "X", relation: "self" });
      }),
    ).rejects.toThrow();
    expect(await ids(db)).toEqual([]);
  });

  it("doesn't let two writes interleave", async () => {
    const { db } = await openTestDb();
    const order: string[] = [];
    const slow = (name: string) =>
      write(db, async (tx) => {
        order.push(`${name} starts`);
        await tx.insert("portfolios", { id: `${name}1` });
        await pause();
        await tx.insert("portfolios", { id: `${name}2` });
        order.push(`${name} ends`);
      });
    await Promise.all([slow("a"), slow("b")]);
    expect(order).toEqual(["a starts", "a ends", "b starts", "b ends"]);
  });

  it("stamps times and leaves deleted rows alone", async () => {
    const { db } = await openTestDb();
    await write(db, (tx) => tx.insert("portfolios", { id: "a" }), () => "t1");
    await write(db, (tx) => tx.update("portfolios", "a", {}), () => "t2");
    expect((await db.select().from(portfolios))[0]).toMatchObject({ createdAt: "t1", updatedAt: "t1" });
    await write(db, (tx) => tx.softDelete("portfolios", "a"), () => "t3");
    await write(db, (tx) => tx.update("portfolios", "a", { buybackCoinBps: 1 }), () => "t4");
    expect((await db.select().from(portfolios))[0]).toMatchObject({
      createdAt: "t1",
      updatedAt: "t3",
      deletedAt: "t3",
      buybackCoinBps: 300,
    });
  });
});

/** The phone's driver is synchronous, so it gets its own run over the same code. */
describe("on the Expo driver", () => {
  it("migrates once, commits and rolls back", async () => {
    const sqlite = new DatabaseSync(":memory:");
    const client = {
      prepareSync(query: string) {
        const statement = sqlite.prepare(query);
        return {
          executeSync(params: SQLInputValue[]) {
            const reads = statement.columns().length > 0;
            const rows = reads ? statement.all(...params) : [];
            if (!reads) statement.run(...params);
            return { changes: 0, lastInsertRowId: 0, getAllSync: () => rows, getFirstSync: () => rows[0] };
          },
          executeForRawResultSync(params: SQLInputValue[]) {
            statement.setReturnArrays(true);
            const rows = statement.all(...params);
            return { getAllSync: () => rows };
          },
        };
      },
    };
    const db = drizzle(client as unknown as Parameters<typeof drizzle>[0]);
    const journal = JSON.parse(readFileSync(join(migrationsFolder, "meta/_journal.json"), "utf8")) as {
      entries: { idx: number; when: number; tag: string; breakpoints: boolean }[];
    };
    const migrations = Object.fromEntries(
      journal.entries.map((entry) => [
        `m${String(entry.idx).padStart(4, "0")}`,
        readFileSync(join(migrationsFolder, `${entry.tag}.sql`), "utf8"),
      ]),
    );
    await migrate(db, { journal, migrations });
    await migrate(db, { journal, migrations });

    await write(db, (tx) => tx.insert("portfolios", { id: "a" }));
    await expect(
      write(db, async (tx) => {
        await tx.insert("portfolios", { id: "b" });
        throw new Error("stop");
      }),
    ).rejects.toThrow("stop");
    expect(await ids(db)).toEqual(["a"]);
    expect(await db.get(sql`select count(*) as n from portfolios`)).toEqual({ n: 1 });
  });
});
