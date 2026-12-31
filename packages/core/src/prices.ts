import { isPartialDate } from "./time";
import type { Holding } from "./types";
import { divRoundHalfUp, weightValue } from "./valuation";

/** Average prices in India, in paise per gram of 999 gold. */
export interface PriceHistory {
  /** By month, as "2012-04". */
  months: Readonly<Record<string, number>>;
  /** By the year each April starts, as "1976". Used for months that aren't in `months`. */
  financialYears: Readonly<Record<string, number>>;
}

export type NoPriceReason = "undated" | "tooEarly" | "missing";
export type PastPrice =
  | { pricePaisePerGram: number }
  | { pricePaisePerGram: null; reason: NoPriceReason };

export type PricedPiece = Pick<
  Holding,
  "kind" | "fineness" | "netWeightMg" | "currentValuePaise" | "acquiredOn" | "purchasePricePaise"
>;

export type Cost =
  | { costPaise: number; estimated: boolean }
  | { costPaise: null; reason: NoPriceReason };

const FIRST_MONTH = "1976-04";

/** `month` counts from 1. */
export function monthPrice(year: number, month: number, history: PriceHistory): number | null {
  const key = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
  return history.months[key] ?? history.financialYears[String(month >= 4 ? year : year - 1)] ?? null;
}

/** The average for the month, or for the year when only the year is known. */
export function priceOn(date: string | null, history: PriceHistory): PastPrice {
  if (date === null || !isPartialDate(date)) return { pricePaisePerGram: null, reason: "undated" };
  const year = Number(date.slice(0, 4));
  const wholeYear = date.length === 4;
  const months = wholeYear ? Array.from({ length: 12 }, (_, i) => i + 1) : [Number(date.slice(5, 7))];
  const prices = months.flatMap((month) => monthPrice(year, month, history) ?? []);
  if (prices.length === 0) {
    const last = wholeYear ? `${date}-12` : date.slice(0, 7);
    return { pricePaisePerGram: null, reason: last < FIRST_MONTH ? "tooEarly" : "missing" };
  }
  const sum = prices.reduce((total, price) => total + BigInt(price), 0n);
  return { pricePaisePerGram: Number(divRoundHalfUp(sum, BigInt(prices.length))) };
}

/** What was paid, or what the gold alone was worth on that date. For a gift, its value when received. */
export function costOf(piece: PricedPiece, history: PriceHistory): Cost {
  if (piece.purchasePricePaise !== null) return { costPaise: piece.purchasePricePaise, estimated: false };
  if (piece.kind === "manual") return { costPaise: null, reason: "missing" };
  const past = priceOn(piece.acquiredOn, history);
  if (past.pricePaisePerGram === null) return { costPaise: null, reason: past.reason };
  return { costPaise: weightValue(piece, past.pricePaisePerGram), estimated: true };
}

/** What a piece is worth at a price. Something else keeps its entered value. */
export function worthAt(piece: PricedPiece, pricePaisePerGram: number): number {
  return piece.kind === "manual" ? (piece.currentValuePaise ?? 0) : weightValue(piece, pricePaisePerGram);
}
