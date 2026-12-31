import { KIND_GROUP_LABEL, KINDS, type Kind } from "@tola/core";

import type { GoldFilter, MemberRow } from "@/data";

export function isKind(key: string): key is Kind {
  return (KINDS as readonly string[]).includes(key);
}

/** One row of a split: "Asha", "22K" or "Coins". */
export function keyName({ by, key }: GoldFilter, members: Pick<MemberRow, "id" | "name">[]): string {
  if (by === "member") return members.find((member) => member.id === key)?.name ?? "";
  if (by === "purity") return key === "none" ? "No purity" : key;
  return isKind(key) ? KIND_GROUP_LABEL[key] : key;
}

/** The dashboard's heading: what its figures are about. */
export function filterTitle(filter: GoldFilter | null, members: Pick<MemberRow, "id" | "name">[]): string {
  if (!filter) return "Your gold";
  const name = keyName(filter, members);
  if (filter.by === "member") return `${name}'s gold`;
  return filter.by === "purity" && filter.key !== "none" ? `${name} gold` : name;
}
