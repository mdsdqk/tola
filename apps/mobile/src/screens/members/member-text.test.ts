import { expect, test } from "vitest";

import { memberHoldingsLine, memberNameError, stillOwnsMessage } from "./member-text";

test("held count is always shown, sold only when there are any", () => {
  expect(memberHoldingsLine(3, 0)).toBe("3 holdings");
  expect(memberHoldingsLine(1, 0)).toBe("1 holding");
  expect(memberHoldingsLine(3, 1)).toBe("3 holdings, 1 sold");
  expect(memberHoldingsLine(0, 1)).toBe("0 holdings, 1 sold");
});

test("remove is blocked with the holdings the member still owns", () => {
  expect(stillOwnsMessage("Ravi", 1, 0)).toBe("Ravi still owns 1 holding. Move or delete it first.");
  expect(stillOwnsMessage("Ravi", 0, 1)).toBe(
    "Ravi still owns 1 sold holding. Move or delete it first.",
  );
  expect(stillOwnsMessage("Ravi", 1, 1)).toBe(
    "Ravi still owns 1 holding and 1 sold holding. Move or delete it first.",
  );
  expect(stillOwnsMessage("Ravi", 2, 3)).toBe(
    "Ravi still owns 2 holdings and 3 sold holdings. Move or delete it first.",
  );
});

test("a taken name uses the household wording", () => {
  expect(memberNameError("Has already been taken")).toBe(
    "Someone in your household already has this name.",
  );
  expect(memberNameError("Can't be blank")).toBe("Can't be blank");
  expect(memberNameError(undefined)).toBeUndefined();
});
