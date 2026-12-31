import { afterEach, describe, expect, it, vi } from "vitest";

import { latestRate, rateHistory } from "./queries";
import { createRefresher, type RefreshContext } from "./rates";
import { appState, dailyRates, goldRates } from "./schema";
import { setUp } from "./test-db";

const RATE = { id: "r1", pricePaisePerGram: 1000000, asOf: "2026-12-02T04:00:00Z" };

function answer(rate: unknown, ok = true) {
  return { ok, json: async () => ({ rate }) };
}

async function refresher(fetch: RefreshContext["fetch"]) {
  const context = await setUp();
  const spy = vi.fn(fetch);
  const { refreshRate: refresh, refreshHistory } = createRefresher({
    db: context.db,
    fetch: spy,
    now: context.clock.now,
    url: "http://rates.test/",
  });
  return { ...context, fetch: spy, refresh, refreshHistory };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("refreshRate", () => {
  it("saves a new rate, then skips for an hour when the server doesn't say how long", async () => {
    const { db, clock, fetch, refresh } = await refresher(async () => answer(RATE));
    expect(await refresh()).toBe("updated");
    expect(fetch.mock.calls[0]?.[0]).toBe("http://rates.test/api/v1/rates/latest");
    expect(await latestRate(db)).toEqual({ ...RATE, asOf: "2026-12-02T04:00:00.000Z" });

    clock.pass(59 * 60 * 1000);
    expect(await refresh()).toBe("skipped");
    expect(await refresh({ force: true })).toBe("skipped");
    clock.pass(60 * 1000);
    expect(await refresh()).toBe("unchanged");
    expect(fetch).toHaveBeenCalledTimes(2);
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

  it("fails quietly and tries again a minute later", async () => {
    let offline = true;
    const { db, clock, refresh } = await refresher(async () => {
      if (offline) throw new TypeError("Network request failed");
      return answer(RATE);
    });
    expect(await refresh()).toBe("failed");
    expect(await latestRate(db)).toBeNull();
    offline = false;
    clock.pass(59_000);
    expect(await refresh()).toBe("failed");
    clock.pass(1000);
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

describe("asking the server less", () => {
  // The clock starts at 05:00:00.
  const until = (validTill: unknown) => answer({ ...RATE, validTill });

  it("makes one request for ten openings inside one window", async () => {
    const { clock, fetch, refresh } = await refresher(async () => until("2026-12-02T05:17:00.000Z"));
    for (let opening = 0; opening < 10; opening += 1) {
      await refresh({ force: opening % 2 === 1 });
      clock.pass(100_000);
    }
    expect(fetch).toHaveBeenCalledTimes(1);
    clock.set("2026-12-02T05:17:00.000Z");
    expect(await refresh()).toBe("unchanged");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["missing", undefined],
    ["unreadable", "soon"],
    ["already past", "2026-12-02T04:59:00.000Z"],
    ["over a day away", "2026-12-03T05:00:01.000Z"],
  ])("uses an hour when validTill is %s", async (_, validTill) => {
    const { clock, refresh } = await refresher(async () => until(validTill));
    await refresh();
    clock.pass(59 * 60_000);
    expect(await refresh()).toBe("skipped");
    clock.pass(60_000);
    expect(await refresh()).toBe("unchanged");
  });

  it("carries on from what the 0.1 app stored", async () => {
    const { db, clock, refresh } = await refresher(async () => answer(RATE));
    await db.insert(appState).values({ key: "rate_fetched_at", value: clock.now() });
    expect(await refresh()).toBe("skipped");
  });

  it("lets Try again ask at once after a failure, but not twice within five seconds", async () => {
    const { clock, fetch, refresh } = await refresher(async () => answer(RATE, false));
    await refresh();
    clock.pass(4999);
    expect(await refresh({ force: true })).toBe("failed");
    expect(fetch).toHaveBeenCalledTimes(1);
    clock.pass(1);
    await refresh({ force: true });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["Retry-After", "120", 120],
    ["a minute", null, 60],
    ["a minute when it can't be read", "later", 60],
  ])("waits for %s after a 429, even for Try again", async (_, header, seconds) => {
    const { clock, fetch, refresh } = await refresher(async () => ({
      ok: false,
      status: 429,
      headers: { get: () => header },
      json: async () => ({}),
    }));
    await refresh();
    clock.pass(seconds * 1000 - 1);
    expect(await refresh({ force: true })).toBe("failed");
    expect(fetch).toHaveBeenCalledTimes(1);
    clock.pass(1);
    await refresh({ force: true });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe("refreshHistory", () => {
  const day = (date: unknown, pricePaisePerGram: unknown = 1_000_000) => ({ date, pricePaisePerGram });
  const history = (days: unknown, validTill = "2026-12-02T18:32:00.000Z") => ({ ok: true, json: async () => ({ days, validTill }) });
  const asked = (fetch: { mock: { calls: unknown[][] } }) => fetch.mock.calls.map(([url]) => String(url).split("days=")[1]);

  it("asks for everything once, then only when a finished day is missing", async () => {
    let days = [day("2026-12-01"), day("2026-11-30")];
    const { db, clock, fetch, refreshHistory } = await refresher(async () => history(days));
    expect(await refreshHistory()).toBe("updated");
    expect(await refreshHistory()).toBe("skipped");
    expect(await db.select().from(dailyRates)).toHaveLength(2);

    // Two days on, in India.
    clock.set("2026-12-03T19:00:00.000Z");
    days = [day("2026-12-03", 1_100_000), day("2026-12-01", 1_050_000)];
    expect(await refreshHistory()).toBe("updated");
    expect(asked(fetch)).toEqual(["400", "30"]);
    expect((await db.select().from(dailyRates)).map((row) => row.pricePaisePerGram).sort()).toEqual([1_000_000, 1_050_000, 1_100_000]);
  });

  it("asks for everything again after a long time away", async () => {
    const { clock, fetch, refreshHistory } = await refresher(async () => history([day("2026-12-01")]));
    await refreshHistory();
    clock.set("2027-01-15T05:00:00.000Z");
    await refreshHistory();
    expect(asked(fetch)).toEqual(["400", "400"]);
  });

  it("doesn't keep asking for a day the server doesn't have", async () => {
    const { clock, fetch, refreshHistory } = await refresher(async () => history([]));
    expect(await refreshHistory()).toBe("unchanged");
    clock.set("2026-12-02T18:31:59.000Z");
    expect(await refreshHistory()).toBe("skipped");
    clock.set("2026-12-02T18:32:00.000Z");
    await refreshHistory();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["no list", null],
    ["today, which isn't finished", [day("2026-12-02")]],
    ["a day that doesn't exist", [day("2026-11-31")]],
    ["a price of zero", [day("2026-12-01"), day("2026-11-30", 0)]],
    ["an empty row", [null]],
  ])("rejects %s and keeps nothing", async (_, days) => {
    const { db, refreshHistory } = await refresher(async () => history(days));
    expect(await refreshHistory()).toBe("failed");
    expect(await db.select().from(dailyRates)).toEqual([]);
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
