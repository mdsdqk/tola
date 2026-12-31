import { validateHolding, type Deductions, type Holding, type HoldingFields, type Kind } from "@tola/core";
import { describe, expect, it } from "vitest";

import {
  changeKind,
  emptyValues,
  firstError,
  fromHolding,
  hasMoreValue,
  inputOrder,
  isDirty,
  nextValues,
  pickType,
  preview,
  toInput,
  worth,
  type FormValues,
} from "./form-values";

const deductions: Deductions = { jewellery: 1000, coin: 300, bar: 200, digital: 300, sgb: 0 };
const rate = { pricePaisePerGram: 1_000_000, asOf: "2026-12-01T04:00:00Z" };
const context = { today: "2026-12-25", memberIds: ["m1"] };

const empty: HoldingFields = {
  memberId: "m1",
  kind: "coin",
  name: "Piece",
  jewelleryType: null,
  fineness: null,
  grossWeightMg: null,
  netWeightMg: null,
  huid: null,
  currentValuePaise: null,
  acquisition: "purchase",
  acquiredOn: "2019-04-14",
  purchasePricePaise: 8_500_050,
  makingChargesPaise: null,
  gstPaise: null,
  seller: "Local jeweller",
  notes: null,
};

const byKind: Record<Kind, Partial<HoldingFields>> = {
  jewellery: {
    jewelleryType: "necklace",
    fineness: 916,
    grossWeightMg: 1_234_567,
    netWeightMg: 10_000,
    huid: "AB12CD",
    makingChargesPaise: 900_000,
    gstPaise: 255_000,
    notes: "Two lines\nof notes",
  },
  coin: { fineness: 999, netWeightMg: 8_000 },
  bar: { fineness: 995, netWeightMg: 100_000 },
  digital: { fineness: 995, netWeightMg: 1 },
  sgb: { fineness: 999, netWeightMg: 4_000 },
  manual: { currentValuePaise: 12_345_678 },
};

function holding(kind: Kind): Holding {
  return {
    ...empty,
    ...byKind[kind],
    kind,
    id: "h1",
    status: "held",
    soldOn: null,
    salePricePaise: null,
    createdAt: "2026-12-01T00:00:00Z",
    updatedAt: "2026-12-01T00:00:00Z",
  };
}

const values = (changes: Partial<FormValues> = {}): FormValues => ({ ...emptyValues("m1"), ...changes });

describe("fromHolding then toInput", () => {
  it.each(Object.keys(byKind) as Kind[])("gives back the same fields: %s", (kind) => {
    const source = holding(kind);
    const result = validateHolding(toInput(fromHolding(source)), context);
    const { id, status, soldOn, salePricePaise, createdAt, updatedAt, ...fields } = source;
    expect(result).toEqual({ ok: true, value: fields });
  });
});

describe("emptyValues", () => {
  it("starts as bought 22K jewellery", () => {
    expect(emptyValues("m1")).toMatchObject({ kind: "jewellery", fineness: 916, acquisition: "purchase", memberId: "m1" });
  });
});

describe("toInput", () => {
  it("sends only the fields the kind uses", () => {
    const manual = toInput(values({ kind: "manual", netWeight: "4", currentValue: "100" }));
    expect(manual).not.toHaveProperty("netWeightMg");
    expect(manual).not.toHaveProperty("fineness");
    expect(manual.currentValuePaise).toBe(10_000);
    expect(toInput(values({ kind: "coin" }))).not.toHaveProperty("huid");
  });

  it("uses NaN for text that isn't a number and null for none", () => {
    const input = toInput(values({ netWeight: "1.2345", price: "  " }));
    expect(input.netWeightMg).toBeNaN();
    expect(input.purchasePricePaise).toBeNull();
    const result = validateHolding({ ...input, name: "x" }, context);
    expect(result.ok ? [] : result.errors.netWeightMg).toEqual(["is invalid"]);
  });

  it("always sends 999 for SGBs", () => {
    expect(toInput(values({ kind: "sgb", fineness: 916 })).fineness).toBe(999);
  });
});

