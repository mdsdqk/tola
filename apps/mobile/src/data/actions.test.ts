import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import * as queries from "./queries";
import { goldRates, holdings, members, portfolios } from "./schema";
import { coin, openTestDb, setUp } from "./test-db";

const NOW = "2026-12-02T05:00:00.000Z";

async function household() {
  const context = await setUp();
  await context.actions.createPortfolio("Asha");
  context.clock.pass();
  const ravi = await context.actions.addMember({ name: "Ravi", relation: "spouse" });
  if (!ravi.ok) throw new Error("setup failed");
  const self = (await queries.listMembers(context.db))[0];
  if (!self) throw new Error("setup failed");
  context.clock.pass();
  return { ...context, asha: self.id, ravi: ravi.value.id };
}

async function add(context: Awaited<ReturnType<typeof household>>, input: object) {
  const result = await context.actions.addHolding(input);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  context.clock.pass();
  return result.value.id;
}

describe("first run", () => {
  it("has nothing but default deductions", async () => {
    const { db } = await setUp();
    expect(await queries.portfolioExists(db)).toBe(false);
    expect(await queries.listMembers(db)).toEqual([]);
    expect(await queries.latestRate(db)).toBeNull();
    expect(await queries.getHolding(db, "nothing", NOW)).toBeNull();
    expect(await queries.getDeductions(db)).toEqual({
      jewellery: 1000,
      coin: 300,
      bar: 200,
      digital: 300,
      sgb: 0,
    });
    expect((await queries.getHousehold(db, null, NOW)).everyPieceCount).toBe(0);
  });

  it("creates one portfolio with a self member, once", async () => {
    const { db, actions, clock } = await setUp();
    expect(await actions.createPortfolio("  ")).toMatchObject({ ok: false, errors: { name: ["can't be blank"] } });
    expect(await queries.portfolioExists(db)).toBe(false);

    const both = await Promise.all([actions.createPortfolio(" Asha "), actions.createPortfolio("Ravi")]);
    expect(both.every((result) => result.ok)).toBe(true);
    expect(await db.select().from(portfolios)).toHaveLength(1);
    expect(await queries.listMembers(db)).toMatchObject([{ name: "Asha", relation: "self", index: 0 }]);
    expect((await db.select().from(members))[0]).toMatchObject({
      createdAt: clock.now(),
      updatedAt: clock.now(),
      deletedAt: null,
    });
  });
});

describe("the summary.json household", () => {
  it("gives the expected totals through the dashboard", async () => {
    const context = await household();
    const { db, asha, ravi } = context;
    const bought = { acquisition: "purchase" };
    await add(context, {
      ...bought,
      memberId: asha,
      kind: "jewellery",
      name: "Necklace",
      jewelleryType: "necklace",
      fineness: 916,
      netWeightMg: 10000,
      purchasePricePaise: 8500000,
      makingChargesPaise: 900000,
      gstPaise: 255000,
    });
    await add(context, coin(ravi));
    await add(context, {
      memberId: asha,
      kind: "jewellery",
      name: "Ring",
      jewelleryType: "ring",
      fineness: 750,
      netWeightMg: 4000,
      acquisition: "gift",
    });
    await add(context, {
      ...bought,
      memberId: asha,
      kind: "manual",
      name: "ETF",
      currentValuePaise: 2500000,
      purchasePricePaise: 2000000,
    });
    await db.insert(goldRates).values({
      id: "rate",
      pricePaisePerGram: 1000000,
      asOf: "2026-12-02T04:00:00.000Z",
      createdAt: context.clock.now(),
    });

    const result = await queries.getHousehold(db, null, NOW);
    expect(result.overview.valuePaise).toBe(19672172);
    expect(result.overview.returns).toMatchObject({ returnsPaise: 1369169, unpricedCount: 0 });
    expect(result.rate?.pricePaisePerGram).toBe(1000000);
    expect(result.members.map((member) => member.heldCount)).toEqual([3, 1]);

    const rows = await queries.listHoldings(db, "held", NOW);
    expect(rows.map((row) => row.holding.name)).toEqual(["ETF", "Ring", "Coin", "Necklace"]);
    expect(rows[2]?.member).toMatchObject({ name: "Ravi", index: 1 });
    expect(rows[2]?.valuation.marketValuePaise).toBe(5000000);
  });
});

