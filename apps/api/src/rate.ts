import { divRoundHalfUp } from "@tola/core";

import { recordDay } from "./history";
import { validTillRun } from "./schedule";
import type { RateStore, StoredRate } from "./store";

// 31.1034768 grams, times 10,000,000.
const SCALED_GRAMS_PER_TROY_OUNCE = 311_034_768n;
const GRAMS_SCALE = 10_000_000n;
const MICROS_PER_RUPEE = 1_000_000n;
const GOLD_API_URL = "https://api.gold-api.com/price/XAU/INR";
const PROVIDER_TIMEOUT_MS = 10_000;
const STALE_MS = 72 * 60 * 60 * 1000;
const UNHEALTHY_MS = 6 * 60 * 60 * 1000;
const MAX_AGE_MS = 60 * 60 * 1000;
const MAX_FUTURE_MS = 5 * 60 * 1000;
// Gold was about 330,000 in December 2026. This is the only check on the first rate, so widen it if gold gets near.
const MIN_RUPEES_PER_OUNCE = 200_000;
const MAX_RUPEES_PER_OUNCE = 1_000_000;
/** ₹10,000 a gram, for local work. */
export const FIXTURE_PRICE = 1_000_000;

/** The feed's price to the nearest millionth of a rupee, as a whole number. */
export function toMicroRupees(rupees: number): bigint {
  // toFixed writes the digits out, so no decimal is ever multiplied.
  return BigInt(rupees.toFixed(6).replace(".", ""));
}

/** Paise per gram of 999 gold. Integers throughout, rounded once at the end. */
export function ratePerGram(microRupeesPerOunce: bigint, dutyBps: number): number {
  const paise = microRupeesPerOunce * 100n * 999n * BigInt(10_000 + dutyBps) * GRAMS_SCALE;
  const divisor = MICROS_PER_RUPEE * 1000n * 10_000n * SCALED_GRAMS_PER_TROY_OUNCE;
  return Number(divRoundHalfUp(paise, divisor));
}

export type RateConfig = {
  goldDutyBps: string | undefined;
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
  /** When the next rate should be ready. Asking sooner gives the same answer. */
  validTill: string;
};

export type ServerError = { status: 500; body: { errors: { server: ["had a problem"] } } };

export type LatestRateResult =
  | { status: 200; body: { rate: PublicRate } }
  | ServerError
  | { status: 503; body: { errors: { rate: ["is not available"] } } };

export type ReadParams = {
  config: RateConfig;
  now: Date;
  store: RateStore;
};

export type UpdateParams = ReadParams & { fetch: RateFetch };

export type UpdateOutcome =
  | "saved"
  | "kept" // the feed answered with an older price than the saved one
  | "failed" // the price couldn't be fetched, or a setting is wrong
  | "refused" // too far from the saved rate
  | "skipped"; // the fixture needs no storage

export const SERVER_ERROR: ServerError = {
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

function parseDutyBps(raw: string | undefined): number | null {
  if (raw === undefined || !/^\d+$/.test(raw)) {
    return null;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 5000) {
    return null;
  }
  return value;
}

type Settings = { dutyBps: number; provider: "gold-api" | "fixture" };

export function readSettings(config: RateConfig): Settings | null {
  const dutyBps = parseDutyBps(config.goldDutyBps);
  if (dutyBps === null) {
    console.error("GOLD_DUTY_BP is missing or is not a whole number from 0 to 5000");
    return null;
  }
  const provider = config.rateProvider;
  if (provider !== "gold-api" && provider !== "fixture") {
    console.error("RATE_PROVIDER is missing or is not gold-api or fixture");
    return null;
  }
  return { dutyBps, provider };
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
    validTill: validTillRun(now),
  };
}

function hourFloorIso(now: Date): string {
  const floored = new Date(now.getTime());
  floored.setUTCMinutes(0, 0, 0);
  return floored.toISOString();
}

type GoldApiQuote = { microRupeesPerOunce: bigint; asOf: string };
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
  return {
    ok: true,
    quote: { microRupeesPerOunce: toMicroRupees(row.price), asOf: new Date(updatedMs).toISOString() },
  };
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

async function fixtureRate(now: Date): Promise<PublicRate> {
  const asOf = hourFloorIso(now);
  const id = await rateId(asOf, FIXTURE_PRICE);
  return {
    id,
    fineness: 999,
    pricePaisePerGram: FIXTURE_PRICE,
    asOf,
    source: "scheduled",
    stale: false,
    validTill: validTillRun(now),
  };
}

/** More than 20% either way. */
function isFarFrom(saved: number, next: number): boolean {
  return Math.abs(next - saved) * 5 > saved;
}

/** The job: fetches the world price and saves the rate. A run that fails leaves the saved rate alone. */
export async function updateRate({ config, now, fetch, store }: UpdateParams): Promise<UpdateOutcome> {
  const settings = readSettings(config);
  if (settings === null) {
    return "failed";
  }
  if (settings.provider === "fixture") {
    return "skipped";
  }

  const fetched = await fetchGoldApi(fetch, now);
  if (!fetched.ok) {
    console.error(`gold-api failed: ${fetched.reason}`);
    return "failed";
  }

  const { microRupeesPerOunce, asOf } = fetched.quote;
  const pricePaisePerGram = ratePerGram(microRupeesPerOunce, settings.dutyBps);
  const saved = await store.read();
  // After 72 hours without a good run the saved rate is too old to judge a new one by.
  const trusted = saved !== null && now.getTime() - Date.parse(saved.fetchedAt) <= STALE_MS;
  if (trusted && isFarFrom(saved.pricePaisePerGram, pricePaisePerGram)) {
    console.error(
      `rate refused: ${pricePaisePerGram} is more than 20% from the saved ${saved.pricePaisePerGram}. ` +
        "If it's right, delete the saved rate.",
    );
    return "refused";
  }
  if (saved !== null && Date.parse(saved.asOf) > Date.parse(asOf)) {
    // The run still worked, which is what health needs to know.
    await store.save({ ...saved, fetchedAt: now.toISOString() });
    return "kept";
  }

  await store.save({
    id: await rateId(asOf, pricePaisePerGram),
    fineness: 999,
    pricePaisePerGram,
    asOf,
    source: "scheduled",
    fetchedAt: now.toISOString(),
  });
  // After the latest rate, so that trouble with the history never holds it back.
  await recordDay(store, asOf, pricePaisePerGram);
  return "saved";
}

export async function getLatestRate({ config, now, store }: ReadParams): Promise<LatestRateResult> {
  const settings = readSettings(config);
  if (settings === null) {
    return SERVER_ERROR;
  }
  if (settings.provider === "fixture") {
    return { status: 200, body: { rate: await fixtureRate(now) } };
  }
  const saved = await store.read();
  return saved === null ? UNAVAILABLE : { status: 200, body: { rate: toPublic(saved, now) } };
}

/** False when the job hasn't saved a rate for six hours, or a setting is wrong. */
export async function isHealthy({ config, now, store }: ReadParams): Promise<boolean> {
  const settings = readSettings(config);
  if (settings === null) {
    return false;
  }
  if (settings.provider === "fixture") {
    return true;
  }
  const saved = await store.read();
  return saved !== null && now.getTime() - Date.parse(saved.fetchedAt) <= UNHEALTHY_MS;
}
