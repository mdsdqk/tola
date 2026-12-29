import type { Summary } from "@tola/core";

export interface PurityPart {
  karat: string;
  netWeightMg: number;
  marketValuePaise: number;
}

/** One part for each karat: 999 and 995 are both 24K. Keeps the summary's order. */
export function purityParts(byFineness: Summary["byFineness"]): PurityPart[] {
  const parts = new Map<string, PurityPart>();
  for (const group of byFineness) {
    const part = parts.get(group.karat) ?? { karat: group.karat, netWeightMg: 0, marketValuePaise: 0 };
    part.netWeightMg += group.netWeightMg;
    part.marketValuePaise += group.marketValuePaise ?? 0;
    parts.set(group.karat, part);
  }
  return [...parts.values()];
}
