import { describe, expect, it } from "vitest";

import { rateMessage } from "./rate-message";

// 1 Dec in India, though still 30 Nov in UTC.
const rate = { asOf: "2026-11-30T20:00:00.000Z" };

describe("rateMessage", () => {
  it("names the day of the price still in use", () => {
    expect(rateMessage("failed", rate)).toBe("Couldn't get a newer price. Using the one from 1 Dec.");
  });

  it("says the gold is safe when there's no price at all", () => {
    expect(rateMessage("failed", null)).toBe("Couldn't get the price. Check your internet and try again.");
  });

  it("says when there's nothing newer", () => {
    expect(rateMessage("unchanged", rate)).toBe("There's no newer price yet");
    expect(rateMessage("skipped", rate)).toBe("There's no newer price yet");
  });

  it("confirms a new one", () => {
    expect(rateMessage("updated", rate)).toBe("Got the latest price");
  });
});
