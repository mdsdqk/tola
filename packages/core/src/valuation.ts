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
  let pureGoldMg: number | null = null;
  let marketValuePaise: number | null = null;
  let buybackValuePaise: number | null = null;

  if (holding.kind === "manual") {
    marketValuePaise = holding.currentValuePaise;
    buybackValuePaise = holding.currentValuePaise;
  } else {
    const mg = holding.netWeightMg ?? 0;
    const fineness = holding.fineness ?? 0;
    pureGoldMg = roundDiv(BigInt(mg) * BigInt(fineness), 1000n);
    if (rate) {
      rateAsOf = rate.asOf;
      marketValuePaise = roundDiv(
        BigInt(mg) * BigInt(fineness) * BigInt(rate.pricePaisePerGram),
        1000n * 999n,
      );
      const bps = deductions[holding.kind];
      buybackValuePaise = roundDiv(
        BigInt(marketValuePaise) * BigInt(10000 - bps),
        10000n,
      );
    }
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
    pureGoldMg,
    marketValuePaise,
    buybackValuePaise,
    costBasisPaise,
    gainPaise,
    sunkChargesPaise,
    realizedGainPaise,
  };
}
