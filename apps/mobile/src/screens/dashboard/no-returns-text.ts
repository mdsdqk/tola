import type { Holding } from "@tola/core";

/** Why there's nothing to compare today's worth with, and what would help. */
export function noReturnsText(pieces: Pick<Holding, "kind" | "acquisition" | "acquiredOn">[]): string {
  if (pieces.some(({ kind, acquiredOn }) => kind !== "manual" && acquiredOn === null)) {
    return pieces.length === 1
      ? "Add when you got it to see how much it has grown. The year is enough."
      : "Add when you got these pieces to see how much they've grown. The year is enough.";
  }
  // The rest have a date we have no price for, or a value that was typed in.
  if (pieces.some(({ kind, acquisition }) => kind === "manual" && acquisition === "purchase")) {
    return "Add what you paid to see how much it has grown.";
  }
  return "We don't have a price from when you got this, so there's nothing to compare with.";
}
