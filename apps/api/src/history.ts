import { daysBetween, indiaDate } from "@tola/core";

import { FIXTURE_PRICE, readSettings, SERVER_ERROR, type ReadParams, type ServerError } from "./rate";
import { settledDay, validTillDay } from "./schedule";

const DEFAULT_DAYS = 30;
const MAX_DAYS = 400;
const DAY_MS = 24 * 60 * 60 * 1000;

export type DayPrice = { date: string; pricePaisePerGram: number };

export type HistoryResult =
  | { status: 200; body: { days: DayPrice[]; validTill: string } }
  | { status: 422; body: { errors: { days: ["is invalid"] } } }
  | ServerError;

function parseDays(raw: string | undefined): number | null {
  if (raw === undefined) {
    return DEFAULT_DAYS;
  }
  if (!/^\d{1,3}$/.test(raw)) {
    return null;
  }
  const days = Number(raw);
  return days >= 1 && days <= MAX_DAYS ? days : null;
}

function fixtureDays(today: string, days: number): DayPrice[] {
  const start = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: days }, (_, index) => ({
    date: new Date(start - (index + 1) * DAY_MS).toISOString().slice(0, 10),
    pricePaisePerGram: FIXTURE_PRICE,
  }));
}

/** Finished days only, newest first, so the answer holds until midnight in India. */
export async function getHistory(
  { config, now, store }: ReadParams,
  rawDays: string | undefined,
): Promise<HistoryResult> {
  const days = parseDays(rawDays);
  if (days === null) {
    return { status: 422, body: { errors: { days: ["is invalid"] } } };
  }
  const settings = readSettings(config);
  if (settings === null) {
    return SERVER_ERROR;
  }

  const today = settledDay(now);
  const validTill = validTillDay(now);
  if (settings.provider === "fixture") {
    return { status: 200, body: { days: fixtureDays(today, days), validTill } };
  }
  const saved = await store.readDays();
  if (saved === null) {
    return SERVER_ERROR;
  }
  const finished = Object.entries(saved)
    .filter(([date]) => date < today && daysBetween(date, today) <= days)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, pricePaisePerGram]) => ({ date, pricePaisePerGram }));
  return { status: 200, body: { days: finished, validTill } };
}

/** Saves the day's last price. Anything unreadable is left alone, because writing would wipe the history. */
export async function recordDay(
  store: ReadParams["store"],
  asOf: string,
  pricePaisePerGram: number,
): Promise<void> {
  const days = await store.readDays();
  const date = indiaDate(asOf);
  if (days === null || days[date] === pricePaisePerGram) {
    return;
  }
  await store.saveDays({ ...days, [date]: pricePaisePerGram });
}
