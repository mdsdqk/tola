import { expect, test } from "vitest";
import parsing from "../../../spec/vectors/parsing.json";
import summary from "../../../spec/vectors/summary.json";
import validation from "../../../spec/vectors/validation.json";
import valuation from "../../../spec/vectors/valuation.json";
import {
  parseDecimal,
  summarize,
  validateHolding,
  valueHolding,
  type Deductions,
  type HoldingInput,
  type Member,
  type Rate,
  type SummaryHolding,
  type ValuationInput,
} from "./index";

test.each(parsing.cases)("parsing $input / $decimals", ({ input, decimals, expected }) => {
  expect(parseDecimal(input, decimals)).toBe(expected);
});

test.each(valuation.cases)("valuation $name", ({ holding, rate, settings, expected }) => {
  expect(
    valueHolding(holding as ValuationInput, rate as Rate | null, settings as Deductions),
  ).toEqual(expected);
});

test.each(summary.cases)("summary $name", ({ holdings, members, rate, settings, expected }) => {
  expect(
    summarize(
      holdings as SummaryHolding[],
      members as Member[],
      rate as Rate | null,
      settings as Deductions,
    ),
  ).toEqual(expected);
});

test.each(validation.cases)("validation $name", (c) => {
  const result = validateHolding(c.input as HoldingInput, validation.context);
  if ("errors" in c && c.errors) {
    expect(result).toEqual({ ok: false, errors: c.errors });
  } else if ("normalized" in c) {
    expect(result).toEqual({ ok: true, value: c.normalized });
  }
});
