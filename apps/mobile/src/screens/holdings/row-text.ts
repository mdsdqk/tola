import { formatExactRupees, formatGain, formatReturn, formatRupees, formatWeight, karatLabel } from "@tola/core";

import type { HoldingRow } from "@/data";

export type HoldingRowText = {
  name: string;
  meta: string;
  value: string | null;
  below: string | null;
  belowTone: "gain" | "loss" | "muted";
  accessibilityLabel: string;
};

const NOT_BOUGHT = { gift: "Gift", inheritance: "Inherited" } as const;

function tone(change: number): HoldingRowText["belowTone"] {
  if (change === 0) return "muted";
  return change < 0 ? "loss" : "gain";
}

export function holdingMeta({ holding, member }: HoldingRow): string {
  return [
    holding.netWeightMg === null ? "" : formatWeight(holding.netWeightMg),
    holding.fineness === null ? "" : karatLabel(holding.fineness),
    member.name,
  ]
    .filter((part) => part !== "")
    .join(" · ");
}

function heldText({ holding, valuation, returns }: HoldingRow): Pick<HoldingRowText, "value" | "below" | "belowTone"> {
  if (valuation.marketValuePaise === null) {
    return { value: holding.netWeightMg === null ? null : formatWeight(holding.netWeightMg), below: null, belowTone: "muted" };
  }
  const value = formatRupees(valuation.marketValuePaise);
  if (holding.acquisition !== "purchase") return { value, below: NOT_BOUGHT[holding.acquisition], belowTone: "muted" };
  if (returns.returnsBps === null) return { value, below: "No price yet", belowTone: "muted" };
  const about = returns.estimatedCount > 0 ? "about " : "";
  return { value, below: `${about}${formatReturn(returns.returnsBps)}`, belowTone: tone(returns.returnsBps) };
}

function soldText({ holding, valuation }: HoldingRow): Pick<HoldingRowText, "value" | "below" | "belowTone"> {
  const { realizedGainPaise } = valuation;
  return {
    value: holding.salePricePaise === null ? null : formatExactRupees(holding.salePricePaise),
    below: realizedGainPaise === null ? null : formatGain(realizedGainPaise),
    belowTone: tone(realizedGainPaise ?? 0),
  };
}

/** Signs and units that a screen reader skips or mispronounces, as words. */
function spoken(text: string): string {
  return text
    .replaceAll("+", "up ")
    .replaceAll("\u2212", "down ")
    .replace(/₹([\d,.]+)/g, (_all, amount: string) => `${amount.replaceAll(",", "")} rupees`)
    .replace(/ g\b/g, " grams")
    .replace(/(\d)K\b/g, "$1 karat")
    .replaceAll(" · ", ", ");
}

export function holdingRowText(row: HoldingRow): HoldingRowText {
  const sold = row.holding.status === "sold";
  const text = sold ? soldText(row) : heldText(row);
  const meta = holdingMeta(row);
  const parts = [spoken(meta), sold ? "sold for" : "", text.value, text.below].filter(Boolean).map((part) => spoken(part ?? ""));
  return { name: row.holding.name, meta, ...text, accessibilityLabel: [row.holding.name, ...parts].join(", ") };
}
