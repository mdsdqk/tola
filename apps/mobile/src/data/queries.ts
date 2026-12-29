import { daysBetween, indiaDate, summarize, valueHolding } from "@tola/core";
import { and, asc, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";

import { DEFAULT_DEDUCTIONS, goldRates, holdings, members, portfolios } from "./schema";
import type {
  Dashboard,
  Deductions,
  Holding,
  HoldingRow,
  HoldingsFilter,
  MemberRow,
  StoredRate,
} from "./types";
import type { Db } from "./write";

function toHolding(row: typeof holdings.$inferSelect): Holding {
  const { portfolioId: _portfolio, deletedAt: _deleted, ...holding } = row;
  return holding;
}

export async function getPortfolio(db: Db) {
  const rows = await db
    .select()
    .from(portfolios)
    .where(isNull(portfolios.deletedAt))
    .orderBy(asc(portfolios.createdAt), asc(portfolios.id))
    .limit(1);
  return rows[0];
}

export async function portfolioExists(db: Db): Promise<boolean> {
  return (await getPortfolio(db)) !== undefined;
}

export async function listMembers(db: Db): Promise<MemberRow[]> {
  // Deleted members are read too: they keep their place, so nobody's colour changes.
  const all = await db.select().from(members).orderBy(asc(members.createdAt), asc(members.id));
  const counts = await db
    .select({ memberId: holdings.memberId, status: holdings.status, total: count() })
    .from(holdings)
    .where(isNull(holdings.deletedAt))
    .groupBy(holdings.memberId, holdings.status);

  const countOf = (memberId: string, status: Holding["status"]) =>
    counts.find((row) => row.memberId === memberId && row.status === status)?.total ?? 0;

  return all.flatMap((member, index) =>
    member.deletedAt === null
      ? [
          {
            id: member.id,
            name: member.name,
            relation: member.relation,
            index,
            heldCount: countOf(member.id, "held"),
            soldCount: countOf(member.id, "sold"),
          },
        ]
      : [],
  );
}

export async function getDeductions(db: Db): Promise<Deductions> {
  const row = await getPortfolio(db);
  if (!row) return { ...DEFAULT_DEDUCTIONS };
  return {
    jewellery: row.buybackJewelleryBps,
    coin: row.buybackCoinBps,
    bar: row.buybackBarBps,
    digital: row.buybackDigitalBps,
    sgb: row.buybackSgbBps,
  };
}

const rateColumns = {
  id: goldRates.id,
  pricePaisePerGram: goldRates.pricePaisePerGram,
  asOf: goldRates.asOf,
};

export async function latestRate(db: Db): Promise<StoredRate | null> {
  const rows = await db
    .select(rateColumns)
    .from(goldRates)
    .orderBy(desc(goldRates.asOf), desc(goldRates.createdAt))
    .limit(1);
  return rows[0] ?? null;
}

/** The last rate of each day in India, newest first. Today counts as one of the `days`. */
export async function rateHistory(db: Db, days: number, now: string): Promise<StoredRate[]> {
  const rows = await db
    .select(rateColumns)
    .from(goldRates)
    .orderBy(desc(goldRates.asOf), desc(goldRates.createdAt));
  const today = indiaDate(now);
  const lastOfDay = new Map<string, StoredRate>();
  for (const rate of rows) {
    const day = indiaDate(rate.asOf);
    if (daysBetween(day, today) < days && !lastOfDay.has(day)) lastOfDay.set(day, rate);
  }
  return [...lastOfDay.values()];
}

async function holdingRows(db: Db, where: ReturnType<typeof and>): Promise<HoldingRow[]> {
  const rows = await db
    .select()
    .from(holdings)
    .where(and(isNull(holdings.deletedAt), where))
    .orderBy(desc(holdings.createdAt), desc(holdings.id));
  const owners = new Map((await listMembers(db)).map((member) => [member.id, member]));
  const rate = await latestRate(db);
  const deductions = await getDeductions(db);

  return rows.flatMap((row) => {
    const member = owners.get(row.memberId);
    if (!member) return [];
    const holding = toHolding(row);
    return [{ holding, member, valuation: valueHolding(holding, rate, deductions) }];
  });
}

export function listHoldings(db: Db, filter: HoldingsFilter): Promise<HoldingRow[]> {
  const search = filter.search.trim();
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  return holdingRows(
    db,
    and(
      search ? sql`${holdings.name} like ${pattern} escape '\\'` : undefined,
      filter.memberId === null ? undefined : eq(holdings.memberId, filter.memberId),
      filter.kinds.length ? inArray(holdings.kind, filter.kinds) : undefined,
      filter.status === "all" ? undefined : eq(holdings.status, filter.status),
    ),
  );
}

export async function getHolding(db: Db, id: string): Promise<HoldingRow | null> {
  const rows = await holdingRows(db, eq(holdings.id, id));
  return rows[0] ?? null;
}

/** One holding without its value, for the actions that change it. */
export async function findHolding(db: Db, id: string): Promise<Holding | undefined> {
  const rows = await db
    .select()
    .from(holdings)
    .where(and(eq(holdings.id, id), isNull(holdings.deletedAt)));
  return rows[0] ? toHolding(rows[0]) : undefined;
}

export async function dashboard(db: Db): Promise<Dashboard> {
  const held = (
    await db
      .select()
      .from(holdings)
      .where(and(isNull(holdings.deletedAt), eq(holdings.status, "held")))
  ).map(toHolding);
  const memberRows = await listMembers(db);
  const rate = await latestRate(db);
  const deductions = await getDeductions(db);

  return {
    summary: summarize(held, memberRows, rate, deductions),
    members: memberRows,
    rate,
    deductions,
    noCostCount: held.filter((holding) => holding.purchasePricePaise === null).length,
  };
}
