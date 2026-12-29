import {
  formatDate,
  formatPercent,
  formatPurity,
  formatWeight,
  type Acquisition,
  type Holding,
  type Valuation,
} from "@tola/core";

export interface Detail {
  label: string;
  value: string;
  /** Stands for a value that isn't there. */
  missing?: boolean;
}

const WITH_DATE: Record<Acquisition, string> = {
  purchase: "Purchased",
  gift: "Received as a gift",
  inheritance: "Inherited",
};

const WITHOUT_DATE: Record<Acquisition, string | null> = {
  purchase: null,
  gift: "Gift",
  inheritance: "Inheritance",
};

/** The Details rows. Empty ones are left out, except HUID on jewellery and notes. */
export function detailRows(holding: Holding, valuation: Valuation): Detail[] {
  const rows: Detail[] = [];
  const add = (label: string, value: string | null) => {
    if (value !== null) rows.push({ label, value });
  };
  const expected = (label: string, value: string | null) =>
    rows.push(value === null ? { label, value: "None", missing: true } : { label, value });

  const { kind, fineness, netWeightMg, grossWeightMg, acquisition, acquiredOn } = holding;
  if (fineness !== null) add("Purity", formatPurity(fineness));
  if (netWeightMg !== null) {
    add(kind === "jewellery" ? "Net weight" : kind === "sgb" ? "Units" : "Weight", formatWeight(netWeightMg));
  }
  if (grossWeightMg !== null) add("Gross weight", formatWeight(grossWeightMg));
  if (valuation.pureGoldMg !== null) add("Pure gold", formatWeight(valuation.pureGoldMg));
  if (kind === "jewellery") expected("HUID", holding.huid);
  if (acquiredOn !== null) add(WITH_DATE[acquisition], formatDate(acquiredOn));
  else add("Acquired by", WITHOUT_DATE[acquisition]);
  add("Seller", holding.seller);
  expected("Notes", holding.notes);
  return rows;
}

export function buybackLabel(deductionBps: number): string {
  return deductionBps > 0 ? `Buyback value, less ${formatPercent(deductionBps)}` : "Buyback value";
}

export function gainTone(paise: number): "positive" | "negative" | "text" {
  if (paise > 0) return "positive";
  return paise < 0 ? "negative" : "text";
}

const CRORE_PAISE = 1_000_000_000;

/** From ₹1 crore the main figure uses the smaller type. */
export function isCrore(paise: number): boolean {
  return paise >= CRORE_PAISE;
}
