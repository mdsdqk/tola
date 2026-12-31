import { expect, test } from "vitest";

import { testPiece } from "../test-row";
import { noReturnsText } from "./no-returns-text";

const piece = (changes: Parameters<typeof testPiece>[0]) => testPiece({ purchasePricePaise: null, ...changes }).holding;

test("a date is only asked for when one is missing", () => {
  expect(noReturnsText([piece({ acquiredOn: null })])).toMatch(/^Add when you got it/);
  expect(noReturnsText([piece({ acquiredOn: null }), piece({})])).toMatch(/^Add when you got these/);
  expect(noReturnsText([piece({ acquiredOn: "1970" })])).toMatch(/^We don't have a price/);
});

test("a value that was typed in needs what was paid", () => {
  expect(noReturnsText([piece({ kind: "manual", acquiredOn: null })])).toMatch(/^Add what you paid/);
  expect(noReturnsText([piece({ kind: "manual", acquisition: "gift", acquiredOn: null })])).toMatch(/^We don't have/);
});
