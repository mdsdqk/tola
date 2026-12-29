export type StoredRate = {
  id: string;
  fineness: 999;
  pricePaisePerGram: number;
  asOf: string;
  source: "scheduled";
  fetchedAt: string;
};

export interface RateStore {
  match(key: string): Promise<StoredRate | null>;
  put(key: string, value: StoredRate): Promise<void>;
}

const KEEP_SECONDS = 7 * 24 * 60 * 60;

function isStoredRate(value: unknown): value is StoredRate {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    row.fineness === 999 &&
    typeof row.pricePaisePerGram === "number" &&
    Number.isInteger(row.pricePaisePerGram) &&
    typeof row.asOf === "string" &&
    row.source === "scheduled" &&
    typeof row.fetchedAt === "string"
  );
}

export function createCacheStore(): RateStore {
  return {
    async match(key) {
      try {
        const cached = await caches.default.match(key);
        if (cached === undefined) {
          return null;
        }
        const body: unknown = await cached.json();
        return isStoredRate(body) ? body : null;
      } catch (error) {
        // Local wrangler can refuse Cache API calls. A miss is enough; the request still runs.
        console.error("rate cache match failed", error);
        return null;
      }
    },
    async put(key, value) {
      try {
        await caches.default.put(
          key,
          new Response(JSON.stringify(value), {
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": `max-age=${KEEP_SECONDS}`,
            },
          }),
        );
      } catch (error) {
        console.error("rate cache put failed", error);
      }
    },
  };
}
