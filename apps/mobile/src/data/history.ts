import { addDays, indiaDate, type PriceHistory, type Rate } from "@tola/core";
import { asc, gte } from "drizzle-orm";

import { PAST_PRICES } from "./past-prices";
import { dailyRates } from "./schema";
import type { DayPrice } from "./types";
import type { Db } from "./write";

/** Oldest first. */
export async function dayPrices(db: Db, from = ""): Promise<DayPrice[]> {
  return db.select().from(dailyRates).where(gte(dailyRates.date, from)).orderBy(asc(dailyRates.date));
}

/** The Reserve Bank's averages, then the average of our own days for the months after them. */
export function joinHistory(days: DayPrice[]): PriceHistory {
  const own = new Map<string, bigint[]>();
  for (const { date, pricePaisePerGram } of days) {
    const month = date.slice(0, 7);
    if (month in PAST_PRICES.months) continue;
    own.set(month, [...(own.get(month) ?? []), BigInt(pricePaisePerGram)]);
  }
  const months: Record<string, number> = { ...PAST_PRICES.months };
  for (const [month, prices] of own) {
    const count = BigInt(prices.length);
    const sum = prices.reduce((total, price) => total + price, 0n);
    months[month] = Number((sum * 2n + count) / (count * 2n));
  }
  return { months, financialYears: PAST_PRICES.financialYears };
}

const DAYS_SHOWN = 30;
/** Fewer than this is a stub, not a trend. */
const FEWEST_DAYS = 7;

/** The last 30 days up to the latest price, oldest first. Empty until there are enough to draw. */
export function recentPrices(days: DayPrice[], rate: Rate | null, now: string): DayPrice[] {
  if (rate === null) return [];
  const last = indiaDate(rate.asOf);
  const today = indiaDate(now);
  const until = last < today ? last : today;
  const from = addDays(until, 1 - DAYS_SHOWN);
  const recent = days.filter(({ date }) => date >= from && date < until);
  if (recent.length + 1 < FEWEST_DAYS) return [];
  return [...recent, { date: until, pricePaisePerGram: rate.pricePaisePerGram }];
}

/** The price on the day before `now` in India, and 30 days before. Null when that day isn't stored. */
export function earlierPrices(days: DayPrice[], now: string): { yesterday: number | null; thirtyDaysAgo: number | null } {
  const on = (daysAgo: number) => {
    const date = indiaDate(new Date(Date.parse(now) - daysAgo * 24 * 60 * 60 * 1000).toISOString());
    return days.find((day) => day.date === date)?.pricePaisePerGram ?? null;
  };
  return { yesterday: on(1), thirtyDaysAgo: on(30) };
}
