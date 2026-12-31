import { costOf, worthAt, type PriceHistory, type PricedPiece } from "./prices";
import { daysBetween, middleOf } from "./time";
import type { Holding, Rate } from "./types";
import { divRoundHalfUp } from "./valuation";

export type ReturnsPiece = PricedPiece & Pick<Holding, "acquisition" | "status">;

export interface Returns {
  /** Bought pieces with a price, entered or estimated. The figures below cover these. */
  pricedCount: number;
  estimatedCount: number;
  /** Bought pieces with neither, which are only in the total. */
  unpricedCount: number;
  paidPaise: number;
  returnsPaise: number | null;
  returnsBps: number | null;
  xirrBps: number | null;
  /** What gifts and inheritance are worth now. */
  giftsPaise: number | null;
  /** Gifts and inheritance whose value when received is known. */
  received: {
    count: number;
    thenPaise: number;
    nowPaise: number | null;
    grownPaise: number | null;
    grownBps: number | null;
  };
}

const DAYS_IN_YEAR = 365;
const MOST_GROWTH = 1000;

function sum<T>(items: T[], amount: (item: T) => number): number {
  return items.reduce((total, item) => total + amount(item), 0);
}

export function ratioBps(part: number, whole: number): number {
  const size = Number(divRoundHalfUp(BigInt(Math.abs(part)) * 10000n, BigInt(whole)));
  return part < 0 ? -size : size;
}

/**
 * The yearly rate at which everything paid would have grown to today's worth. There's no
 * whole-number way to solve it, so this is the one place that uses floating point.
 */
function xirrBps(paid: { paise: number; days: number }[], worthPaise: number): number | null {
  if (!paid.some((flow) => flow.days >= DAYS_IN_YEAR)) return null;
  let low = -0.999999;
  let high = MOST_GROWTH;
  for (let step = 0; step < 100; step += 1) {
    const rate = (low + high) / 2;
    if (sum(paid, ({ paise, days }) => paise * (1 + rate) ** (days / DAYS_IN_YEAR)) < worthPaise) low = rate;
    else high = rate;
  }
  return Math.round(low * 10000);
}

/** Returns on what was bought and is still held. Gifts and inheritance are counted apart. */
export function returns(pieces: ReturnsPiece[], rate: Rate | null, history: PriceHistory, today: string): Returns {
  const held = pieces.filter((piece) => piece.status === "held");
  const priced = (list: ReturnsPiece[]) =>
    list.flatMap((piece) => {
      const cost = costOf(piece, history);
      return cost.costPaise === null ? [] : [{ piece, paise: cost.costPaise, estimated: cost.estimated }];
    });
  const worth = (list: ReturnsPiece[]) =>
    rate === null ? null : sum(list, (piece) => worthAt(piece, rate.pricePaisePerGram));

  const bought = held.filter((piece) => piece.acquisition === "purchase");
  const given = held.filter((piece) => piece.acquisition !== "purchase");
  const paid = priced(bought);
  const received = priced(given);
  const dated = paid.flatMap((item) =>
    item.piece.acquiredOn === null
      ? []
      : [{ ...item, days: daysBetween(middleOf(item.piece.acquiredOn, today), today) }],
  );

  const paidPaise = sum(paid, (item) => item.paise);
  const paidWorth = worth(paid.map((item) => item.piece));
  const datedWorth = worth(dated.map((item) => item.piece));
  const receivedPaise = sum(received, (item) => item.paise);
  const receivedWorth = worth(received.map((item) => item.piece));
  const grownPaise = receivedWorth === null || received.length === 0 ? null : receivedWorth - receivedPaise;
  const returnsPaise = paidWorth === null || paid.length === 0 ? null : paidWorth - paidPaise;

  return {
    pricedCount: paid.length,
    estimatedCount: paid.filter((item) => item.estimated).length,
    unpricedCount: bought.length - paid.length,
    paidPaise,
    returnsPaise,
    returnsBps: returnsPaise === null || paidPaise === 0 ? null : ratioBps(returnsPaise, paidPaise),
    xirrBps: datedWorth === null ? null : xirrBps(dated, datedWorth),
    giftsPaise: worth(given),
    received: {
      count: received.length,
      thenPaise: receivedPaise,
      nowPaise: receivedWorth,
      grownPaise,
      grownBps: grownPaise === null || receivedPaise === 0 ? null : ratioBps(grownPaise, receivedPaise),
    },
  };
}
