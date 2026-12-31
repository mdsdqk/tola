import type { Acquisition, JewelleryType, Kind, Relation } from "./types";

export const KIND_LABEL: Record<Kind, string> = {
  jewellery: "Jewellery",
  coin: "Coin",
  bar: "Bar",
  digital: "Digital gold",
  sgb: "Gold bond",
  manual: "Something else",
};

export const KIND_GROUP_LABEL: Record<Kind, string> = {
  jewellery: "Jewellery",
  coin: "Coins",
  bar: "Bars",
  digital: "Digital gold",
  sgb: "Gold bonds",
  manual: "Other",
};

export const RELATION_LABEL: Record<Relation, string> = {
  self: "You",
  spouse: "Spouse",
  child: "Child",
  parent: "Parent",
  sibling: "Sibling",
  other: "Other",
};

export const ACQUISITION_LABEL: Record<Acquisition, string> = {
  purchase: "Purchase",
  gift: "Gift",
  inheritance: "Inheritance",
};

export const JEWELLERY_TYPE_LABEL: Record<JewelleryType, string> = {
  necklace: "Necklace",
  bangle: "Bangle",
  chain: "Chain",
  earrings: "Earrings",
  ring: "Ring",
};
