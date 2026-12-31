import { expect, test } from "vitest";

import { explain, type Topic } from "./explain-text";

const words = (topic: Topic) => JSON.stringify(explain(topic));

test("XIRR is a yearly rate, up or down, and says why it's missing", () => {
  expect(words({ kind: "xirr", bps: 1240, onePiece: false })).toContain("earned 12.4% every year");
  expect(words({ kind: "xirr", bps: -300, onePiece: true })).toContain("lost 3.0% every year");
  expect(words({ kind: "xirr", bps: null, onePiece: true })).toContain("a year or more");
});

test("gifts and estimates are explained apart or together", () => {
  expect(explain({ kind: "counted", gifts: true, estimatedCount: 0 }).title).toBe("Gifts and inheritance");
  expect(explain({ kind: "counted", gifts: false, estimatedCount: 1 }).title).toBe("Estimated prices");
  expect(explain({ kind: "counted", gifts: true, estimatedCount: 2 }).title).toBe("What these figures count");
});

test("an exact date still says that the price is the month's average", () => {
  const topic = {
    kind: "estimate" as const,
    bought: true,
    acquiredOn: "2019-04-14",
    karat: "22K",
    paisePerGram: 274_800,
    weightMg: 10_000,
    estimatePaise: 2_748_000,
  };
  expect(words(topic)).toContain("22K gold that month, on average");
  expect(words({ ...topic, acquiredOn: "2019" })).toContain("22K gold that year, on average");
  expect(words(topic)).toContain("Reserve Bank of India");
});
