import { formatShortDate, indiaDate } from "@tola/core";

/** What to say after a refresh the person asked for, or null when there's nothing to say. */
export function rateMessage(
  outcome: "updated" | "unchanged" | "skipped" | "failed",
  rate: { asOf: string } | null,
): string | null {
  if (outcome === "unchanged" || outcome === "skipped") return "There's no newer rate yet.";
  if (outcome !== "failed") return null;
  return rate
    ? `Couldn't get today's rate. Using the one from ${formatShortDate(indiaDate(rate.asOf))}.`
    : "Couldn't get today's rate.";
}
