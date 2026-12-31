import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Card } from "@tola/core";
import { describe, expect, it } from "vitest";

import { createCardDeck } from "./card-deck";
import { joinHistory, recentPrices } from "./history";
import { PAST_PRICES } from "./past-prices";
import { getHousehold, getPiece, listMembers } from "./queries";
import { dailyRates, goldRates } from "./schema";
import { coin, migrationsFolder, openTestDb, setUp } from "./test-db";

async function household() {
  const context = await setUp();
  const { db, actions } = context;
  await actions.createPortfolio("Asha");
  const [asha] = await listMembers(db);
  const ravi = await actions.addMember({ name: "Ravi", relation: "spouse" });
  if (!asha || !ravi.ok) throw new Error("setup failed");
  const add = async (input: object) => {
    const result = await actions.addHolding(input);
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    return result.value.id;
  };
  const priced = await add({ ...coin(asha.id), acquiredOn: "2020-11-14" });
  const estimated = await add({ ...coin(ravi.value.id, "Bar"), kind: "bar", fineness: 995, purchasePricePaise: null, acquiredOn: "2013" });
  await add({ ...coin(ravi.value.id, "Ring"), kind: "jewellery", fineness: 750, acquisition: "gift", purchasePricePaise: null });
  await db.insert(goldRates).values({ id: "r", pricePaisePerGram: 1_250_000, asOf: "2026-12-02T04:00:00.000Z", createdAt: "x" });
  await db.insert(dailyRates).values([
    { date: "2026-12-01", pricePaisePerGram: 1_240_000 },
    { date: "2026-11-02", pricePaisePerGram: 1_200_000 },
  ]);
  return { ...context, asha, ravi: ravi.value, priced, estimated };
}

describe("getHousehold", () => {
  it("covers everything, or only what the filter picks", async () => {
    const { db, clock, ravi } = await household();
    const all = await getHousehold(db, null, clock.now());
    expect(all.overview).toMatchObject({ pieceCount: 3, weightMg: 15_000 });
    expect(all.overview.returns).toMatchObject({ pricedCount: 2, estimatedCount: 1 });
    expect(all.overview.sinceYesterday?.changePaise).toBeGreaterThan(0);
    expect(all.priceThirtyDaysAgo).toBe(1_200_000);

    const his = await getHousehold(db, { by: "member", key: ravi.id }, clock.now());
    expect(his).toMatchObject({ everyPieceCount: 3, overview: { pieceCount: 2, weightMg: 10_000 } });
    expect(his.split.member).toHaveLength(2);
    expect(his.choices).toMatchObject({ purity: ["24K", "18K"], kind: ["jewellery", "coin", "bar"] });
    expect(his.split.kind.map((row) => row.key).sort()).toEqual(["bar", "jewellery"]);
  });

  it("puts 999 and 995 under 24K", async () => {
    const { db, clock } = await household();
    const pure = await getHousehold(db, { by: "purity", key: "24K" }, clock.now());
    expect(pure.overview.pieceCount).toBe(2);
  });

  it("doesn't say since yesterday about an older price", async () => {
    const { db, clock } = await household();
    clock.set("2026-12-04T05:00:00.000Z");
    expect((await getHousehold(db, null, clock.now())).overview.sinceYesterday).toBeNull();
    clock.set("2026-12-06T05:00:00.000Z");
    expect(await getHousehold(db, null, clock.now())).toMatchObject({ stale: true, priceThirtyDaysAgo: null });
  });
});

it("a piece comes with its own returns", async () => {
  const { db, clock, estimated } = await household();
  const piece = await getPiece(db, estimated, clock.now());
  expect(piece?.returns).toMatchObject({ pricedCount: 1, estimatedCount: 1 });
  expect(piece?.returns.xirrBps).toBeGreaterThan(0);
  expect(await getPiece(db, "gone", clock.now())).toBeNull();
});

it("our own days fill the months after the Reserve Bank's, and never replace one", () => {
  const { months } = joinHistory([
    { date: "2026-04-10", pricePaisePerGram: 1 },
    { date: "2026-05-01", pricePaisePerGram: 100 },
    { date: "2026-05-02", pricePaisePerGram: 101 },
  ]);
  expect(months["2026-04"]).toBe(PAST_PRICES.months["2026-04"]);
  expect(months["2026-05"]).toBe(101);
});

