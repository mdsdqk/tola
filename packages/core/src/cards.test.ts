import { expect, test } from "vitest";

import { cardsFor, type CardPiece, type CardsInput, type SeenCards } from "./cards";

const history = { months: {}, financialYears: { "2009": 160_000, "2010": 190_000, "2019": 380_000, "2020": 480_000 } };
const rate = { pricePaisePerGram: 1_236_800, asOf: "2026-12-31T04:00:00Z" };

const piece = (id: string, more: Partial<CardPiece> = {}): CardPiece => ({
  id,
  kind: "jewellery",
  fineness: 916,
  netWeightMg: 10_000,
  currentValuePaise: null,
  acquisition: "purchase",
  acquiredOn: null,
  purchasePricePaise: null,
  status: "held",
  ...more,
});
const cards = (pieces: CardPiece[], more: Partial<CardsInput> = {}) =>
  cardsFor({ pieces, rate, priceThirtyDaysAgo: 1_200_000, history, today: "2026-12-31", seen: {}, opening: 1, ...more });
const household = [
  piece("necklace", { netWeightMg: 24_000, acquiredOn: "2010-06", purchasePricePaise: 4_000_000 }),
  piece("coin", { kind: "coin", fineness: 999, netWeightMg: 5_000, acquiredOn: "2020-11-14" }),
  piece("ring", { fineness: 750, netWeightMg: 4_000, acquiredOn: "2020", acquisition: "gift" }),
];

test("a set has different kinds about different pieces, with one about the price", () => {
  const { cards: set } = cards(household);
  expect(set).toHaveLength(3);
  expect(new Set(set.map((card) => card.kind)).size).toBe(3);
  expect(set.filter((card) => !("pieceId" in card))).toHaveLength(1);
  const ids = set.flatMap((card) => ("pieceId" in card ? [card.pieceId] : []));
  expect(new Set(ids).size).toBe(ids.length);
});

test("each opening moves on, and a set comes back only after the others", () => {
  let seen: SeenCards = {};
  const sets: string[] = [];
  for (let opening = 1; opening <= 4; opening += 1) {
    const next = cards(household, { seen, opening });
    seen = next.seen;
    sets.push(JSON.stringify(next.cards));
  }
  expect(new Set(sets).size).toBe(3);
  expect(sets[3]).toBe(sets[0]);
});

test("an anniversary shows once before the day, then leads on the day", () => {
  const bought = [piece("chain", { acquiredOn: "2020-01-08" })];
  const first = cards(bought);
  expect(first.cards[0]).toEqual({ kind: "anniversary", pieceId: "chain", years: 7, when: { on: "2027-01-08" } });
  const again = cards(bought, { seen: first.seen, opening: 2 });
  expect(again.cards.some((card) => card.kind === "anniversary")).toBe(false);
  const day = cards(bought, { seen: again.seen, opening: 3, today: "2027-01-08" });
  expect(day.cards[0]).toEqual({ kind: "anniversary", pieceId: "chain", years: 7, when: "today" });
});

test("a day too early, the first year, and a year alone have no anniversary", () => {
  const kinds = (acquiredOn: string) => cards([piece("a", { acquiredOn })]).cards.map((card) => card.kind);
  expect(kinds("2020-01-15")).not.toContain("anniversary");
  expect(kinds("2020-01-14")).toContain("anniversary");
  expect(kinds("2026-12-31")).not.toContain("anniversary");
  expect(kinds("2020")).not.toContain("anniversary");
  expect(kinds("2020-12")).toContain("anniversary");
});

test("29 February is kept on the 28th", () => {
  const { cards: set } = cards([piece("a", { acquiredOn: "2020-02-29" })], { today: "2027-02-28" });
  expect(set[0]).toMatchObject({ kind: "anniversary", years: 7, when: "today" });
});

test("a fall is said plainly", () => {
  const { cards: set } = cards([piece("a", { fineness: 999, netWeightMg: 1_000 })], { priceThirtyDaysAgo: 1_300_000 });
  expect(set).toContainEqual({ kind: "last30Days", changePaise: -63_200, changePaisePerGram: -63_200 });
});

test("₹1,000 from an earlier year is rounded to ten rupees", () => {
  // 2010: three months at 160000 and nine at 190000 average 182500. 1000 x 1236800 / 182500 is 6776.99.
  const { cards: set } = cards([piece("a")], { priceThirtyDaysAgo: null });
  expect(set).toContainEqual({ kind: "thousandRupees", year: "2010", valuePaise: 678_000 });
});

test("nothing is said without a rate or a piece", () => {
  expect(cards(household, { rate: null }).cards).toEqual([]);
  expect(cards([piece("a", { status: "sold" })]).cards).toEqual([]);
});
