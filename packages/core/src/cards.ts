import { costOf, priceOn, worthAt, type PriceHistory, type PricedPiece } from "./prices";
import { addDays, addYears, daysBetween, isRealDate, middleOf } from "./time";
import type { Holding, Rate } from "./types";
import { divRoundHalfUp } from "./valuation";

export type CardPiece = PricedPiece & Pick<Holding, "id" | "status" | "acquisition">;

/** The facts only. The app writes the words. */
export type Card =
  | { kind: "anniversary"; pieceId: string; years: number; when: "today" | "thisMonth" | { on: string } }
  | { kind: "grown"; pieceId: string; timesTenths: number; since: string; paid: boolean }
  | { kind: "mostValuable"; pieceId: string; valuePaise: number }
  | { kind: "heaviest"; pieceId: string; weightMg: number }
  | { kind: "longest"; pieceId: string; years: number }
  | { kind: "latest"; pieceId: string; since: string }
  | { kind: "last30Days"; changePaise: number; changePaisePerGram: number }
  | { kind: "thousandRupees"; year: string; valuePaise: number };

/** When each card was last shown, as a count of openings. */
export type SeenCards = Readonly<Record<string, number>>;

export interface CardsInput {
  pieces: CardPiece[];
  rate: Rate | null;
  /** Null when the price is old, or that day's isn't known. */
  priceThirtyDaysAgo: number | null;
  history: PriceHistory;
  today: string;
  seen: SeenCards;
  /** Goes up by one each time a new set is due. Starts at 1. */
  opening: number;
}

interface Candidate {
  key: string;
  card: Card;
}

const MOST_CARDS = 3;
const DAYS_BEFORE = 14;
const WORTH_SAYING_TENTHS = 13;
const EARLIER_YEARS = ["2005", "2010", "2012", "2015", "2018", "2020"];
const TEN_RUPEES = 1000n;
const THOUSAND_RUPEES = 100_000n;

function wholeYears(from: string, to: string): number {
  const years = Number(to.slice(0, 4)) - Number(from.slice(0, 4));
  return to.slice(5) < from.slice(5) ? years - 1 : years;
}

/** Shown once in the two weeks before, and on the day itself. With only a month, once in that month. */
function anniversary(piece: CardPiece, today: string, seen: SeenCards): (Candidate & { isToday: boolean }) | null {
  const { id, acquiredOn } = piece;
  if (acquiredOn === null || acquiredOn.length === 4) return null;
  const thisYear = Number(today.slice(0, 4));
  const since = Number(acquiredOn.slice(0, 4));

  if (!isRealDate(acquiredOn)) {
    const key = `anniversary:${id}:${thisYear}`;
    if (acquiredOn.slice(5) !== today.slice(5, 7) || since >= thisYear || seen[key]) return null;
    return { key, isToday: false, card: { kind: "anniversary", pieceId: id, years: thisYear - since, when: "thisMonth" } };
  }

  let next = addYears(acquiredOn, thisYear - since);
  if (next < today) next = addYears(acquiredOn, thisYear + 1 - since);
  const years = Number(next.slice(0, 4)) - since;
  if (years < 1 || next > addDays(today, DAYS_BEFORE)) return null;
  const isToday = next === today;
  const key = `anniversary:${id}:${next.slice(0, 4)}${isToday ? ":day" : ""}`;
  if (!isToday && seen[key]) return null;
  return { key, isToday, card: { kind: "anniversary", pieceId: id, years, when: isToday ? "today" : { on: next } } };
}

