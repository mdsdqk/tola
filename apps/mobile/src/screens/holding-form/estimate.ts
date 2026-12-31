import { costOf, formatDate, formatRupees, isAfterDay, type PriceHistory } from "@tola/core";

import { type FormValues, typedDate, typedWeight } from "./form-values";

export interface EstimateText {
  lead?: string;
  figure?: string;
  note: string;
}

/** The core's limit. Beyond it the text is a slip. */
const MAX_WEIGHT_MG = 100_000_000;

/** What Tola will use when no price is given, or why it can't. Null while there's nothing to say. */
export function estimateText(values: FormValues, history: PriceHistory, today: string): EstimateText | null {
  const { kind, fineness, acquisition } = values;
  const bought = acquisition === "purchase";
  const netWeightMg = typedWeight(values);
  const when = typedDate(values);
  if (kind === "manual" || fineness === null || (bought && values.price.trim() !== "")) return null;
  if (netWeightMg === null || !(netWeightMg > 0 && netWeightMg <= MAX_WEIGHT_MG)) return null;
  if (!("date" in when) || when.date === null || isAfterDay(when.date, today)) return null;

  const cost = costOf(
    { kind, fineness, netWeightMg, currentValuePaise: null, acquiredOn: when.date, purchasePricePaise: null },
    history,
  );
  if (cost.costPaise === null) {
    if (cost.reason === "tooEarly") return { note: "We don't have gold prices that far back" };
    return { note: `We don't have a price for that ${when.date.length === 4 ? "year" : "month"} yet` };
  }
  return {
    lead: bought ? "If you don't remember, we'll use" : "It was worth",
    figure: `about ${formatRupees(cost.costPaise)}`,
    // An exact date uses its month's average, so only the month is named.
    note: `From the average gold price in ${formatDate(when.date.slice(0, 7))}, without making charges.`,
  };
}
