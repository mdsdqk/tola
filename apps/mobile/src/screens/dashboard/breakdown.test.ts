import { summarize, type SummaryHolding } from "@tola/core";
import { describe, expect, it } from "vitest";

import vectors from "../../../../../spec/vectors/summary.json";
import { breakdown, deductionsNote } from "./breakdown";
import { purityParts } from "./purity-parts";

type Case = (typeof vectors.cases)[number];

function summaryOf(testCase: Case) {
  return summarize(
    testCase.holdings as SummaryHolding[],
    testCase.members as Parameters<typeof summarize>[1],
    testCase.rate,
    testCase.settings,
  );
}

function caseNamed(name: string) {
  const found = vectors.cases.find((testCase) => testCase.name === name);
  if (!found) throw new Error(`No case called ${name}`);
  return found;
}

describe("breakdown", () => {
  it.each(vectors.cases)("adds up to the totals: $name", (testCase) => {
    const { totals, byKind } = testCase.expected;
    const lines = breakdown(summaryOf(testCase));
    expect(lines.manualValuePaise).toBe(byKind.find((group) => group.kind === "manual")?.marketValuePaise ?? 0);
    expect(lines.goldValuePaise + lines.manualValuePaise).toBe(totals.marketValuePaise);
    expect(totals.marketValuePaise - lines.deductionsPaise).toBe(totals.buybackValuePaise);
  });

  it("splits the household", () => {
    expect(breakdown(summaryOf(caseNamed("household")))).toEqual({
      goldValuePaise: 17172172,
      manualValuePaise: 2500000,
      deductionsPaise: 1367217,
    });
  });
});

describe("deductionsNote", () => {
  it("lists only the kinds held", () => {
    const household = caseNamed("household");
    expect(deductionsNote(summaryOf(household), household.settings)).toBe("10% on jewellery, 3% on coins");
  });

  it("is empty with no holdings", () => {
    const empty = caseNamed("empty portfolio gives zeros");
    expect(deductionsNote(summaryOf(empty), empty.settings)).toBe("");
  });
});

describe("purityParts", () => {
  it("puts 999 and 995 together as 24K", () => {
    const group = { pureGoldMg: 0, netWeightMg: 1000, marketValuePaise: 500 };
    expect(
      purityParts([
        { ...group, fineness: 999, karat: "24K" },
        { ...group, fineness: 995, karat: "24K" },
        { ...group, fineness: 916, karat: "22K" },
      ]),
    ).toEqual([
      { karat: "24K", netWeightMg: 2000, marketValuePaise: 1000 },
      { karat: "22K", netWeightMg: 1000, marketValuePaise: 500 },
    ]);
  });
});
