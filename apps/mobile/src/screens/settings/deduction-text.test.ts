import { expect, test } from "vitest";

import { deductionInput, deductionsChanged, deductionTextsFrom } from "./deduction-text";

const stored = { jewellery: 1000, coin: 300, bar: 200, digital: 300, sgb: 0 };

test("stored deductions show as percentages with spare decimals trimmed", () => {
  expect(deductionTextsFrom(stored)).toEqual({
    jewellery: "10",
    coin: "3",
    bar: "2",
    digital: "3",
    sgb: "0",
  });
  expect(deductionTextsFrom({ ...stored, jewellery: 1050 }).jewellery).toBe("10.5");
});

test("a change is a parsed value that differs from what is stored", () => {
  const texts = deductionTextsFrom(stored);
  expect(deductionsChanged(texts, stored)).toBe(false);
  expect(deductionsChanged({ ...texts, jewellery: "10.0" }, stored)).toBe(false);
  expect(deductionsChanged({ ...texts, coin: "3.5" }, stored)).toBe(true);
  expect(deductionsChanged({ ...texts, bar: "2.555" }, stored)).toBe(true);
  expect(deductionsChanged({ ...texts, sgb: "" }, stored)).toBe(true);
});

test("typed percentages become basis points", () => {
  expect(deductionInput({ jewellery: "10", coin: "3.5", bar: "2", digital: "3", sgb: "0" })).toEqual({
    jewellery: 1000,
    coin: 350,
    bar: 200,
    digital: 300,
    sgb: 0,
  });
  expect(deductionInput({ jewellery: "", coin: "3.555", bar: "2", digital: "3", sgb: "0" })).toEqual({
    jewellery: "",
    coin: "3.555",
    bar: 200,
    digital: 300,
    sgb: 0,
  });
});
