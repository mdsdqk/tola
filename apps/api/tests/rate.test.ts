import { afterEach, describe, expect, test, vi } from "vitest";
import { getLatestRate, rateId, ratePerGram, type RateFetch } from "../src/rate";
import type { RateStore, StoredRate } from "../src/store";

const NOW = new Date("2026-12-25T07:18:00.000Z");
const DUTY = { goldDutyBp: "1500", rateProvider: "gold-api" };

function memoryStore(initial?: Record<string, StoredRate>): RateStore & { data: Map<string, StoredRate> } {
  const data = new Map(Object.entries(initial ?? {}));
  return {
    data,
    async match(key) {
      return data.get(key) ?? null;
    },
    async put(key, value) {
      data.set(key, value);
    },
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function parsedResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function failureLog(reason: string, keptServed: boolean): string {
  return `gold-api failed: ${reason}; kept rate served: ${keptServed}`;
}

function validQuote(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    symbol: "XAU",
    currency: "INR",
    price: 340000,
    updatedAt: "2026-12-25T06:50:00Z",
    ...overrides,
  };
}

function hangingFetch(): RateFetch {
  return (_input, init) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => {
        reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
      });
    });
}

const CACHE_KEY = "https://tola-api.internal/rates/latest?duty=1500";

async function kept(overrides: Partial<StoredRate> = {}): Promise<StoredRate> {
  const asOf = overrides.asOf ?? "2026-12-25T06:00:00.000Z";
  const pricePaisePerGram = overrides.pricePaisePerGram ?? 1_255_837;
  return {
    id: overrides.id ?? (await rateId(asOf, pricePaisePerGram)),
    fineness: 999,
    pricePaisePerGram,
    asOf,
    source: "scheduled",
    fetchedAt: overrides.fetchedAt ?? "2026-12-25T07:15:00.000Z",
  };
}

describe("ratePerGram", () => {
  test("340000 rupees at 1500 bps gives 1255837", () => {
    expect(ratePerGram(340000, 1500)).toBe(1255837);
  });

  test("340000 rupees at 600 bps gives 1157554", () => {
    expect(ratePerGram(340000, 600)).toBe(1157554);
  });
});

describe("gold-api rejections", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const cases: Array<[string, unknown, string]> = [
    ["wrong symbol", validQuote({ symbol: "XAG" }), "symbol is not XAU"],
    ["wrong currency", validQuote({ currency: "USD" }), "currency is not INR"],
    ["price not finite", validQuote({ price: Number.POSITIVE_INFINITY }), "price is not a finite number"],
    ["price not a number", validQuote({ price: "340000" }), "price is not a finite number"],
    ["price below 100000", validQuote({ price: 99999 }), "price out of range"],
    ["price above 2000000", validQuote({ price: 2000001 }), "price out of range"],
    ["updatedAt missing", validQuote({ updatedAt: undefined }), "updatedAt is missing"],
    ["updatedAt unparseable", validQuote({ updatedAt: "yesterday" }), "updatedAt is invalid"],
    ["updatedAt older than an hour", validQuote({ updatedAt: "2026-12-25T06:17:59.000Z" }), "updatedAt too old"],
    [
      "updatedAt over 5 minutes in the future",
      validQuote({ updatedAt: "2026-12-25T07:23:01.000Z" }),
      "updatedAt too far in the future",
    ],
    ["body is not an object", ["XAU"], "body is not an object"],
  ];

  test.each(cases)("%s", async (_name, body, reason) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetch = vi.fn<RateFetch>(async () => parsedResponse(body));
    const result = await getLatestRate({
      config: DUTY,
      now: NOW,
      fetch,
      store: memoryStore(),
    });
    expect(result).toEqual({
      status: 503,
      body: { errors: { rate: ["is not available"] } },
    });
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(failureLog(reason, false));
  });

  test("non-json body", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetch = vi.fn<RateFetch>(async () => new Response("nope", { status: 200 }));
    const result = await getLatestRate({
      config: DUTY,
      now: NOW,
      fetch,
      store: memoryStore(),
    });
    expect(result.status).toBe(503);
    expect(error).toHaveBeenCalledWith(failureLog("not JSON", false));
  });

  test("http error", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetch = vi.fn<RateFetch>(async () => jsonResponse(validQuote(), 502));
    const result = await getLatestRate({
      config: DUTY,
      now: NOW,
      fetch,
      store: memoryStore(),
    });
    expect(result.status).toBe(503);
    expect(error).toHaveBeenCalledWith(failureLog("status 502", false));
  });
});

