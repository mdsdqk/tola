import { expect, test } from "vitest";

import { activeFilterCount, DEFAULT_FILTER, filterFromParams, filtersAreActive } from "./filter";

test("params replace the filter and fill the defaults", () => {
  expect(filterFromParams({ memberId: "ravi" })).toEqual({
    search: "",
    memberId: "ravi",
    kinds: [],
    status: "held",
  });
  expect(filterFromParams({ kind: "coin" })).toEqual({
    search: "",
    memberId: null,
    kinds: ["coin"],
    status: "held",
  });
  expect(filterFromParams({ memberId: "ravi", status: "all" })).toEqual({
    search: "",
    memberId: "ravi",
    kinds: [],
    status: "all",
  });
});

test("an unknown kind or status is ignored", () => {
  expect(filterFromParams({ kind: "watch", status: "lost" })).toEqual(DEFAULT_FILTER);
});

test("status counts as a filter only when it isn't Held", () => {
  expect(activeFilterCount(DEFAULT_FILTER)).toBe(0);
  expect(activeFilterCount({ ...DEFAULT_FILTER, status: "sold" })).toBe(1);
  expect(activeFilterCount({ ...DEFAULT_FILTER, status: "all" })).toBe(1);
  expect(activeFilterCount({ ...DEFAULT_FILTER, memberId: "asha", kinds: ["coin", "bar"] })).toBe(3);
});

test("search counts as an active filter for the empty state", () => {
  expect(filtersAreActive(DEFAULT_FILTER)).toBe(false);
  expect(filtersAreActive({ ...DEFAULT_FILTER, search: "ring" })).toBe(true);
});
