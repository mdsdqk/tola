import { expect, test } from "vitest";

import { summarize } from "@tola/core";

import type { HoldingRow, MemberRow } from "@/data";

import { holdingsSummaryLine, holdingsTotalPaise, showHoldingsTotal } from "./header-text";

const asha: MemberRow = {
  id: "asha",
  name: "Asha",
  relation: "self",
  index: 0,
  heldCount: 1,
  soldCount: 0,
};

const deductions = { jewellery: 1000, coin: 300, bar: 200, digital: 300, sgb: 0 };
const rate = { pricePaisePerGram: 1_000_000, asOf: "2026-12-02T04:00:00.000Z" };

function jewellery(overrides: Partial<HoldingRow["holding"]> = {}): HoldingRow {
  return {
    member: asha,
    holding: {
      id: "ring",
      memberId: "asha",
      kind: "jewellery",
      name: "Gift ring",
      jewelleryType: "ring",
      fineness: 750,
      grossWeightMg: null,
      netWeightMg: 4000,
      huid: null,
      currentValuePaise: null,
      acquisition: "gift",
      acquiredOn: null,
      purchasePricePaise: null,
      makingChargesPaise: null,
      gstPaise: null,
      seller: null,
      notes: null,
      status: "held",
      soldOn: null,
      salePricePaise: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      ...overrides,
    },
    valuation: {
      rateAsOf: rate.asOf,
      pureGoldMg: 3000,
      marketValuePaise: 3_003_003,
      buybackValuePaise: 2_702_703,
      costBasisPaise: null,
      gainPaise: null,
      sunkChargesPaise: null,
      realizedGainPaise: null,
    },
  };
}

test("the summary line uses the count and the formatted total", () => {
  expect(holdingsSummaryLine(4, 19_672_172)).toBe("4 holdings, ₹1,96,722");
  expect(holdingsSummaryLine(1, 2_500_000)).toBe("1 holding, ₹25,000");
  expect(holdingsSummaryLine(4, null)).toBe("4 holdings");
});

test("with no rate, a weight-based holding hides the total", () => {
  expect(showHoldingsTotal([jewellery()], null)).toBe(false);
  expect(showHoldingsTotal([jewellery()], rate)).toBe(true);
  expect(showHoldingsTotal([jewellery({ status: "sold" })], rate)).toBe(false);
  expect(showHoldingsTotal([], rate)).toBe(false);
  expect(
    showHoldingsTotal(
      [
        jewellery({
          kind: "manual",
          jewelleryType: null,
          fineness: null,
          netWeightMg: null,
          currentValuePaise: 2_500_000,
        }),
      ],
      null,
    ),
  ).toBe(true);
});

test("the total comes from summarize over the rows shown", () => {
  const rows = [jewellery()];
  expect(holdingsTotalPaise(rows, [asha], rate, deductions)).toBe(
    summarize(
      rows.map((item) => item.holding),
      [asha],
      rate,
      deductions,
    ).totals.marketValuePaise,
  );
});
