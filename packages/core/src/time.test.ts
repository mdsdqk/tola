import { expect, test } from "vitest";
import { daysBetween, indiaDate, isRateStale, isRealDate, rateAge } from "./time";

test("leap days", () => {
  expect(isRealDate("2024-02-29")).toBe(true);
  expect(isRealDate("2000-02-29")).toBe(true);
  expect(isRealDate("2025-02-29")).toBe(false);
  expect(isRealDate("1900-02-29")).toBe(false);
  expect(isRealDate("2026-02-30")).toBe(false);
  expect(isRealDate("2026-13-01")).toBe(false);
  expect(isRealDate("2026-12-2")).toBe(false);
  expect(daysBetween("2024-02-28", "2024-03-01")).toBe(2);
  expect(daysBetween("2025-02-28", "2025-03-01")).toBe(1);
});

test("23:59 and 00:01 IST around midnight", () => {
  expect(indiaDate("2026-12-02T18:29:00.000Z")).toBe("2026-12-02");
  expect(indiaDate("2026-12-02T18:30:00.000Z")).toBe("2026-12-03");
  expect(indiaDate("2026-12-02T18:31:00.000Z")).toBe("2026-12-03");
  expect(indiaDate("2026-12-02T04:00:00.000Z")).toBe("2026-12-02");
});

test("rate staleness is more than 72 hours", () => {
  expect(isRateStale("2026-12-01T04:00:00.000Z", "2026-12-04T04:00:00.000Z")).toBe(false);
  expect(isRateStale("2026-12-01T04:00:00.000Z", "2026-12-04T04:00:00.001Z")).toBe(true);
});

test("rateAge uses India dates", () => {
  expect(rateAge("2026-12-02T04:00:00.000Z", "2026-12-02T12:00:00.000Z")).toBe("today");
  expect(rateAge("2026-12-01T04:00:00.000Z", "2026-12-02T12:00:00.000Z")).toBe("yesterday");
  expect(rateAge("2026-11-28T04:00:00.000Z", "2026-12-02T12:00:00.000Z")).toBe("4 days old");
  expect(rateAge("2026-12-03T04:00:00.000Z", "2026-12-02T12:00:00.000Z")).toBe("today");
  expect(rateAge("2026-12-02T18:31:00.000Z", "2026-12-02T18:29:00.000Z")).toBe("today");
});
