import type { Holding, Valuation } from "@tola/core";
import { describe, expect, it } from "vitest";

import { buybackLabel, detailRows, gainTone, isCrore } from "./holding-text";

const holding: Holding = {
  id: "h1",
  memberId: "m1",
  kind: "jewellery",
  name: "Necklace",
  jewelleryType: "necklace",
  fineness: 916,
  grossWeightMg: 10_500,
  netWeightMg: 10_000,
  huid: null,
  currentValuePaise: null,
  acquisition: "purchase",
  acquiredOn: "2019-04-14",
  purchasePricePaise: 8_500_000,
  makingChargesPaise: null,
  gstPaise: null,
  seller: null,
  notes: null,
  status: "held",
  soldOn: null,
  salePricePaise: null,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-01T00:00:00Z",
};

const valuation: Valuation = {
  rateAsOf: null,
  pureGoldMg: 9_160,
  marketValuePaise: null,
  buybackValuePaise: null,
  costBasisPaise: 8_500_000,
  gainPaise: null,
  sunkChargesPaise: null,
  realizedGainPaise: null,
};

describe("detailRows", () => {
  it("lists jewellery, keeping HUID and notes when empty", () => {
    expect(detailRows(holding, valuation).map((row) => `${row.label}: ${row.value}`)).toEqual([
      "Purity: 22K (916)",
      "Net weight: 10.000 g",
      "Gross weight: 10.500 g",
      "Pure gold: 9.160 g",
      "HUID: None",
      "Purchased: 14 Apr 2019",
      "Notes: None",
    ]);
  });

  it("leaves weights and purity out of a manual holding", () => {
    const manual: Holding = {
      ...holding,
      kind: "manual",
      fineness: null,
      netWeightMg: null,
      grossWeightMg: null,
      acquisition: "gift",
      acquiredOn: null,
      seller: "Shop",
    };
    expect(detailRows(manual, { ...valuation, pureGoldMg: null }).map((row) => row.label)).toEqual([
      "Acquired by",
      "Seller",
      "Notes",
    ]);
  });
});

describe("figures", () => {
  it("labels the deduction, tones the gain and finds a crore", () => {
    expect(buybackLabel(1000)).toBe("Buyback value, less 10%");
    expect(buybackLabel(0)).toBe("Buyback value");
    expect([gainTone(1), gainTone(-1), gainTone(0)]).toEqual(["positive", "negative", "text"]);
    expect([isCrore(999_999_999), isCrore(1_000_000_000)]).toEqual([false, true]);
  });
});
