import type { Card } from "@tola/core";
import { expect, test } from "vitest";

import { testPiece } from "../test-row";
import { cardText } from "./card-text";
import { filterTitle } from "./filter-title";

const pieces = [testPiece().holding];
const words = (card: Card) => {
  const text = cardText(card, pieces);
  return text && `${text.figure} | ${text.text} | ${text.small}`;
};

test("a piece's card says what's worth knowing about it", () => {
  expect(words({ kind: "anniversary", pieceId: "h1", years: 7, when: "today" })).toBe(
    "Today | 7 years since you got it | Wedding necklace",
  );
  expect(words({ kind: "grown", pieceId: "h1", timesTenths: 33, since: "2019-04-14", paid: false })).toBe(
    "3.3 times | what it was worth in 2019 | Wedding necklace",
  );
  expect(words({ kind: "heaviest", pieceId: "h1", weightMg: 10_000 })).toBe(
    "10 g | your heaviest piece | Wedding necklace",
  );
});

test("a card about a piece that has gone isn't shown", () => {
  expect(words({ kind: "heaviest", pieceId: "gone", weightMg: 1 })).toBeNull();
});

test("a fall in the last 30 days is shown as one", () => {
  expect(words({ kind: "last30Days", changePaise: -500_000, changePaisePerGram: -5_000 })).toMatch(/^−.*₹50 a gram down$/);
});

test("the heading says whose or which gold the figures are about", () => {
  const members = [{ id: "a", name: "Asha" }];
  expect(filterTitle(null, members)).toBe("Your gold");
  expect(filterTitle({ by: "member", key: "a" }, members)).toBe("Asha's gold");
  expect(filterTitle({ by: "purity", key: "22K" }, members)).toBe("22K gold");
  expect(filterTitle({ by: "purity", key: "none" }, members)).toBe("No purity");
  expect(filterTitle({ by: "kind", key: "coin" }, members)).toBe("Coins");
});
