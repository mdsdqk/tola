import type { Deductions, Rate, Valuation, ValuationInput } from "./types";

export function divRoundHalfUp(n: bigint, d: bigint): bigint {
  return (n * 2n + d) / (2n * d);
}

function roundDiv(n: bigint, d: bigint): number {
  return Number(divRoundHalfUp(n, d));
}

export function rateForFineness(
  pricePaisePerGram: number,
  fineness: number,
  grams = 1,
): number {
  return roundDiv(
    BigInt(pricePaisePerGram) * BigInt(fineness) * BigInt(grams),
    999n,
  );
}

/** What the metal is worth at a price per gram of 999 gold, rounded once. */
export function weightValue(
  piece: Pick<ValuationInput, "netWeightMg" | "fineness">,
  pricePaisePerGram: number,
): number {
  return roundDiv(
    BigInt(piece.netWeightMg ?? 0) * BigInt(piece.fineness ?? 0) * BigInt(pricePaisePerGram),
    1000n * 999n,
  );
}

export function valueHolding(
  holding: ValuationInput,
  rate: Rate | null,
  deductions: Deductions,
): Valuation {
  const costBasisPaise = holding.purchasePricePaise;
  const sunkChargesPaise =
    holding.makingChargesPaise === null && holding.gstPaise === null
      ? null
      : (holding.makingChargesPaise ?? 0) + (holding.gstPaise ?? 0);

  let rateAsOf: string | null = null;
  let marketValuePaise: number | null = null;
  let buybackValuePaise: number | null = null;

  if (holding.kind === "manual") {
    marketValuePaise = holding.currentValuePaise;
    buybackValuePaise = holding.currentValuePaise;
  } else if (rate) {
    rateAsOf = rate.asOf;
    marketValuePaise = weightValue(holding, rate.pricePaisePerGram);
    const bps = deductions[holding.kind];
    buybackValuePaise = roundDiv(BigInt(marketValuePaise) * BigInt(10000 - bps), 10000n);
  }

  const sold = holding.status === "sold";
  const gainPaise =
    sold || marketValuePaise === null || costBasisPaise === null
      ? null
      : marketValuePaise - costBasisPaise;
  const realizedGainPaise =
    !sold || holding.salePricePaise === null || costBasisPaise === null
      ? null
      : holding.salePricePaise - costBasisPaise;

  return {
    rateAsOf,
    marketValuePaise,
    buybackValuePaise,
    costBasisPaise,
    gainPaise,
    sunkChargesPaise,
    realizedGainPaise,
  };
}