function fromPieces(pieces: CardPiece[], rate: Rate, history: PriceHistory, today: string): Candidate[] {
  const cards: Candidate[] = [];
  const add = (card: Extract<Card, { pieceId: string }>) => cards.push({ key: `${card.kind}:${card.pieceId}`, card });
  const worth = (piece: CardPiece) => worthAt(piece, rate.pricePaisePerGram);
  const metal = pieces.filter((piece) => piece.kind !== "manual");
  const dated = metal
    .flatMap((piece) =>
      piece.acquiredOn === null ? [] : [{ piece, since: piece.acquiredOn, day: middleOf(piece.acquiredOn, today) }],
    )
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));

  dated
    .flatMap(({ piece, since }) => {
      const cost = costOf(piece, history);
      if (cost.costPaise === null || cost.costPaise === 0) return [];
      const timesTenths = Number(divRoundHalfUp(BigInt(worth(piece)) * 10n, BigInt(cost.costPaise)));
      const paid = piece.acquisition === "purchase" && !cost.estimated;
      return timesTenths > WORTH_SAYING_TENTHS ? [{ pieceId: piece.id, timesTenths, since, paid }] : [];
    })
    .sort((a, b) => b.timesTenths - a.timesTenths)
    .forEach((grown) => add({ kind: "grown", ...grown }));

  const top = [...pieces].sort((a, b) => worth(b) - worth(a))[0];
  if (top && pieces.length > 1) add({ kind: "mostValuable", pieceId: top.id, valuePaise: worth(top) });

  const heavy = [...metal].sort((a, b) => (b.netWeightMg ?? 0) - (a.netWeightMg ?? 0))[0];
  if (heavy && metal.length > 1 && heavy !== top) {
    add({ kind: "heaviest", pieceId: heavy.id, weightMg: heavy.netWeightMg ?? 0 });
  }

  const oldest = dated[0];
  const newest = dated[dated.length - 1];
  if (oldest && dated.length > 1 && wholeYears(oldest.day, today) >= 2) {
    add({ kind: "longest", pieceId: oldest.piece.id, years: wholeYears(oldest.day, today) });
  }
  if (newest && dated.length > 2) add({ kind: "latest", pieceId: newest.piece.id, since: newest.since });
  return cards;
}

function fromPrice(pieces: CardPiece[], rate: Rate, before: number | null, history: PriceHistory, today: string): Candidate[] {
  const cards: Candidate[] = [];
  const metal = pieces.filter((piece) => piece.kind !== "manual");
  if (before !== null && before !== rate.pricePaisePerGram && metal.length > 0) {
    const changePaise = metal.reduce(
      (total, piece) => total + worthAt(piece, rate.pricePaisePerGram) - worthAt(piece, before),
      0,
    );
    const changePaisePerGram = rate.pricePaisePerGram - before;
    cards.push({ key: "last30Days", card: { kind: "last30Days", changePaise, changePaisePerGram } });
  }
  for (const year of EARLIER_YEARS) {
    const then = priceOn(year, history).pricePaisePerGram;
    if (then === null || year >= today.slice(0, 4)) continue;
    const tens = divRoundHalfUp(THOUSAND_RUPEES * BigInt(rate.pricePaisePerGram), BigInt(then) * TEN_RUPEES);
    const valuePaise = Number(tens * TEN_RUPEES);
    cards.push({ key: `thousandRupees:${year}`, card: { kind: "thousandRupees", year, valuePaise } });
  }
  return cards;
}

/** Up to three cards: a timely one if there is one, one about a piece, one about the price. */
export function cardsFor(input: CardsInput): { cards: Card[]; seen: SeenCards } {
  const { rate, history, today, seen, opening } = input;
  const pieces = input.pieces.filter((piece) => piece.status === "held");
  if (rate === null || pieces.length === 0) return { cards: [], seen };

  // Sorting is stable, so cards never shown keep the order they were listed in.
  const leastRecent = (list: Candidate[]) => [...list].sort((a, b) => (seen[a.key] ?? 0) - (seen[b.key] ?? 0));
  const ofPieces = leastRecent(fromPieces(pieces, rate, history, today));
  const ofPrice = leastRecent(fromPrice(pieces, rate, input.priceThirtyDaysAgo, history, today));
  const timely = pieces.flatMap((piece) => anniversary(piece, today, seen) ?? []);
  const lead = timely.find((item) => item.isToday) ?? timely[0];

  const chosen: Candidate[] = lead ? [lead] : [];
  const take = (list: Candidate[]) => {
    const next = list.find(({ card }) =>
      chosen.every(({ card: other }) => {
        const samePiece = "pieceId" in card && "pieceId" in other && card.pieceId === other.pieceId;
        return card.kind !== other.kind && !samePiece;
      }),
    );
    if (next && chosen.length < MOST_CARDS) chosen.push(next);
  };
  take(ofPieces);
  take(ofPrice);
  take(ofPieces);
  take(ofPrice);

  return {
    cards: chosen.map(({ card }) => card),
    seen: { ...seen, ...Object.fromEntries(chosen.map(({ key }) => [key, opening])) },
  };
}
