import { type Errors, type Holding, validateHolding } from "@tola/core";
import { describe, expect, it } from "vitest";

import { history, testPiece } from "../test-row";
import { estimateText } from "./estimate";
import {
  choosePiece,
  emptyValues,
  errorTexts,
  firstError,
  type FormValues,
  fromHolding,
  inputOrder,
  nextValues,
  settle,
  toInput,
  typedDate,
  wouldLose,
} from "./form-values";

const today = "2026-12-31";
const context = { today, memberIds: ["asha"] };
const fresh = emptyValues("asha");
const ring = { ...choosePiece(fresh, "jewellery", "ring"), netWeight: "4.5" };

function errorsOf(changes: Partial<FormValues>, from: FormValues = ring) {
  const values = { ...from, ...changes };
  const checked = validateHolding(toInput(values, null), context);
  return checked.ok ? {} : errorTexts(checked.errors, values);
}

describe("choosing the piece", () => {
  it("fills in a name and the usual purity", () => {
    expect(ring).toMatchObject({ name: "Ring", fineness: 916 });
    expect(choosePiece(fresh, "jewellery", null).name).toBe("Jewellery");
    expect(choosePiece(fresh, "coin", null)).toMatchObject({ name: "Coin", fineness: 999 });
    expect(choosePiece(fresh, "manual", null)).toMatchObject({ name: "", fineness: null });
  });

  it("keeps a name someone typed and the weight, and drops what no longer applies", () => {
    const typed = { ...ring, name: "From Amma", huid: "AB12CD", grossWeight: "5", gst: "100" };
    expect(choosePiece(typed, "coin", null)).toMatchObject({
      name: "From Amma",
      netWeight: "4.5",
      huid: "",
      grossWeight: "",
      gst: "100",
    });
    expect(choosePiece(typed, "sgb", null)).toMatchObject({ gst: "", fineness: 999 });
  });

  it("keeps a purity that still fits", () => {
    const old = { ...ring, fineness: 750 as const };
    expect(choosePiece(old, "jewellery", "chain").fineness).toBe(750);
    expect(choosePiece({ ...choosePiece(fresh, "coin", null), fineness: 916 }, "digital", null).fineness).toBe(999);
  });
});

describe("the date", () => {
  const date = (changes: Partial<FormValues>) => typedDate({ ...fresh, ...changes });

  it("is only as exact as what was given", () => {
    expect(date({ year: "2012" })).toEqual({ date: "2012" });
    expect(date({ precision: "month", year: "2012", month: 2 })).toEqual({ date: "2012-02" });
    expect(date({ precision: "day", year: "2012", month: 2, day: 9 })).toEqual({ date: "2012-02-09" });
    // Going back to Year keeps the rest for later, and doesn't use it.
    expect(date({ precision: "year", year: "2012", month: 2, day: 9 })).toEqual({ date: "2012" });
  });

  it("isn't known when the year is left empty or Not sure is chosen", () => {
    expect(date({})).toEqual({ date: null });
    expect(date({ precision: "none", year: "2012" })).toEqual({ date: null });
  });

  it("says what is missing", () => {
    expect(date({ precision: "month", month: 2 })).toEqual({ error: "Add the year, or choose Not sure" });
    expect(date({ precision: "month", year: "2012" })).toEqual({ error: "Add the month, or choose Year" });
    expect(date({ precision: "day", year: "2012" })).toEqual({ error: "Pick the date, or choose Not sure" });
    expect(date({ year: "12" })).toEqual({ error: "Check the year" });
  });
});

describe("errors say what to do", () => {
  it.each<[Partial<FormValues>, object]>([
    [{ name: " " }, { name: "Give it a name" }],
    [{ netWeight: "" }, { netWeightMg: "Enter the weight" }],
    [{ netWeight: "10.5555" }, { netWeightMg: "Use a number with up to 3 decimals, like 10.5" }],
    [{ netWeight: "0" }, { netWeightMg: "Use a number with up to 3 decimals, like 10.5" }],
    [{ netWeight: "100001" }, { netWeightMg: "That's over 100 kg. Check the weight." }],
    [{ year: "2027" }, { acquiredOn: "That date hasn't come yet" }],
    [{ price: "0" }, { purchasePricePaise: "If it was free, choose Gift" }],
    [{ price: "abc" }, { purchasePricePaise: "Use a number, like 85000" }],
    [{ price: "2000000000" }, { purchasePricePaise: "That's over ₹100 crore. Check the amount." }],
    [{ gst: "100" }, { purchasePricePaise: "Enter the full amount too" }],
    [{ price: "100", makingCharges: "90", gst: "20" }, { makingChargesPaise: "These can't be more than what you paid" }],
    [{ grossWeight: "4" }, { netWeightMg: "This can't be more than the weight with stones" }],
  ])("%j", (changes, expected) => {
    expect(errorsOf(changes)).toEqual(expected);
  });

  it("asks a gold bond for units, and something else for its worth", () => {
    expect(errorsOf({}, choosePiece(fresh, "sgb", null))).toEqual({ netWeightMg: "Enter the units" });
    expect(errorsOf({ name: "Gold ETF" }, choosePiece(fresh, "manual", null))).toEqual({
      currentValuePaise: "Enter what it's worth",
    });
  });

  it("finds the first on screen, and clears those a change could settle", () => {
    const errors = errorsOf({ gst: "100", netWeight: "" });
    expect(firstError(errors)).toBe("netWeightMg");
    expect(settle(errors, { gst: "" })).toEqual({ netWeightMg: "Enter the weight" });
    expect(firstError(errorTexts({ holding: ["not found"] } satisfies Errors, ring))).toBeNull();
  });
});

