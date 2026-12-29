import { plural } from "@/lib/plural";

export function memberHoldingsLine(heldCount: number, soldCount: number): string {
  const held = plural(heldCount, "holding");
  if (soldCount === 0) return held;
  return `${held}, ${soldCount} sold`;
}

export function stillOwnsMessage(name: string, heldCount: number, soldCount: number): string {
  if (heldCount > 0 && soldCount > 0) {
    return `${name} still owns ${plural(heldCount, "holding")} and ${plural(soldCount, "sold holding")}. Move or delete it first.`;
  }
  if (soldCount > 0) {
    return `${name} still owns ${plural(soldCount, "sold holding")}. Move or delete it first.`;
  }
  return `${name} still owns ${plural(heldCount, "holding")}. Move or delete it first.`;
}

export function memberNameError(message: string | undefined): string | undefined {
  if (message === "Has already been taken") {
    return "Someone in your household already has this name.";
  }
  return message;
}
