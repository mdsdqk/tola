import { formatRupees, summarize, type Deductions, type Member, type Rate } from "@tola/core";

import type { HoldingRow } from "@/data";
import { plural } from "@/lib/plural";

export function showHoldingsTotal(rows: HoldingRow[], rate: Rate | null): boolean {
  const held = rows.filter((row) => row.holding.status === "held");
  // Sold holdings are not in the total, so a list of them would say zero.
  if (held.length === 0) return false;
  return rate !== null || held.every((row) => row.holding.kind === "manual");
}

export function holdingsTotalPaise(
  rows: HoldingRow[],
  members: Member[],
  rate: Rate | null,
  deductions: Deductions,
): number {
  return summarize(
    rows.map((row) => row.holding),
    members,
    rate,
    deductions,
  ).totals.marketValuePaise;
}

export function holdingsSummaryLine(count: number, totalPaise: number | null): string {
  const countText = plural(count, "holding");
  if (totalPaise === null) return countText;
  return `${countText}, ${formatRupees(totalPaise)}`;
}
