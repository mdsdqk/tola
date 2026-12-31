import { daysBetween, indiaDate, isRealDate } from "@tola/core";
import { desc, eq, inArray, sql } from "drizzle-orm";

import { appState, dailyRates, goldRates } from "./schema";
import type { RefreshOutcome, StoredRate } from "./types";
import { transaction, type Db } from "./write";

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;

const TIMEOUT_MS = 10 * SECOND_MS;
const CLOCK_SKEW_MS = 5 * MINUTE_MS;
/** Used when the server's `validTill` is missing or can't be right. */
const FRESH_MS = HOUR_MS;
const AFTER_FAILURE_MS = MINUTE_MS;
const BETWEEN_TRIES_MS = 5 * SECOND_MS;
const LONGEST_WAIT_MS = HOUR_MS;
const SHORT_HISTORY = 30;
const FULL_HISTORY = 400;

// A zone is required: without one the time would be read as the phone's local time.
const INSTANT = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

interface Resource {
  fetchedKey: string;
  validKey: string;
  /** The longest `validTill` that is believed. */
  trustMs: number;
}
const LATEST: Resource = { fetchedKey: "rate_fetched_at", validKey: "rate_valid_till", trustMs: 24 * HOUR_MS };
const HISTORY: Resource = { fetchedKey: "history_fetched_at", validKey: "history_valid_till", trustMs: 48 * HOUR_MS };

type Answer = Pick<Response, "ok" | "json"> & {
  status?: number;
  headers?: { get(name: string): string | null };
};

export interface RefreshContext {
  db: Db;
  fetch: (url: string, init: { signal: AbortSignal }) => Promise<Answer>;
  /** The current time as an ISO string. */
  now: () => string;
  /** The rate server, without a trailing path. */
  url: string;
}

function readInstant(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const date = INSTANT.exec(value)?.[1];
  if (!date || !isRealDate(date)) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : time;
}

function readPrice(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;
}

/** The server's answer, or null if any part of it can't be trusted. */
function readRate(body: unknown, now: string): StoredRate | null {
  const rate = (body as { rate?: Record<string, unknown> } | null)?.rate;
  if (!rate || typeof rate.id !== "string" || rate.id === "") return null;
  const pricePaisePerGram = readPrice(rate.pricePaisePerGram);
  const time = readInstant(rate.asOf);
  if (pricePaisePerGram === null || time === null || time - Date.parse(now) > CLOCK_SKEW_MS) return null;
  // One spelling for every stored time, so that they sort as text.
  return { id: rate.id, pricePaisePerGram, asOf: new Date(time).toISOString() };
}

type Day = typeof dailyRates.$inferInsert;

/** Every day in the answer, or null if any of them can't be trusted. */
function readDays(body: unknown, today: string): Day[] | null {
  const days = (body as { days?: unknown } | null)?.days;
  if (!Array.isArray(days) || days.length > FULL_HISTORY) return null;
  const read: Day[] = [];
  for (const day of days as (Record<string, unknown> | null)[]) {
    const pricePaisePerGram = readPrice(day?.pricePaisePerGram);
    const date = day?.date;
    if (pricePaisePerGram === null || typeof date !== "string" || !isRealDate(date) || date >= today) return null;
    read.push({ date, pricePaisePerGram });
  }
  return read;
}

