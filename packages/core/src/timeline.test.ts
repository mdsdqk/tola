import { expect, test } from "vitest";

import { valueOverTime, type TimelinePiece } from "./timeline";

const history = { months: { "2026-05": 1_000_000, "2026-07": 1_200_000 }, financialYears: { "1976": 5_400, "2025": 900_000 } };
const rate = { pricePaisePerGram: 1_300_000, asOf: "2026-12-31T04:00:00Z" };
const today = "2026-12-31";

const piece = (id: string, more: Partial<TimelinePiece> = {}): TimelinePiece => ({
  id,
  kind: "coin",
  fineness: 999,
  netWeightMg: 1000,
  currentValuePaise: null,
  acquiredOn: null,
  purchasePricePaise: null,
  status: "held",
  ...more,
});
const on = (line: ReturnType<typeof valueOverTime>, date: string) =>
  line.points.find((point) => point.date === date)?.valuePaise;

test("the line runs from a year ago to today's worth", () => {
  const line = valueOverTime([piece("a")], history, rate, "1y", today);
  expect(line.points[0]).toEqual({ date: "2025-12-31", valuePaise: 900_000 });
  expect(line.points.at(-1)).toEqual({ date: today, valuePaise: 1_300_000 });
  expect(line.undatedCount).toBe(1);
  expect(line.dots).toEqual([]);
});

test("a piece steps in on its day, with a dot on the line", () => {
  const line = valueOverTime([piece("a"), piece("b", { acquiredOn: "2026-05-15" })], history, rate, "1y", today);
  expect(line.dots).toEqual([{ id: "b", date: "2026-05-15", valuePaise: 2_000_000 }]);
  expect(on(line, "2026-05-14")).toBeLessThan(1_000_001);
  expect(on(line, "2026-05-15")).toBe(2_000_000);
});

test("a month without a price is crossed in a straight line", () => {
  // 30 of the 61 days from 15 May to 15 July.
  const line = valueOverTime([piece("a", { acquiredOn: "2026-06-14" })], history, rate, "1y", today);
  expect(line.dots[0]?.valuePaise).toBe(Math.round(1_000_000 + (200_000 * 30) / 61));
});

test("all starts at the first piece, or where the prices begin", () => {
  expect(valueOverTime([piece("a", { acquiredOn: "2010" })], history, rate, "all", today).points[0]?.date).toBe("2010-07-01");
  const old = valueOverTime([piece("a", { acquiredOn: "1960" })], history, rate, "all", today);
  expect(old.points[0]).toEqual({ date: "1976-04-15", valuePaise: 5_400 });
  expect(old.dots).toEqual([]);
});

test("something else stays at its entered value from its date, and sold pieces are left out", () => {
  const line = valueOverTime(
    [
      piece("fund", { kind: "manual", fineness: null, netWeightMg: null, currentValuePaise: 700, acquiredOn: "2026-07-15" }),
      piece("sold", { status: "sold" }),
    ],
    history,
    rate,
    "1y",
    today,
  );
  expect(on(line, "2026-07-14")).toBe(0);
  expect(on(line, "2026-07-15")).toBe(700);
  expect(line.points.at(-1)?.valuePaise).toBe(700);
});

test("a piece dated this year without a month is never in the future", () => {
  const line = valueOverTime([piece("a", { acquiredOn: "2026" })], history, rate, "1y", "2026-03-01");
  expect(line.dots.map((dot) => dot.date)).toEqual(["2026-03-01"]);
});

test("no pieces gives a flat line, not an error", () => {
  expect(valueOverTime([], history, rate, "all", today).points.every((point) => point.valuePaise === 0)).toBe(true);
});
