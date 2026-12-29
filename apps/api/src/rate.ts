import type { RateStore, StoredRate } from "./store";

const GRAMS_PER_TROY_OUNCE = 31.1034768;
const GOLD_API_URL = "https://api.gold-api.com/price/XAU/INR";
const PROVIDER_TIMEOUT_MS = 10_000;
const FRESH_MS = 10 * 60 * 1000;
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;
const STALE_MS = 72 * 60 * 60 * 1000;
const MAX_AGE_MS = 60 * 60 * 1000;
const MAX_FUTURE_MS = 5 * 60 * 1000;
const MIN_RUPEES_PER_OUNCE = 100_000;
const MAX_RUPEES_PER_OUNCE = 2_000_000;

/** Paise per gram of 999 gold. */
export function ratePerGram(rupeesPerOunce: number, dutyBp: number): number {
  return Math.round((rupeesPerOunce / GRAMS_PER_TROY_OUNCE) * 0.999 * (1 + dutyBp / 10000) * 100);
}

export type RateConfig = {
  goldDutyBp: string | undefined;
  rateProvider: string | undefined;
};

export type RateFetch = (
  input: string,
  init?: { signal?: AbortSignal },
) => Promise<Response>;

export type PublicRate = {
  id: string;
  fineness: 999;
  pricePaisePerGram: number;
  asOf: string;
  source: "scheduled";
  stale: boolean;
};

export type LatestRateResult =
  | { status: 200; body: { rate: PublicRate } }
  | { status: 500; body: { errors: { server: ["had a problem"] } } }
  | { status: 503; body: { errors: { rate: ["is not available"] } } };

export type LatestRateParams = {
  config: RateConfig;
  now: Date;
  fetch: RateFetch;
  store: RateStore;
};

const SERVER_ERROR: LatestRateResult = {
  status: 500,
  body: { errors: { server: ["had a problem"] } },
};

const UNAVAILABLE: LatestRateResult = {
  status: 503,
  body: { errors: { rate: ["is not available"] } },
};

export async function rateId(asOf: string, price: number): Promise<string> {
  const bytes = new TextEncoder().encode(`${asOf}|${price}`);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = Array.from(digest.slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function parseDutyBp(raw: string | undefined): number | null {
  if (raw === undefined || !/^\d+$/.test(raw)) {
    return null;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 5000) {
    return null;
  }
  return value;
}

function cacheKey(dutyBp: number): string {
  return `https://tola-api.internal/rates/latest?duty=${dutyBp}`;
}

function isStale(asOf: string, now: Date): boolean {
  return now.getTime() - Date.parse(asOf) > STALE_MS;
}

function toPublic(stored: StoredRate, now: Date): PublicRate {
  return {
    id: stored.id,
    fineness: 999,
    pricePaisePerGram: stored.pricePaisePerGram,
    asOf: stored.asOf,
    source: "scheduled",
    stale: isStale(stored.asOf, now),
  };
}

function hourFloorIso(now: Date): string {
  const floored = new Date(now.getTime());
  floored.setUTCMinutes(0, 0, 0);
  return floored.toISOString();
}

type GoldApiQuote = { price: number; asOf: string };
type GoldApiRead = { ok: true; quote: GoldApiQuote } | { ok: false; reason: string };

function readGoldApiBody(body: unknown, now: Date): GoldApiRead {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, reason: "body is not an object" };
  }
  const row = body as Record<string, unknown>;
  if (row.symbol !== "XAU") {
    return { ok: false, reason: "symbol is not XAU" };
  }
  if (row.currency !== "INR") {
    return { ok: false, reason: "currency is not INR" };
  }
  if (typeof row.price !== "number" || !Number.isFinite(row.price)) {
    return { ok: false, reason: "price is not a finite number" };
  }
  if (row.price < MIN_RUPEES_PER_OUNCE || row.price > MAX_RUPEES_PER_OUNCE) {
    return { ok: false, reason: "price out of range" };
  }
  if (typeof row.updatedAt !== "string") {
    return { ok: false, reason: "updatedAt is missing" };
  }
  const updatedMs = Date.parse(row.updatedAt);
  if (Number.isNaN(updatedMs)) {
    return { ok: false, reason: "updatedAt is invalid" };
  }
  if (now.getTime() - updatedMs > MAX_AGE_MS) {
    return { ok: false, reason: "updatedAt too old" };
  }
  if (updatedMs - now.getTime() > MAX_FUTURE_MS) {
    return { ok: false, reason: "updatedAt too far in the future" };
  }
  return { ok: true, quote: { price: row.price, asOf: new Date(updatedMs).toISOString() } };
}