export function createRefresher({ db, fetch, now, url }: RefreshContext) {
  const base = `${url.replace(/\/+$/, "")}/api/v1/rates`;
  const time = () => Date.parse(now());

  async function isFresh({ fetchedKey, validKey }: Resource): Promise<boolean> {
    const rows = await db.select().from(appState).where(inArray(appState.key, [fetchedKey, validKey]));
    const at = (key: string) => Date.parse(rows.find((row) => row.key === key)?.value ?? "");
    // Before the last fetch means the phone's clock went back, so ask again. So does no fetch at all.
    if (!(time() >= at(fetchedKey))) return false;
    // An app updated from 0.1 has a last fetch and nothing else.
    const until = at(validKey);
    return time() < (Number.isNaN(until) ? at(fetchedKey) + FRESH_MS : until);
  }

  async function markFetched({ fetchedKey, validKey, trustMs }: Resource, at: string, validTill: unknown) {
    const start = Date.parse(at);
    const said = readInstant(validTill);
    const until = said !== null && said > start && said <= start + trustMs ? said : start + FRESH_MS;
    await db
      .insert(appState)
      .values([
        { key: fetchedKey, value: at },
        { key: validKey, value: new Date(until).toISOString() },
      ])
      .onConflictDoUpdate({ target: appState.key, set: { value: sql`excluded.value` } });
  }

  /** One address on the server, with its own waits after a failure. */
  function createAsker(path: () => string, save: (body: unknown, at: string) => Promise<RefreshOutcome>) {
    let inFlight: Promise<RefreshOutcome> | null = null;
    let lastTry = Number.NEGATIVE_INFINITY;
    let failed = false;
    let blockedUntil = Number.NEGATIVE_INFINITY;

    async function request(): Promise<RefreshOutcome> {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const response = await fetch(base + path(), { signal: controller.signal });
        if (response.status === 429) {
          const seconds = Number(response.headers?.get("Retry-After") ?? "");
          const wait = seconds > 0 ? Math.min(seconds * SECOND_MS, LONGEST_WAIT_MS) : MINUTE_MS;
          blockedUntil = time() + wait;
          return "failed";
        }
        if (!response.ok) return "failed";
        return await save(await response.json(), now());
      } catch {
        // Offline is ordinary. What is stored stays.
        return "failed";
      } finally {
        clearTimeout(timer);
      }
    }

    return async function ask(forced: boolean): Promise<RefreshOutcome> {
      if (inFlight) return inFlight;
      const at = time();
      // A clock that went back must not leave a wait that never ends.
      const since = at < lastTry ? Number.POSITIVE_INFINITY : at - lastTry;
      if (at < blockedUntil && blockedUntil - at <= LONGEST_WAIT_MS) return "failed";
      if (failed && since < (forced ? BETWEEN_TRIES_MS : AFTER_FAILURE_MS)) return "failed";
      lastTry = at;
      inFlight = request().finally(() => {
        inFlight = null;
      });
      const outcome = await inFlight;
      failed = outcome === "failed";
      return outcome;
    };
  }

  const askLatest = createAsker(
    () => "/latest",
    async (body, at) => {
      const rate = readRate(body, at);
      if (!rate) return "failed";
      return transaction(db, async () => {
        const found = await db.select({ id: goldRates.id }).from(goldRates).where(eq(goldRates.id, rate.id));
        if (found.length === 0) await db.insert(goldRates).values({ ...rate, createdAt: at });
        await markFetched(LATEST, at, (body as { rate: { validTill?: unknown } }).rate.validTill);
        return found.length === 0 ? "updated" : "unchanged";
      });
    },
  );

  let historyDays = FULL_HISTORY;
  const askHistory = createAsker(
    () => `/history?days=${historyDays}`,
    async (body, at) => {
      const days = readDays(body, indiaDate(at));
      if (!days) return "failed";
      return transaction(db, async () => {
        if (days.length > 0) {
          await db
            .insert(dailyRates)
            .values(days)
            .onConflictDoUpdate({
              target: dailyRates.date,
              set: { pricePaisePerGram: sql`excluded.price_paise_per_gram` },
            });
        }
        await markFetched(HISTORY, at, (body as { validTill?: unknown }).validTill);
        return days.length > 0 ? "updated" : "unchanged";
      });
    },
  );

  return {
    async refreshRate(options?: { force?: boolean }): Promise<RefreshOutcome> {
      try {
        // Even when forced: the server has nothing newer until then.
        if (await isFresh(LATEST)) return "skipped";
        return await askLatest(options?.force ?? false);
      } catch {
        return "failed";
      }
    },

    /** Finished days never change, so this asks only when one is missing. */
    async refreshHistory(): Promise<RefreshOutcome> {
      try {
        const newest = await db.select().from(dailyRates).orderBy(desc(dailyRates.date)).limit(1);
        const age = newest[0] ? daysBetween(newest[0].date, indiaDate(now())) : FULL_HISTORY;
        if (age <= 1 || (await isFresh(HISTORY))) return "skipped";
        historyDays = age <= SHORT_HISTORY ? SHORT_HISTORY : FULL_HISTORY;
        return await askHistory(false);
      } catch {
        return "failed";
      }
    },
  };
}
