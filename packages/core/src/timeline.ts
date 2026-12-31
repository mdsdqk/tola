import { monthPrice, type PriceHistory, type PricedPiece } from "./prices";
import { addDays, addYears, daysBetween, middleOf } from "./time";
import type { Holding, Rate } from "./types";
import { divRoundHalfUp } from "./valuation";

export type TimelinePiece = PricedPiece & Pick<Holding, "id" | "status">;
export type TimelineRange = "1y" | "5y" | "all";

export interface TimelinePoint {
  date: string;
  valuePaise: number;
}

export interface Timeline {
  points: TimelinePoint[];
  /** Where each piece joined, on the line. */
  dots: (TimelinePoint & { id: string })[];
  /** Pieces with no date, counted from the start. */
  undatedCount: number;
}

/** A fraction, so that a value drawn between two known prices is still rounded only once. */
interface Price {
  paise: bigint;
  over: bigint;
}

const STEPS = 60;
const FIRST_PRICE = "1976-04-15";

/** Each month's average stands at the 15th. Months without one are crossed in a straight line. */
function priceLine(from: string, today: string, rate: Rate, history: PriceHistory): (date: string) => Price {
  const known: { date: string; paise: number }[] = [];
  // A year earlier, so the first point has a price on both sides.
  const start = addYears(from, -1);
  const lastYear = Number(today.slice(0, 4));
  for (let year = Number(start.slice(0, 4)); year <= lastYear; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      const date = `${year}-${String(month).padStart(2, "0")}-15`;
      const paise = date < today ? monthPrice(year, month, history) : null;
      if (paise !== null) known.push({ date, paise });
    }
  }
  known.push({ date: today, paise: rate.pricePaisePerGram });

  return (date) => {
    const next = known.findIndex((price) => price.date >= date);
    const after = known[next] ?? { date: today, paise: rate.pricePaisePerGram };
    const before = known[next - 1];
    if (!before) return { paise: BigInt(after.paise), over: 1n };
    const gap = BigInt(daysBetween(before.date, after.date));
    const into = BigInt(daysBetween(before.date, date));
    return { paise: BigInt(before.paise) * (gap - into) + BigInt(after.paise) * into, over: gap };
  };
}

/** What the pieces held today were worth over time, by the price of gold then. */
export function valueOverTime(
  pieces: TimelinePiece[],
  history: PriceHistory,
  rate: Rate,
  range: TimelineRange,
  today: string,
): Timeline {
  const held = pieces
    .filter((piece) => piece.status === "held")
    .map((piece) => ({ piece, since: piece.acquiredOn === null ? null : middleOf(piece.acquiredOn, today) }));

  const yearAgo = addYears(today, -1);
  let start = range === "5y" ? addYears(today, -5) : yearAgo;
  if (range === "all") {
    for (const { since } of held) if (since !== null && since < start) start = since;
    if (start < FIRST_PRICE) start = FIRST_PRICE;
  }

  const joined = held.flatMap(({ piece, since }) => (since !== null && since >= start ? [{ id: piece.id, date: since }] : []));
  const span = daysBetween(start, today);
  const dates = new Set<string>();
  for (let step = 0; step <= STEPS; step += 1) dates.add(addDays(start, Math.floor((span * step) / STEPS)));
  // The day before as well, so a piece joining is a step up and not a slope.
  for (const { date } of joined) {
    dates.add(date);
    if (date > start) dates.add(addDays(date, -1));
  }

  const priceAt = priceLine(start, today, rate, history);
  const points = [...dates].sort().map((date) => {
    const price = priceAt(date);
    let valuePaise = 0;
    for (const { piece, since } of held) {
      if (since !== null && since > date) continue;
      if (piece.kind === "manual") valuePaise += piece.currentValuePaise ?? 0;
      else {
        const metal = BigInt(piece.netWeightMg ?? 0) * BigInt(piece.fineness ?? 0);
        valuePaise += Number(divRoundHalfUp(metal * price.paise, 999_000n * price.over));
      }
    }
    return { date, valuePaise };
  });

  const valueOn = new Map(points.map((point) => [point.date, point.valuePaise]));
  return {
    points,
    dots: joined.map(({ id, date }) => ({ id, date, valuePaise: valueOn.get(date) ?? 0 })),
    undatedCount: held.filter(({ since }) => since === null).length,
  };
}
