import { expect, test } from "vitest";
import vectors from "../../../spec/vectors/summary.json";
import type { Deductions, Member, Rate } from "./types";
import { summarize, type SummaryHolding } from "./summary";

test.each(vectors.cases)("$name", ({ holdings, members, rate, settings, expected }) => {
  expect(
    summarize(
      holdings as SummaryHolding[],
      members as Member[],
      rate as Rate | null,
      settings as Deductions,
    ),
  ).toEqual(expected);
});

test("name ties use plain code-unit order", () => {
  const result = summarize(
    [
      {
        id: "1",
        memberId: "b",
        kind: "coin",
        fineness: 999,
        netWeightMg: 1000,
        currentValuePaise: null,
        purchasePricePaise: null,
        makingChargesPaise: null,
        gstPaise: null,
        status: "held",
        salePricePaise: null,
      },
      {
        id: "2",
        memberId: "a",
        kind: "coin",
        fineness: 999,
        netWeightMg: 1000,
        currentValuePaise: null,
        purchasePricePaise: null,
        makingChargesPaise: null,
        gstPaise: null,
        status: "held",
        salePricePaise: null,
      },
    ],
    [
      { id: "b", name: "asha", relation: "spouse" },
      { id: "a", name: "Asha", relation: "self" },
    ],
    { pricePaisePerGram: 1_000_000, asOf: "2026-12-02T04:00:00.000Z" },
    { jewellery: 1000, coin: 300, bar: 200, digital: 300, sgb: 0 },
  );
  expect(result.byMember.map((m) => m.name)).toEqual(["Asha", "asha"]);
});
