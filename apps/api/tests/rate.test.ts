import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from "vitest";
import {
  getLatestRate,
  isHealthy,
  rateId,
  ratePerGram,
  toMicroRupees,
  updateRate,
  type RateFetch,
} from "../src/rate";
import { answers, CONFIG, memoryStore, NOW, saved, validQuote } from "./helpers";

let error: MockInstance<typeof console.error>;

beforeEach(() => {
  error = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the formula", () => {
  test("the price becomes whole millionths of a rupee", () => {
    expect(toMicroRupees(340000)).toBe(340_000_000_000n);
    expect(toMicroRupees(337916.01326189097)).toBe(337_916_013_262n);
    expect(toMicroRupees(100000.1)).toBe(100_000_100_000n);
  });

  test.each([
    [340000, 1500, 1255837],
    [340000, 600, 1157554],
    [340000, 0, 1092032],
  ])("%d rupees at %d bps gives %d paise", (rupees, dutyBps, paise) => {
    expect(ratePerGram(toMicroRupees(rupees), dutyBps)).toBe(paise);
  });

  test("an exact half paisa rounds up", () => {
    // With no duty, 311034768 millionths come to exactly 999 paise, so half of that is 499.5.
    expect(ratePerGram(311_034_768n, 0)).toBe(999);
    expect(ratePerGram(311_034_768n / 2n, 0)).toBe(500);
    expect(ratePerGram(311_034_768n / 2n - 1n, 0)).toBe(499);
  });
});

describe("the job", () => {
  test("saves the rate", async () => {
    const store = memoryStore();
    const fetch = vi.fn<RateFetch>(answers(validQuote()));
    expect(await updateRate({ config: CONFIG, now: NOW, fetch, store })).toBe("saved");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(store.rate).toEqual({
      id: await rateId("2026-12-25T06:50:00.000Z", 1255837),
      fineness: 999,
      pricePaisePerGram: 1255837,
      asOf: "2026-12-25T06:50:00.000Z",
      source: "scheduled",
      fetchedAt: NOW.toISOString(),
    });
    expect(error).not.toHaveBeenCalled();
  });

  test("replaces an older rate", async () => {
    const store = memoryStore(await saved());
    await updateRate({ config: CONFIG, now: NOW, fetch: answers(validQuote({ price: 341000 })), store });
    expect(store.rate?.pricePaisePerGram).toBe(ratePerGram(toMicroRupees(341000), 1500));
  });

  test("the same price again still counts as a good run", async () => {
    const store = memoryStore();
    const fetch = answers(validQuote());
    await updateRate({ config: CONFIG, now: NOW, fetch, store });
    const id = store.rate?.id;
    const later = new Date("2026-12-25T07:33:00.000Z");
    expect(await updateRate({ config: CONFIG, now: later, fetch, store })).toBe("saved");
    expect(store.rate?.id).toBe(id);
    expect(store.rate?.fetchedAt).toBe(later.toISOString());
  });

  const rejected: Array<[string, RateFetch, string]> = [
    ["wrong symbol", answers(validQuote({ symbol: "XAG" })), "symbol is not XAU"],
    ["wrong currency", answers(validQuote({ currency: "USD" })), "currency is not INR"],
    ["price not finite", answers(validQuote({ price: Number.POSITIVE_INFINITY })), "price is not a finite number"],
    ["price not a number", answers(validQuote({ price: "340000" })), "price is not a finite number"],
    ["price below 200000", answers(validQuote({ price: 199999 })), "price out of range"],
    ["price above 1000000", answers(validQuote({ price: 1000001 })), "price out of range"],
    ["updatedAt missing", answers(validQuote({ updatedAt: undefined })), "updatedAt is missing"],
    ["updatedAt unparseable", answers(validQuote({ updatedAt: "yesterday" })), "updatedAt is invalid"],
    ["updatedAt over an hour old", answers(validQuote({ updatedAt: "2026-12-25T06:17:59.000Z" })), "updatedAt too old"],
    [
      "updatedAt over 5 minutes ahead",
      answers(validQuote({ updatedAt: "2026-12-25T07:23:01.000Z" })),
      "updatedAt too far in the future",
    ],
    ["body not an object", answers(["XAU"]), "body is not an object"],
    ["body not JSON", async () => new Response("nope"), "not JSON"],
    ["HTTP error", answers(validQuote(), 502), "status 502"],
    ["no network", () => Promise.reject(new Error("offline")), "network error"],
  ];

  test.each(rejected)("%s leaves the saved rate alone", async (_name, fetch, reason) => {
    const before = await saved();
    const store = memoryStore(before);
    expect(await updateRate({ config: CONFIG, now: NOW, fetch, store })).toBe("failed");
    expect(store.rate).toEqual(before);
    expect(error).toHaveBeenCalledExactlyOnceWith(`gold-api failed: ${reason}`);
  });

  test("gives up after ten seconds", async () => {
    vi.useFakeTimers();
    const fetch: RateFetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      });
    const pending = updateRate({ config: CONFIG, now: NOW, fetch, store: memoryStore() });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await pending).toBe("failed");
    expect(error).toHaveBeenCalledExactlyOnceWith("gold-api failed: timed out");
  });

  test.each([
    ["exactly 20% up", 1_000_000, 1_200_000, "saved"],
    ["over 20% up", 1_000_000, 1_200_001, "refused"],
    ["exactly 20% down", 1_000_000, 800_000, "saved"],
    ["over 20% down", 1_000_000, 799_999, "refused"],
  ])("%s", async (_name, from, to, outcome) => {
    // Find an ounce price that gives `to`, so the limit itself is tested.
    const micro = (BigInt(to) * 10_000n * 311_034_768n) / (999n * 11_500n);
    const price = Number(micro) / 1_000_000;
    expect(ratePerGram(toMicroRupees(price), 1500)).toBe(to);

    const store = memoryStore(await saved({ pricePaisePerGram: from }));
    expect(await updateRate({ config: CONFIG, now: NOW, fetch: answers(validQuote({ price })), store })).toBe(outcome);
    expect(store.rate?.pricePaisePerGram).toBe(outcome === "saved" ? to : from);
    expect(error).toHaveBeenCalledTimes(outcome === "saved" ? 0 : 1);
  });

  test.each([
    ["72 hours after the last good run", "2026-12-22T07:18:00.000Z", "refused"],
    ["later than that", "2026-12-22T07:17:59.000Z", "saved"],
  ])("a big change %s", async (_name, fetchedAt, outcome) => {
    const store = memoryStore(await saved({ pricePaisePerGram: 700_000, asOf: fetchedAt, fetchedAt }));
    expect(await updateRate({ config: CONFIG, now: NOW, fetch: answers(validQuote()), store })).toBe(outcome);
    expect(store.rate?.pricePaisePerGram).toBe(outcome === "saved" ? 1255837 : 700_000);
  });

  test("an older price doesn't replace a newer one, but the run counts", async () => {
    const before = await saved({ asOf: "2026-12-25T07:14:00.000Z" });
    const store = memoryStore(before);
    const fetch = answers(validQuote({ price: 341000, updatedAt: "2026-12-25T06:45:00Z" }));
    expect(await updateRate({ config: CONFIG, now: NOW, fetch, store })).toBe("kept");
    expect(store.rate).toEqual({ ...before, fetchedAt: NOW.toISOString() });
  });

  test.each([
    ["no duty", { ...CONFIG, goldDutyBps: undefined }],
    ["a duty that isn't whole", { ...CONFIG, goldDutyBps: "15.5" }],
    ["an unknown provider", { ...CONFIG, rateProvider: "other" }],
  ])("%s stops it before it fetches", async (_name, config) => {
    const fetch = vi.fn<RateFetch>(answers(validQuote()));
    const store = memoryStore();
    expect(await updateRate({ config, now: NOW, fetch, store })).toBe("failed");
    expect(fetch).not.toHaveBeenCalled();
    expect(store.rate).toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
  });

  test("the fixture fetches and saves nothing", async () => {
    const fetch = vi.fn<RateFetch>(answers(validQuote()));
    const store = memoryStore();
    const config = { ...CONFIG, rateProvider: "fixture" };
    expect(await updateRate({ config, now: NOW, fetch, store })).toBe("skipped");
    expect(fetch).not.toHaveBeenCalled();
    expect(store.rate).toBeNull();
  });
});

