import { expect, test } from "vitest";

import { testPiece } from "../test-row";
import { holdingRowText } from "./row-text";

const text = (...piece: Parameters<typeof testPiece>) => holdingRowText(testPiece(...piece));

test("the second line is weight, purity and owner", () => {
  expect(text().meta).toBe("10 g · 22K · Asha");
  expect(
    text({ kind: "manual", jewelleryType: null, fineness: null, netWeightMg: null, currentValuePaise: 2_500_000 }).meta,
  ).toBe("Asha");
});

test("a bought piece shows its return, and says when it's an estimate", () => {
  expect(text()).toMatchObject({ value: "₹91,692", below: "+129%", belowTone: "gain" });
  expect(text({ purchasePricePaise: null })).toMatchObject({ below: "about +233%", belowTone: "gain" });
  expect(text({ purchasePricePaise: 10_000_000 })).toMatchObject({ belowTone: "loss" });
});

test("a gift says so, and a piece without a date or price has nothing to compare with", () => {
  expect(text({ acquisition: "gift", purchasePricePaise: null }).below).toBe("Gift");
  expect(text({ acquisition: "inheritance", purchasePricePaise: null }).below).toBe("Inherited");
  expect(text({ purchasePricePaise: null, acquiredOn: null })).toMatchObject({ below: "No price yet", belowTone: "muted" });
});

test("with no gold price, the weight takes the place of the value", () => {
  expect(text({}, { priced: false })).toMatchObject({ value: "10 g", below: null });
});

test("a sold piece shows the sale", () => {
  const sold = text({ status: "sold", soldOn: "2026-12-01", salePricePaise: 4_500_050 });
  expect(sold).toMatchObject({ value: "₹45,000.50", below: "+₹5,001", belowTone: "gain" });
  expect(sold.accessibilityLabel).toContain("sold for, 45000.50 rupees");
});

test("a screen reader gets words", () => {
  expect(text().accessibilityLabel).toBe("Wedding necklace, 10 grams, 22 karat, Asha, 91692 rupees, up 129%");
  expect(text({ purchasePricePaise: 10_000_000 }).accessibilityLabel).toMatch(/down 8/);
});
