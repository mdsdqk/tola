import { whereMoneyWent } from "@tola/core";
import { describe, expect, it } from "vitest";

import type { Topic } from "../explain/explain-text";
import { history, testPiece } from "../test-row";
import { billText, detailRows, pieceStats, saleStats } from "./holding-text";

describe("detailRows", () => {
  it("lists what was entered and leaves out the rest", () => {
    expect(detailRows(testPiece({ huid: "AB12CD" }).holding, "Asha").map(({ label, value }) => `${label}: ${value}`)).toEqual([
      "Bought: 14 Apr 2019",
      "Purity: 22K (916)",
      "Belongs to: Asha",
      "HUID: AB12CD",
    ]);
  });

  it("says when the date isn't known, or only its year is", () => {
    const row = (acquiredOn: string | null) => detailRows(testPiece({ acquisition: "gift", acquiredOn }).holding, "Asha")[0];
    expect(row(null)).toEqual({ label: "Gift", value: "Date not known" });
    expect(row("2012")).toEqual({ label: "Gift", value: "2012" });
  });
});

describe("pieceStats", () => {
  const stats = (...piece: Parameters<typeof testPiece>) => {
    const topics: Topic[] = [];
    const items = pieceStats(testPiece(...piece), (topic) => topics.push(topic));
    return { items, topics, lines: items.map(({ label, value, estimated }) => `${label} ${estimated ? "about " : ""}${value}`) };
  };

  it("shows what was paid as it was", () => {
    const { lines, items } = stats();
    expect(lines.slice(0, 2)).toEqual(["Originally paid ₹40,000", "Returns +₹51,692"]);
    expect(items[0]?.onExplain).toBeUndefined();
    expect(items[2]).toMatchObject({ label: "XIRR" });
  });

  it("marks an estimate and explains it", () => {
    const { lines, items, topics } = stats({ purchasePricePaise: null });
    expect(lines.slice(0, 2)).toEqual(["Estimated about ₹27,508", "Returns about +₹64,184"]);
    items[0]?.onExplain?.();
    expect(topics).toEqual([expect.objectContaining({ kind: "estimate", bought: true, paisePerGram: 275_075 })]);
  });

  it("gives a gift no returns, only how it has grown", () => {
    const { lines } = stats({ acquisition: "gift", purchasePricePaise: null });
    expect(lines).toEqual(["Value when received about ₹27,508", "Grown by about +₹64,184"]);
  });

  it("has nothing to show without a date or a price", () => {
    expect(stats({ purchasePricePaise: null, acquiredOn: null }).lines).toEqual([]);
    expect(stats({ acquisition: "gift", purchasePricePaise: null, acquiredOn: null }).lines).toEqual([]);
  });
});

describe("billText", () => {
  const text = (changes: Parameters<typeof testPiece>[0]) => {
    const { holding, rate } = testPiece(changes);
    const bill = rate && whereMoneyWent(holding, rate, history);
    if (!bill) throw new Error("no bill");
    const { lines, sentence } = billText(bill);
    return { lines: lines.map(({ label, amount }) => `${label} ${amount}`), sentence: sentence.map((part) => part.text).join("") };
  };

  it("uses the amounts on the bill", () => {
    const { lines, sentence } = text({ makingChargesPaise: 500_000, gstPaise: 100_000 });
    expect(lines).toEqual(["Gold ₹34,000", "Making charges ₹5,000", "GST ₹1,000"]);
    expect(sentence).toBe(
      "The gold itself grew ₹57,692. Making charges and GST took ₹6,000, which leaves you ₹51,692 up.",
    );
  });

  it("works out the charges when only the price is known", () => {
    const { lines, sentence } = text({});
    expect(lines).toEqual(["Gold about ₹27,508", "Making charges, GST and any stones about ₹12,492"]);
    expect(sentence).toContain("Charges took about ₹12,492");
  });

  it("says down after a loss", () => {
    expect(text({ purchasePricePaise: 10_000_000, makingChargesPaise: 500_000 }).sentence).toMatch(/fell .*, so you're ₹8,308 down\.$/);
  });
});

it("calls a sale a profit only when the piece was bought", () => {
  const sale = { status: "sold", soldOn: "2026-12-01", salePricePaise: 6_000_000, purchasePricePaise: 4_800_000 } as const;
  expect(saleStats(testPiece(sale)).map(({ label }) => label)).toEqual(["Originally paid", "You made"]);
  expect(saleStats(testPiece({ ...sale, acquisition: "gift" })).map(({ label }) => label)).toEqual([
    "Value when received",
    "Grown by",
  ]);
  expect(saleStats(testPiece({ ...sale, purchasePricePaise: null }))).toEqual([]);
});
