import { expect, test } from "vitest";
import vectors from "../../../spec/vectors/parsing.json";
import { parseDecimal } from "./parse";

test.each(vectors.cases)("$input / $decimals", ({ input, decimals, expected }) => {
  expect(parseDecimal(input, decimals)).toBe(expected);
});

test("returns null when the scaled value is not a safe integer", () => {
  expect(parseDecimal("90071992547409.92", 2)).toBeNull();
  expect(parseDecimal("90071992547409.91", 2)).toBe(Number.MAX_SAFE_INTEGER);
});
