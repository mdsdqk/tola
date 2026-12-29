import {
  formatExactRupees,
  formatGain,
  formatRupees,
  formatWeight,
  karatLabel,
} from "@tola/core";

import type { HoldingRow } from "@/data";

export type HoldingRowText = {
  name: string;
  meta: string;
  value: string | null;
  below: string | null;
  belowTone: "gain" | "loss" | "muted" | null;
  sold: boolean;
  accessibilityLabel: string;
};

function acquisitionSuffix(acquisition: HoldingRow["holding"]["acquisition"]): string {
  if (acquisition === "gift") return " · Gift";
  if (acquisition === "inheritance") return " · Inherited";
  return "";
}

export function holdingMeta(row: HoldingRow): string {
  const { holding, member } = row;
  if (holding.kind === "manual") {
    return `${member.name} · Manual${acquisitionSuffix(holding.acquisition)}`;
  }
  const karat = holding.fineness === null ? "" : karatLabel(holding.fineness);
  const weight = holding.netWeightMg === null ? "" : formatWeight(holding.netWeightMg);
  const parts = [member.name, karat, weight].filter((part) => part !== "");
  return `${parts.join(" · ")}${acquisitionSuffix(holding.acquisition)}`;
}

function spokenRupees(formatted: string): string {
  const negative = formatted.startsWith("\u2212") || formatted.startsWith("-");
  const positive = formatted.startsWith("+");
  const amount = formatted.replace(/^[+\u2212-]/, "").replace("₹", "").replace(/,/g, "");
  if (positive) return `plus ${amount} rupees`;
  if (negative) return `minus ${amount} rupees`;
  return `${amount} rupees`;
}

function spokenWeight(formatted: string): string {
  return formatted.replace(" g", " grams");
}

function spokenMeta(row: HoldingRow): string {
  const { holding, member } = row;
  const parts = [holding.name, member.name];
  if (holding.kind === "manual") {
    parts.push("manual");
  } else {
    if (holding.fineness !== null) parts.push(karatLabel(holding.fineness).replace("K", " karat"));
    if (holding.netWeightMg !== null) parts.push(spokenWeight(formatWeight(holding.netWeightMg)));
  }
  if (holding.acquisition === "gift") parts.push("gift");
  if (holding.acquisition === "inheritance") parts.push("inherited");
  if (holding.status === "sold") parts.push("sold");
  return parts.join(", ");
}

export function holdingRowText(row: HoldingRow): HoldingRowText {
  const { holding, valuation } = row;
  const meta = holdingMeta(row);
  const sold = holding.status === "sold";

  let value: string | null = null;
  let below: string | null = null;
  let belowTone: HoldingRowText["belowTone"] = null;

  if (sold) {
    value = holding.salePricePaise === null ? null : formatExactRupees(holding.salePricePaise);
    if (valuation.realizedGainPaise !== null) {
      below = formatGain(valuation.realizedGainPaise);
      belowTone = valuation.realizedGainPaise < 0 ? "loss" : valuation.realizedGainPaise > 0 ? "gain" : "muted";
    } else if (holding.purchasePricePaise === null) {
      below = "No cost";
      belowTone = "muted";
    }
  } else if (valuation.marketValuePaise === null) {
    value = valuation.pureGoldMg === null ? null : formatWeight(valuation.pureGoldMg);
  } else {
    value = formatRupees(valuation.marketValuePaise);
    if (holding.purchasePricePaise === null) {
      below = "No cost";
      belowTone = "muted";
    } else if (valuation.gainPaise !== null) {
      below = formatGain(valuation.gainPaise);
      belowTone = valuation.gainPaise < 0 ? "loss" : valuation.gainPaise > 0 ? "gain" : "muted";
    }
  }

  const spoken = [spokenMeta(row)];
  if (sold) {
    if (value) spoken.push(`sale price ${spokenRupees(value)}`);
    if (below === "No cost") spoken.push("no cost");
    else if (below) spoken.push(`realised gain ${spokenRupees(below)}`);
  } else if (valuation.marketValuePaise === null) {
    if (value) spoken.push(`pure gold ${spokenWeight(value)}`);
  } else {
    if (value) spoken.push(spokenRupees(value));
    if (below === "No cost") spoken.push("no cost");
    else if (below) spoken.push(spokenRupees(below));
  }

  return {
    name: holding.name,
    meta,
    value,
    below,
    belowTone,
    sold,
    accessibilityLabel: spoken.join(", "),
  };
}
