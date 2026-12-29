import type { JewelleryType, Kind } from "@tola/core";

/** What a piece is drawn as: its type of jewellery, or else its kind. */
export type Form = Kind | JewelleryType;

export function formOf(holding: { kind: Kind; jewelleryType: JewelleryType | null }): Form {
  return holding.kind === "jewellery" ? (holding.jewelleryType ?? "jewellery") : holding.kind;
}
