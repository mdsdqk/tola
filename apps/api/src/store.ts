export type StoredRate = {
  id: string;
  fineness: 999;
  pricePaisePerGram: number;
  asOf: string;
  source: "scheduled";
  /** When the job saved it, which is what health looks at. */
  fetchedAt: string;
};

/** Holds one rate: the latest. A failed read or save throws. */
export interface RateStore {
  read(): Promise<StoredRate | null>;
  save(rate: StoredRate): Promise<void>;
}

const KEY = "latest-rate";

function isStoredRate(value: unknown): value is StoredRate {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    row.fineness === 999 &&
    typeof row.pricePaisePerGram === "number" &&
    Number.isSafeInteger(row.pricePaisePerGram) &&
    row.pricePaisePerGram > 0 &&
    typeof row.asOf === "string" &&
    !Number.isNaN(Date.parse(row.asOf)) &&
    row.source === "scheduled" &&
    typeof row.fetchedAt === "string" &&
    !Number.isNaN(Date.parse(row.fetchedAt))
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
      const text = await kv.get(KEY);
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
      await kv.put(KEY, JSON.stringify(rate));
    },
  };
}
