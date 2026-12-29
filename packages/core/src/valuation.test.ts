import { expect, test } from "vitest";
import vectors from "../../../spec/vectors/valuation.json";
import type { Deductions, Rate, ValuationInput } from "./types";
import { divRoundHalfUp, rateForFineness, valueHolding } from "./valuation";

test.each(vectors.cases)("$name", ({ holding, rate, settings, expected }) => {
  expect(
    valueHolding(holding as ValuationInput, rate as Rate | null, settings as Deductions),
  ).toEqual(expected);
});

test("divRoundHalfUp rounds halves away from zero on non-negative values", () => {
  expect(divRoundHalfUp(1n, 2n)).toBe(1n);
  expect(divRoundHalfUp(1n, 3n)).toBe(0n);
  expect(divRoundHalfUp(2n, 3n)).toBe(1n);
  expect(divRoundHalfUp(5n, 2n)).toBe(3n);
});

test("rateForFineness matches the 916 examples", () => {
  expect(rateForFineness(1_000_000, 916)).toBe(916917);
  expect(rateForFineness(1_000_000, 916, 10)).toBe(9169169);
});

test("100 kg bar at Rs 20,000/g needs BigInt", () => {
  const result = valueHolding(
    {
      kind: "bar",
      fineness: 999,
      netWeightMg: 100_000_000,
      currentValuePaise: null,
      purchasePricePaise: null,
      makingChargesPaise: null,
      gstPaise: null,
      status: "held",
      salePricePaise: null,
    },
    { pricePaisePerGram: 2_000_000, asOf: "2026-12-02T04:00:00.000Z" },
    { jewellery: 1000, coin: 300, bar: 200, digital: 300, sgb: 0 },
  );
  expect(result.pureGoldMg).toBe(99_900_000);
  expect(result.marketValuePaise).toBe(200_000_000_000);
  expect(result.buybackValuePaise).toBe(196_000_000_000);
});
