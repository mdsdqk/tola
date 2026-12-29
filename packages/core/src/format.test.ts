import { expect, test } from "vitest";
import {
  formatDate,
  formatExactRupees,
  formatGain,
  formatGramsInput,
  formatInstant,
  formatPercent,
  formatPercentInput,
  formatPurity,
  formatRupees,
  formatRupeesInput,
  formatShortDate,
  formatWeight,
  karatLabel,
} from "./format";
import { parseDecimal } from "./parse";

test("formatRupees examples", () => {
  expect(formatRupees(19672172)).toBe("₹1,96,722");
  expect(formatRupees(-1367217)).toBe("\u2212₹13,672");
  expect(formatRupees(0)).toBe("₹0");
  expect(formatRupees(49)).toBe("₹0");
  expect(formatRupees(-49)).toBe("₹0");
  expect(formatRupees(50)).toBe("₹1");
  expect(formatRupees(-50)).toBe("\u2212₹1");
});

test("formatExactRupees examples", () => {
  expect(formatExactRupees(8500000)).toBe("₹85,000");
  expect(formatExactRupees(8500050)).toBe("₹85,000.50");
});

test("formatGain examples", () => {
  expect(formatGain(669200)).toBe("+₹6,692");
  expect(formatGain(-100000)).toBe("\u2212₹1,000");
  expect(formatGain(0)).toBe("₹0");
});

test("formatWeight examples", () => {
  expect(formatWeight(10500)).toBe("10.500 g");
  expect(formatWeight(100_000_000)).toBe("1,00,000.000 g");
});

test("input formatters and round trips", () => {
  expect(formatRupeesInput(8500000)).toBe("85,000");
  expect(formatRupeesInput(8500050)).toBe("85,000.50");
  expect(formatGramsInput(10500)).toBe("10.5");
  expect(formatGramsInput(10000)).toBe("10");

  for (const paise of [0, 1, 50, 99, 100, 8500000, 8500050, 19672172]) {
    expect(parseDecimal(formatRupeesInput(paise), 2)).toBe(paise);
  }
  for (const mg of [0, 1, 10, 100, 999, 1000, 10500, 10000, 10501, 100_000_000]) {
    expect(parseDecimal(formatGramsInput(mg), 3)).toBe(mg);
  }
});

test("percent and purity", () => {
  expect(formatPercent(1000)).toBe("10%");
  expect(formatPercent(250)).toBe("2.5%");
  expect(formatPercent(25)).toBe("0.25%");
  expect(formatPercentInput(1000)).toBe("10");
  expect(formatPercentInput(250)).toBe("2.5");
  expect(formatPercentInput(25)).toBe("0.25");
  expect(karatLabel(999)).toBe("24K");
  expect(karatLabel(995)).toBe("24K");
  expect(formatPurity(916)).toBe("22K (916)");
});

test("dates and instants", () => {
  expect(formatDate("2019-04-14")).toBe("14 Apr 2019");
  expect(formatShortDate("2026-12-02")).toBe("2 Dec");
  expect(formatInstant("2026-12-02T04:00:00.000Z")).toBe("2 Dec 2026, 9:30 am");
  expect(formatInstant("2026-12-02T18:29:00.000Z")).toBe("2 Dec 2026, 11:59 pm");
  expect(formatInstant("2026-12-02T18:31:00.000Z")).toBe("3 Dec 2026, 12:01 am");
});
