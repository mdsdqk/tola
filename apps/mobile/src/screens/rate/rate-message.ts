import { formatShortDate, indiaDate } from "@tola/core";

/** What to say after "Try again". */
export function rateMessage(
  outcome: "updated" | "unchanged" | "skipped" | "failed",
  rate: { asOf: string } | null,
): string {
  if (outcome === "updated") return "Got the latest price";
  if (outcome === "unchanged" || outcome === "skipped") return "There's no newer price yet";
  return rate
    ? `Couldn't get a newer price. Using the one from ${formatShortDate(indiaDate(rate.asOf))}.`
    : "Couldn't get the price. Check your internet and try again.";
}