describe("members", () => {
  it("refuses a taken name", async () => {
    const { actions } = await household();
    expect(await actions.addMember({ name: " ravi ", relation: "child" })).toMatchObject({
      ok: false,
      errors: { name: ["has already been taken"] },
    });
  });

  it("changes a member, keeping self as self", async () => {
    const { db, actions, asha, ravi } = await household();
    expect((await actions.updateMember(ravi, { name: "Ravi K", relation: "spouse" })).ok).toBe(true);
    expect((await actions.updateMember(asha, { name: "Asha", relation: "child" })).ok).toBe(false);
    expect((await actions.updateMember("nobody", { name: "X", relation: "child" })).ok).toBe(false);
    expect((await queries.listMembers(db)).map((member) => member.name)).toEqual(["Asha", "Ravi K"]);
  });

  it("won't remove self or an owner, held or sold", async () => {
    const context = await household();
    const { db, actions, asha, ravi } = context;
    expect(await actions.removeMember(asha)).toEqual({ ok: false, errors: { member: ["is yourself"] } });

    const id = await add(context, coin(ravi));
    const owns = { ok: false, errors: { member: ["still owns holdings"] } };
    expect(await actions.removeMember(ravi)).toEqual(owns);
    await actions.recordSale(id, { soldOn: "2026-12-01", salePricePaise: 1 });
    expect(await actions.removeMember(ravi)).toEqual(owns);

    await actions.deleteHolding(id);
    expect((await actions.removeMember(ravi)).ok).toBe(true);
    expect((await queries.listMembers(db)).map((member) => member.id)).toEqual([asha]);
    expect(await db.select().from(members)).toHaveLength(2);
  });

  it("keeps everyone's colour after a removal", async () => {
    const { db, actions, clock, ravi } = await household();
    await actions.addMember({ name: "Mira", relation: "child" });
    clock.pass();
    await actions.removeMember(ravi);
    expect((await queries.listMembers(db)).map((member) => [member.name, member.index])).toEqual([
      ["Asha", 0],
      ["Mira", 2],
    ]);
  });
});

