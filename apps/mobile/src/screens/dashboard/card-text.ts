import {
  formatRupees,
  formatShortDate,
  formatShortGain,
  formatShortRupees,
  formatWeight,
  type Card,
  type Holding,
} from "@tola/core";

import { plural } from "@/lib/plural";

export interface CardText {
  figure: string;
  text: string;
  small: string;
  /** Null opens the rate. */
  piece: Holding | null;
}

/** The words for a Worth a look card. Null when its piece has gone. */
export function cardText(card: Card, pieces: Holding[]): CardText | null {
  if (card.kind === "last30Days") {
    const down = card.changePaisePerGram < 0;
    return {
      figure: formatShortGain(card.changePaise),
      text: "what the last 30 days did to your gold",
      small: `${formatRupees(Math.abs(card.changePaisePerGram))} a gram ${down ? "down" : "up"}`,
      piece: null,
    };
  }
  if (card.kind === "thousandRupees") {
    return {
      figure: formatRupees(card.valuePaise),
      text: `what ₹1,000 of gold from ${card.year} is worth now`,
      small: "By price alone, without charges",
      piece: null,
    };
  }

  const piece = pieces.find((holding) => holding.id === card.pieceId);
  if (!piece) return null;
  const about = (figure: string, text: string): CardText => ({ figure, text, small: piece.name, piece });
  switch (card.kind) {
    case "anniversary": {
      const when =
        card.when === "today" ? "Today" : card.when === "thisMonth" ? "This month" : formatShortDate(card.when.on);
      return about(when, `${plural(card.years, "year")} since you got it`);
    }
    case "grown":
      return about(
        `${Math.trunc(card.timesTenths / 10)}.${card.timesTenths % 10} times`,
        `what it ${card.paid ? "cost" : "was worth"} in ${card.since.slice(0, 4)}`,
      );
    case "mostValuable":
      return about(formatShortRupees(card.valuePaise), "your most valuable piece");
    case "heaviest":
      return about(formatWeight(card.weightMg), "your heaviest piece");
    case "longest":
      return about(plural(card.years, "year"), "in the family, longer than any other piece");
    case "latest":
      return about(card.since.slice(0, 4), "when you last added to the family's gold");
  }
}
