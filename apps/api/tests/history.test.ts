import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getHistory } from "../src/history";
import worker, { app } from "../src/index";
import { updateRate } from "../src/rate";
import { JOB_MINUTES, validTillDay, validTillRun } from "../src/schedule";
import wranglerConfig from "../wrangler.jsonc?raw";
import { answers, CONFIG, memoryKv, memoryStore, NOW, saved, validQuote } from "./helpers";

const env = (kv: KVNamespace, extra: Record<string, unknown> = {}) => ({
  GOLD_DUTY_BP: "1500",
  RATE_PROVIDER: "gold-api",
  RATES: kv,
  ...extra,
});

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function run(store: ReturnType<typeof memoryStore>, now: string, updatedAt: string, price = 340000) {
  const fetch = answers(validQuote({ price, updatedAt }));
  return updateRate({ config: CONFIG, now: new Date(now), fetch, store });
}

describe("the day's price", () => {
  test("is the last one of each day in India", async () => {
    const store = memoryStore();
    await run(store, "2026-12-25T06:00:00Z", "2026-12-25T05:59:50Z");
    expect(store.days).toEqual({ "2026-12-25": 1255837 });
    await run(store, "2026-12-25T06:15:00Z", "2026-12-25T06:14:50Z", 341000);
    expect(store.days).toEqual({ "2026-12-25": 1259531 });
    // The run at midnight in India still belongs to the day its price is from.
    await run(store, "2026-12-25T18:30:05Z", "2026-12-25T18:29:50Z", 340000);
    expect(store.days).toEqual({ "2026-12-25": 1255837 });
    await run(store, "2026-12-25T18:45:00Z", "2026-12-25T18:44:50Z", 341000);
    expect(store.days).toEqual({ "2026-12-25": 1255837, "2026-12-26": 1259531 });
  });

  test("isn't written again when it hasn't changed", async () => {
    const store = memoryStore();
    const save = vi.spyOn(store, "saveDays");
    await run(store, "2026-12-25T06:00:00Z", "2026-12-25T05:59:50Z");
    await run(store, "2026-12-25T06:15:00Z", "2026-12-25T06:14:50Z");
    expect(save).toHaveBeenCalledTimes(1);
  });

  test.each([
    ["failed", validQuote({ symbol: "XAG" })],
    ["refused", validQuote({ price: 900000 })],
    ["kept", validQuote({ updatedAt: "2026-12-25T06:45:00Z" })],
  ])("a run that is %s changes nothing", async (outcome, quote) => {
    const days = { "2026-12-24": 1250000 };
    const store = memoryStore(await saved({ asOf: "2026-12-25T07:14:00.000Z" }), days);
    expect(await updateRate({ config: CONFIG, now: NOW, fetch: answers(quote), store })).toBe(outcome);
    expect(store.days).toEqual(days);
  });

  test("an unreadable history is never written over, and the latest rate still saves", async () => {
    const { kv, data } = memoryKv({ "daily-rates": "{broken" });
    vi.stubGlobal("fetch", answers(validQuote({ updatedAt: new Date().toISOString() })));
    await worker.scheduled({} as ScheduledController, env(kv));
    expect(data.get("daily-rates")).toBe("{broken");
    expect(data.has("latest-rate")).toBe(true);
    expect((await app.request("/api/v1/rates/history", undefined, env(kv))).status).toBe(500);
  });
});

