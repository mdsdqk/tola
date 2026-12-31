import { expect, test } from "vitest";

import type { HoldingRow } from "@/data";

import { EVERYONE, filterAfterChange, showsSearch, visibleRows } from "./filter";

function piece(id: string, memberId: string, name = id, updatedAt = "2026-12-01"): HoldingRow {
  return { holding: { id, memberId, name, updatedAt } } as HoldingRow;
}

const ids = (rows: HoldingRow[]) => rows.map((row) => row.holding.id);
const rows = [piece("a", "asha", "Wedding Necklace"), piece("b", "ravi", "Kada"), piece("c", "asha", "గాజులు")];

test("shows one member's pieces, or everyone's", () => {
  expect(ids(visibleRows(rows, EVERYONE))).toEqual(["a", "b", "c"]);
  expect(ids(visibleRows(rows, { memberId: "asha", search: "" }))).toEqual(["a", "c"]);
});

test("search ignores case and spaces around it, and works in other scripts", () => {
  expect(ids(visibleRows(rows, { memberId: null, search: " NECK " }))).toEqual(["a"]);
  expect(ids(visibleRows(rows, { memberId: null, search: "గాజు" }))).toEqual(["c"]);
  expect(ids(visibleRows(rows, { memberId: "ravi", search: "neck" }))).toEqual([]);
  expect(ids(visibleRows(rows, { memberId: null, search: "%" }))).toEqual([]);
});

test("a piece given to someone else is still in the list", () => {
  const filter = { memberId: "asha", search: "neck" };
  const after = [piece("a", "ravi", "Wedding Necklace", "2026-12-02"), ...rows.slice(1)];
  expect(ids(visibleRows(after, filter))).toEqual([]);
  expect(ids(visibleRows(after, filterAfterChange(rows, after, filter)))).toEqual(["a", "b", "c"]);
});

test("a new piece is always in the list", () => {
  const after = [piece("d", "ravi"), ...rows];
  expect(filterAfterChange(rows, after, { memberId: "asha", search: "" })).toEqual(EVERYONE);
});

test("a deleted piece, or a new rate, leaves the filter alone", () => {
  const filter = { memberId: "asha", search: "" };
  expect(filterAfterChange(rows, rows.slice(1), filter)).toBe(filter);
  expect(filterAfterChange(rows, [...rows], filter)).toBe(filter);
});

test("the search box comes with the ninth piece, and stays while it has text", () => {
  const eight = Array.from({ length: 8 }, (_, index) => piece(String(index), "asha"));
  expect(showsSearch(eight, EVERYONE)).toBe(false);
  expect(showsSearch([...eight, piece("9", "asha")], EVERYONE)).toBe(true);
  expect(showsSearch(eight, { memberId: null, search: "k" })).toBe(true);
});
