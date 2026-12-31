import {
  FINENESSES,
  KINDS,
  indiaDate,
  isRateStale,
  karatLabel,
  overview,
  returns,
  splitBy,
  valueHolding,
} from "@tola/core";
import { and, asc, count, desc, eq, isNotNull, isNull } from "drizzle-orm";

import { dayPrices, earlierPrices, joinHistory, recentPrices } from "./history";
import { DEFAULT_DEDUCTIONS, goldRates, holdings, members, portfolios } from "./schema";
import type {
  GoldFilter,
  Household,
  PieceDetail,
  Deductions,
  Holding,
  HoldingRow,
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

async function holdingRows(db: Db, where: ReturnType<typeof and>, now: string): Promise<HoldingRow[]> {
  const rows = await db
    .select()
    .from(holdings)
    .where(and(isNull(holdings.deletedAt), where))
    .orderBy(desc(holdings.createdAt), desc(holdings.id));
  const owners = new Map((await listMembers(db)).map((member) => [member.id, member]));
  const rate = await latestRate(db);
  const deductions = await getDeductions(db);
  const history = joinHistory(await dayPrices(db));
  const today = indiaDate(now);

  return rows.flatMap((row) => {
    const member = owners.get(row.memberId);
    if (!member) return [];
    const holding = toHolding(row);
    return [
      {
        holding,
        member,
        valuation: valueHolding(holding, rate, deductions),
        returns: returns([holding], rate, history, today),
      },
    ];
  });
}

export function listHoldings(db: Db, status: Holding["status"], now: string): Promise<HoldingRow[]> {
  return holdingRows(db, eq(holdings.status, status), now);
}

export async function getHolding(db: Db, id: string, now: string): Promise<HoldingRow | null> {
  const rows = await holdingRows(db, eq(holdings.id, id), now);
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

/** Who owned a piece that has been deleted. */
export async function deletedOwner(db: Db, id: string): Promise<string | undefined> {
  const rows = await db
    .select({ memberId: holdings.memberId })
    .from(holdings)
    .where(and(eq(holdings.id, id), isNotNull(holdings.deletedAt)));
  return rows[0]?.memberId;
}

/** What a piece counts under in each split. Both kinds of 24K gold are one purity here. */
export function splitKey(holding: Holding, by: GoldFilter["by"]): string {
  if (by === "member") return holding.memberId;
  if (by === "kind") return holding.kind;
  return holding.fineness === null ? "none" : karatLabel(holding.fineness);
}

/** Everything on the dashboard, for all the gold or for one person, purity or type. */
export async function getHousehold(db: Db, filter: GoldFilter | null, now: string): Promise<Household> {
  const rows = await listHoldings(db, "held", now);
  const rate = await latestRate(db);
  const days = await dayPrices(db);
  const memberRows = await listMembers(db);
  const history = joinHistory(days);
  const today = indiaDate(now);
  const stale = rate !== null && isRateStale(rate.asOf, now);
  // "Since yesterday" is only true of a price from today.
  const fromToday = rate !== null && indiaDate(rate.asOf) === today;
  const earlier = earlierPrices(days, now);
  const everything = rows.map((row) => row.holding);
  const pieces = filter ? everything.filter((piece) => splitKey(piece, filter.by) === filter.key) : everything;
  // The split being filtered by keeps all its rows, so another can be picked.
  const split = (by: GoldFilter["by"]) =>
    splitBy(filter?.by === by ? everything : pieces, (piece) => splitKey(piece, by), rate);

  // In a steady order, so a chip doesn't move when the price does.
  const has = (by: GoldFilter["by"], keys: string[]) => {
    const used = new Set(everything.map((piece) => splitKey(piece, by)));
    return keys.filter((key) => used.has(key));
  };

  return {
    everyPieceCount: everything.length,
    pieces,
    members: memberRows,
    rate,
    rateIsToday: fromToday,
    rateChangePaise: fromToday && earlier.yesterday !== null ? rate.pricePaisePerGram - earlier.yesterday : null,
    stale,
    recentPrices: recentPrices(days, rate, now),
    overview: overview(pieces, rate, fromToday ? earlier.yesterday : null, history, today),
    priceThirtyDaysAgo: stale ? null : earlier.thirtyDaysAgo,
    split: { member: split("member"), purity: split("purity"), kind: split("kind") },
    choices: {
      member: has("member", memberRows.map((member) => member.id)),
      purity: has("purity", [...new Set(FINENESSES.map(karatLabel)), "none"]),
      kind: has("kind", [...KINDS]),
    },
    history,
    today,
  };
}

/** One piece, with what its page needs to explain the figures. */
export async function getPiece(db: Db, id: string, now: string): Promise<PieceDetail | null> {
  const row = await getHolding(db, id, now);
  if (!row) return null;
  return { ...row, history: joinHistory(await dayPrices(db)), rate: await latestRate(db) };
}