describe("history", () => {
  const days = { "2026-12-25": 5, "2026-12-24": 4, "2026-12-22": 2, "2026-11-25": 1, "2026-11-24": 9 };
  const ask = (raw?: string, now = NOW) => getHistory({ config: CONFIG, now, store: memoryStore(null, days) }, raw);

  test("gives finished days, newest first, and leaves gaps out", async () => {
    expect(await ask("3")).toEqual({
      status: 200,
      body: {
        days: [
          { date: "2026-12-24", pricePaisePerGram: 4 },
          { date: "2026-12-22", pricePaisePerGram: 2 },
        ],
        validTill: "2026-12-25T18:32:00.000Z",
      },
    });
  });

  test("is 30 days when not told", async () => {
    const result = await ask();
    expect(result.status === 200 && result.body.days.map((day) => day.date)).toEqual([
      "2026-12-24",
      "2026-12-22",
      "2026-11-25",
    ]);
  });

  test("a day is finished two minutes after midnight in India", async () => {
    const newest = async (now: string) => {
      const result = await ask("5", new Date(now));
      return result.status === 200 && result.body.days[0]?.date;
    };
    expect(await newest("2026-12-25T18:31:59.999Z")).toBe("2026-12-24");
    expect(await newest("2026-12-25T18:32:00.000Z")).toBe("2026-12-25");
  });

  test.each(["", "0", "401", "-1", "1.5", "abc", "1000", " 5"])("days=%j is 422", async (raw) => {
    expect(await ask(raw)).toEqual({ status: 422, body: { errors: { days: ["is invalid"] } } });
  });

  test("accepts 1 and 400", async () => {
    expect((await ask("1")).status).toBe(200);
    expect((await ask("400")).status).toBe(200);
  });

  test("is empty before the first finished day", async () => {
    const { kv } = memoryKv();
    const response = await app.request("/api/v1/rates/history?days=7", undefined, env(kv));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ days: [] });
  });

  test("the fixture makes up every day", async () => {
    const config = { ...CONFIG, rateProvider: "fixture" };
    const result = await getHistory({ config, now: NOW, store: memoryStore() }, "2");
    expect(result).toMatchObject({
      body: {
        days: [
          { date: "2026-12-24", pricePaisePerGram: 1000000 },
          { date: "2026-12-23", pricePaisePerGram: 1000000 },
        ],
      },
    });
  });
});

describe("validTill", () => {
  test.each([
    ["2026-12-25T07:01:59.999Z", "2026-12-25T07:02:00.000Z"],
    ["2026-12-25T07:02:00.000Z", "2026-12-25T07:17:00.000Z"],
    ["2026-12-25T07:15:00.000Z", "2026-12-25T07:17:00.000Z"],
    ["2026-12-25T23:59:00.000Z", "2026-12-26T00:02:00.000Z"],
  ])("a rate asked for at %s holds till %s", (now, till) => {
    expect(validTillRun(new Date(now))).toBe(till);
  });

  test.each([
    ["2026-12-25T18:31:59.999Z", "2026-12-25T18:32:00.000Z"],
    ["2026-12-25T18:32:00.000Z", "2026-12-26T18:32:00.000Z"],
  ])("a history asked for at %s holds till %s", (now, till) => {
    expect(validTillDay(new Date(now))).toBe(till);
  });

  test("matches the schedule the job is deployed with", () => {
    expect(wranglerConfig).toContain(`"crons": ["*/${JOB_MINUTES} * * * *"]`);
  });
});

describe("the limit", () => {
  const headers = { "CF-Connecting-IP": "203.0.113.7" };

  test("answers 429 with a time to wait, and counts each route apart", async () => {
    const { kv } = memoryKv();
    const limit = vi.fn(async (_options: { key: string }) => ({ success: false }));
    const response = await app.request("/api/v1/rates/latest", { headers }, env(kv, { RATE_LIMIT: { limit } }));
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ errors: { requests: ["are too many"] } });
    await app.request("/api/v1/rates/history?days=5", { headers }, env(kv, { RATE_LIMIT: { limit } }));
    expect(limit.mock.calls.map(([options]) => options.key)).toEqual([
      "/api/v1/rates/latest|203.0.113.7",
      "/api/v1/rates/history|203.0.113.7",
    ]);
  });

  test("a broken limiter lets the request through, and its log has no address", async () => {
    const { kv } = memoryKv();
    const limit = () => Promise.reject(new Error("203.0.113.7"));
    const response = await app.request("/api/v1/rates/history", { headers }, env(kv, { RATE_LIMIT: { limit } }));
    expect(response.status).toBe(200);
    expect(console.error).toHaveBeenCalledExactlyOnceWith("the rate limiter failed");
  });

  test("health isn't limited", async () => {
    const { kv } = memoryKv();
    const limit = vi.fn(async () => ({ success: false }));
    expect((await app.request("/api/health", { headers }, env(kv, { RATE_LIMIT: { limit } }))).status).toBe(503);
    expect(limit).not.toHaveBeenCalled();
  });
});