describe("the card deck", () => {
  it("keeps a set while the app is open, and moves on when it's next opened", async () => {
    const { db, clock } = await household();
    const ask = async (deck: (input: Parameters<ReturnType<typeof createCardDeck>>[0]) => Promise<Card[]>) => {
      const { pieces, rate, priceThirtyDaysAgo, history, today } = await getHousehold(db, null, clock.now());
      return JSON.stringify(await deck({ pieces, rate, priceThirtyDaysAgo, history, today }));
    };
    const deck = createCardDeck({ db, now: clock.now });
    const first = await ask(deck);
    expect(await ask(deck)).toBe(first);

    const reopened = createCardDeck({ db, now: clock.now });
    const second = await ask(reopened);
    expect(second).not.toBe(first);

    clock.pass(3 * 60 * 60 * 1000);
    expect(await ask(reopened)).not.toBe(second);
  });
});

it("a database from the 0.1 app opens with every piece unchanged", async () => {
  const folder = mkdtempSync(join(tmpdir(), "tola-"));
  try {
    // The migrations as 0.1 shipped them: only the first.
    const old = join(folder, "drizzle");
    cpSync(migrationsFolder, old, { recursive: true });
    const journal = join(old, "meta", "_journal.json");
    const parsed = JSON.parse(readFileSync(journal, "utf8")) as { entries: unknown[] };
    writeFileSync(journal, JSON.stringify({ ...parsed, entries: parsed.entries.slice(0, 1) }));

    const file = join(folder, "tola.db");
    const before = await openTestDb(file, old);
    before.sqlite.exec(`
      insert into portfolios (id, created_at, updated_at) values ('p', 'a', 'a');
      insert into members (id, portfolio_id, name, relation, created_at, updated_at) values ('m', 'p', 'Asha', 'self', 'a', 'a');
      insert into holdings (id, portfolio_id, member_id, kind, name, fineness, net_weight_mg, acquisition, acquired_on, purchase_price_paise, created_at, updated_at, deleted_at)
        values ('h1', 'p', 'm', 'coin', 'Coin', 999, 5000, 'purchase', '2020-11-14', 2620000, 'a', 'a', null),
               ('h2', 'p', 'm', 'coin', 'Gone', 999, 5000, 'gift', null, null, 'a', 'b', 'b');
      insert into gold_rates (id, price_paise_per_gram, as_of, created_at) values ('r', 1200000, '2026-12-01T04:00:00.000Z', 'a');`);
    const read = (db: typeof before.sqlite) =>
      ["portfolios", "members", "holdings", "gold_rates"].map((table) => db.prepare(`select * from ${table} order by id`).all());
    const saved = read(before.sqlite);
    before.sqlite.close();

    const after = await openTestDb(file);
    expect(read(after.sqlite)).toEqual(saved);
    expect((await getHousehold(after.db, null, "2026-12-02T05:00:00.000Z")).pieces.map((piece) => piece.id)).toEqual(["h1"]);
    after.sqlite.close();
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

describe("recentPrices", () => {
  const rate = { pricePaisePerGram: 900, asOf: "2026-12-02T04:00:00.000Z" };
  const now = "2026-12-02T05:00:00.000Z";
  const day = (date: string) => ({ date, pricePaisePerGram: 100 });

  it("ends with the latest price, and covers 30 days", () => {
    const days = ["2026-11-02", "2026-11-03", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-12-01"].map(day);
    const recent = recentPrices(days, rate, now);
    expect(recent.map(({ date }) => date)).toEqual([...days.slice(1).map(({ date }) => date), "2026-12-02"]);
    expect(recent.at(-1)?.pricePaisePerGram).toBe(900);
  });

  it("waits until there's a week of them", () => {
    expect(recentPrices([day("2026-12-01")], rate, now)).toEqual([]);
    expect(recentPrices([], null, now)).toEqual([]);
  });

  it("stops at an old price", () => {
    const days = Array.from({ length: 9 }, (_, index) => day(`2026-11-1${index}`));
    const recent = recentPrices(days, { ...rate, asOf: "2026-11-17T04:00:00.000Z" }, now);
    expect(recent).toHaveLength(8);
    expect(recent.at(-1)).toEqual({ date: "2026-11-17", pricePaisePerGram: 900 });
  });
});