test("timeout", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers();
  try {
    const pending = getLatestRate({
      config: DUTY,
      now: NOW,
      fetch: hangingFetch(),
      store: memoryStore(),
    });
    await vi.advanceTimersByTimeAsync(10_000);
    await expect(pending).resolves.toEqual({
      status: 503,
      body: { errors: { rate: ["is not available"] } },
    });
    expect(error).toHaveBeenCalledWith(failureLog("timed out", false));
  } finally {
    vi.useRealTimers();
    vi.restoreAllMocks();
  }
});

test("fresh cache hit makes no provider call", async () => {
  const stored = await kept({ fetchedAt: "2026-12-25T07:10:00.000Z" });
  const store = memoryStore({ [CACHE_KEY]: stored });
  const fetch = vi.fn<RateFetch>(async () => jsonResponse(validQuote()));
  const result = await getLatestRate({
    config: DUTY,
    now: NOW,
    fetch,
    store,
  });
  expect(fetch).not.toHaveBeenCalled();
  expect(result.status).toBe(200);
  if (result.status === 200) {
    expect(result.body.rate.id).toBe(stored.id);
    expect(result.body.rate.pricePaisePerGram).toBe(stored.pricePaisePerGram);
  }
});

test("expired cache with a failing provider returns the kept rate", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const stored = await kept({ fetchedAt: "2026-12-25T07:07:00.000Z" });
  const store = memoryStore({ [CACHE_KEY]: stored });
  const fetch = vi.fn<RateFetch>(async () => jsonResponse({ symbol: "XAG" }));
  const result = await getLatestRate({
    config: DUTY,
    now: NOW,
    fetch,
    store,
  });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(result.status).toBe(200);
  if (result.status === 200) {
    expect(result.body.rate.id).toBe(stored.id);
    expect(result.body.rate.asOf).toBe(stored.asOf);
  }
  expect(error).toHaveBeenCalledWith(failureLog("symbol is not XAU", true));
  vi.restoreAllMocks();
});

test("expired cache with a working provider updates it", async () => {
  const stored = await kept({ fetchedAt: "2026-12-25T07:07:00.000Z" });
  const store = memoryStore({ [CACHE_KEY]: stored });
  const fetch = vi.fn<RateFetch>(async () =>
    jsonResponse(validQuote({ price: 341000, updatedAt: "2026-12-25T07:00:00Z" })),
  );
  const result = await getLatestRate({
    config: DUTY,
    now: NOW,
    fetch,
    store,
  });
  expect(result.status).toBe(200);
  if (result.status === 200) {
    expect(result.body.rate.pricePaisePerGram).toBe(ratePerGram(341000, 1500));
    expect(result.body.rate.asOf).toBe("2026-12-25T07:00:00.000Z");
    expect(result.body.rate.id).not.toBe(stored.id);
  }
  const updated = store.data.get(CACHE_KEY);
  expect(updated?.fetchedAt).toBe(NOW.toISOString());
  expect(updated?.pricePaisePerGram).toBe(ratePerGram(341000, 1500));
});

test("nothing kept gives 503", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const fetch = vi.fn<RateFetch>(async () => {
    throw new Error("offline");
  });
  const result = await getLatestRate({
    config: DUTY,
    now: NOW,
    fetch,
    store: memoryStore(),
  });
  expect(result).toEqual({
    status: 503,
    body: { errors: { rate: ["is not available"] } },
  });
  expect(error).toHaveBeenCalledWith(failureLog("network error", false));
  vi.restoreAllMocks();
});

test("bad duty gives 500", async () => {
  const fetch = vi.fn<RateFetch>(async () => jsonResponse(validQuote()));
  const result = await getLatestRate({
    config: { goldDutyBp: "15.5", rateProvider: "gold-api" },
    now: NOW,
    fetch,
    store: memoryStore(),
  });
  expect(fetch).not.toHaveBeenCalled();
  expect(result).toEqual({
    status: 500,
    body: { errors: { server: ["had a problem"] } },
  });
});

test("the id is stable and shaped like a UUID", async () => {
  const asOf = "2026-12-25T06:50:00.000Z";
  const first = await rateId(asOf, 1255837);
  const second = await rateId(asOf, 1255837);
  expect(first).toBe(second);
  expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  expect(await rateId(asOf, 1255838)).not.toBe(first);
});
