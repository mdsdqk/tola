import { rateId, type RateFetch } from "../src/rate";
import type { DailyPrices, RateStore, StoredRate } from "../src/store";

export const NOW = new Date("2026-12-25T07:18:00.000Z");
export const CONFIG = { goldDutyBps: "1500", rateProvider: "gold-api" };

export function memoryStore(
  initial: StoredRate | null = null,
  days: DailyPrices | null = {},
): RateStore & { rate: StoredRate | null; days: DailyPrices | null } {
  return {
    rate: initial,
    days,
    async read() {
      return this.rate;
    },
    async save(rate) {
      this.rate = rate;
    },
    async readDays() {
      return this.days;
    },
    async saveDays(next) {
      this.days = next;
    },
  };
}

/** Only what the server uses of KV. */
export function memoryKv(initial: Record<string, string> = {}): { kv: KVNamespace; data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  const kv = {
    get: async (key: string) => data.get(key) ?? null,
    put: async (key: string, value: string) => void data.set(key, value),
  };
  return { kv: kv as unknown as KVNamespace, data };
}

export function validQuote(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    symbol: "XAU",
    currency: "INR",
    price: 340000,
    updatedAt: "2026-12-25T06:50:00Z",
    ...overrides,
  };
}

/** Skips JSON, so that a value such as Infinity arrives as it is. */
export function answers(body: unknown, status = 200): RateFetch {
  return async () => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;
}

export async function saved(overrides: Partial<StoredRate> = {}): Promise<StoredRate> {
  const asOf = overrides.asOf ?? "2026-12-25T06:00:00.000Z";
  const pricePaisePerGram = overrides.pricePaisePerGram ?? 1_255_837;
  return {
    id: await rateId(asOf, pricePaisePerGram),
    fineness: 999,
    pricePaisePerGram,
    asOf,
    source: "scheduled",
    fetchedAt: "2026-12-25T07:15:00.000Z",
    ...overrides,
  };
}
