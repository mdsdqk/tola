import { isRealDate } from "@tola/core";

export type StoredRate = {
  id: string;
  fineness: 999;
  pricePaisePerGram: number;
  asOf: string;
  source: "scheduled";
  /** When the job saved it, which is what health looks at. */
  fetchedAt: string;
};

/** The last price of each day in India, in paise per gram, by date. */
export type DailyPrices = Record<string, number>;

/** The latest rate, and one price for each day. A failed read or save throws. */
export interface RateStore {
  read(): Promise<StoredRate | null>;
  save(rate: StoredRate): Promise<void>;
  /** Empty before the first day, and null when what's saved can't be read. */
  readDays(): Promise<DailyPrices | null>;
  saveDays(days: DailyPrices): Promise<void>;
}

const LATEST_KEY = "latest-rate";
const DAYS_KEY = "daily-rates";

function isPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isStoredRate(value: unknown): value is StoredRate {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    row.fineness === 999 &&
    isPrice(row.pricePaisePerGram) &&
    typeof row.asOf === "string" &&
    !Number.isNaN(Date.parse(row.asOf)) &&
    row.source === "scheduled" &&
    typeof row.fetchedAt === "string" &&
    !Number.isNaN(Date.parse(row.fetchedAt))
  );
}

function isDailyPrices(value: unknown): value is DailyPrices {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.entries(value).every(([date, price]) => isRealDate(date) && isPrice(price))
  );
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function createKvStore(kv: KVNamespace): RateStore {
  return {
    async read() {
      const text = await kv.get(LATEST_KEY);
      if (text === null) {
        return null;
      }
      const value = parse(text);
      if (!isStoredRate(value)) {
        // Counts as no rate, so the next run of the job replaces it.
        console.error("the saved rate can't be read");
        return null;
      }
      return value;
    },
    async save(rate) {
      await kv.put(LATEST_KEY, JSON.stringify(rate));
    },
    async readDays() {
      const text = await kv.get(DAYS_KEY);
      if (text === null) {
        return {};
      }
      const value = parse(text);
      if (!isDailyPrices(value)) {
        console.error("the daily prices can't be read");
        return null;
      }
      return value;
    },
    async saveDays(days) {
      await kv.put(DAYS_KEY, JSON.stringify(days));
    },
  };
}
