import { afterEach, describe, expect, it, vi } from "vitest";

import { latestRate, rateHistory } from "./queries";
import { createRefresher, type RefreshContext } from "./rates";
import { goldRates } from "./schema";
import { setUp } from "./test-db";

const RATE = { id: "r1", pricePaisePerGram: 1000000, asOf: "2026-12-02T04:00:00Z" };

function answer(rate: unknown, ok = true) {
  return { ok, json: async () => ({ rate }) };
}

async function refresher(fetch: RefreshContext["fetch"]) {
  const context = await setUp();
  const spy = vi.fn(fetch);
  const refresh = createRefresher({
    db: context.db,
    fetch: spy,
    now: context.clock.now,
    url: "http://rates.test/",
  });
  return { ...context, fetch: spy, refresh };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("refreshRate", () => {
  it("saves a new rate, then skips for an hour unless forced", async () => {
    const { db, clock, fetch, refresh } = await refresher(async () => answer(RATE));
    expect(await refresh()).toBe("updated");
    expect(fetch.mock.calls[0]?.[0]).toBe("http://rates.test/api/v1/rates/latest");
    expect(await latestRate(db)).toEqual({ ...RATE, asOf: "2026-12-02T04:00:00.000Z" });

    clock.pass(59 * 60 * 1000);
    expect(await refresh()).toBe("skipped");
    expect(await refresh({ force: true })).toBe("unchanged");
    clock.pass(60 * 60 * 1000);
    expect(await refresh()).toBe("unchanged");
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(await db.select().from(goldRates)).toHaveLength(1);
  });

  it("asks again when the clock has gone back", async () => {
    const { clock, refresh } = await refresher(async () => answer(RATE));
    await refresh();
    clock.pass(-60_000);
    expect(await refresh()).toBe("unchanged");
  });

  it("shares one request between calls made together", async () => {
    const { fetch, refresh } = await refresher(async () => answer(RATE));
    expect(await Promise.all([refresh(), refresh()])).toEqual(["updated", "updated"]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("fails quietly and tries again next time", async () => {
    let offline = true;
    const { db, refresh } = await refresher(async () => {
      if (offline) throw new TypeError("Network request failed");
      return answer(RATE);
    });
    expect(await refresh()).toBe("failed");
    expect(await latestRate(db)).toBeNull();
    offline = false;
    expect(await refresh()).toBe("updated");
  });

  it.each([
    ["an error status", answer(RATE, false)],
    ["no rate", { ok: true, json: async () => ({}) }],
    ["a null body", { ok: true, json: async () => null }],
    ["not JSON", { ok: true, json: async () => JSON.parse("<html>") }],
    ["an empty id", answer({ ...RATE, id: "" })],
    ["a number id", answer({ ...RATE, id: 1 })],
    ["a text price", answer({ ...RATE, pricePaisePerGram: "1000000" })],
    ["a fractional price", answer({ ...RATE, pricePaisePerGram: 1.5 })],
    ["a zero price", answer({ ...RATE, pricePaisePerGram: 0 })],
    ["an unsafe price", answer({ ...RATE, pricePaisePerGram: 2 ** 53 })],
    ["no asOf", answer({ ...RATE, asOf: undefined })],
    ["a date without a time", answer({ ...RATE, asOf: "2026-12-02" })],
    ["a time without a zone", answer({ ...RATE, asOf: "2026-12-02T04:00:00" })],
    ["a day that doesn't exist", answer({ ...RATE, asOf: "2026-02-30T04:00:00Z" })],
    ["a time too far ahead", answer({ ...RATE, asOf: "2026-12-02T05:05:01Z" })],
  ])("rejects %s", async (_, response) => {
    const { db, refresh } = await refresher(async () => response);
    expect(await refresh()).toBe("failed");
    expect(await db.select().from(goldRates)).toEqual([]);
  });

  it("allows five minutes of clock difference", async () => {
    const { refresh } = await refresher(async () => answer({ ...RATE, asOf: "2026-12-02T05:05:00Z" }));
    expect(await refresh()).toBe("updated");
  });

  it("gives up after ten seconds", async () => {
    let started = () => {};
    const waiting = new Promise<void>((resolve) => {
      started = resolve;
    });
    const { refresh } = await refresher(
      (_, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(new Error("aborted")));
          started();
        }),
    );
    vi.useFakeTimers();
    let outcome: string | undefined;
    const done = refresh().then((value) => {
      outcome = value;
    });
    await waiting;
    await vi.advanceTimersByTimeAsync(9_999);
    expect(outcome).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    await done;
    expect(outcome).toBe("failed");
  });
});

describe("rate history", () => {
  it("keeps the last rate of each India day", async () => {
    const { db } = await setUp();
    const rate = (id: string, asOf: string, createdAt = asOf) => ({
      id,
      pricePaisePerGram: 1,
      asOf,
      createdAt,
    });
    await db.insert(goldRates).values([
      rate("old", "2026-11-29T10:00:00.000Z"),
      rate("first", "2026-11-30T10:00:00.000Z"),
      // 23:59 and 00:01 in India, on the same day in UTC.
      rate("before", "2026-12-01T18:29:00.000Z"),
      rate("after", "2026-12-01T18:31:00.000Z"),
      rate("tie-old", "2026-12-02T04:00:00.000Z", "2026-12-02T04:00:00.000Z"),
      rate("tie-new", "2026-12-02T04:00:00.000Z", "2026-12-02T04:30:00.000Z"),
    ]);
    const history = await rateHistory(db, 3, "2026-12-02T05:00:00.000Z");
    expect(history.map((row) => row.id)).toEqual(["tie-new", "before", "first"]);
    expect((await latestRate(db))?.id).toBe("tie-new");
  });
});
