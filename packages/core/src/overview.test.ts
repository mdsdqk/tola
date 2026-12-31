import { expect, test } from "vitest";

import { overview, splitBy } from "./overview";
import type { ReturnsPiece } from "./returns";

const history = { months: {}, financialYears: {} };
const rate = { pricePaisePerGram: 1_010_000, asOf: "2026-12-31T04:00:00Z" };
const today = "2026-12-31";
const coin = (more: Partial<ReturnsPiece> = {}): ReturnsPiece => ({
  kind: "coin",
  fineness: 999,
  netWeightMg: 10_000,
  currentValuePaise: null,
  acquisition: "gift",
  acquiredOn: null,
  purchasePricePaise: null,
  status: "held",
  ...more,
});
const fund = coin({ kind: "manual", fineness: null, netWeightMg: null, currentValuePaise: 5_000_000 });

test("the total, its weight and the change since yesterday", () => {
  const { returns: _, ...top } = overview([coin(), fund, coin({ status: "sold" })], rate, 1_000_000, history, today);
  expect(top).toEqual({
    pieceCount: 2,
    weightMg: 10_000,
    valuePaise: 15_100_000,
    sinceYesterday: { changePaise: 100_000, changeBps: 67 },
  });
});

test("no rate leaves the weight, and entered values alone still add up", () => {
  expect(overview([coin(), fund], null, 1_000_000, history, today)).toMatchObject({ valuePaise: null, sinceYesterday: null, weightMg: 10_000 });
  expect(overview([fund], null, null, history, today)).toMatchObject({ valuePaise: 5_000_000, sinceYesterday: null });
  expect(overview([fund], rate, 1_000_000, history, today).sinceYesterday).toBeNull();
});

test("nothing held is zero, not an error", () => {
  expect(overview([], rate, 1_000_000, history, today)).toMatchObject({ pieceCount: 0, valuePaise: 0, sinceYesterday: null });
});

test("a split is largest first, and goes by weight without a rate", () => {
  const pieces = [coin({ netWeightMg: 30_000 }), coin({ kind: "bar" }), fund];
  const rows = (r: typeof rate | null) => splitBy(pieces, (piece) => piece.kind, r).map((row) => [row.key, row.shareBps]);
  expect(rows(rate)).toEqual([["coin", 6674], ["bar", 2225], ["manual", 1101]]);
  expect(rows(null)).toEqual([["coin", 7500], ["bar", 2500], ["manual", 0]]);
});
