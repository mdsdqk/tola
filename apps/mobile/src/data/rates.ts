import { isRealDate } from "@tola/core";
import { eq } from "drizzle-orm";

import { appState, goldRates } from "./schema";
import type { RefreshOutcome, StoredRate } from "./types";
import { transaction, type Db } from "./write";

const LAST_FETCH_KEY = "rate_fetched_at";
const FRESH_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 10_000;
const CLOCK_SKEW_MS = 5 * 60 * 1000;
// A zone is required: without one the time would be read as the phone's local time.
const INSTANT = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

export interface RefreshContext {
  db: Db;
  fetch: (url: string, init: { signal: AbortSignal }) => Promise<Pick<Response, "ok" | "json">>;
  /** The current time as an ISO string. */
  now: () => string;
  /** The rate server, without a trailing path. */
  url: string;
}

/** The server's answer, or null if any part of it can't be trusted. */
function readRate(body: unknown, now: string): StoredRate | null {
  const rate = (body as { rate?: Record<string, unknown> } | null)?.rate;
  if (!rate) return null;
  const { id, pricePaisePerGram, asOf } = rate;
  if (typeof id !== "string" || id === "") return null;
  if (typeof pricePaisePerGram !== "number") return null;
  if (!Number.isSafeInteger(pricePaisePerGram) || pricePaisePerGram <= 0) return null;
  if (typeof asOf !== "string") return null;
  const date = INSTANT.exec(asOf)?.[1];
  if (!date || !isRealDate(date)) return null;
  const time = Date.parse(asOf);
  if (Number.isNaN(time) || time - Date.parse(now) > CLOCK_SKEW_MS) return null;
  // One spelling for every stored time, so that they sort as text.
  return { id, pricePaisePerGram, asOf: new Date(time).toISOString() };
}

export function createRefresher({ db, fetch, now, url }: RefreshContext) {
  let inFlight: Promise<RefreshOutcome> | null = null;

  async function fetchAndStore(): Promise<RefreshOutcome> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(`${url.replace(/\/+$/, "")}/api/v1/rates/latest`, {
        signal: controller.signal,
      });
      if (!response.ok) return "failed";
      const at = now();
      const rate = readRate(await response.json(), at);
      if (!rate) return "failed";

      return await transaction(db, async () => {
        const found = await db.select({ id: goldRates.id }).from(goldRates).where(eq(goldRates.id, rate.id));
        if (found.length === 0) await db.insert(goldRates).values({ ...rate, createdAt: at });
        await db
          .insert(appState)
          .values({ key: LAST_FETCH_KEY, value: at })
          .onConflictDoUpdate({ target: appState.key, set: { value: at } });
        return found.length === 0 ? "updated" : "unchanged";
      });
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchedRecently(): Promise<boolean> {
    const rows = await db.select().from(appState).where(eq(appState.key, LAST_FETCH_KEY));
    if (!rows[0]) return false;
    const age = Date.parse(now()) - Date.parse(rows[0].value);
    // A negative age means the phone's clock went back, so ask again.
    return age >= 0 && age < FRESH_MS;
  }

  return async function refreshRate(options?: { force?: boolean }): Promise<RefreshOutcome> {
    try {
      if (!options?.force && (await fetchedRecently())) return "skipped";
      inFlight ??= fetchAndStore().finally(() => {
        inFlight = null;
      });
      return await inFlight;
    } catch {
      // Offline is ordinary. The last rate stays.
      return "failed";
    }
  };
}
