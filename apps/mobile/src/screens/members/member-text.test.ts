import { expect, test } from "vitest";

import { memberHoldingsLine, memberNameError, stillOwnsMessage } from "./member-text";

test("held count is always shown, sold only when there are any", () => {
  expect(memberHoldingsLine(3, 0)).toBe("3 pieces");
  expect(memberHoldingsLine(1, 0)).toBe("1 piece");
  expect(memberHoldingsLine(3, 1)).toBe("3 pieces, 1 sold");
  expect(memberHoldingsLine(0, 1)).toBe("0 pieces, 1 sold");
});

test("remove is blocked with the pieces the member still owns", () => {
  expect(stillOwnsMessage("Ravi", 1, 0)).toBe("Ravi still owns 1 piece. Move or delete it first.");
  expect(stillOwnsMessage("Ravi", 0, 1)).toBe(
    "Ravi still owns 1 sold piece. Move or delete it first.",
  );
  expect(stillOwnsMessage("Ravi", 1, 1)).toBe(
    "Ravi still owns 1 piece and 1 sold piece. Move or delete it first.",
  );
  expect(stillOwnsMessage("Ravi", 2, 3)).toBe(
    "Ravi still owns 2 pieces and 3 sold pieces. Move or delete it first.",
  );
});

test("a taken name uses the household wording", () => {
  expect(memberNameError("Has already been taken")).toBe(
    "Someone in your household already has this name.",
  );
  expect(memberNameError("Can't be blank")).toBe("Can't be blank");
  expect(memberNameError(undefined)).toBeUndefined();
});