function isTimeout(error: unknown, signal: AbortSignal): boolean {
  if (signal.aborted) {
    return true;
  }
  return error instanceof Error && error.name === "AbortError";
}

async function fetchGoldApi(fetchFn: RateFetch, now: Date): Promise<GoldApiRead> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    const response = await fetchFn(GOLD_API_URL, { signal: controller.signal });
    if (!response.ok) {
      return { ok: false, reason: `status ${response.status}` };
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      return { ok: false, reason: "not JSON" };
    }
    return readGoldApiBody(body, now);
  } catch (error) {
    if (isTimeout(error, controller.signal)) {
      return { ok: false, reason: "timed out" };
    }
    return { ok: false, reason: "network error" };
  } finally {
    clearTimeout(timer);
  }
}

function logGoldApiFailure(reason: string, keptServed: boolean): void {
  console.error(`gold-api failed: ${reason}; kept rate served: ${keptServed}`);
}

async function keptRate(store: RateStore, key: string, now: Date): Promise<StoredRate | null> {
  const stored = await store.match(key);
  if (stored === null) {
    return null;
  }
  const fetchedMs = Date.parse(stored.fetchedAt);
  if (Number.isNaN(fetchedMs) || now.getTime() - fetchedMs > KEEP_MS) {
    return null;
  }
  return stored;
}

export async function getLatestRate(params: LatestRateParams): Promise<LatestRateResult> {
  const dutyBp = parseDutyBp(params.config.goldDutyBp);
  if (dutyBp === null) {
    console.error("GOLD_DUTY_BP is missing or is not a whole number from 0 to 5000");
    return SERVER_ERROR;
  }

  const provider = params.config.rateProvider;
  if (provider !== "gold-api" && provider !== "fixture") {
    console.error("RATE_PROVIDER is missing or is not gold-api or fixture");
    return SERVER_ERROR;
  }

  if (provider === "fixture") {
    const asOf = hourFloorIso(params.now);
    const pricePaisePerGram = 1_000_000;
    const id = await rateId(asOf, pricePaisePerGram);
    return {
      status: 200,
      body: {
        rate: {
          id,
          fineness: 999,
          pricePaisePerGram,
          asOf,
          source: "scheduled",
          stale: isStale(asOf, params.now),
        },
      },
    };
  }

  const key = cacheKey(dutyBp);
  const kept = await keptRate(params.store, key, params.now);
  if (kept !== null && params.now.getTime() - Date.parse(kept.fetchedAt) < FRESH_MS) {
    return { status: 200, body: { rate: toPublic(kept, params.now) } };
  }

  const fetched = await fetchGoldApi(params.fetch, params.now);
  if (!fetched.ok) {
    const keptServed = kept !== null;
    logGoldApiFailure(fetched.reason, keptServed);
    if (kept !== null) {
      return { status: 200, body: { rate: toPublic(kept, params.now) } };
    }
    return UNAVAILABLE;
  }

  const quote = fetched.quote;
  const pricePaisePerGram = ratePerGram(quote.price, dutyBp);
  const stored: StoredRate = {
    id: await rateId(quote.asOf, pricePaisePerGram),
    fineness: 999,
    pricePaisePerGram,
    asOf: quote.asOf,
    source: "scheduled",
    fetchedAt: params.now.toISOString(),
  };
  await params.store.put(key, stored);
  return { status: 200, body: { rate: toPublic(stored, params.now) } };
}
