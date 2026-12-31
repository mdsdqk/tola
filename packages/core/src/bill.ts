import { priceOn, worthAt, type PriceHistory, type PricedPiece } from "./prices";
import type { Holding, Rate } from "./types";
import { weightValue } from "./valuation";

export interface Bill {
  goldPaise: number;
  /** Null when only the two together are known. */
  makingPaise: number | null;
  taxPaise: number | null;
  /** Everything that wasn't gold. */
  chargesPaise: number;
  /** Worked out from the price then, because the bill's own amounts weren't entered. */
  estimated: boolean;
  /** GST replaced the older taxes on 1 July 2017. */
  gst: boolean;
  /** How much the gold itself has gained or lost. */
  goldChangePaise: number;
  /** What is left of that after the charges. */
  changePaise: number;
}

const GST_FROM = "2017-07";

/** What a purchase price was made of. Null when it can't be told, or when none of it was charges. */
export function whereMoneyWent(
  piece: PricedPiece & Pick<Holding, "acquisition" | "makingChargesPaise" | "gstPaise">,
  rate: Rate,
  history: PriceHistory,
): Bill | null {
  const { purchasePricePaise: paid, acquiredOn, makingChargesPaise, gstPaise } = piece;
  if (paid === null || piece.acquisition !== "purchase" || piece.kind === "manual") return null;

  const now = worthAt(piece, rate.pricePaisePerGram);
  const finish = (goldPaise: number, parts: Pick<Bill, "makingPaise" | "taxPaise" | "estimated">): Bill => ({
    goldPaise,
    ...parts,
    chargesPaise: paid - goldPaise,
    gst: acquiredOn === null || acquiredOn >= GST_FROM.slice(0, acquiredOn.length),
    goldChangePaise: now - goldPaise,
    changePaise: now - paid,
  });

  const making = makingChargesPaise ?? 0;
  const tax = gstPaise ?? 0;
  if (making + tax > 0) {
    return finish(paid - making - tax, { makingPaise: making, taxPaise: tax, estimated: false });
  }

  // A year's average is too rough to split a bill by. Bonds are sold without charges.
  if (acquiredOn === null || acquiredOn.length === 4 || piece.kind === "sgb") return null;
  const then = priceOn(acquiredOn, history).pricePaisePerGram;
  if (then === null) return null;
  const gold = weightValue(piece, then);
  // Within half a per cent it's the average being an average, not a charge.
  if (paid * 1000 <= gold * 1005) return null;
  return finish(gold, { makingPaise: null, taxPaise: null, estimated: true });
}
