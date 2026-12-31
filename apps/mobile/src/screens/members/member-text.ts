import { plural } from "@/lib/plural";

export function memberHoldingsLine(heldCount: number, soldCount: number): string {
  const held = plural(heldCount, "piece");
  if (soldCount === 0) return held;
  return `${held}, ${soldCount} sold`;
}

export function stillOwnsMessage(name: string, heldCount: number, soldCount: number): string {
  if (heldCount > 0 && soldCount > 0) {
    return `${name} still owns ${plural(heldCount, "piece")} and ${plural(soldCount, "sold piece")}. Move or delete it first.`;
  }
  if (soldCount > 0) {
    return `${name} still owns ${plural(soldCount, "sold piece")}. Move or delete it first.`;
  }
  return `${name} still owns ${plural(heldCount, "piece")}. Move or delete it first.`;
}

export function memberNameError(message: string | undefined): string | undefined {
  if (message === "Has already been taken") {
    return "Someone in your household already has this name.";
  }
  return message;
}