describe("holdings", () => {
  it("refuses a member who doesn't exist", async () => {
    const { actions } = await household();
    expect(await actions.addHolding(coin("nobody"))).toMatchObject({
      ok: false,
      errors: { memberId: expect.any(Array) },
    });
  });

  it("writes only what changed, and nothing when nothing did", async () => {
    const context = await household();
    const { db, sqlite, actions, clock, asha } = context;
    const id = await add(context, coin(asha));
    const [before] = await db.select().from(holdings);
    const changes = () => (sqlite.prepare("select total_changes() as n").get() as { n: number }).n;

    const start = changes();
    expect((await actions.updateHolding(id, coin(asha))).ok).toBe(true);
    expect(changes()).toBe(start);
    expect((await db.select().from(holdings))[0]).toEqual(before);

    clock.pass();
    expect((await actions.updateHolding(id, { name: "Lakshmi coin", acquisition: "gift", purchasePricePaise: null })).ok).toBe(true);
    expect((await db.select().from(holdings))[0]).toEqual({
      ...before,
      name: "Lakshmi coin",
      acquisition: "gift",
      purchasePricePaise: null,
      updatedAt: clock.now(),
    });
  });

  it("validates the merged holding and won't change the kind", async () => {
    const context = await household();
    const { actions, asha } = context;
    const id = await add(context, coin(asha));
    expect(await actions.updateHolding(id, { kind: "bar" })).toEqual({
      ok: false,
      errors: { kind: ["can't be changed"] },
    });
    expect(await actions.updateHolding(id, { netWeightMg: null })).toMatchObject({
      ok: false,
      errors: { netWeightMg: ["can't be blank"] },
    });
    expect(await actions.updateHolding("nothing", coin(asha))).toMatchObject({ ok: false });
  });

  it("records a sale once", async () => {
    const context = await household();
    const { db, actions, asha } = context;
    const id = await add(context, coin(asha));
    const sale = { soldOn: "2026-12-02", salePricePaise: 5000000 };
    expect(await actions.recordSale(id, { soldOn: "2027-01-01", salePricePaise: 1 })).toMatchObject({
      ok: false,
      errors: { soldOn: ["can't be in the future"] },
    });
    expect((await actions.recordSale(id, sale)).ok).toBe(true);
    expect(await actions.recordSale(id, sale)).toEqual({
      ok: false,
      errors: { status: ["is already sold"] },
    });
    expect((await queries.getHolding(db, id, NOW))?.holding).toMatchObject({ status: "sold", ...sale });
    expect((await queries.getHousehold(db, null, NOW)).everyPieceCount).toBe(0);
    expect((await queries.listMembers(db))[0]).toMatchObject({ heldCount: 0, soldCount: 1 });
  });

  it("hides a deleted holding and keeps the row", async () => {
    const context = await household();
    const { db, actions, asha } = context;
    const id = await add(context, coin(asha));
    await actions.deleteHolding(id);
    expect(await queries.getHolding(db, id, NOW)).toBeNull();
    expect(await queries.listHoldings(db, "held", NOW)).toEqual([]);
    expect((await queries.getHousehold(db, null, NOW)).everyPieceCount).toBe(0);
    expect(await db.select().from(holdings)).toHaveLength(1);
  });

  it("brings a deleted holding back as it was, unless its owner has gone", async () => {
    const context = await household();
    const { db, actions, asha } = context;
    const id = await add(context, coin(asha));
    const before = (await queries.getHolding(db, id, NOW))?.holding;
    await actions.deleteHolding(id);
    expect(await actions.restoreHolding(id)).toBe(true);
    const after = (await queries.getHolding(db, id, NOW))?.holding;
    expect({ ...after, updatedAt: "" }).toEqual({ ...before, updatedAt: "" });
    // It isn't deleted any more, so there's nothing to undo.
    expect(await actions.restoreHolding(id)).toBe(false);

    const ravi = await actions.addMember({ name: "Kabir", relation: "child" });
    if (!ravi.ok) throw new Error("setup failed");
    const his = await add(context, coin(ravi.value.id));
    await actions.deleteHolding(his);
    await actions.removeMember(ravi.value.id);
    expect(await actions.restoreHolding(his)).toBe(false);
    expect(await queries.getHolding(db, his, NOW)).toBeNull();
  });

  it("lists a sold piece apart from the ones still held", async () => {
    const context = await household();
    const { db, actions, asha } = context;
    const id = await add(context, coin(asha, "Old coin"));
    await add(context, coin(asha, "Kept coin"));
    await actions.recordSale(id, { soldOn: "2026-12-01", salePricePaise: 5000000 });
    const names = async (status: "held" | "sold") =>
      (await queries.listHoldings(db, status, NOW)).map((row) => row.holding.name);
    expect(await names("held")).toEqual(["Kept coin"]);
    expect(await names("sold")).toEqual(["Old coin"]);
  });

  it("keeps a new owner and a delete after the app restarts", async () => {
    const context = await household();
    const { db, sqlite, actions, asha, ravi } = context;
    const moved = await add(context, coin(asha, "Moved"));
    const gone = await add(context, coin(asha, "Deleted"));
    expect((await actions.updateHolding(moved, { memberId: ravi })).ok).toBe(true);
    await actions.deleteHolding(gone);

    const file = join(mkdtempSync(join(tmpdir(), "tola-")), "copy.db");
    sqlite.exec(`VACUUM INTO '${file.replaceAll("\\", "/")}'`);
    const again = await openTestDb(file);
    const rows = await queries.listHoldings(again.db, "held", NOW);
    again.sqlite.close();
    expect(rows.map((row) => [row.holding.name, row.member.name])).toEqual([["Moved", "Ravi"]]);
    expect(await queries.listHoldings(db, "held", NOW)).toHaveLength(1);
  });
});

describe("deductions", () => {
  it("come from the portfolio and are validated", async () => {
    const { db, actions } = await household();
    const next = { jewellery: 800, coin: 300, bar: 200, digital: 300, sgb: 0 };
    expect((await actions.saveDeductions({ ...next, sgb: 10001 })).ok).toBe(false);
    expect((await actions.saveDeductions(next)).ok).toBe(true);
    expect(await queries.getDeductions(db)).toEqual(next);
    expect(await queries.getDeductions(db)).toEqual(next);
  });
});