describe("preview", () => {
  it("is null until there is something to value", () => {
    expect(preview(values(), rate, deductions)).toBeNull();
    expect(preview(values({ kind: "manual" }), rate, deductions)).toBeNull();
  });

  it.each(["", ".", "10.", "abc", "0", "1.2345", "999999999999999999"])("never throws on %j", (text) => {
    expect(() => preview(values({ netWeight: text, price: text, gst: text }), rate, deductions)).not.toThrow();
    expect(() => preview(values({ kind: "manual", currentValue: text }), rate, deductions)).not.toThrow();
  });

  it("values a weight, with and without a rate", () => {
    const typed = values({ netWeight: "10" });
    expect(worth("jewellery", preview(typed, rate, deductions), 10_000)).toEqual({
      label: "Market value",
      note: "Buyback ₹82,523",
      figure: "₹91,692",
    });
    expect(worth("jewellery", preview(typed, null, deductions), 10_000)).toEqual({
      label: "Weight",
      note: null,
      figure: "10.000 g",
    });
  });

  it("shows a manual value alone, and a dash for nothing", () => {
    const manual = preview(values({ kind: "manual", currentValue: "5,000" }), null, deductions);
    expect(worth("manual", manual, null)).toEqual({ label: "Market value", note: null, figure: "₹5,000" });
    expect(worth("manual", null, null)).toEqual({ label: null, note: null, figure: "\u2014" });
  });
});

describe("changeKind", () => {
  it("keeps what applies and moves a purity that doesn't to 999", () => {
    const from = pickType(values({ netWeight: "10", huid: "AB12CD", price: "5" }), "ring");
    expect(changeKind(from, "digital")).toMatchObject({
      netWeight: "10",
      price: "5",
      huid: "",
      name: "",
      jewelleryType: null,
      fineness: 999,
    });
    expect(changeKind(values({ fineness: 995 }), "digital").fineness).toBe(995);
    expect(changeKind(values({ fineness: 995 }), "sgb").fineness).toBe(999);
    expect(changeKind(values({ name: "Mine" }), "coin")).toMatchObject({ name: "Mine", fineness: 916 });
  });
});

describe("nextValues", () => {
  it("keeps kind, purity, owner and acquisition", () => {
    const next = nextValues(
      values({ kind: "coin", fineness: 999, memberId: "m2", acquisition: "gift", name: "A", netWeight: "8" }),
    );
    expect(next).toEqual(values({ kind: "coin", fineness: 999, memberId: "m2", acquisition: "gift" }));
  });
});

describe("pickType", () => {
  it("fills an empty name or the last type's label, never a typed one", () => {
    const ring = pickType(values(), "ring");
    expect(ring.name).toBe("Ring");
    expect(pickType(ring, "chain").name).toBe("Chain");
    expect(pickType(values({ name: "Amma's" }), "chain").name).toBe("Amma's");
  });

  it("clears the type when it is tapped again", () => {
    expect(pickType(pickType(values(), "ring"), "ring")).toMatchObject({ jewelleryType: null, name: "" });
  });
});

describe("helpers", () => {
  it("knows a changed form", () => {
    expect(isDirty(values(), values())).toBe(false);
    expect(isDirty(values({ notes: "a" }), values())).toBe(true);
  });

  it("finds values under More details and the first error on screen", () => {
    expect(hasMoreValue(values())).toBe(false);
    expect(hasMoreValue(values({ seller: "x" }))).toBe(true);
    expect(firstError({ huid: ["is invalid"], name: ["can't be blank"] })).toBe("name");
    expect(firstError({})).toBeNull();
  });

  it("orders the text fields", () => {
    expect(inputOrder("manual", false)).toEqual(["currentValuePaise", "name", "purchasePricePaise"]);
    expect(inputOrder("coin", true).slice(-2)).toEqual(["seller", "notes"]);
  });
});
