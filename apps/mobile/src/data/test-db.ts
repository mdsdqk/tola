import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { fileURLToPath } from "node:url";

import { drizzle } from "drizzle-orm/sqlite-proxy";
import { migrate } from "drizzle-orm/sqlite-proxy/migrator";

import { createActions } from "./actions";

export const migrationsFolder = fileURLToPath(new URL("../../drizzle", import.meta.url));

/** A real SQLite database, in memory unless given a file, with the generated migration applied. */
export async function openTestDb(file = ":memory:", folder = migrationsFolder) {
  const sqlite = new DatabaseSync(file);
  sqlite.exec("PRAGMA foreign_keys = ON");
  const db = drizzle(async (query, params, method) => {
    const statement = sqlite.prepare(query);
    const values = params as SQLInputValue[];
    if (method === "run") {
      statement.run(...values);
      return { rows: [] };
    }
    // Rows as arrays, or two joined columns with one name would merge.
    statement.setReturnArrays(true);
    const rows = method === "get" ? statement.get(...values) : statement.all(...values);
    return { rows: rows as unknown as unknown[] };
  });
  await migrate(
    db,
    async (queries) => {
      for (const query of queries) sqlite.exec(query);
    },
    { migrationsFolder: folder },
  );
  return { db, sqlite };
}

/** A database with actions, a clock that can be moved and ids that count up. */
export async function setUp() {
  const { db, sqlite } = await openTestDb();
  let time = Date.parse("2026-12-02T05:00:00.000Z");
  let ids = 0;
  const clock = {
    now: () => new Date(time).toISOString(),
    set: (iso: string) => {
      time = Date.parse(iso);
    },
    pass: (ms = 1000) => {
      time += ms;
    },
  };
  const newId = () => `id-${String(++ids).padStart(3, "0")}`;
  const actions = createActions({ db, now: clock.now, newId });
  return { db, sqlite, clock, actions };
}

export function coin(memberId: string, name = "Coin") {
  return {
    memberId,
    kind: "coin",
    name,
    fineness: 999,
    netWeightMg: 5000,
    acquisition: "purchase",
    purchasePricePaise: 4800000,
  };
}