describe("saving", () => {
  it("needs only a weight", () => {
    expect(validateHolding(toInput(ring, null), context)).toMatchObject({
      ok: true,
      value: { netWeightMg: 4500, acquiredOn: null, purchasePricePaise: null },
    });
  });

  it("sends no price for a gift, even if one was typed before", () => {
    const input = toInput({ ...ring, price: "5000", gst: "10", acquisition: "gift" }, null);
    expect(input).toMatchObject({ purchasePricePaise: null, gstPaise: null });
  });

  it("changes nothing in a piece that is saved as it was", () => {
    const pieces: Holding[] = [
      testPiece({ huid: "AB12CD", seller: "Joy", gstPaise: 1050 }).holding,
      testPiece({ acquisition: "gift", acquiredOn: null }).holding,
      testPiece({ kind: "coin", jewelleryType: null, fineness: 999, acquiredOn: "2012-02" }).holding,
    ];
    for (const holding of pieces) {
      const input = toInput(fromHolding(holding), holding);
      for (const [key, value] of Object.entries(input)) {
        expect([key, value]).toEqual([key, holding[key as keyof Holding]]);
      }
    }
  });

  it("leaves a gift's old price alone unless it was bought", () => {
    const gift = testPiece({ acquisition: "gift", purchasePricePaise: 5_000 }).holding;
    expect(toInput(fromHolding(gift), gift)).not.toHaveProperty("purchasePricePaise");
    const inherited = toInput({ ...fromHolding(gift), acquisition: "inheritance" }, gift);
    for (const field of ["purchasePricePaise", "makingChargesPaise", "gstPaise"]) expect(inherited).not.toHaveProperty(field);
    const bought = testPiece({}).holding;
    expect(toInput({ ...fromHolding(bought), acquisition: "gift" }, bought)).toMatchObject({ purchasePricePaise: null });
  });
});

describe("leaving", () => {
  it("asks only when something typed would be lost", () => {
    expect(wouldLose(choosePiece(fresh, "coin", null), fresh, false)).toBe(false);
    expect(wouldLose({ ...fresh, acquisition: "gift", fineness: 750 }, fresh, false)).toBe(false);
    expect(wouldLose(ring, fresh, false)).toBe(true);
    expect(wouldLose({ ...choosePiece(fresh, "coin", null), name: "Lakshmi coin" }, fresh, false)).toBe(true);
  });

  it("asks after any change to a stored piece", () => {
    const start = fromHolding(testPiece().holding);
    expect(wouldLose({ ...start }, start, true)).toBe(false);
    expect(wouldLose({ ...start, acquisition: "gift" }, start, true)).toBe(true);
  });
});

it("the next piece keeps the owner, purity and how you got it", () => {
  const next = nextValues({ ...ring, fineness: 750, acquisition: "gift", year: "2012" });
  expect(next).toEqual({ ...fresh, fineness: 750, acquisition: "gift" });
});

it("the keyboard's Next skips what isn't on screen", () => {
  const shut = { charges: false, more: false };
  expect(inputOrder(ring, shut)).toEqual(["name", "netWeightMg", "acquiredOn", "purchasePricePaise"]);
  expect(inputOrder({ ...ring, acquisition: "gift", precision: "none" }, { charges: true, more: true })).toEqual([
    "name",
    "netWeightMg",
    "grossWeightMg",
    "huid",
    "seller",
    "notes",
  ]);
});

describe("the estimate", () => {
  const estimate = (changes: Partial<FormValues>) => estimateText({ ...ring, netWeight: "10", ...changes }, history, today);

  it("offers a price for a bought piece without one", () => {
    expect(estimate({ precision: "month", year: "2019", month: 4 })).toEqual({
      lead: "If you don't remember, we'll use",
      figure: "about ₹27,508",
      note: "From the average gold price in Apr 2019, without making charges.",
    });
    expect(estimate({ year: "2019", price: "5" })).toBeNull();
  });

  it("says what a gift was worth", () => {
    expect(estimate({ year: "2019", acquisition: "gift" })?.lead).toBe("It was worth");
  });

  it("says why there isn't one", () => {
    expect(estimate({ year: "1970" })).toEqual({ note: "We don't have gold prices that far back" });
    expect(estimate({ precision: "month", year: "2022", month: 4 })).toEqual({
      note: "We don't have a price for that month yet",
    });
  });

  it("waits for a weight and a date that has come", () => {
    expect(estimate({ netWeight: "" })).toBeNull();
    expect(estimate({ year: "" })).toBeNull();
    expect(estimate({ year: "2027" })).toBeNull();
  });
});
