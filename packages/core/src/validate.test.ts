import { expect, test } from "vitest";
import vectors from "../../../spec/vectors/validation.json";
import type { HoldingInput } from "./types";
import {
  validateDeductions,
  validateHolding,
  validateMember,
  validateSale,
} from "./validate";

const today = vectors.context.today;

test.each(vectors.cases)("$name", (c) => {
  const result = validateHolding(c.input as HoldingInput, vectors.context);
  if ("errors" in c && c.errors) {
    expect(result).toEqual({ ok: false, errors: c.errors });
  } else if ("normalized" in c) {
    expect(result).toEqual({ ok: true, value: c.normalized });
  }
});

test("invalid kind does not report kind-dependent fields", () => {
  const result = validateHolding(
    {
      memberId: "asha",
      kind: "necklace",
      name: "Bad",
      acquisition: "gift",
      fineness: 900,
      netWeightMg: 0,
    },
    vectors.context,
  );
  expect(result).toEqual({
    ok: false,
    errors: { kind: ["is invalid"] },
  });
});

test("unknown keys are ignored", () => {
  const result = validateHolding(
    {
      memberId: "asha",
      kind: "coin",
      name: "Coin",
      fineness: 999,
      netWeightMg: 5000,
      acquisition: "gift",
      extra: "nope",
    } as HoldingInput,
    vectors.context,
  );
  expect(result.ok).toBe(true);
});

test("validateSale accepts today and a zero price", () => {
  expect(validateSale({ soldOn: today, salePricePaise: 0 }, { today })).toEqual({
    ok: true,
    value: { soldOn: today, salePricePaise: 0 },
  });
});

test("validateSale requires soldOn and salePricePaise", () => {
  expect(validateSale({}, { today })).toEqual({
    ok: false,
    errors: {
      soldOn: ["can't be blank"],
      salePricePaise: ["can't be blank"],
    },
  });
});

test("validateSale rejects an impossible date", () => {
  expect(validateSale({ soldOn: "2026-02-30", salePricePaise: 1 }, { today })).toEqual({
    ok: false,
    errors: { soldOn: ["is invalid"] },
  });
});

test("validateSale rejects a future date", () => {
  expect(validateSale({ soldOn: "2026-12-03", salePricePaise: 1 }, { today })).toEqual({
    ok: false,
    errors: { soldOn: ["can't be in the future"] },
  });
});

test("validateSale rejects a negative price", () => {
  expect(validateSale({ soldOn: today, salePricePaise: -1 }, { today })).toEqual({
    ok: false,
    errors: { salePricePaise: ["can't be negative"] },
  });
});

test("validateSale rejects a fractional price", () => {
  expect(validateSale({ soldOn: today, salePricePaise: 1.5 }, { today })).toEqual({
    ok: false,
    errors: { salePricePaise: ["is invalid"] },
  });
});

test("validateMember trims a valid name", () => {
  expect(
    validateMember(
      { name: "  Ravi  ", relation: "spouse" },
      { otherNames: ["Asha"], isSelf: false },
    ),
  ).toEqual({ ok: true, value: { name: "Ravi", relation: "spouse" } });
});

test("validateMember requires a name and relation", () => {
  expect(validateMember({}, { otherNames: [], isSelf: false })).toEqual({
    ok: false,
    errors: { name: ["can't be blank"], relation: ["can't be blank"] },
  });
});

test("validateMember rejects a blank name after trim", () => {
  expect(
    validateMember({ name: "   ", relation: "child" }, { otherNames: [], isSelf: false }),
  ).toEqual({ ok: false, errors: { name: ["can't be blank"] } });
});

test("validateMember rejects a name longer than 80", () => {
  expect(
    validateMember(
      { name: "x".repeat(81), relation: "other" },
      { otherNames: [], isSelf: false },
    ),
  ).toEqual({ ok: false, errors: { name: ["is too long"] } });
});

test("validateMember rejects a duplicate name ignoring case and spaces", () => {
  expect(
    validateMember(
      { name: " asha ", relation: "spouse" },
      { otherNames: ["Asha"], isSelf: false },
    ),
  ).toEqual({ ok: false, errors: { name: ["has already been taken"] } });
});

test("validateMember requires self for the self member", () => {
  expect(
    validateMember({ name: "Asha", relation: "spouse" }, { otherNames: [], isSelf: true }),
  ).toEqual({ ok: false, errors: { relation: ["is invalid"] } });
});

test("validateMember accepts self for the self member", () => {
  expect(
    validateMember({ name: "Asha", relation: "self" }, { otherNames: [], isSelf: true }),
  ).toEqual({ ok: true, value: { name: "Asha", relation: "self" } });
});

test("validateMember rejects self for anyone else", () => {
  expect(
    validateMember({ name: "Ravi", relation: "self" }, { otherNames: [], isSelf: false }),
  ).toEqual({ ok: false, errors: { relation: ["is invalid"] } });
});

test("validateMember rejects an unknown relation", () => {
  expect(
    validateMember({ name: "Ravi", relation: "friend" }, { otherNames: [], isSelf: false }),
  ).toEqual({ ok: false, errors: { relation: ["is invalid"] } });
});

const validDeductions = {
  jewellery: 1000,
  coin: 300,
  bar: 200,
  digital: 300,
  sgb: 0,
};

test("validateDeductions accepts the bounds", () => {
  expect(validateDeductions({ ...validDeductions, jewellery: 0, sgb: 10000 })).toEqual({
    ok: true,
    value: { jewellery: 0, coin: 300, bar: 200, digital: 300, sgb: 10000 },
  });
});

test("validateDeductions reports missing keys", () => {
  expect(validateDeductions({ jewellery: 1000 })).toEqual({
    ok: false,
    errors: {
      coin: ["can't be blank"],
      bar: ["can't be blank"],
      digital: ["can't be blank"],
      sgb: ["can't be blank"],
    },
  });
});

test("validateDeductions rejects values outside 0 to 10000", () => {
  expect(validateDeductions({ ...validDeductions, coin: -1, bar: 10001 })).toEqual({
    ok: false,
    errors: { coin: ["is invalid"], bar: ["is invalid"] },
  });
});

test("validateDeductions rejects non-integers", () => {
  expect(validateDeductions({ ...validDeductions, digital: 1.5 })).toEqual({
    ok: false,
    errors: { digital: ["is invalid"] },
  });
});

test("validateDeductions ignores unknown keys", () => {
  expect(validateDeductions({ ...validDeductions, extra: 1 })).toEqual({
    ok: true,
    value: validDeductions,
  });
});
