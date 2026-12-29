import { type Deductions, formatPercent, KIND_GROUP_LABEL, KINDS, type Summary } from "@tola/core";

/** The lines of Breakdown that the summary doesn't hold as they stand. */
export function breakdown(summary: Summary) {
  const { marketValuePaise, buybackValuePaise } = summary.totals;
  const manualValuePaise = summary.byKind.find((group) => group.kind === "manual")?.marketValuePaise ?? 0;
  return {
    goldValuePaise: marketValuePaise - manualValuePaise,
    manualValuePaise,
    deductionsPaise: marketValuePaise - buybackValuePaise,
  };
}

/** "10% on jewellery, 3% on coins", for the kinds that are held. */
export function deductionsNote(summary: Summary, deductions: Deductions): string {
  return KINDS.flatMap((kind) => {
    if (kind === "manual") return [];
    if (!summary.byKind.some((group) => group.kind === kind && group.holdingsCount > 0)) return [];
    const label = KIND_GROUP_LABEL[kind];
    return [`${formatPercent(deductions[kind])} on ${kind === "sgb" ? label : label.toLowerCase()}`];
  }).join(", ");
}
