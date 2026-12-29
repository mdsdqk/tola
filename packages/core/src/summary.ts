import { karatLabel } from "./format";
import type {
  Deductions,
  Fineness,
  Kind,
  Member,
  Rate,
  Summary,
  SummaryGroup,
  Valuation,
  ValuationInput,
} from "./types";
import { valueHolding } from "./valuation";

export type SummaryHolding = ValuationInput & { id: string; memberId: string };

function emptyGroup(): SummaryGroup {
  return {
    holdingsCount: 0,
    unvaluedCount: 0,
    pureGoldMg: 0,
    marketValuePaise: 0,
    buybackValuePaise: 0,
    costBasisPaise: 0,
    unrealizedGainPaise: 0,
  };
}

function addToGroup(group: SummaryGroup, valuation: Valuation): void {
  group.holdingsCount += 1;
  if (valuation.marketValuePaise === null) group.unvaluedCount += 1;
  if (valuation.pureGoldMg !== null) group.pureGoldMg += valuation.pureGoldMg;
  if (valuation.marketValuePaise !== null) {
    group.marketValuePaise += valuation.marketValuePaise;
  }
  if (valuation.buybackValuePaise !== null) {
    group.buybackValuePaise += valuation.buybackValuePaise;
  }
  if (valuation.costBasisPaise !== null) group.costBasisPaise += valuation.costBasisPaise;
  if (valuation.gainPaise !== null) group.unrealizedGainPaise += valuation.gainPaise;
}

function byValueThenName(
  aValue: number,
  bValue: number,
  aName: string,
  bName: string,
): number {
  if (aValue !== bValue) return bValue - aValue;
  if (aName < bName) return -1;
  if (aName > bName) return 1;
  return 0;
}

export function summarize(
  holdings: SummaryHolding[],
  members: Member[],
  rate: Rate | null,
  deductions: Deductions,
): Summary {
  const held = holdings.filter((h) => h.status !== "sold");
  const valued = held.map((holding) => ({
    holding,
    valuation: valueHolding(holding, rate, deductions),
  }));

  const totals = emptyGroup();
  for (const item of valued) addToGroup(totals, item.valuation);

  const byMember = members.map((member) => {
    const group = emptyGroup();
    for (const item of valued) {
      if (item.holding.memberId === member.id) addToGroup(group, item.valuation);
    }
    return {
      memberId: member.id,
      name: member.name,
      relation: member.relation,
      ...group,
    };
  });
  byMember.sort((a, b) =>
    byValueThenName(a.marketValuePaise, b.marketValuePaise, a.name, b.name),
  );

  const kindMap = new Map<Kind, SummaryGroup>();
  for (const item of valued) {
    let group = kindMap.get(item.holding.kind);
    if (!group) {
      group = emptyGroup();
      kindMap.set(item.holding.kind, group);
    }
    addToGroup(group, item.valuation);
  }
  const byKind = [...kindMap.entries()].map(([kind, group]) => ({ kind, ...group }));
  byKind.sort((a, b) =>
    byValueThenName(a.marketValuePaise, b.marketValuePaise, a.kind, b.kind),
  );

  const finenessMap = new Map<
    Fineness,
    { netWeightMg: number; pureGoldMg: number; marketValuePaise: number | null }
  >();
  for (const item of valued) {
    if (item.holding.kind === "manual") continue;
    const fineness = item.holding.fineness;
    const netWeightMg = item.holding.netWeightMg;
    if (fineness === null || netWeightMg === null) continue;
    let group = finenessMap.get(fineness);
    if (!group) {
      group = {
        netWeightMg: 0,
        pureGoldMg: 0,
        marketValuePaise: rate === null ? null : 0,
      };
      finenessMap.set(fineness, group);
    }
    group.netWeightMg += netWeightMg;
    if (item.valuation.pureGoldMg !== null) group.pureGoldMg += item.valuation.pureGoldMg;
    if (group.marketValuePaise !== null && item.valuation.marketValuePaise !== null) {
      group.marketValuePaise += item.valuation.marketValuePaise;
    }
  }
  const byFineness = [...finenessMap.entries()]
    .map(([fineness, group]) => ({
      fineness,
      karat: karatLabel(fineness),
      netWeightMg: group.netWeightMg,
      pureGoldMg: group.pureGoldMg,
      marketValuePaise: group.marketValuePaise,
    }))
    .sort((a, b) => b.fineness - a.fineness);

  return { totals, byMember, byKind, byFineness };
}
