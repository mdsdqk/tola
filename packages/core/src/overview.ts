import { worthAt, type PriceHistory } from "./prices";
import { ratioBps, returns, type Returns, type ReturnsPiece } from "./returns";
import type { Rate } from "./types";

export interface Overview {
  pieceCount: number;
  /** Total weight, whatever the purity. */
  weightMg: number;
  /** Null when a piece needs a rate and there isn't one. */
  valuePaise: number | null;
  /** Null when yesterday's price isn't known, or nothing here follows the price. */
  sinceYesterday: { changePaise: number; changeBps: number } | null;
  returns: Returns;
}

export interface Share {
  key: string;
  pieceCount: number;
  weightMg: number;
  valuePaise: number | null;
  /** Of the total value, or of the weight while there's no value. */
  shareBps: number;
}

function total(pieces: ReturnsPiece[], pricePaisePerGram: number | null): number | null {
  if (pricePaisePerGram === null && pieces.some((piece) => piece.kind !== "manual")) return null;
  // Without a rate only entered values are left, which don't use the price.
  return pieces.reduce((sum, piece) => sum + worthAt(piece, pricePaisePerGram ?? 0), 0);
}

function weight(pieces: ReturnsPiece[]): number {
  return pieces.reduce((sum, piece) => sum + (piece.netWeightMg ?? 0), 0);
}

/** The figures at the top of the dashboard, for the pieces the filter lets through. */
export function overview(
  pieces: ReturnsPiece[],
  rate: Rate | null,
  yesterdayPaisePerGram: number | null,
  history: PriceHistory,
  today: string,
): Overview {
  const held = pieces.filter((piece) => piece.status === "held");
  const valuePaise = total(held, rate?.pricePaisePerGram ?? null);
  const before = yesterdayPaisePerGram === null ? null : total(held, yesterdayPaisePerGram);
  const follows = held.some((piece) => piece.kind !== "manual");
  const changePaise = valuePaise === null || before === null ? null : valuePaise - before;
  return {
    pieceCount: held.length,
    weightMg: weight(held),
    valuePaise,
    sinceYesterday:
      changePaise === null || before === null || before === 0 || !follows
        ? null
        : { changePaise, changeBps: ratioBps(changePaise, before) },
    returns: returns(held, rate, history, today),
  };
}

/** How the pieces are split by `keyOf`, largest first. */
export function splitBy<P extends ReturnsPiece>(pieces: P[], keyOf: (piece: P) => string, rate: Rate | null): Share[] {
  const groups = new Map<string, P[]>();
  for (const piece of pieces) {
    if (piece.status !== "held") continue;
    const key = keyOf(piece);
    const group = groups.get(key);
    if (group) group.push(piece);
    else groups.set(key, [piece]);
  }
  const rows = [...groups].map(([key, group]) => ({
    key,
    pieceCount: group.length,
    weightMg: weight(group),
    valuePaise: total(group, rate?.pricePaisePerGram ?? null),
  }));
  // Values and weights can't be added up together, so one missing value moves every row to weight.
  const byValue = rows.every((row) => row.valuePaise !== null);
  const size = (row: (typeof rows)[number]) => (byValue ? (row.valuePaise ?? 0) : row.weightMg);
  const whole = rows.reduce((sum, row) => sum + size(row), 0);
  return rows
    .map((row) => ({ ...row, shareBps: whole === 0 ? 0 : ratioBps(size(row), whole) }))
    .sort((a, b) => size(b) - size(a) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}
