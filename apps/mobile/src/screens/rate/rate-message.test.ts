import { describe, expect, it } from "vitest";

import { rateMessage } from "./rate-message";

// 1 Dec in India, though still 30 Nov in UTC.
const rate = { asOf: "2026-11-30T20:00:00.000Z" };

describe("rateMessage", () => {
  it("names the day of the rate still in use", () => {
    expect(rateMessage("failed", rate)).toBe("Couldn't get today's rate. Using the one from 1 Dec.");
  });

  it("says only that it failed when there's no rate", () => {
    expect(rateMessage("failed", null)).toBe("Couldn't get today's rate.");
  });

  it("says when there's nothing newer", () => {
    expect(rateMessage("unchanged", rate)).toBe("There's no newer rate yet.");
    expect(rateMessage("skipped", rate)).toBe("There's no newer rate yet.");
  });

  it("is quiet after a success", () => {
    expect(rateMessage("updated", rate)).toBeNull();
  });
});
