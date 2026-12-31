import {
  costOf,
  formatDate,
  formatExactRupees,
  formatPurity,
  formatReturn,
  formatGain,
  formatRupees,
  formatWeight,
  formatYearly,
  karatLabel,
  priceOn,
  rateForFineness,
  type Acquisition,
  type Bill,
  type Holding,
  type PriceHistory,
} from "@tola/core";

import type { PieceDetail } from "@/data";
import type { Stat } from "@/ui";

import type { Topic } from "../explain/explain-text";

export interface Detail {
  label: string;
  value: string;
}

const GOT_IT: Record<Acquisition, string> = { purchase: "Bought", gift: "Gift", inheritance: "Inherited" };

/** What was entered about a piece. Anything left empty is left out. */
export function detailRows(holding: Holding, owner: string): Detail[] {
  const { fineness, grossWeightMg, acquisition, acquiredOn, huid, seller, notes } = holding;
  const rows: { label: string; value: string | null }[] = [
    { label: GOT_IT[acquisition], value: acquiredOn === null ? "Date not known" : formatDate(acquiredOn) },
    { label: "Purity", value: fineness === null ? null : formatPurity(fineness) },
    { label: "Belongs to", value: owner },
    { label: "Weight with stones", value: grossWeightMg === null ? null : formatWeight(grossWeightMg) },
    { label: "HUID", value: huid },
    { label: "Bought from", value: seller },
    { label: "Notes", value: notes },
  ];
  return rows.flatMap(({ label, value }) => (value === null ? [] : [{ label, value }]));
}

/** What the i button on an estimated price explains. */
export function estimateTopic(holding: Holding, history: PriceHistory): Topic | null {
  const { acquiredOn, fineness, netWeightMg } = holding;
  const cost = costOf(holding, history);
  const then = priceOn(acquiredOn, history).pricePaisePerGram;
  if (cost.costPaise === null || !cost.estimated) return null;
  if (then === null || acquiredOn === null || fineness === null || netWeightMg === null) return null;
  return {
    kind: "estimate",
    bought: holding.acquisition === "purchase",
    acquiredOn,
    karat: karatLabel(fineness),
    paisePerGram: rateForFineness(then, fineness),
    weightMg: netWeightMg,
    estimatePaise: cost.costPaise,
  };
}

const tone = (paise: number) => (paise < 0 ? "negative" : "positive");

/** What a sale made. Empty when what was paid, or the value when received, isn't stored. */
export function saleStats({ holding, valuation }: Pick<PieceDetail, "holding" | "valuation">): Stat[] {
  const { purchasePricePaise, acquisition } = holding;
  const change = valuation.realizedGainPaise;
  if (change === null || purchasePricePaise === null) return [];
  const bought = acquisition === "purchase";
  const down = change < 0;
  return [
    { label: bought ? "Originally paid" : "Value when received", value: formatExactRupees(purchasePricePaise) },
    {
      label: bought ? (down ? "You lost" : "You made") : down ? "Down by" : "Grown by",
      value: formatGain(change),
      color: tone(change),
    },
  ];
}

/** The figures under a piece's worth, in full rupees. Empty when nothing is known about its cost. */
export function pieceStats(
  { holding, returns, history }: Pick<PieceDetail, "holding" | "returns" | "history">,
  explain: (topic: Topic) => void,
): Stat[] {
  const topic = estimateTopic(holding, history);
  const estimated = topic !== null;
  const onExplain = topic ? () => explain(topic) : undefined;
  const { received, returnsPaise, returnsBps, xirrBps } = returns;

  if (holding.acquisition !== "purchase") {
    const { grownPaise, grownBps } = received;
    if (grownPaise === null) return [];
    return [
      { label: "Value when received", value: formatRupees(received.thenPaise), estimated, onExplain },
      {
        label: grownPaise < 0 ? "Down by" : "Grown by",
        value: formatGain(grownPaise),
        below: grownBps === null ? undefined : formatReturn(grownBps),
        estimated,
        color: tone(grownPaise),
      },
    ];
  }

  if (returnsPaise === null) return [];
  return [
    { label: estimated ? "Estimated" : "Originally paid", value: formatRupees(returns.paidPaise), estimated, onExplain },
    {
      label: "Returns",
      value: formatGain(returnsPaise),
      below: returnsBps === null ? undefined : formatReturn(returnsBps),
      estimated,
      color: tone(returnsPaise),
    },
    {
      label: "XIRR",
      value: xirrBps === null ? "–" : formatYearly(xirrBps),
      onExplain: () => explain({ kind: "xirr", bps: xirrBps, onePiece: true }),
    },
  ];
}

export interface BillText {
  lines: { label: string; amount: string; part: "gold" | "charges" }[];
  /** In pieces, so that the figures can stand out. */
  sentence: { text: string; strong?: boolean; tone?: "positive" | "negative" }[];
}

export function billText(bill: Bill): BillText {
  const about = bill.estimated ? "about " : "";
  const tax = bill.gst ? "GST" : "Tax";
  const inSentence = bill.gst ? "GST" : "tax";
  const { makingPaise, taxPaise, goldChangePaise, changePaise } = bill;

  const lines: BillText["lines"] = [{ label: "Gold", amount: `${about}${formatRupees(bill.goldPaise)}`, part: "gold" }];
  if (makingPaise === null || taxPaise === null) {
    lines.push({
      label: `Making charges, ${inSentence} and any stones`,
      amount: `${about}${formatRupees(bill.chargesPaise)}`,
      part: "charges",
    });
  } else {
    if (makingPaise > 0) lines.push({ label: "Making charges", amount: formatRupees(makingPaise), part: "charges" });
    if (taxPaise > 0) lines.push({ label: tax, amount: formatRupees(taxPaise), part: "charges" });
  }

  const took = bill.estimated
    ? "Charges"
    : makingPaise && taxPaise
      ? `Making charges and ${inSentence}`
      : makingPaise
        ? "Making charges"
        : tax;
  const down = changePaise < 0;
  return {
    lines,
    sentence: [
      { text: `The gold itself ${goldChangePaise < 0 ? "fell" : "grew"} ` },
      { text: `${about}${formatRupees(Math.abs(goldChangePaise))}`, strong: true },
      { text: `. ${took} took ` },
      { text: `${about}${formatRupees(bill.chargesPaise)}`, strong: true },
      { text: down ? ", so you're " : ", which leaves you " },
      { text: `${formatRupees(Math.abs(changePaise))} ${down ? "down" : "up"}`, strong: true, tone: tone(changePaise) },
      { text: "." },
    ],
  };
}