describe("the latest rate", () => {
  test("is the saved one, without the time it was saved", async () => {
    const { fetchedAt: _fetchedAt, ...rate } = await saved();
    const result = await getLatestRate({ config: CONFIG, now: NOW, store: memoryStore(await saved()) });
    expect(result).toEqual({ status: 200, body: { rate: { ...rate, stale: false, validTill: "2026-12-25T07:32:00.000Z" } } });
  });

  test.each([
    ["72 hours old", "2026-12-22T07:18:00.000Z", false],
    ["older than that", "2026-12-22T07:17:59.000Z", true],
    ["a month old", "2026-11-25T07:18:00.000Z", true],
  ])("%s", async (_name, asOf, stale) => {
    const store = memoryStore(await saved({ asOf, fetchedAt: asOf }));
    const result = await getLatestRate({ config: CONFIG, now: NOW, store });
    expect(result).toMatchObject({ status: 200, body: { rate: { asOf, stale } } });
  });

  test("503 when no run has ever succeeded", async () => {
    const result = await getLatestRate({ config: CONFIG, now: NOW, store: memoryStore() });
    expect(result).toEqual({ status: 503, body: { errors: { rate: ["is not available"] } } });
  });

  test("500 when a setting is wrong", async () => {
    const config = { ...CONFIG, goldDutyBps: "15.5" };
    const result = await getLatestRate({ config, now: NOW, store: memoryStore(await saved()) });
    expect(result).toEqual({ status: 500, body: { errors: { server: ["had a problem"] } } });
  });
});

describe("health", () => {
  test.each([
    ["six hours after a good run", "2026-12-25T01:18:00.000Z", true],
    ["after more than six hours", "2026-12-25T01:17:59.000Z", false],
  ])("%s", async (_name, fetchedAt, healthy) => {
    const store = memoryStore(await saved({ fetchedAt }));
    expect(await isHealthy({ config: CONFIG, now: NOW, store })).toBe(healthy);
  });

  test("is bad with no rate, or a wrong setting", async () => {
    expect(await isHealthy({ config: CONFIG, now: NOW, store: memoryStore() })).toBe(false);
    const config = { ...CONFIG, goldDutyBps: undefined };
    expect(await isHealthy({ config, now: NOW, store: memoryStore(await saved()) })).toBe(false);
  });
});

test("the id is stable and shaped like a UUID", async () => {
  const asOf = "2026-12-25T06:50:00.000Z";
  const first = await rateId(asOf, 1255837);
  expect(await rateId(asOf, 1255837)).toBe(first);
  expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  expect(await rateId(asOf, 1255838)).not.toBe(first);
});
